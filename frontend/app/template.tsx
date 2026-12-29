/** Opacity-only route transition (150ms). Disabled automatically by the reduced-motion rule. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-fade-in [animation-duration:150ms]">{children}</div>;
}
