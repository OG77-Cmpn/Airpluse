import { getAqiLevel, getPollutionCauses } from "@/lib/aqi-utils";
import { ShieldCheck, AlertTriangle, Factory, Heart } from "lucide-react";
import { motion } from "framer-motion";

interface HealthAdviceProps {
  aqi: number;
}

export function HealthAdvice({ aqi }: HealthAdviceProps) {
  const level = getAqiLevel(aqi);
  const causes = getPollutionCauses(aqi);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl bg-card p-6 shadow-lg border border-border"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary">
            <Heart className="h-5 w-5 text-primary-foreground" />
          </div>
          <h3 className="text-lg font-semibold font-[var(--font-display)]">Health Advice</h3>
        </div>
        <div className="flex items-start gap-3 rounded-xl p-4" style={{ backgroundColor: `${level.color}15` }}>
          <ShieldCheck className="h-5 w-5 mt-0.5 shrink-0" style={{ color: level.color }} />
          <p className="text-sm leading-relaxed text-foreground">{level.healthAdvice}</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {aqi <= 50 && <Tag color={level.color}>Safe for outdoor activities</Tag>}
          {aqi > 50 && aqi <= 100 && <Tag color={level.color}>Limit prolonged outdoor exertion</Tag>}
          {aqi > 100 && aqi <= 200 && (
            <>
              <Tag color={level.color}>Avoid outdoor exercise</Tag>
              <Tag color={level.color}>Keep windows closed</Tag>
            </>
          )}
          {aqi > 200 && (
            <>
              <Tag color={level.color}>Stay indoors</Tag>
              <Tag color={level.color}>Wear a mask outdoors</Tag>
              <Tag color={level.color}>Use air purifier</Tag>
            </>
          )}
        </div>
      </motion.div>

      {causes.length > 0 && (
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl bg-card p-6 shadow-lg border border-border"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
              <Factory className="h-5 w-5 text-destructive" />
            </div>
            <h3 className="text-lg font-semibold font-[var(--font-display)]">Possible Pollution Causes</h3>
          </div>
          <div className="space-y-3">
            {causes.map((cause) => (
              <div key={cause} className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                <AlertTriangle className="h-4 w-4 shrink-0 text-aqi-unhealthy-sensitive" />
                <span className="text-sm text-foreground">{cause}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function Tag({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span
      className="inline-flex items-center rounded-full px-3 py-1 text-xs font-medium"
      style={{ backgroundColor: `${color}20`, color }}
    >
      {children}
    </span>
  );
}
