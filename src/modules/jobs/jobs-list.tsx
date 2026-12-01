import { ArrowRight, Briefcase, Building2, Clock, Loader2, MapPin, TrendingUp } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FilterGroup,
  FilterPanel,
  OptionList,
  ResultsBar,
  SearchBar,
} from "@/components/listing-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateDDMMMYYYY } from "@/lib/date-utils";
import type { Job } from "@/types";
import { type JobListFilters, jobsService } from "./jobs.service";

// Fills the available width: as many equal columns as fit, each at least 280px.
const JOBS_GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-5";

const PAGE_SIZE = 6;

const CATEGORIES = [
  "Agriculture",
  "Art & Design",
  "Automotive",
  "Beauty & Care",
  "Construction",
  "Diamond",
  "Education",
  "Event Planning",
  "Finance",
  "Food & Beverage",
  "Health",
  "Hospitality",
  "IT Services",
  "Legal Services",
  "Manufacturing",
  "Marketing",
  "Media",
  "Real Estate",
  "Retail",
  "Textile",
  "Trading",
  "Transportation",
  "Professional",
  "Other",
];

const COUNTRIES = ["Sri Lanka", "India", "UAE", "Saudi Arabia", "Qatar", "Oman", "Kenya", "Other"];

function JobCardSkeleton() {
  return (
    <div className="animate-pulse space-y-3 rounded-xl border border-border bg-white p-5">
      <div className="h-4 w-24 rounded bg-muted" />
      <div className="h-5 w-3/4 rounded bg-muted" />
      <div className="h-4 w-1/2 rounded bg-muted" />
      <div className="h-3.5 w-2/3 rounded bg-muted" />
      <div className="h-3.5 w-1/2 rounded bg-muted" />
      <div className="h-9 w-full rounded bg-muted" />
    </div>
  );
}

export function JobsList() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("");

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filters: JobListFilters = {
    ...(search && { search }),
    ...(category && { category }),
    ...(country && { country }),
  };

  const fetchInitial = useCallback(async (f: JobListFilters) => {
    setLoading(true);
    setPage(1);
    try {
      const res = await jobsService.list(1, PAGE_SIZE, f);
      setJobs(res.data);
      setTotal(res.total);
    } catch {
      setJobs([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce search input → update `search` state
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setSearch(searchInput), 420);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchInput]);

  // Re-fetch when any filter changes
  useEffect(() => {
    fetchInitial({
      ...(search && { search }),
      ...(category && { category }),
      ...(country && { country }),
    });
  }, [search, category, country, fetchInitial]);

  const handleLoadMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const res = await jobsService.list(nextPage, PAGE_SIZE, filters);
      setJobs((prev) => [...prev, ...res.data]);
      setPage(nextPage);
    } catch {
      // swallow
    } finally {
      setLoadingMore(false);
    }
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setCategory("");
    setCountry("");
  };

  const hasMore = jobs.length < total;
  const activeCount = (category ? 1 : 0) + (country ? 1 : 0);
  const hasActiveFilters = !!(searchInput || category || country);

  const chips = [
    ...(category ? [{ label: category, onRemove: () => setCategory("") }] : []),
    ...(country ? [{ label: country, onRemove: () => setCountry("") }] : []),
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
      <FilterPanel activeCount={activeCount} onClear={clearFilters}>
        <FilterGroup label="Category">
          <OptionList
            options={CATEGORIES}
            value={category}
            onChange={setCategory}
            allLabel="All categories"
          />
        </FilterGroup>
        <FilterGroup label="Country">
          <OptionList
            options={COUNTRIES}
            value={country}
            onChange={setCountry}
            allLabel="All countries"
          />
        </FilterGroup>
      </FilterPanel>

      <div className="min-w-0">
        <SearchBar
          value={searchInput}
          onChange={(v) => {
            setSearchInput(v);
            if (!v) setSearch("");
          }}
          placeholder="Search job title or company…"
        />

        <div className="mb-5 mt-4 flex flex-wrap items-center justify-between gap-2">
          <ResultsBar loading={loading} total={total} noun="job" chips={chips} />
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="hidden text-xs font-medium text-muted-foreground hover:text-foreground sm:block"
            >
              Reset
            </button>
          )}
        </div>

        {loading ? (
          <div className={JOBS_GRID}>
            {Array.from({ length: PAGE_SIZE }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
              <JobCardSkeleton key={i} />
            ))}
          </div>
        ) : jobs.length > 0 ? (
          <>
            <div className={JOBS_GRID}>
              {jobs.map((job) => (
                <Link
                  key={job._id}
                  to={`/jobs/${job._id}`}
                  className="group flex h-full flex-col rounded-xl border border-border bg-white p-5 transition-colors hover:border-primary/40"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <Badge variant="outline" className="truncate text-[10px] font-semibold">
                      {job.category}
                    </Badge>
                    {job.createdAt && (
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {formatDateDDMMMYYYY(job.createdAt)}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                    {job.jobTitle}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Building2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{job.companyName}</span>
                  </p>

                  <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="truncate">
                        {job.city}, {job.country}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-primary" />
                      {job.jobType}
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-3.5 w-3.5 shrink-0 text-primary" />
                      {job.experienceRequired}
                    </div>
                  </div>

                  {(job.accommodation || job.visaSupport) && (
                    <div className="mb-4 mt-3 flex flex-wrap gap-1.5">
                      {job.accommodation && (
                        <Badge variant="secondary" className="text-[10px]">
                          Accommodation
                        </Badge>
                      )}
                      {job.visaSupport && (
                        <Badge variant="secondary" className="text-[10px]">
                          Visa Support
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
                    <span className="truncate text-sm font-semibold text-foreground">
                      {job.salaryRange ?? "Salary not listed"}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary">
                      View
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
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
                    `Load more (${total - jobs.length} remaining)`
                  )}
                </Button>
                <p className="text-xs text-muted-foreground">
                  Showing {jobs.length} of {total} jobs
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-secondary/50 py-20 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent">
              <Briefcase className="h-6 w-6 text-primary" />
            </div>
            <p className="mb-1 text-base font-semibold text-foreground">No jobs found</p>
            <p className="mb-6 max-w-xs text-sm text-muted-foreground">
              Try adjusting your search or filters to find what you are looking for.
            </p>
            <Button variant="outline" onClick={clearFilters} className="rounded-lg px-6">
              Clear all filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
