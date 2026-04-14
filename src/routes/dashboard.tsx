import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useState, useCallback, useEffect } from "react";
import { Search, MapPin, Locate, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { fetchAirPollution, geocodeCity, reverseGeocode } from "@/lib/aqi-api.functions";
import type { PollutantData } from "@/lib/aqi-utils";
import { AqiGauge } from "@/components/AqiGauge";
import { HealthAdvice } from "@/components/HealthAdvice";
import { AqiTrendChart, PollutantBarChart } from "@/components/PollutantChart";
import { AqiScale } from "@/components/AqiScale";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — AirPluse" },
      { name: "description", content: "Check real-time air quality index for any city. View AQI trends, pollutant levels, and get health advice." },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { lat?: number; lon?: number; city?: string } => ({
    lat: search.lat ? Number(search.lat) : undefined,
    lon: search.lon ? Number(search.lon) : undefined,
    city: search.city ? String(search.city) : undefined,
  }),
  component: DashboardPage,
});

interface AqiData {
  aqi: number;
  pollutants: PollutantData[];
  trend: Array<{ hour: string; aqi: number }>;
}

const quickCities = [
  { name: "Mumbai", lat: 19.076, lon: 72.8777 },
  { name: "Delhi", lat: 28.6139, lon: 77.209 },
  { name: "Bangalore", lat: 12.9716, lon: 77.5946 },
  { name: "Pune", lat: 18.5204, lon: 73.8567 },
  { name: "Chennai", lat: 13.0827, lon: 80.2707 },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639 },
];

function DashboardPage() {
  const searchParams = Route.useSearch();
  const [city, setCity] = useState(searchParams.city || "");
  const [searchInput, setSearchInput] = useState("");
  const [locating, setLocating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState<AqiData | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(
    searchParams.lat && searchParams.lon ? { lat: searchParams.lat, lon: searchParams.lon } : null
  );

  // Fetch AQI data when coords change
  useEffect(() => {
    if (!coords) {
      // Auto-detect location on first load
      detectLocation();
      return;
    }
    let cancelled = false;
    async function fetchData() {
      setLoading(true);
      setError("");
      const res = await fetchAirPollution({ data: { lat: coords!.lat, lon: coords!.lon } });
      if (cancelled) return;
      if (res.error || !res.data) {
        setError(res.error || "Failed to fetch data");
        setLoading(false);
        return;
      }
      setData({
        aqi: res.data.aqi,
        pollutants: res.data.pollutants,
        trend: res.data.trend,
      });
      setLoading(false);
    }
    fetchData();
    return () => { cancelled = true; };
  }, [coords]);

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser. Please search manually.");
      setLoading(false);
      return;
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const geo = await reverseGeocode({ data: { lat: pos.coords.latitude, lon: pos.coords.longitude } });
        setCity(geo.name || "Your Location");
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        // Fallback to Mumbai
        setCity("Mumbai");
        setCoords({ lat: 19.076, lon: 72.8777 });
        setLocating(false);
      },
      { timeout: 5000 }
    );
  }, []);

  const handleSearch = useCallback(async () => {
    if (!searchInput.trim()) return;
    setLoading(true);
    setError("");
    const geo = await geocodeCity({ data: { query: searchInput.trim() } });
    if (geo.error || geo.locations.length === 0) {
      setError(geo.error || `No results found for "${searchInput}". Try another city or region.`);
      setLoading(false);
      return;
    }
    const loc = geo.locations[0];
    setCity(`${loc.name}${loc.state ? `, ${loc.state}` : ""}, ${loc.country}`);
    setCoords({ lat: loc.lat, lon: loc.lon });
    setSearchInput("");
  }, [searchInput]);

  const handleCityClick = useCallback((c: typeof quickCities[0]) => {
    setCity(c.name);
    setCoords({ lat: c.lat, lon: c.lon });
    setError("");
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-3xl font-bold font-[var(--font-display)] text-foreground">Air Quality Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Real-time pollution data powered by OpenWeather API</p>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mt-6 flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search city, region, or area..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="w-full rounded-xl border border-input bg-card py-3 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <button
          onClick={handleSearch}
          disabled={loading}
          className="rounded-xl gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow transition-transform hover:scale-105 disabled:opacity-50"
        >
          Search
        </button>
        <button
          onClick={detectLocation}
          disabled={locating}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50"
        >
          <Locate className="h-4 w-4" />
          {locating ? "Detecting..." : "My Location"}
        </button>
      </motion.div>

      {/* Quick city buttons */}
      <div className="mt-4 flex flex-wrap gap-2">
        {quickCities.map((c) => (
          <button
            key={c.name}
            onClick={() => handleCityClick(c)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors border ${
              city === c.name
                ? "gradient-primary text-primary-foreground border-transparent"
                : "border-border bg-card text-muted-foreground hover:bg-accent"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4"
        >
          <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
          <div>
            <p className="text-sm text-destructive font-medium">{error}</p>
            <p className="text-xs text-muted-foreground mt-1">Try searching for a different city or use the quick links above.</p>
          </div>
        </motion.div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="mt-12 flex flex-col items-center gap-4 py-16">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
          <p className="text-muted-foreground">Fetching air quality data...</p>
        </div>
      )}

      {/* Main content */}
      {!loading && data && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-8 space-y-8"
        >
          <div className="grid gap-6 lg:grid-cols-3">
            <AqiGauge aqi={data.aqi} city={city} />
            <div className="lg:col-span-2">
              <HealthAdvice aqi={data.aqi} />
            </div>
          </div>

          <AqiScale />

          <div className="grid gap-6 lg:grid-cols-2">
            {data.trend.length > 0 && <AqiTrendChart data={data.trend} />}
            <PollutantBarChart pollutants={data.pollutants} />
          </div>
        </motion.div>
      )}
    </div>
  );
}
