import api from "@/services/api-client";
import { API_ENDPOINTS } from "@/services/api-endpoints";

export type PageSlug = "terms" | "privacy" | "support";

export interface SitePageData {
  slug: PageSlug;
  title: string;
  content: string;
  updatedAt: string;
  /** True until an admin edits the page (built-in text is being served). */
  isDefault: boolean;
}

export type SitePageSummary = Omit<SitePageData, "content">;

export const PAGE_LINKS: { slug: PageSlug; label: string; path: string }[] = [
  { slug: "terms", label: "Terms and Conditions", path: "/terms" },
  { slug: "privacy", label: "Privacy Policy", path: "/privacy" },
  { slug: "support", label: "Support", path: "/support" },
];

export const pagesService = {
  list: () => api.get<SitePageSummary[]>(API_ENDPOINTS.PAGES).then((r) => r.data),

  get: (slug: PageSlug) =>
    api.get<SitePageData>(API_ENDPOINTS.PAGE_BY_SLUG(slug)).then((r) => r.data),

  // Admin only (the api client attaches the admin token).
  save: (slug: PageSlug, data: { title: string; content: string }) =>
    api.put<SitePageData>(API_ENDPOINTS.PAGE_BY_SLUG(slug), data).then((r) => r.data),

  reset: (slug: PageSlug) =>
    api.delete<SitePageData>(API_ENDPOINTS.PAGE_BY_SLUG(slug)).then((r) => r.data),
};
