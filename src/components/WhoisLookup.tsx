"use client";

import { useState, type FormEvent } from "react";
import type { WhoisResult } from "@/app/api/whois/route";

const DAY_MS = 86_400_000;

function formatDate(iso?: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : date.toISOString().slice(0, 10);
}

function daysUntil(iso?: string): number | null {
  if (!iso) return null;
  const time = new Date(iso).getTime();
  return Number.isNaN(time) ? null : Math.floor((time - Date.now()) / DAY_MS);
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-border/30 py-3 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm text-text-muted">{label}</dt>
      <dd className="break-all text-sm text-white sm:col-span-2">{children}</dd>
    </div>
  );
}

export default function WhoisLookup() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WhoisResult | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const domain = input.trim().toLowerCase().replace(/\.$/, "");
    if (!domain) return;

    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/api/whois?domain=${encodeURIComponent(domain)}`);
      const body = (await res.json()) as WhoisResult & { error?: string };
      if (!res.ok) {
        setError(body.error ?? "Lookup failed. Try again.");
        return;
      }
      setResult(body);
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const expiresIn = result ? daysUntil(result.expiresDate) : null;

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="domain" className="sr-only">Domain name</label>
        <input
          id="domain"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="example.com"
          autoComplete="off"
          spellCheck={false}
          className="flex-1 rounded-lg border border-border bg-background px-4 py-3 text-white placeholder:text-text-muted/50 focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-lg bg-primary px-6 py-3 font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? "Looking up…" : "Look up"}
        </button>
      </form>

      {error && (
        <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {result && result.rdapFailed && (
        <p className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-200">
          Registration data for <strong>{result.domain}</strong> could not be retrieved right now. Try again later.
        </p>
      )}

      {result && result.registered === false && (
        <p className="rounded-lg border border-border/40 bg-white/5 px-4 py-3 text-sm text-text-muted">
          No registration found for <strong className="text-white">{result.domain}</strong>. The domain may be available.
        </p>
      )}

      {result && result.registered && (
        <section aria-label="Registration details">
          <h2 className="mb-2 text-lg font-semibold text-white">{result.domain}</h2>
          <dl>
            <Row label="Registrar">{result.registrar ?? "—"}</Row>
            <Row label="Created">{formatDate(result.createdDate)}</Row>
            <Row label="Last updated">{formatDate(result.updatedDate)}</Row>
            <Row label="Expires">
              {formatDate(result.expiresDate)}
              {expiresIn !== null && (
                <span className={expiresIn < 30 ? "ml-2 text-yellow-300" : "ml-2 text-text-muted"}>
                  {expiresIn >= 0 ? `(in ${expiresIn} days)` : "(expired)"}
                </span>
              )}
            </Row>
            <Row label="Status">
              {result.status && result.status.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {result.status.map((s) => (
                    <li key={s} className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs text-primary">
                      {s}
                    </li>
                  ))}
                </ul>
              ) : (
                "—"
              )}
            </Row>
            <Row label="Nameservers">
              {result.nameservers && result.nameservers.length > 0 ? (
                <ul className="space-y-1 font-mono text-xs">
                  {result.nameservers.map((ns) => (
                    <li key={ns}>{ns}</li>
                  ))}
                </ul>
              ) : (
                "—"
              )}
            </Row>
          </dl>
        </section>
      )}
    </div>
  );
}
