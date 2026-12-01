import { ArrowRight, Briefcase, Building2, HeartPulse, Home, LifeBuoy, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BusinessCard } from "@/modules/business/business-card";
import { LISTING_FEE_LABEL } from "@/modules/business/payment.service";
import type { Business } from "@/types";
import { CategoryFilter } from "./category-filter";
import { HeroSection } from "./hero-section";
import { homeService } from "./home.service";

const TILES = [
  {
    title: "Directory",
    sub: "Browse all",
    to: "/directory",
    icon: Building2,
    tone: "bg-blue-50 text-blue-600",
  },
  {
    title: "Jobs",
    sub: "Find or post",
    to: "/jobs",
    icon: Briefcase,
    tone: "bg-amber-50 text-amber-600",
  },
  {
    title: "Real Estate",
    sub: "Agents & homes",
    to: "/directory?category=Real%20Estate",
    icon: Home,
    tone: "bg-indigo-50 text-indigo-600",
  },
  {
    title: "Health",
    sub: "Doctors, clinics",
    to: "/directory?category=Health",
    icon: HeartPulse,
    tone: "bg-emerald-50 text-emerald-600",
  },
];

export default function HomePage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    homeService
      .getBusinesses()
      .then(setBusinesses)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col bg-secondary/50">
      <HeroSection />

      {/* List your business + quick tiles */}
      <section className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="relative flex min-h-[92px] items-center justify-between gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-accent via-white to-accent px-4 py-5 md:block md:min-h-0 md:p-8">
            <div className="relative z-10 min-w-0 flex-1 md:max-w-[70%] md:flex-none">
              <p className="text-xs font-bold uppercase tracking-wider text-primary">Featured</p>
              <h2 className="mt-0.5 text-base font-extrabold text-foreground md:mt-1 md:text-2xl">
                List Your Business
              </h2>
              <p className="mt-1 hidden text-sm text-muted-foreground md:block">
                Get discovered by community customers every day. One-time {LISTING_FEE_LABEL} fee.
              </p>
              <Link to="/add-business" className="md:mt-4 md:inline-block">
                <Button className="mt-2 h-10 px-4 md:mt-0">
                  Get Started <ArrowRight className="ml-1 hidden h-4 w-4 md:block" />
                </Button>
              </Link>
            </div>
            <Building2 className="pointer-events-none absolute -bottom-3 -right-2 h-20 w-20 text-primary/15 md:-bottom-4 md:-right-4 md:h-40 md:w-40" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {TILES.map(({ title, sub, to, icon: Icon, tone }) => (
              <Link
                key={title}
                to={to}
                className="group flex items-center gap-3 rounded-2xl border border-border bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-sm sm:p-4"
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-foreground">{title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{sub}</span>
                </span>
                <ArrowRight className="hidden h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 sm:block" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured businesses */}
      <section className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground sm:text-lg">Featured Businesses</h2>
            <Link to="/directory" className="text-sm font-medium text-primary hover:underline">
              Browse all
            </Link>
          </div>

          {loading ? (
            <div className="flex gap-4 overflow-hidden">
              {["a", "b", "c", "d"].map((key) => (
                <div
                  key={key}
                  className="h-64 w-[300px] shrink-0 animate-pulse rounded-xl bg-muted"
                />
              ))}
            </div>
          ) : businesses.length > 0 ? (
            <div
              className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 pt-1 sm:-mx-6 sm:px-6"
              style={{ scrollbarWidth: "none" }}
            >
              {businesses.slice(0, 12).map((business, i) => (
                <div
                  key={business._id}
                  className="flex w-[calc(100%-20px)] max-w-[300px] shrink-0 snap-start flex-col md:w-[300px] md:max-w-none [&>*]:flex-1"
                >
                  <BusinessCard business={business} index={i} />
                </div>
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No businesses added yet. Be the first!
            </p>
          )}
        </div>
      </section>

      {/* Popular categories */}
      <CategoryFilter />

      {/* Own a business? */}
      <section className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-white p-5 sm:flex-row sm:p-6 sm:items-center">
          <div>
            <h2 className="text-lg font-extrabold text-foreground">Own a business?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Get listed in the SKLPS directory for a one-time {LISTING_FEE_LABEL} fee and reach
              customers across the samaj.
            </p>
          </div>
          <Link to="/add-business" className="shrink-0">
            <Button className="h-10 gap-1.5 px-5 font-semibold">
              <Plus className="h-4 w-4" />
              Add Your Business
            </Button>
          </Link>
        </div>
      </section>

      {/* Need help? */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-10 pt-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-foreground sm:text-lg">
              Need help? Talk to us
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Questions about listing your business, payment or jobs? We are here to help.
            </p>
          </div>
          <Link to="/support" className="shrink-0">
            <Button variant="outline" className="h-10 gap-1.5 px-5">
              <LifeBuoy className="h-4 w-4" />
              Contact Support
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
