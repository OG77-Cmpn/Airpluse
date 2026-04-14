import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Wind, BarChart3, ShieldCheck, Globe, MapPin, ArrowRight } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import { DEMO_CITIES, getAqiLevel } from "@/lib/aqi-utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AirPluse — Feel the Pulse of the Air" },
      { name: "description", content: "Real-time air quality monitoring and public health awareness platform. Track AQI, get health advice, and report pollution." },
      { property: "og:title", content: "AirPluse — Feel the Pulse of the Air" },
      { property: "og:description", content: "Real-time air quality monitoring and public health awareness platform." },
    ],
  }),
  component: HomePage,
});

const features = [
  { icon: Wind, title: "Real-Time AQI", desc: "Live air quality data from your location or any city" },
  { icon: BarChart3, title: "Data Visualization", desc: "Interactive charts for AQI trends and pollutant levels" },
  { icon: ShieldCheck, title: "Health Advice", desc: "Simple health recommendations based on air quality" },
  { icon: Globe, title: "Multi-Language", desc: "Available in English, Hindi, and Marathi" },
];

function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBg} alt="" className="h-full w-full object-cover" width={1920} height={1080} />
          <div className="absolute inset-0 gradient-hero" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7 }}
            className="max-w-2xl"
          >
            <h1 className="text-4xl font-extrabold text-white sm:text-5xl lg:text-6xl font-[var(--font-display)] leading-tight">
              Feel the Pulse
              <br />
              of the Air
            </h1>
            <p className="mt-6 text-lg text-white/85 max-w-lg leading-relaxed">
              Real-time air quality monitoring that translates pollution data into simple, actionable health advice. Breathe informed.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-primary shadow-lg transition-transform hover:scale-105"
              >
                Check Air Quality <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl font-bold font-[var(--font-display)] text-foreground">Why AirPluse?</h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              Your comprehensive air quality companion — from monitoring to actionable health insights.
            </p>
          </motion.div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ y: 30, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-2xl bg-card p-6 shadow-md border border-border hover:shadow-lg transition-shadow"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary mb-4">
                  <f.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="font-semibold text-foreground font-[var(--font-display)]">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* City AQI Preview */}
      <section className="py-20 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl font-bold font-[var(--font-display)] text-foreground">Live AQI Across India</h2>
            <p className="mt-3 text-muted-foreground">Real-time air quality snapshot of major cities</p>
          </motion.div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DEMO_CITIES.map((city, i) => {
              const level = getAqiLevel(city.aqi);
              return (
                <motion.div
                  key={city.name}
                  initial={{ scale: 0.95, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center justify-between rounded-xl bg-card p-5 shadow-md border border-border"
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <span className="font-semibold text-foreground">{city.name}</span>
                  </div>
                  <span
                    className="rounded-full px-3 py-1 text-sm font-bold text-white"
                    style={{ backgroundColor: level.color }}
                  >
                    {city.aqi} · {level.label}
                  </span>
                </motion.div>
              );
            })}
          </div>
          <div className="mt-8 text-center">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl gradient-primary px-6 py-3 font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-105"
            >
              View Full Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
