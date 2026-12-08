import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, createRateLimiter } from "@/lib/rateLimit";
import { safeFetch } from "@/lib/ssrfGuard";
import { isRdapDomain } from "@/lib/whoisRdap";

const MAX_REQUESTS = 10;
const WINDOW_MS = 60_000;
const USER_AGENT = "whois-lookup/1.0";

const checkRateLimit = createRateLimiter(MAX_REQUESTS, WINDOW_MS);

const schema = z.object({
  domain: z.string().max(253).refine(isRdapDomain, "Invalid domain"),
});

export interface WhoisResult {
  domain: string;
  registered?: boolean;
  rdapFailed?: boolean;
  registrar?: string;
  createdDate?: string;
  updatedDate?: string;
  expiresDate?: string;
  status?: string[];
  nameservers?: string[];
}

interface RdapEvent {
  eventAction: string;
  eventDate: string;
}

type VcardProp = [string, Record<string, unknown>, string, string];

interface RdapEntity {
  roles?: string[];
  vcardArray?: [string, VcardProp[]];
}

interface RdapResponse {
  status?: string[];
  events?: RdapEvent[];
  entities?: RdapEntity[];
  nameservers?: Array<{ ldhName?: string }>;
}

function extractFn(entity: RdapEntity): string | undefined {
  const props = entity.vcardArray?.[1];
  if (!props) return undefined;
  const fn = props.find(([name]) => name === "fn");
  return fn ? fn[3] : undefined;
}

// Every RDAP request goes through safeFetch, which refuses private or reserved addresses and
// follows redirects only to public hosts.
async function fetchRdap(url: string): Promise<RdapResponse | "notFound" | null> {
  try {
    const safe = await safeFetch(url, {
      headers: { Accept: "application/rdap+json", "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(7_000),
    });
    if (!safe.ok) return null;
    if (!safe.res.ok) return safe.res.status === 404 ? "notFound" : null;
    return (await safe.res.json()) as RdapResponse;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  if (!checkRateLimit(clientIp(req.headers))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const raw = (req.nextUrl.searchParams.get("domain") ?? "").trim().toLowerCase().replace(/\.$/, "");
  const parsed = schema.safeParse({ domain: raw });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid domain" }, { status: 400 });
  }

  const { domain } = parsed.data;
  const encoded = encodeURIComponent(domain);

  // rdap.org redirects to the authoritative registry; IANA is the fallback when it fails.
  const primary = await fetchRdap(`https://rdap.org/domain/${encoded}`);
  const data =
    primary && primary !== "notFound"
      ? primary
      : ((await fetchRdap(`https://rdap.iana.org/domain/${encoded}`)) ?? primary);

  if (data === "notFound") {
    return NextResponse.json({ domain, registered: false } satisfies WhoisResult);
  }

  if (!data) {
    return NextResponse.json({ domain, rdapFailed: true } satisfies WhoisResult);
  }

  const getDate = (action: string) => data.events?.find((e) => e.eventAction === action)?.eventDate;

  const registrarEntity = data.entities?.find((e) => e.roles?.includes("registrar"));

  const result: WhoisResult = {
    domain,
    registered: true,
    registrar: registrarEntity ? extractFn(registrarEntity) : undefined,
    createdDate: getDate("registration"),
    updatedDate: getDate("last changed"),
    expiresDate: getDate("expiration"),
    status: data.status,
    nameservers: (data.nameservers ?? [])
      .map((ns) => ns.ldhName?.toLowerCase())
      .filter((ns): ns is string => !!ns),
  };

  return NextResponse.json(result);
}
