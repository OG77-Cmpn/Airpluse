import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Loader2, MapPin, Locate } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { reverseGeocode } from "@/lib/aqi-api.functions";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Report Pollution — AirPluse" },
      { name: "description", content: "Submit a pollution complaint to your local environmental authorities." },
    ],
  }),
  component: ReportPage,
});

const POLLUTION_TYPES = ["garbage_burning", "construction_dust", "vehicle_smoke", "industrial_pollution", "other"] as const;

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  location_text: z.string().trim().min(2).max(200),
  description: z.string().trim().min(10).max(1000),
});

function ReportPage() {
  const { user, loading } = useAuth();
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [pType, setPType] = useState<typeof POLLUTION_TYPES[number]>("garbage_burning");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [user, loading, navigate]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        const geo = await reverseGeocode({ data: { lat: pos.coords.latitude, lon: pos.coords.longitude } });
        if (geo.name) setLocation(geo.name);
        toast.success("Location detected");
        setLocating(false);
      },
      () => {
        toast.error("Couldn't detect location");
        setLocating(false);
      },
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const parsed = schema.safeParse({ name, location_text: location, description });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("complaints").insert({
      user_id: user.id,
      name: parsed.data.name,
      location_text: parsed.data.location_text,
      latitude: coords?.lat,
      longitude: coords?.lon,
      pollution_type: pType,
      description: parsed.data.description,
      language: lang,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(t("complaint.success"));
    navigate({ to: "/my-complaints" });
  };

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-3xl font-bold font-[var(--font-display)]">{t("complaint.title")}</h1>
        <p className="text-muted-foreground mt-1">{t("complaint.subtitle")}</p>
      </motion.div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        onSubmit={handleSubmit}
        className="mt-8 space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm"
      >
        <div>
          <label className="text-sm font-medium mb-1.5 block">{t("complaint.name")}</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} maxLength={100} className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>

        <div>
          <label className="text-sm font-medium mb-1.5 block">{t("complaint.location")}</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input required value={location} onChange={(e) => setLocation(e.target.value)} maxLength={200} className="w-full rounded-xl border border-input bg-background py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <button type="button" onClick={detectLocation} disabled={locating} className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5 text-xs font-medium hover:bg-accent disabled:opacity-50">
              {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Locate className="h-4 w-4" />}
              <span className="hidden sm:inline">{t("complaint.useGPS")}</span>
            </button>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-1.5 block">{t("complaint.type")}</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {POLLUTION_TYPES.map((pt) => (
              <button key={pt} type="button" onClick={() => setPType(pt)} className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${pType === pt ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-accent"}`}>
                {t(`type.${pt}` as any)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-1.5 block">{t("complaint.description")}</label>
          <textarea required value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} rows={4} className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>

        <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-secondary py-2.5 text-sm font-semibold text-primary-foreground shadow hover:opacity-90 disabled:opacity-50">
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {t("complaint.submit")}
        </button>
        <p className="text-center text-xs text-muted-foreground"><Link to="/my-complaints" className="hover:underline">View my complaints →</Link></p>
      </motion.form>
    </div>
  );
}
