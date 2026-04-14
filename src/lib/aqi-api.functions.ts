import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const OWM_KEY = "eddd08a800515b6a6ba3457546e6dc61";

// Geocode a city name to lat/lon
export const geocodeCity = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({ query: z.string().min(1).max(200) })
  )
  .handler(async ({ data }) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(data.query)}&limit=5&appid=${OWM_KEY}`
      );
      if (!res.ok) {
        return { locations: [], error: `Geocoding failed (${res.status})` };
      }
      const json = await res.json() as Array<{ name: string; lat: number; lon: number; country: string; state?: string }>;
      return {
        locations: json.map((l) => ({
          name: l.name,
          lat: l.lat,
          lon: l.lon,
          country: l.country,
          state: l.state,
        })),
        error: null,
      };
    } catch (e) {
      console.error("Geocoding error:", e);
      return { locations: [], error: "Failed to geocode location" };
    }
  });

// Reverse geocode lat/lon to city name
export const reverseGeocode = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({ lat: z.number(), lon: z.number() })
  )
  .handler(async ({ data }) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/geo/1.0/reverse?lat=${data.lat}&lon=${data.lon}&limit=1&appid=${OWM_KEY}`
      );
      if (!res.ok) return { name: "Your Location", error: null };
      const json = await res.json() as Array<{ name: string; country: string; state?: string }>;
      if (json.length === 0) return { name: "Your Location", error: null };
      return { name: `${json[0].name}${json[0].state ? `, ${json[0].state}` : ""}, ${json[0].country}`, error: null };
    } catch {
      return { name: "Your Location", error: null };
    }
  });

export interface AirPollutionResponse {
  aqi: number;
  components: {
    co: number;
    no: number;
    no2: number;
    o3: number;
    so2: number;
    pm2_5: number;
    pm10: number;
    nh3: number;
  };
  dt: number;
}

// Fetch air pollution data
export const fetchAirPollution = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({ lat: z.number(), lon: z.number() })
  )
  .handler(async ({ data }) => {
    try {
      const [currentRes, forecastRes] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${data.lat}&lon=${data.lon}&appid=${OWM_KEY}`),
        fetch(`https://api.openweathermap.org/data/2.5/air_pollution/forecast?lat=${data.lat}&lon=${data.lon}&appid=${OWM_KEY}`),
      ]);

      if (!currentRes.ok) {
        return { data: null, error: `API error (${currentRes.status})` };
      }

      const currentJson = await currentRes.json() as { list: Array<{ main: { aqi: number }; components: AirPollutionResponse["components"]; dt: number }> };
      
      // OpenWeather AQI is 1-5, convert to 0-500 scale
      const owmAqi = currentJson.list[0].main.aqi;
      const components = currentJson.list[0].components;
      
      // Calculate US EPA AQI from PM2.5 (most common standard)
      const aqiValue = calculateAQI(components.pm2_5, components);

      let forecast: Array<{ hour: string; aqi: number }> = [];
      if (forecastRes.ok) {
        const forecastJson = await forecastRes.json() as { list: Array<{ main: { aqi: number }; components: AirPollutionResponse["components"]; dt: number }> };
        // Take next 24 data points (hourly)
        forecast = forecastJson.list.slice(0, 24).map((item) => {
          const date = new Date(item.dt * 1000);
          return {
            hour: `${date.getHours()}:00`,
            aqi: calculateAQI(item.components.pm2_5, item.components),
          };
        });
      }

      return {
        data: {
          aqi: aqiValue,
          owmAqi,
          components,
          pollutants: [
            { name: "PM2.5", value: Math.round(components.pm2_5 * 10) / 10, unit: "µg/m³", safeLimit: 25 },
            { name: "PM10", value: Math.round(components.pm10 * 10) / 10, unit: "µg/m³", safeLimit: 50 },
            { name: "CO", value: Math.round(components.co) / 1000, unit: "mg/m³", safeLimit: 4 },
            { name: "NO₂", value: Math.round(components.no2 * 10) / 10, unit: "µg/m³", safeLimit: 40 },
            { name: "SO₂", value: Math.round(components.so2 * 10) / 10, unit: "µg/m³", safeLimit: 20 },
            { name: "O₃", value: Math.round(components.o3 * 10) / 10, unit: "µg/m³", safeLimit: 100 },
          ],
          trend: forecast,
        },
        error: null,
      };
    } catch (e) {
      console.error("Air pollution API error:", e);
      return { data: null, error: "Failed to fetch air quality data" };
    }
  });

// Calculate US EPA AQI from pollutant concentrations
function calculateAQI(pm25: number, components: AirPollutionResponse["components"]): number {
  // EPA breakpoints for PM2.5 (24-hour)
  const pm25Breakpoints = [
    { cLow: 0, cHigh: 12, iLow: 0, iHigh: 50 },
    { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
    { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
    { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 },
    { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
    { cLow: 250.5, cHigh: 500.4, iLow: 301, iHigh: 500 },
  ];

  for (const bp of pm25Breakpoints) {
    if (pm25 >= bp.cLow && pm25 <= bp.cHigh) {
      return Math.round(((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (pm25 - bp.cLow) + bp.iLow);
    }
  }
  return Math.min(500, Math.round(pm25 * 2)); // fallback
}
