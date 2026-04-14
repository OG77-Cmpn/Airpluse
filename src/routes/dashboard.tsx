import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { Search, MapPin, Locate } from "lucide-react";
import { motion } from "framer-motion";
import { generateMockData, DEMO_CITIES } from "@/lib/aqi-utils";
import { AqiGauge } from "@/components/AqiGauge";
import { HealthAdvice } from "@/components/HealthAdvice";
import { AqiTrendChart, PollutantBarChart } from "@/components/PollutantChart";
import { AqiScale } from "@/components/AqiScale";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — AirPluse" },
      { name: "description", content: "Check real-time air quality index for any city. View AQI trends, pollutant levels, and get health advice." },
      { property: "og:title", content: "AQI Dashboard — AirPluse" },
      { property: "og:description", content: "Real-time air quality monitoring dashboard." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const [city, setCity] = useState("Mumbai");
  const [searchInput, setSearchInput] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const cityData = DEMO_CITIES.find((c) => c.name.toLowerCase() === city.toLowerCase());
  const aqi = cityData?.aqi ?? 75;
  const data = generateMockData(aqi);

  const handleSearch = useCallback(() => {
    if (!searchInput.trim()) return;
    setCity(searchInput.trim());
    setSearchInput("");
    setLocationError("");
  }, [searchInput]);

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser. Please search manually.");
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      () => {
        // In a real app, reverse geocode here
        setCity("Mumbai");
        setLocating(false);
      },
      () => {
        setLocationError("Location access denied. Please search for a city manually.");
        setLocating(false);
      }
    );
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-3xl font-bold font-[var(--font-display)] text-foreground">Air Quality Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Real-time pollution data and health insights</p>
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
          className="rounded-xl gradient-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow transition-transform hover:scale-105"
        >
          Search
        </button>
        <button
          onClick={handleLocate}
          disabled={locating}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50"
        >
          <Locate className="h-4 w-4" />
          {locating ? "Detecting..." : "My Location"}
        </button>
      </motion.div>

      {locationError && (
        <p className="mt-3 text-sm text-destructive flex items-center gap-2">
          <MapPin className="h-4 w-4" /> {locationError}
        </p>
      )}

      {/* Quick city buttons */}
      <div className="mt-4 flex flex-wrap gap-2">
        {DEMO_CITIES.map((c) => (
          <button
            key={c.name}
            onClick={() => { setCity(c.name); setLocationError(""); }}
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

      {/* Main content */}
      <div className="mt-8 space-y-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <AqiGauge aqi={data.aqi} city={city} />
          <div className="lg:col-span-2">
            <HealthAdvice aqi={data.aqi} />
          </div>
        </div>

        <AqiScale />

        <div className="grid gap-6 lg:grid-cols-2">
          <AqiTrendChart data={data.trend} />
          <PollutantBarChart pollutants={data.pollutants} />
        </div>
      </div>
    </div>
  );
}
