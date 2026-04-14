import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Wind, BarChart3, ShieldCheck, Globe, MapPin, ArrowRight, Search, Loader2 } from "lucide-react";
import { useState, useCallback, useEffect } from "react";
import { getAqiLevel } from "@/lib/aqi-utils";
import { fetchAirPollution, geocodeCity, reverseGeocode } from "@/lib/aqi-api.functions";
import { ParticleBackground } from "@/components/ParticleBackground";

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
  { icon: Wind, title: "Real-Time AQI", desc: "Live air quality data from your location or any city worldwide" },
  { icon: BarChart3, title: "Data Visualization", desc: "Interactive charts for AQI trends and pollutant breakdown" },
  { icon: ShieldCheck, title: "Health Advice", desc: "Personalized health recommendations based on air quality" },
  { icon: Globe, title: "Global Coverage", desc: "Monitor air quality for any location around the world" },
];

const quickCities = [
  { name: "Mumbai", lat: 19.076, lon: 72.8777 },
  { name: "Delhi", lat: 28.6139, lon: 77.209 },
  { name: "Bangalore", lat: 12.9716, lon: 77.5946 },
  { name: "Pune", lat: 18.5204, lon: 73.8567 },
  { name: "Chennai", lat: 13.0827, lon: 80.2707 },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639 },
];

function HomePage() {
  const [heroAqi, setHeroAqi] = useState<{ aqi: number; city: string } | null>(null);
  const [heroLoading, setHeroLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [cityData, setCityData] = useState<Array<{ name: string; aqi: number; color: string; label: string }>>([]);
  const [loadingCities, setLoadingCities] = useState(true);

  // Detect user location on mount
  useEffect(() => {
    let cancelled = false;
    async function detectLocation() {
      try {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (pos) => {
              if (cancelled) return;
              const [pollution, geo] = await Promise.all([
                fetchAirPollution({ data: { lat: pos.coords.latitude, lon: pos.coords.longitude } }),
                reverseGeocode({ data: { lat: pos.coords.latitude, lon: pos.coords.longitude } }),
              ]);
              if (!cancelled && pollution.data) {
                setHeroAqi({ aqi: pollution.data.aqi, city: geo.name || "Your Location" });
              }
              setHeroLoading(false);
            },
            async () => {
              // Fallback to Mumbai
              if (cancelled) return;
              const res = await fetchAirPollution({ data: { lat: 19.076, lon: 72.8777 } });
              if (!cancelled && res.data) {
                setHeroAqi({ aqi: res.data.aqi, city: "Mumbai" });
              }
              setHeroLoading(false);
            },
            { timeout: 5000 }
          );
        } else {
          const res = await fetchAirPollution({ data: { lat: 19.076, lon: 72.8777 } });
          if (!cancelled && res.data) {
            setHeroAqi({ aqi: res.data.aqi, city: "Mumbai" });
          }
          setHeroLoading(false);
        }
      } catch {
        setHeroLoading(false);
      }
    }
    detectLocation();
    return () => { cancelled = true; };
  }, []);

  // Load city AQI data
  useEffect(() => {
    let cancelled = false;
    async function loadCities() {
      const results = await Promise.all(
        quickCities.map(async (c) => {
          const res = await fetchAirPollution({ data: { lat: c.lat, lon: c.lon } });
          if (res.data) {
            const level = getAqiLevel(res.data.aqi);
            return { name: c.name, aqi: res.data.aqi, color: level.color, label: level.label };
          }
          return null;
        })
      );
      if (!cancelled) {
        setCityData(results.filter((r): r is NonNullable<typeof r> => r !== null));
        setLoadingCities(false);
      }
    }
    loadCities();
    return () => { cancelled = true; };
  }, []);

  const handleSearch = useCallback(async () => {
    if (!searchInput.trim()) return;
    const geo = await geocodeCity({ data: { query: searchInput.trim() } });
    if (geo.locations.length > 0) {
      // Navigate to dashboard with coordinates
      window.location.href = `/dashboard?lat=${geo.locations[0].lat}&lon=${geo.locations[0].lon}&city=${encodeURIComponent(geo.locations[0].name)}`;
    }
  }, [searchInput]);

  const heroLevel = heroAqi ? getAqiLevel(heroAqi.aqi) : null;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden min-h-[600px] flex items-center">
        <div className="absolute inset-0 gradient-hero" />
        <ParticleBackground />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7 }}
            >
              <h1 className="text-4xl font-extrabold text-white sm:text-5xl lg:text-6xl font-[var(--font-display)] leading-tight">
                Feel the Pulse
                <br />
                <span className="text-white/90">of the Air</span>
              </h1>
              <p className="mt-6 text-lg text-white/80 max-w-lg leading-relaxed">
                Real-time air quality monitoring that translates pollution data into simple, actionable health advice. Breathe informed.
              </p>

              {/* Search bar in hero */}
              <div className="mt-8 flex gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search any city..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    className="w-full rounded-xl bg-white/95 py-3.5 pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-white/50 shadow-lg"
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="rounded-xl bg-white px-6 py-3.5 font-semibold text-primary shadow-lg transition-transform hover:scale-105"
                >
                  Search
                </button>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-white/25"
                >
                  Open Dashboard <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>

            {/* Live AQI Card */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex justify-center lg:justify-end"
            >
              <div className="w-72 rounded-3xl bg-white/10 backdrop-blur-lg border border-white/20 p-8 text-center shadow-2xl">
                {heroLoading ? (
                  <div className="flex flex-col items-center gap-4 py-8">
                    <Loader2 className="h-10 w-10 text-white/70 animate-spin" />
                    <p className="text-white/70 text-sm">Detecting your location...</p>
                  </div>
                ) : heroAqi && heroLevel ? (
                  <>
                    <p className="text-white/70 text-sm font-medium uppercase tracking-wider">{heroAqi.city}</p>
                    <div
                      className="mt-4 mx-auto flex h-36 w-36 items-center justify-center rounded-full border-4"
                      style={{ borderColor: heroLevel.color, boxShadow: `0 0 40px ${heroLevel.color}44` }}
                    >
                      <div className="text-center">
                        <span className="block text-5xl font-extrabold text-white">{heroAqi.aqi}</span>
                        <span className="text-xs text-white/60">AQI</span>
                      </div>
                    </div>
                    <div className="mt-4">
                      <span
                        className="inline-block rounded-full px-4 py-1.5 text-sm font-semibold text-white"
                        style={{ backgroundColor: heroLevel.color }}
                      >
                        {heroLevel.icon} {heroLevel.label}
                      </span>
                    </div>
                    <p className="mt-3 text-xs text-white/60">Live data • Updated now</p>
                  </>
                ) : (
                  <p className="text-white/70 py-8">Unable to load AQI data</p>
                )}
              </div>
            </motion.div>
          </div>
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

      {/* City AQI Preview - Live data */}
      <section className="py-20 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl font-bold font-[var(--font-display)] text-foreground">Live AQI Across India</h2>
            <p className="mt-3 text-muted-foreground">Real-time air quality from OpenWeather API</p>
          </motion.div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loadingCities
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl bg-card p-5 shadow-md border border-border animate-pulse">
                    <div className="flex items-center gap-3">
                      <div className="h-5 w-5 rounded bg-muted" />
                      <div className="h-4 w-24 rounded bg-muted" />
                    </div>
                    <div className="h-7 w-28 rounded-full bg-muted" />
                  </div>
                ))
              : cityData.map((city, i) => (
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
                      style={{ backgroundColor: city.color }}
                    >
                      {city.aqi} · {city.label}
                    </span>
                  </motion.div>
                ))}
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
