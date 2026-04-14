import { Link } from "@tanstack/react-router";
import { Wind, Mail, Phone, MapPin } from "lucide-react";

const CURRENT_YEAR = 2026;

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Wind className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold font-[var(--font-display)] text-gradient">AirPluse</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              Feel the Pulse of the Air. Real-time air quality monitoring and public health awareness platform.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-3">Quick Links</h3>
            <div className="flex flex-col gap-2">
              <Link to="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">Home</Link>
              <Link to="/dashboard" className="text-sm text-muted-foreground hover:text-primary transition-colors">Dashboard</Link>
              <Link to="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">Contact</Link>
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-3">Contact</h3>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Phone className="h-4 w-4" />{" +91 98765 43210"}</div>
              <div className="flex items-center gap-2"><Mail className="h-4 w-4" />{" support@airpluse.in"}</div>
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4" />{" India"}</div>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          &copy; {CURRENT_YEAR} AirPluse. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
