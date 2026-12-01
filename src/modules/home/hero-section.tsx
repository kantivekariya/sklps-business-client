import { MapPin, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { directoryService } from "@/modules/directory/directory.service";

export function HeroSection() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [cities, setCities] = useState<string[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    directoryService
      .getMetaFilters()
      .then((meta) => setCities(meta.cities))
      .catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (city) params.set("city", city);
    const qs = params.toString();
    navigate(`/directory${qs ? `?${qs}` : ""}`);
  };

  return (
    <section className="border-b border-border bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <h1 className="text-xl font-extrabold text-foreground sm:text-2xl">
          Search <span className="text-primary">SKLPS Samaj</span> businesses near you
        </h1>

        <form onSubmit={handleSearch} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="flex h-12 w-full items-center gap-2 rounded-md border border-border bg-white px-3 sm:w-52">
            <MapPin className="h-4 w-4 shrink-0 text-primary" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="Select city"
              className="w-full bg-transparent text-sm text-foreground focus:outline-none"
            >
              <option value="">All cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex h-12 flex-1 items-center gap-2 rounded-md border border-border bg-white px-3 transition-all focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by business, category or service"
              className="h-11 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <Button type="submit" size="sm" className="h-9 shrink-0 px-4">
              Search
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
