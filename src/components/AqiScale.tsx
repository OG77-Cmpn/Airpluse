import { AQI_LEVELS } from "@/lib/aqi-utils";

export function AqiScale() {
  return (
    <div className="rounded-2xl bg-card p-6 shadow-lg border border-border">
      <h3 className="mb-4 text-lg font-semibold font-[var(--font-display)]">AQI Color Scale</h3>
      <div className="flex overflow-hidden rounded-xl">
        {AQI_LEVELS.map((level) => (
          <div
            key={level.label}
            className="flex flex-1 flex-col items-center justify-center py-3 px-1 text-white"
            style={{ backgroundColor: level.color }}
          >
            <span className="text-[10px] font-bold leading-tight text-center">{level.range}</span>
            <span className="text-[9px] leading-tight text-center mt-0.5 opacity-90">{level.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
