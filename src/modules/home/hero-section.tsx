import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Briefcase, MessageCircle, Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

const POPULAR = ["Food & Beverage", "IT Services", "Health", "Real Estate", "Finance"];

const HIGHLIGHTS = [
  { icon: BadgeCheck, title: "Community verified", desc: "Every listing is reviewed" },
  { icon: MessageCircle, title: "Direct contact", desc: "Call or WhatsApp the owner" },
  { icon: Briefcase, title: "Job listings", desc: "Hire from within the samaj" },
];

export function HeroSection() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/directory${query ? `?search=${encodeURIComponent(query)}` : ""}`);
  };

  return (
    <section className="bg-secondary border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          {/* ── Left: copy + search ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <div className="flex items-center gap-3 mb-6">
              <span className="h-px w-8 bg-primary" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                SKLPS Business Directory
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.1] tracking-tight text-foreground">
              Find and support businesses run by our <span className="text-primary">samaj</span>
            </h1>

            <p className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground">
              Browse community-run businesses, reach the owners directly, and discover job openings
              across the Shree Kutch Leva Patel Samaj network.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-9 flex max-w-xl items-center rounded-xl border border-border bg-white p-1.5 shadow-sm focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/15"
            >
              <div className="flex flex-1 items-center gap-3 px-3">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by business, category or city"
                  className="w-full bg-transparent py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <Button type="submit" className="h-11 shrink-0 gap-1.5 rounded-lg px-5 font-semibold">
                Search <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">Popular:</span>
              {POPULAR.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => navigate(`/directory?category=${encodeURIComponent(cat)}`)}
                  className="rounded-full border border-border bg-white px-3 py-1.5 text-xs text-foreground/80 transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {cat}
                </button>
              ))}
            </div>
          </motion.div>

          {/* ── Right: emblem + highlights ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
            className="relative mx-auto w-full max-w-md lg:max-w-none"
          >
            <div className="overflow-hidden rounded-2xl border border-border bg-white p-2 shadow-sm">
              <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-[#14397f]">
                <img
                  src="/images/home/samaj.jpg"
                  alt="Shree Kutch Leva Patel Samaj emblem"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            <ul className="relative z-10 -mt-8 mx-4 divide-y divide-border rounded-xl border border-border bg-white shadow-md">
              {HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
                <li key={title} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{title}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
