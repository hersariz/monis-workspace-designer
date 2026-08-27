import { Truck } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-canvas/85 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between md:px-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
            Monis · Bali
          </p>
          <h1 className="font-display text-2xl leading-tight sm:text-[1.75rem]">
            Build your workspace
          </h1>
        </div>

        <p className="flex items-center gap-2 text-sm text-muted">
          <Truck size={16} className="shrink-0 text-accent" aria-hidden />
          <span>Delivered and set up tomorrow — anywhere on the island</span>
        </p>
      </div>
    </header>
  );
}
