"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "4rem 1.5rem", textAlign: "center" }}>
        <h1 style={{ fontSize: "1.25rem" }}>Triage hit an unexpected error</h1>
        <p style={{ color: "#555" }}>Reload to try again.</p>
        <button onClick={reset} style={{ minHeight: 44, padding: "0 1.25rem", borderRadius: 12, border: 0, background: "#4f46e5", color: "#fff" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
