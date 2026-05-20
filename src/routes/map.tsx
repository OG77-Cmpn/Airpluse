import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Pollution Map — AirPluse" },
      { name: "description", content: "Interactive map of pollution complaints across India, color-coded by status." },
    ],
  }),
  component: MapPage,
});

const STATUS_COLOR: Record<string, string> = {
  pending: "#ef4444",
  under_review: "#f59e0b",
  resolved: "#10b981",
};

declare global {
  interface Window { initAirPluseMap?: () => void; google?: any; }
}

function MapPage() {
  const { t } = useI18n();
  const mapRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState<any[]>([]);

  useEffect(() => {
    supabase.from("complaints").select("id,location_text,latitude,longitude,pollution_type,status,description,name,created_at").not("latitude", "is", null).then(({ data }) => {
      setComplaints(data || []);
    });
  }, []);

  useEffect(() => {
    const key = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY;
    const tracking = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID;
    if (!key) { setLoading(false); return; }

    const renderMap = () => {
      if (!mapRef.current || !window.google) return;
      const map = new window.google.maps.Map(mapRef.current, {
        center: { lat: 20.5937, lng: 78.9629 },
        zoom: 5,
      });
      complaints.forEach((c) => {
        if (c.latitude == null || c.longitude == null) return;
        const marker = new window.google.maps.Marker({
          position: { lat: c.latitude, lng: c.longitude },
          map,
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: STATUS_COLOR[c.status] || "#888",
            fillOpacity: 0.9,
            strokeColor: "#fff",
            strokeWeight: 2,
          },
        });
        const info = new window.google.maps.InfoWindow({
          content: `<div style="font-family:sans-serif;max-width:240px"><strong>${c.location_text}</strong><br/><span style="color:#666;font-size:12px">${c.pollution_type.replace(/_/g, " ")}</span><p style="margin:6px 0;font-size:13px">${c.description.slice(0, 140)}</p><span style="display:inline-block;padding:2px 8px;border-radius:999px;background:${STATUS_COLOR[c.status]}22;color:${STATUS_COLOR[c.status]};font-size:11px;font-weight:600">${c.status.replace(/_/g, " ")}</span></div>`,
        });
        marker.addListener("click", () => info.open(map, marker));
      });
      setLoading(false);
    };

    if (window.google?.maps) {
      renderMap();
      return;
    }

    window.initAirPluseMap = renderMap;
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async&callback=initAirPluseMap${tracking ? `&channel=${tracking}` : ""}`;
    s.async = true;
    document.head.appendChild(s);
    return () => { window.initAirPluseMap = undefined; };
  }, [complaints]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold font-[var(--font-display)]">{t("nav.map")}</h1>
      <p className="text-muted-foreground mt-1">Live pollution complaints across India</p>

      <div className="mt-4 flex flex-wrap gap-3 text-xs">
        {Object.entries(STATUS_COLOR).map(([k, v]) => (
          <div key={k} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: v }} />
            {t(`status.${k}` as any)}
          </div>
        ))}
      </div>

      <div className="relative mt-4 h-[70vh] rounded-2xl overflow-hidden border border-border shadow-sm bg-muted">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-card/60 z-10">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
        <div ref={mapRef} className="h-full w-full" />
      </div>
    </div>
  );
}
