export interface AqiLevel {
  label: string;
  range: string;
  color: string;
  bgClass: string;
  textClass: string;
  healthAdvice: string;
  icon: string;
}

export const AQI_LEVELS: AqiLevel[] = [
  { label: "Good", range: "0–50", color: "#4ade80", bgClass: "bg-aqi-good", textClass: "text-aqi-good", healthAdvice: "Air quality is satisfactory. Safe for all outdoor activities.", icon: "😊" },
  { label: "Moderate", range: "51–100", color: "#facc15", bgClass: "bg-aqi-moderate", textClass: "text-aqi-moderate", healthAdvice: "Air quality is acceptable. Sensitive individuals should limit prolonged outdoor exertion.", icon: "🙂" },
  { label: "Unhealthy for Sensitive", range: "101–150", color: "#fb923c", bgClass: "bg-aqi-unhealthy-sensitive", textClass: "text-aqi-unhealthy-sensitive", healthAdvice: "Sensitive people should reduce prolonged or heavy outdoor exertion.", icon: "😐" },
  { label: "Unhealthy", range: "151–200", color: "#ef4444", bgClass: "bg-aqi-unhealthy", textClass: "text-aqi-unhealthy", healthAdvice: "Everyone may begin to experience health effects. Avoid outdoor exercise.", icon: "😷" },
  { label: "Very Unhealthy", range: "201–300", color: "#a855f7", bgClass: "bg-aqi-very-unhealthy", textClass: "text-aqi-very-unhealthy", healthAdvice: "Health alert! Everyone should avoid all outdoor exertion.", icon: "🤢" },
  { label: "Hazardous", range: "301–500", color: "#991b1b", bgClass: "bg-aqi-hazardous", textClass: "text-aqi-hazardous", healthAdvice: "Emergency conditions. Stay indoors and wear a mask if going outside.", icon: "☠️" },
];

export function getAqiLevel(aqi: number): AqiLevel {
  if (aqi <= 50) return AQI_LEVELS[0];
  if (aqi <= 100) return AQI_LEVELS[1];
  if (aqi <= 150) return AQI_LEVELS[2];
  if (aqi <= 200) return AQI_LEVELS[3];
  if (aqi <= 300) return AQI_LEVELS[4];
  return AQI_LEVELS[5];
}

export function getPollutionCauses(aqi: number): string[] {
  if (aqi <= 50) return [];
  if (aqi <= 100) return ["Light traffic emissions", "Seasonal dust"];
  if (aqi <= 150) return ["Heavy traffic congestion", "Construction dust", "Seasonal crop burning"];
  if (aqi <= 200) return ["Industrial emissions", "Heavy traffic", "Construction activity", "Waste burning"];
  return ["Industrial pollution", "Vehicle exhaust", "Garbage burning", "Construction dust", "Thermal power plants"];
}

export interface PollutantData {
  name: string;
  value: number;
  unit: string;
  safeLimit: number;
}

// Mock data generator
export function generateMockData(aqi: number) {
  const factor = aqi / 100;
  return {
    aqi,
    pollutants: [
      { name: "PM2.5", value: Math.round(12 * factor * 10) / 10, unit: "µg/m³", safeLimit: 25 },
      { name: "PM10", value: Math.round(25 * factor * 10) / 10, unit: "µg/m³", safeLimit: 50 },
      { name: "CO", value: Math.round(0.8 * factor * 100) / 100, unit: "mg/m³", safeLimit: 4 },
      { name: "NO₂", value: Math.round(18 * factor * 10) / 10, unit: "µg/m³", safeLimit: 40 },
      { name: "SO₂", value: Math.round(8 * factor * 10) / 10, unit: "µg/m³", safeLimit: 20 },
      { name: "O₃", value: Math.round(30 * factor * 10) / 10, unit: "µg/m³", safeLimit: 100 },
    ] as PollutantData[],
    trend: Array.from({ length: 24 }, (_, i) => ({
      hour: `${i}:00`,
      aqi: Math.max(10, Math.min(300, aqi + Math.round((Math.random() - 0.5) * 40))),
    })),
  };
}

export const DEMO_CITIES = [
  { name: "Mumbai", aqi: 142 },
  { name: "Delhi", aqi: 218 },
  { name: "Bangalore", aqi: 78 },
  { name: "Pune", aqi: 95 },
  { name: "Chennai", aqi: 68 },
  { name: "Kolkata", aqi: 156 },
];
