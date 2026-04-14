import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Send } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — AirPluse" },
      { name: "description", content: "Get in touch with the AirPluse team. Phone, email, and location details." },
      { property: "og:title", content: "Contact Us — AirPluse" },
      { property: "og:description", content: "Reach out to AirPluse for support or inquiries." },
    ],
  }),
  component: ContactPage,
});

const contactInfo = [
  { icon: Phone, label: "Phone", value: "+91 98765 43210", href: "tel:+919876543210" },
  { icon: Mail, label: "Email", value: "support@airpluse.in", href: "mailto:support@airpluse.in" },
  { icon: MapPin, label: "Location", value: "India", href: undefined },
];

function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-14">
        <h1 className="text-3xl font-bold font-[var(--font-display)] text-foreground sm:text-4xl">Get in Touch</h1>
        <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
          Have questions about air quality or want to report an issue? We're here to help.
        </p>
      </motion.div>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Contact Info */}
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <div className="space-y-6">
            {contactInfo.map((item) => (
              <div key={item.label} className="flex items-start gap-4 rounded-2xl bg-card p-6 shadow-md border border-border">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl gradient-primary">
                  <item.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  {item.href ? (
                    <a href={item.href} className="text-lg font-semibold text-foreground hover:text-primary transition-colors">
                      {item.value}
                    </a>
                  ) : (
                    <p className="text-lg font-semibold text-foreground">{item.value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Contact Form */}
        <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
          {submitted ? (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-card p-12 shadow-md border border-border text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary/20 mb-4">
                <Send className="h-7 w-7 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold font-[var(--font-display)] text-foreground">Message Sent!</h3>
              <p className="mt-2 text-muted-foreground">Thank you for contacting us. We'll get back to you soon.</p>
            </div>
          ) : (
            <form
              className="space-y-5 rounded-2xl bg-card p-8 shadow-md border border-border"
              onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}
            >
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Name</label>
                <input
                  type="text"
                  required
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Message</label>
                <textarea
                  required
                  rows={5}
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                  placeholder="How can we help?"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl gradient-primary py-3.5 font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-[1.02]"
              >
                Send Message
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
}
