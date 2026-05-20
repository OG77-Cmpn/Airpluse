import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, MapPin, Plus, Clock, AlertCircle, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { Database } from "@/integrations/supabase/types";

type Complaint = Database["public"]["Tables"]["complaints"]["Row"];

export const Route = createFileRoute("/my-complaints")({
  head: () => ({
    meta: [
      { title: "My Complaints — AirPluse" },
      { name: "description", content: "Track the status of pollution complaints you've submitted." },
    ],
  }),
  component: MyComplaintsPage,
});

const statusConfig = {
  pending: { icon: Clock, color: "text-amber-600 bg-amber-50 border-amber-200" },
  under_review: { icon: AlertCircle, color: "text-blue-600 bg-blue-50 border-blue-200" },
  resolved: { icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
};

function MyComplaintsPage() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [items, setItems] = useState<Complaint[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data } = await supabase.from("complaints").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      setItems(data || []);
      setFetching(false);
    };
    load();
    const channel = supabase
      .channel(`my-complaints-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "complaints", filter: `user_id=eq.${user.id}` }, load)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <h1 className="text-3xl font-bold font-[var(--font-display)]">{t("myComplaints.title")}</h1>
          <p className="text-muted-foreground mt-1">{items.length} {items.length === 1 ? "complaint" : "complaints"} submitted</p>
        </motion.div>
        <Link to="/report" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-secondary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow hover:opacity-90">
          <Plus className="h-4 w-4" /> {t("nav.report")}
        </Link>
      </div>

      <div className="mt-8 space-y-4">
        {fetching ? (
          <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <p className="text-muted-foreground">{t("myComplaints.empty")}</p>
            <Link to="/report" className="inline-flex items-center gap-2 mt-4 rounded-xl bg-gradient-to-r from-primary to-secondary px-4 py-2 text-sm font-semibold text-primary-foreground"><Plus className="h-4 w-4" /> Report Now</Link>
          </div>
        ) : (
          items.map((c, i) => {
            const cfg = statusConfig[c.status];
            const Icon = cfg.icon;
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-2xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" />
                      <span className="truncate">{c.location_text}</span>
                    </div>
                    <h3 className="mt-1 font-semibold">{t(`type.${c.pollution_type}` as any)}</h3>
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-3">{c.description}</p>
                    <p className="text-xs text-muted-foreground mt-2">{new Date(c.created_at).toLocaleString()}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${cfg.color}`}>
                    <Icon className="h-3.5 w-3.5" />
                    {t(`status.${c.status}` as any)}
                  </span>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
