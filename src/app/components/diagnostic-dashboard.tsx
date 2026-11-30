"use client";

import { useState } from "react";

type PingResponse = {
  success: boolean;
  message: string;
  timestamp: string;
  request: {
    host: string | null;
    cfRay: string | null;
    cfConnectingIp: string | null;
    xForwardedFor: string | null;
    xForwardedProto: string | null;
  };
};

type TestResult = {
  ok: boolean;
  status: number | null;
  durationMs: number;
  data: PingResponse | null;
  error: string | null;
};

export default function DiagnosticDashboard() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);

  async function handleTest() {
    setLoading(true);
    setResult(null);

    const started = performance.now();

    try {
      const response = await fetch("/api/ping", { cache: "no-store" });
      const durationMs = Math.round(performance.now() - started);

      let data: PingResponse | null = null;
      let parseError: string | null = null;

      try {
        data = (await response.json()) as PingResponse;
      } catch {
        parseError = "Response was not valid JSON.";
      }

      setResult({
        ok: response.ok && data?.success === true,
        status: response.status,
        durationMs,
        data,
        error: parseError,
      });
    } catch (error) {
      const durationMs = Math.round(performance.now() - started);
      setResult({
        ok: false,
        status: null,
        durationMs,
        data: null,
        error: error instanceof Error ? error.message : "Request failed.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="dashboard">
      <header className="dashboard__header">
        <h1>Railway + Cloudflare PoC</h1>
        <p>
          Minimal connectivity test for Iranian networks. Click{" "}
          <strong>Test API</strong> to call the same-origin{" "}
          <code>/api/ping</code> endpoint and inspect status, latency, and
          diagnostic headers for both direct Railway and Cloudflare-proxied
          access.
        </p>
      </header>

      <section className="dashboard__actions">
        <button type="button" onClick={handleTest} disabled={loading}>
          {loading ? "Testing…" : "Test API"}
        </button>
      </section>

      <section className="dashboard__result" aria-live="polite">
        <h2>Result</h2>

        {!result && !loading && (
          <p className="muted">No test run yet. Click Test API to begin.</p>
        )}

        {loading && <p className="muted">Sending request to /api/ping…</p>}

        {result && (
          <div className="result-panel">
            <div className="result-meta">
              <div>
                <span className="label">Status</span>
                <span>
                  {result.status === null ? "—" : result.status}
                </span>
              </div>
              <div>
                <span className="label">Duration</span>
                <span>{result.durationMs} ms</span>
              </div>
              <div>
                <span className="label">Outcome</span>
                <span className={result.ok ? "ok" : "fail"}>
                  {result.ok ? "Success" : "Failure"}
                </span>
              </div>
            </div>

            {result.error && (
              <p className="error" role="alert">
                {result.error}
              </p>
            )}

            {result.data && (
              <pre className="json-block">
                {JSON.stringify(result.data, null, 2)}
              </pre>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
