import { Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/page-header";
import { extractHeadings, RichText } from "@/components/rich-text";
import { Button } from "@/components/ui/button";
import { formatDateDDMMMYYYY } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import { PAGE_LINKS, type PageSlug, pagesService, type SitePageData } from "./pages.service";

/** Public Terms / Privacy / Support page. The text is edited in Admin → Pages. */
export default function SitePage({ slug }: { slug: PageSlug }) {
  const [page, setPage] = useState<SitePageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setFailed(false);
    pagesService
      .get(slug)
      .then(setPage)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    setPage(null);
    load();
  }, [load]);

  useEffect(() => {
    if (page) document.title = `${page.title} – SKLPS`;
  }, [page]);

  const label = PAGE_LINKS.find((p) => p.slug === slug)?.label ?? "Page";
  const headings = page ? extractHeadings(page.content) : [];

  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        current={page?.title ?? label}
        title={page?.title ?? label}
        description={page ? `Last updated ${formatDateDDMMMYYYY(page.updatedAt)}` : " "}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <nav className="rounded-xl border border-border bg-white p-2">
              {PAGE_LINKS.map((p) => (
                <Link
                  key={p.slug}
                  to={p.path}
                  className={cn(
                    "block rounded-md px-3 py-2 text-sm transition-colors",
                    p.slug === slug
                      ? "bg-accent font-semibold text-primary"
                      : "text-foreground/80 hover:bg-wash hover:text-foreground"
                  )}
                >
                  {p.label}
                </Link>
              ))}
            </nav>

            {headings.length > 2 && (
              <div className="hidden rounded-xl border border-border bg-white p-5 lg:block">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  On this page
                </p>
                <ul className="space-y-2">
                  {headings.map((h) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="block text-sm leading-snug text-foreground/75 transition-colors hover:text-primary"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>

          <main className="min-w-0 max-w-3xl">
            {loading && (
              <div className="flex justify-center py-24">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}

            {failed && !loading && (
              <div className="rounded-xl border border-dashed border-border bg-secondary/50 py-16 text-center">
                <p className="mb-1 font-semibold text-foreground">Could not load this page</p>
                <p className="mb-5 text-sm text-muted-foreground">
                  Please check your connection and try again.
                </p>
                <Button variant="outline" onClick={load}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Try again
                </Button>
              </div>
            )}

            {page && !loading && (
              <article className="rounded-xl border border-border bg-white p-6 sm:p-8">
                <RichText content={page.content} />
              </article>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
