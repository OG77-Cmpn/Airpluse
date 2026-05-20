import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Filter, Languages, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { Database } from "@/integrations/supabase/types";

type Complaint = Database["public"]["Tables"]["complaints"]["Row"];

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — AirPluse" },
      { name: "description", content: "Manage pollution complaints and view analytics." },
    ],
  }),
  component: AdminPage,
});

const STATUSES = ["pending", "under_review", "resolved"] as const;
const TYPES = ["garbage_burning", "construction_dust", "vehicle_smoke", "industrial_pollution", "other"] as const;
const STATUS_COLOR: Record<string, string> = { pending: "#ef4444", under_review: "#f59e0b", resolved: "#10b981" };

function AdminPage() {
  const { user, isAdmin, loading } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [items, setItems] = useState<Complaint[]>([]);
  const [fetching, setFetching] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterLocation, setFilterLocation] = useState("");
  const [translations, setTranslations] = useState<Record<string, string>>({});
  const [translatingId, setTranslatingId] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/auth" });
    else if (!isAdmin) navigate({ to: "/dashboard" });
  }, [user, isAdmin, loading, navigate]);

  useEffect(() => {
    if (!isAdmin) return;
    const load = async () => {
      const { data } = await supabase.from("complaints").select("*").order("created_at", { ascending: false });
      setItems(data || []);
      setFetching(false);
    };
    load();
    const channel = supabase.channel("admin-complaints").on("postgres_changes", { event: "*", schema: "public", table: "complaints" }, load).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [isAdmin]);

  const filtered = useMemo(() => items.filter((c) => {
    if (filterStatus !== "all" && c.status !== filterStatus) return false;
    if (filterType !== "all" && c.pollution_type !== filterType) return false;
    if (filterLocation && !c.location_text.toLowerCase().includes(filterLocation.toLowerCase())) return false;
    return true;
  }), [items, filterStatus, filterType, filterLocation]);

  const updateStatus = async (id: string, status: Complaint["status"]) => {
    const { error } = await supabase.from("complaints").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    else toast.success("Status updated");
  };

  const translate = async (c: Complaint) => {
    setTranslatingId(c.id);
    try {
      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [{ role: "user", content: `Translate to English only, return just the translation: "${c.description}"` }],
        }),
      });
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content || "(translation failed)";
      setTranslations((p) => ({ ...p, [c.id]: text }));
    } catch {
      toast.error("Translation failed");
    } finally {
      setTranslatingId(null);
    }
  };

  // analytics
  const typeStats = TYPES.map((tp) => ({ name: t(`type.${tp}` as any), count: items.filter((i) => i.pollution_type === tp).length }));
  const statusStats = STATUSES.map((s) => ({ name: t(`status.${s}` as any), value: items.filter((i) => i.status === s).length, color: STATUS_COLOR[s] }));
  const locationStats = Object.entries(items.reduce<Record<string, number>>((a, c) => { const k = c.location_text.split(",")[0].trim(); a[k] = (a[k] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, count]) => ({ name, count }));
  const trendStats = (() => {
    const m = new Map<string, number>();
    items.forEach((i) => { const d = new Date(i.created_at).toLocaleDateString("en", { month: "short", day: "numeric" }); m.set(d, (m.get(d) || 0) + 1); });
    return Array.from(m.entries()).reverse().map(([date, count]) => ({ date, count }));
  })();

  if (loading || !isAdmin) return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex items-center gap-3">
        <ShieldCheck className="h-7 w-7 text-secondary" />
        <div>
          <h1 className="text-3xl font-bold font-[var(--font-display)]">{t("admin.title")}</h1>
          <p className="text-muted-foreground text-sm">{items.length} total complaints</p>
        </div>
      </motion.div>

      {/* Analytics */}
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total", value: items.length, color: "text-primary" },
          { label: t("status.pending"), value: items.filter((i) => i.status === "pending").length, color: "text-red-500" },
          { label: t("status.under_review"), value: items.filter((i) => i.status === "under_review").length, color: "text-amber-500" },
          { label: t("status.resolved"), value: items.filter((i) => i.status === "resolved").length, color: "text-emerald-500" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-5">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold mb-3">Pollution Types</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={typeStats}><CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="count" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold mb-3">Status Distribution</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart><Pie data={statusStats} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>{statusStats.map((e, i) => <Cell key={i} fill={e.color} />)}</Pie><Legend /><Tooltip /></PieChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold mb-3">Top Locations</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={locationStats} layout="vertical"><CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis type="number" tick={{ fontSize: 11 }} /><YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={80} /><Tooltip /><Bar dataKey="count" fill="hsl(var(--secondary))" radius={[0, 8, 8, 0]} /></BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold mb-3">Trend Over Time</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={trendStats}><CartesianGrid strokeDasharray="3 3" opacity={0.3} /><XAxis dataKey="date" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} /></LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-8 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <input placeholder="Location..." value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm flex-1 min-w-[180px]" />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
            <option value="all">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}` as any)}</option>)}
          </select>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="rounded-lg border border-input bg-background px-3 py-2 text-sm">
            <option value="all">All types</option>
            {TYPES.map((tp) => <option key={tp} value={tp}>{t(`type.${tp}` as any)}</option>)}
          </select>
          <span className="text-xs text-muted-foreground">{filtered.length} of {items.length}</span>
        </div>
      </div>

      {/* Complaints list */}
      <div className="mt-4 space-y-3">
        {fetching ? <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div> :
          filtered.map((c) => (
            <div key={c.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">{c.name}</span>
                    <span className="text-xs text-muted-foreground">· {c.location_text}</span>
                    <span className="text-[10px] uppercase rounded-full bg-accent px-2 py-0.5">{c.language}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{t(`type.${c.pollution_type}` as any)} · {new Date(c.created_at).toLocaleString()}</p>
                  <p className="text-sm mt-2">{c.description}</p>
                  {translations[c.id] && <p className="text-sm mt-2 p-2 rounded-lg bg-accent/50 border border-border italic">EN: {translations[c.id]}</p>}
                </div>
                <div className="flex flex-col gap-2 items-end">
                  <select value={c.status} onChange={(e) => updateStatus(c.id, e.target.value as any)} className="rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium" style={{ color: STATUS_COLOR[c.status] }}>
                    {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}` as any)}</option>)}
                  </select>
                  {c.language !== "en" && (
                    <button onClick={() => translate(c)} disabled={translatingId === c.id} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs hover:bg-accent disabled:opacity-50">
                      {translatingId === c.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Languages className="h-3 w-3" />}
                      {t("admin.translate")}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}
