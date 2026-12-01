import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { Business } from "@/types";
import { businessService } from "./business.service";
import { PhotoGallery } from "./photo-gallery";

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value?: string | null;
}) {
  if (!value) return null;
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <p className="mt-0.5 break-words text-sm text-foreground">{value}</p>
      </div>
    </div>
  );
}

function SectionTitle({
  icon: Icon,
  children,
}: {
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <h2 className="mb-5 flex items-center gap-2.5 text-lg font-semibold text-foreground">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-primary">
        <Icon className="h-4 w-4" />
      </span>
      {children}
    </h2>
  );
}

export default function BusinessDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!id) return;
    businessService
      .getById(id)
      .then(setBusiness)
      .catch(() => navigate("/directory", { replace: true }))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!business) return null;

  const showPlaceholder = !business.logoUrl || imgError;

  return (
    <div className="min-h-screen bg-white">
      {/* ── Header ── */}
      <div className="border-b border-border bg-secondary">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <nav className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link to="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/directory" className="transition-colors hover:text-foreground">
              Directory
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="truncate font-medium text-foreground">{business.businessName}</span>
          </nav>

          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-border bg-white sm:h-32 sm:w-32">
              {showPlaceholder ? (
                <div className="flex h-full w-full items-center justify-center bg-accent">
                  <span className="text-5xl font-bold uppercase text-primary/50">
                    {business.businessName.charAt(0)}
                  </span>
                </div>
              ) : (
                <img
                  src={business.logoUrl}
                  alt={business.businessName}
                  className="h-full w-full object-cover"
                  onError={() => setImgError(true)}
                />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-ink px-2.5 py-1 text-[11px] font-semibold text-white">
                  {business.category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <BadgeCheck className="h-3.5 w-3.5 text-primary" />
                  Verified listing
                </span>
              </div>

              <h1 className="mb-3 text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                {business.businessName}
              </h1>

              <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" /> {business.name}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> {business.city}
                  {business.nativePlace ? `, ${business.nativePlace}` : ""}
                </span>
                {business.yearsInBusiness && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> {business.yearsInBusiness} years in business
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left: main content */}
          <div className="space-y-6 lg:col-span-2">
            {business.photos && business.photos.length > 0 && (
              <PhotoGallery photos={business.photos} title={business.businessName} />
            )}

            <section className="rounded-xl border border-border bg-white p-6 sm:p-8">
              <SectionTitle icon={Building2}>About {business.businessName}</SectionTitle>
              <p className="whitespace-pre-wrap text-sm leading-7 text-muted-foreground">
                {business.description || "No description provided."}
              </p>
            </section>

            <section className="rounded-xl border border-border bg-white p-6 sm:p-8">
              <SectionTitle icon={MapPin}>Business Details</SectionTitle>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <InfoRow icon={MapPin} label="Address" value={business.address} />
                <InfoRow
                  icon={MapPin}
                  label="Location"
                  value={
                    [business.city, business.state, business.country].filter(Boolean).join(", ") ||
                    null
                  }
                />
                <InfoRow icon={MapPin} label="Postal Code" value={business.postalCode} />
                <InfoRow icon={Globe} label="Website" value={business.website} />
                <InfoRow icon={Globe} label="Social Media" value={business.socialMediaUrl} />
                <InfoRow icon={Building2} label="Business Type" value={business.businessType} />
                <InfoRow icon={User} label="Employees" value={business.employeeCount} />
                <InfoRow icon={MapPin} label="Native Place" value={business.nativePlace} />
                <InfoRow
                  icon={Calendar}
                  label="Years in Business"
                  value={business.yearsInBusiness ? `${business.yearsInBusiness} years` : null}
                />
                <InfoRow
                  icon={BadgeCheck}
                  label="Tax ID / Registration No."
                  value={business.registrationNumber}
                />
                <InfoRow icon={User} label="Reference" value={business.referenceName} />
              </div>
              {business.website && (
                <div className="mt-6 border-t border-border pt-5">
                  <a
                    href={business.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-wash"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Visit Website
                  </a>
                </div>
              )}
            </section>
          </div>

          {/* Right: contact */}
          <div className="lg:col-span-1">
            <div className="space-y-4 lg:sticky lg:top-28">
              <div className="rounded-xl border border-border bg-white p-6">
                <h3 className="mb-5 text-base font-semibold text-foreground">Contact Business</h3>
                <div className="space-y-3">
                  <a
                    href={`tel:${business.mobile}`}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
                  >
                    <Phone className="h-4 w-4" />
                    Call Now
                  </a>
                  {business.whatsapp && (
                    <a
                      href={`https://wa.me/${business.whatsapp.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1FA855] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#188a45]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                  )}
                  {business.email && (
                    <a
                      href={`mailto:${business.email}`}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-white py-3 text-sm font-semibold text-foreground transition-colors hover:bg-wash"
                    >
                      <Mail className="h-4 w-4" />
                      Send Email
                    </a>
                  )}
                </div>
              </div>

              <Link
                to="/directory"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-white py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-wash hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Directory
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
