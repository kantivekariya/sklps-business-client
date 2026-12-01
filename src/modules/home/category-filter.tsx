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
    <section className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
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
                className="h-[110px] w-[92px] shrink-0 animate-pulse rounded-xl bg-muted sm:w-[104px]"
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
                  className="group flex w-[92px] shrink-0 snap-start flex-col items-center gap-2 rounded-xl border border-border bg-white px-2 py-3 transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-sm sm:w-[104px]"
                >
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-full sm:h-12 sm:w-12"
                    style={{ backgroundColor: `${cat.color}1f`, color: cat.color }}
                  >
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </span>
                  <span className="line-clamp-2 min-h-[2lh] text-center text-xs font-medium leading-tight text-foreground">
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
