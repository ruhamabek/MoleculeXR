const CPK_SWATCHES = [
  { symbol: "H", name: "Hydrogen", dotClass: "bg-cpk-h" },
  { symbol: "C", name: "Carbon", dotClass: "bg-cpk-c" },
  { symbol: "N", name: "Nitrogen", dotClass: "bg-cpk-n" },
  { symbol: "O", name: "Oxygen", dotClass: "bg-cpk-o" },
  { symbol: "P", name: "Phosphorus", dotClass: "bg-cpk-p" },
  { symbol: "S", name: "Sulfur", dotClass: "bg-cpk-s" },
  { symbol: "Na", name: "Sodium", dotClass: "bg-cpk-na" },
  { symbol: "Cl", name: "Chlorine", dotClass: "bg-cpk-cl" },
  { symbol: "Ca", name: "Calcium", dotClass: "bg-cpk-ca" },
] as const;

export function CpkLegend() {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2">
      <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-muted">
        CPK Key
      </span>
      <ul
        aria-label="CPK atom color key"
        className="flex flex-wrap items-center gap-1.5 sm:gap-2"
      >
        {CPK_SWATCHES.map((item) => (
          <li
            key={item.symbol}
            title={item.name}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-space-950/70 px-2 py-0.5 font-mono text-[11px] text-foreground-soft"
          >
            <span
              aria-hidden="true"
              className={`size-2 rounded-full ring-1 ring-white/25 ${item.dotClass}`}
            />
            <span>{item.symbol}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
