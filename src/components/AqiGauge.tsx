import { getAqiLevel } from "@/lib/aqi-utils";
import { motion } from "framer-motion";

interface AqiGaugeProps {
  aqi: number;
  city: string;
}

export function AqiGauge({ aqi, city }: AqiGaugeProps) {
  const level = getAqiLevel(aqi);

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex flex-col items-center gap-4 rounded-2xl bg-card p-8 shadow-lg border border-border"
    >
      <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">{city}</p>
      <div
        className="flex h-40 w-40 items-center justify-center rounded-full border-8 shadow-inner"
        style={{ borderColor: level.color, boxShadow: `inset 0 0 30px ${level.color}22` }}
      >
        <div className="text-center">
          <motion.span
            key={aqi}
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            className="block text-5xl font-extrabold font-[var(--font-display)]"
            style={{ color: level.color }}
          >
            {aqi}
          </motion.span>
          <span className="text-xs text-muted-foreground">AQI</span>
        </div>
      </div>
      <div className="text-center">
        <span
          className="inline-block rounded-full px-4 py-1.5 text-sm font-semibold text-white"
          style={{ backgroundColor: level.color }}
        >
          {level.icon} {level.label}
        </span>
      </div>
    </motion.div>
  );
}
