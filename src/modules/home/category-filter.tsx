import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Briefcase,
  Building,
  CalendarDays,
  Car,
  Coffee,
  Cpu,
  DollarSign,
  Film,
  Gem,
  Hammer,
  HeartPulse,
  Home,
  Megaphone,
  MoreHorizontal,
  Palette,
  Scale,
  Shirt,
  ShoppingBag,
  Sparkles,
  Store,
  Tractor,
  Truck,
  Utensils,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { categoryService } from "@/services/category.service";
import type { Category } from "@/types";

const ICON_MAP: Record<string, LucideIcon> = {
  BookOpen,
  Briefcase,
  Building,
  CalendarDays,
  Car,
  Coffee,
  Cpu,
  DollarSign,
  Film,
  Gem,
  Hammer,
  HeartPulse,
  Home,
  Megaphone,
  MoreHorizontal,
  Palette,
  Scale,
  Shirt,
  ShoppingBag,
  Sparkles,
  Store,
  Tractor,
  Truck,
  Utensils,
};

export function CategoryFilter() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    categoryService
      .getCategories()
      .then(setCategories)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-6">
      <div className="rounded-2xl border border-border bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground sm:text-lg">Popular Categories</h2>
          <button
            type="button"
            onClick={() => navigate("/directory")}
            className="text-xs font-semibold text-primary hover:underline"
          >
            View all →
          </button>
        </div>

        {loading ? (
          <div className="flex gap-3 overflow-hidden">
            {["a", "b", "c", "d", "e", "f", "g", "h"].map((key) => (
              <div
                key={key}
                className="h-[84px] w-[84px] shrink-0 animate-pulse rounded-xl bg-muted md:h-[104px] md:w-[104px]"
              />
            ))}
          </div>
        ) : (
          <div
            ref={scrollRef}
            className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 pt-1 sm:-mx-6 sm:px-6"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {categories.map((cat) => {
              const Icon = ICON_MAP[cat.icon] ?? Store;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate(`/directory?category=${encodeURIComponent(cat.name)}`)}
                  className="group flex h-[84px] w-[84px] shrink-0 snap-start flex-col items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary/60 p-2 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-accent md:h-[104px] md:w-[104px]"
                >
                  <Icon className="h-6 w-6 text-primary md:h-7 md:w-7" />
                  <span className="line-clamp-2 text-center text-[11px] font-medium leading-tight text-foreground/80 group-hover:text-foreground">
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
