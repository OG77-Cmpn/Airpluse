import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";
import type { PollutantData } from "@/lib/aqi-utils";
import { motion } from "framer-motion";

interface TrendChartProps {
  data: { hour: string; aqi: number }[];
}

export function AqiTrendChart({ data }: TrendChartProps) {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.4 }}
      className="rounded-2xl bg-card p-6 shadow-lg border border-border"
    >
      <h3 className="mb-4 text-lg font-semibold font-[var(--font-display)]">AQI Trend (24h)</h3>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="oklch(0.55 0.18 230)" stopOpacity={0.4} />
              <stop offset="100%" stopColor="oklch(0.65 0.16 155)" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.02 200)" />
          <XAxis dataKey="hour" tick={{ fontSize: 11 }} stroke="oklch(0.5 0.03 230)" interval={3} />
          <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0.03 230)" />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid oklch(0.9 0.02 200)",
              boxShadow: "0 4px 20px oklch(0 0 0 / 8%)",
            }}
          />
          <Area type="monotone" dataKey="aqi" stroke="oklch(0.55 0.18 230)" fill="url(#aqiGradient)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

interface PollutantBarChartProps {
  pollutants: PollutantData[];
}

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

export function PollutantBarChart({ pollutants }: PollutantBarChartProps) {
  const chartData = pollutants.map((p) => ({
    name: p.name,
    value: p.value,
    limit: p.safeLimit,
    pct: Math.round((p.value / p.safeLimit) * 100),
  }));

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="rounded-2xl bg-card p-6 shadow-lg border border-border"
    >
      <h3 className="mb-4 text-lg font-semibold font-[var(--font-display)]">Pollutant Levels</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.9 0.02 200)" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="oklch(0.5 0.03 230)" />
          <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.5 0.03 230)" label={{ value: "% of safe limit", angle: -90, position: "insideLeft", style: { fontSize: 11 } }} />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid oklch(0.9 0.02 200)",
              boxShadow: "0 4px 20px oklch(0 0 0 / 8%)",
            }}
            formatter={(value: number) => [`${value}%`, "% of safe limit"]}
          />
          <Bar dataKey="pct" radius={[8, 8, 0, 0]}>
            {chartData.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {pollutants.map((p, i) => (
          <div key={p.name} className="rounded-lg bg-muted/50 p-2 text-center">
            <p className="text-xs text-muted-foreground">{p.name}</p>
            <p className="text-sm font-semibold" style={{ color: COLORS[i] }}>
              {p.value} <span className="text-xs font-normal text-muted-foreground">{p.unit}</span>
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
