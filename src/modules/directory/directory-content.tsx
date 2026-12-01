import { LayoutGrid, Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  FilterGroup,
  FilterPanel,
  OptionList,
  ResultsBar,
  SearchBar,
} from "@/components/listing-filters";
import { Button } from "@/components/ui/button";
import { BusinessCard } from "@/modules/business/business-card";
import type { Business } from "@/types";
import { directoryService } from "./directory.service";

const PAGE_SIZE = 6;

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white animate-pulse">
      <div className="bg-muted" style={{ aspectRatio: "16/9" }} />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-muted rounded w-3/4" />
        <div className="h-3 bg-muted rounded w-1/2" />
        <div className="h-3 bg-muted rounded w-full" />
        <div className="h-3 bg-muted rounded w-5/6" />
        <div className="h-8 bg-muted rounded mt-4" />
      </div>
    </div>
  );
}

export function DirectoryContent() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const categoryFromUrl = searchParams.get("category") ?? "";
  const cityFromUrl = searchParams.get("city") ?? "";
  const searchFromUrl = searchParams.get("search") ?? "";

  const [searchTerm, setSearchTerm] = useState(searchFromUrl);
  const [debouncedSearch, setDebouncedSearch] = useState(searchFromUrl);
  const [categoryFilter, setCategoryFilter] = useState(categoryFromUrl);
  const [cityFilter, setCityFilter] = useState(cityFromUrl);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [filterOptions, setFilterOptions] = useState<{ categories: string[]; cities: string[] }>({
    categories: [],
    cities: [],
  });

  const buildFilters = useCallback(
    () => ({
      ...(categoryFilter && { category: categoryFilter }),
      ...(cityFilter && { city: cityFilter }),
      ...(debouncedSearch.trim() && { search: debouncedSearch.trim() }),
    }),
    [categoryFilter, cityFilter, debouncedSearch]
  );

  // Initial / filter-change fetch — resets list
  const fetchInitial = useCallback(async () => {
    setLoading(true);
    setPage(1);
    try {
      const data = await directoryService.getBusinesses(1, PAGE_SIZE, buildFilters());
      setBusinesses(data.data);
      setTotal(data.total);
    } catch {
      setBusinesses([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [buildFilters]);

  useEffect(() => {
    fetchInitial();
  }, [fetchInitial]);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 420);
    return () => clearTimeout(t);
  }, [searchTerm]);

  // Sync URL params on first load
  useEffect(() => {
    setSearchTerm(searchFromUrl);
    setDebouncedSearch(searchFromUrl);
    setCategoryFilter(categoryFromUrl);
    setCityFilter(cityFromUrl);
  }, [categoryFromUrl, cityFromUrl, searchFromUrl]);

  useEffect(() => {
    directoryService
      .getMetaFilters()
      .then(setFilterOptions)
      .catch(() => {});
  }, []);

  const updateUrl = (category: string, city: string, search: string) => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (city) params.set("city", city);
    if (search.trim()) params.set("search", search.trim());
    navigate(params.toString() ? `/directory?${params}` : "/directory");
  };

  const handleCategoryChange = (value: string) => {
    setCategoryFilter(value);
    updateUrl(value, cityFilter, searchTerm);
  };

  const handleCityChange = (value: string) => {
    setCityFilter(value);
    updateUrl(categoryFilter, value, searchTerm);
  };

  const handleLoadMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const data = await directoryService.getBusinesses(nextPage, PAGE_SIZE, buildFilters());
      setBusinesses((prev) => [...prev, ...data.data]);
      setPage(nextPage);
    } catch {
      // swallow
    } finally {
      setLoadingMore(false);
    }
  };

  const clearAll = () => {
    setSearchTerm("");
    setCategoryFilter("");
    setCityFilter("");
    navigate("/directory");
  };

  const categories = [
    ...new Set([...filterOptions.categories, categoryFilter].filter(Boolean)),
  ].sort();
  const cities = [...new Set([...filterOptions.cities, cityFilter].filter(Boolean))].sort();
  const activeCount = (categoryFilter ? 1 : 0) + (cityFilter ? 1 : 0);
  const hasActiveFilters = !!(searchTerm || categoryFilter || cityFilter);
  const hasMore = businesses.length < total;

  const chips = [
    ...(categoryFilter
      ? [{ label: categoryFilter, onRemove: () => handleCategoryChange("") }]
      : []),
    ...(cityFilter ? [{ label: cityFilter, onRemove: () => handleCityChange("") }] : []),
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
      <FilterPanel activeCount={activeCount} onClear={clearAll}>
        <FilterGroup label="Category">
          <OptionList
            options={categories}
            value={categoryFilter}
            onChange={handleCategoryChange}
            allLabel="All categories"
          />
        </FilterGroup>
        <FilterGroup label="City">
          <OptionList
            options={cities}
            value={cityFilter}
            onChange={handleCityChange}
            allLabel="All cities"
          />
        </FilterGroup>
      </FilterPanel>

      <div className="min-w-0">
        <SearchBar
          value={searchTerm}
          onChange={(v) => {
            setSearchTerm(v);
            if (!v) updateUrl(categoryFilter, cityFilter, "");
          }}
          onEnter={() => updateUrl(categoryFilter, cityFilter, searchTerm)}
          placeholder="Search businesses, categories, or keywords…"
        />

        <div className="mb-5 mt-4 flex flex-wrap items-center justify-between gap-2">
          <ResultsBar
            loading={loading}
            total={total}
            noun="business"
            plural="businesses"
            chips={chips}
          />
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="hidden text-xs font-medium text-muted-foreground hover:text-foreground sm:block"
            >
              Reset
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : businesses.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {businesses.map((business, i) => (
                <BusinessCard key={business._id} business={business} index={i} />
              ))}
            </div>

            {hasMore && (
              <div className="mt-10 flex flex-col items-center gap-2">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="rounded-lg px-10 font-semibold"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
                    </>
                  ) : (
                    `Load more (${total - businesses.length} remaining)`
                  )}
                </Button>
                <p className="text-xs text-muted-foreground">
                  Showing {businesses.length} of {total} businesses
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-secondary/50 py-20 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent">
              <LayoutGrid className="h-6 w-6 text-primary" />
            </div>
            <p className="mb-1 text-base font-semibold text-foreground">No businesses found</p>
            <p className="mb-6 max-w-xs text-sm text-muted-foreground">
              Try adjusting your search or filters to find what you are looking for.
            </p>
            <Button variant="outline" onClick={clearAll} className="rounded-lg px-6">
              Clear all filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
