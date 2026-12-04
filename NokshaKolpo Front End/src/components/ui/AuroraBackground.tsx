/** Fixed ambient backdrop: midnight navy → indigo with diffused violet / royal-blue glows. */
export function AuroraBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink-950">
      <div className="absolute inset-0 bg-[linear-gradient(165deg,#05051e_0%,#0b0829_45%,#120a3a_100%)]" />
      <div className="absolute -left-[15%] top-[15%] h-[60vmax] w-[45vmax] rounded-full bg-[radial-gradient(closest-side,rgba(79,70,229,0.34),transparent)] blur-3xl" />
      <div className="absolute -right-[10%] top-[0%] h-[55vmax] w-[45vmax] rounded-full bg-[radial-gradient(closest-side,rgba(124,58,237,0.36),transparent)] blur-3xl" />
      <div className="absolute bottom-[-25%] left-[25%] h-[50vmax] w-[55vmax] rounded-full bg-[radial-gradient(closest-side,rgba(79,70,229,0.22),transparent)] blur-3xl" />
      <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
    </div>
  );
}
