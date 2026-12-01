import {
  Bold,
  ExternalLink,
  Heading2,
  Link2,
  List,
  ListOrdered,
  Loader2,
  RotateCcw,
  Save,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { RichText } from "@/components/rich-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { formatDateDDMMMYYYY } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import {
  PAGE_LINKS,
  type PageSlug,
  pagesService,
  type SitePageData,
} from "@/modules/pages/pages.service";

const MAX_CONTENT = 60000;

/** Admin → Pages: edit the Terms, Privacy and Support pages shown on the site. */
export default function AdminPagesPage() {
  const { toast } = useToast();
  const [slug, setSlug] = useState<PageSlug>("terms");
  const [saved, setSaved] = useState<SitePageData | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const dirty = !!saved && (title !== saved.title || content !== saved.content);

  const load = useCallback(
    async (target: PageSlug) => {
      setLoading(true);
      try {
        const data = await pagesService.get(target);
        setSaved(data);
        setTitle(data.title);
        setContent(data.content);
      } catch {
        toast({ title: "Error", description: "Failed to load the page.", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    load(slug);
  }, [slug, load]);

  // Warn before closing the tab with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const choosePage = (next: PageSlug) => {
    if (next === slug) return;
    if (dirty && !confirm("You have unsaved changes. Discard them?")) return;
    setSlug(next);
    setTab("edit");
  };

  const save = async () => {
    setBusy(true);
    try {
      const data = await pagesService.save(slug, { title: title.trim(), content: content.trim() });
      setSaved(data);
      setTitle(data.title);
      setContent(data.content);
      toast({ title: "Saved", description: "The page is now live on the website and app." });
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } };
      toast({
        title: "Could not save",
        description: err.response?.data?.message || "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!confirm("Discard all edits and restore the built-in text for this page?")) return;
    setBusy(true);
    try {
      const data = await pagesService.reset(slug);
      setSaved(data);
      setTitle(data.title);
      setContent(data.content);
      toast({ title: "Restored", description: "The built-in text is live again." });
    } catch {
      toast({ title: "Error", description: "Failed to restore.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  /** Wrap the selection (or insert a template) at the cursor. */
  const format = (kind: "h2" | "bold" | "ul" | "ol" | "link") => {
    const el = textareaRef.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end } = el;
    const selected = content.slice(start, end);

    let insert = "";
    let cursorOffset = 0;
    switch (kind) {
      case "bold":
        insert = `**${selected || "bold text"}**`;
        break;
      case "link":
        insert = `[${selected || "link text"}](https://)`;
        break;
      case "h2":
        insert = `\n\n## ${selected || "Heading"}\n\n`;
        break;
      case "ul":
        insert = selected
          ? selected
              .split("\n")
              .map((l) => `- ${l.replace(/^[-*]\s+/, "")}`)
              .join("\n")
          : "\n- Item one\n- Item two\n";
        break;
      case "ol":
        insert = selected
          ? selected
              .split("\n")
              .map((l, i) => `${i + 1}. ${l.replace(/^\d+[.)]\s+/, "")}`)
              .join("\n")
          : "\n1. First\n2. Second\n";
        break;
    }
    const next = content.slice(0, start) + insert + content.slice(end);
    setContent(next);
    cursorOffset = start + insert.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursorOffset, cursorOffset);
    });
  };

  const tooLong = content.length > MAX_CONTENT;
  const canSave = dirty && !busy && !!title.trim() && !!content.trim() && !tooLong;
  const openPath = PAGE_LINKS.find((p) => p.slug === slug)?.path ?? "/";

  const tools = [
    { kind: "h2", label: "Section heading", icon: Heading2 },
    { kind: "bold", label: "Bold", icon: Bold },
    { kind: "ul", label: "Bullet list", icon: List },
    { kind: "ol", label: "Numbered list", icon: ListOrdered },
    { kind: "link", label: "Link", icon: Link2 },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Pages</h1>
        <p className="text-muted-foreground">
          Edit the Terms, Privacy Policy and Support pages. Changes go live on the website and the
          mobile app as soon as you save.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {PAGE_LINKS.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => choosePage(p.slug)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              p.slug === slug
                ? "border-primary bg-accent text-primary"
                : "border-border bg-white text-foreground/80 hover:bg-wash hover:text-foreground"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      {loading || !saved ? (
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <Card className="rounded-xl shadow-sm">
          <div className="space-y-5 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {saved.isDefault
                  ? "Showing the built-in text (not edited yet)."
                  : `Last edited ${formatDateDDMMMYYYY(saved.updatedAt)}.`}
              </span>
              <a
                href={openPath}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                View live page <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="space-y-2">
              <Label htmlFor="page-title">Title</Label>
              <Input
                id="page-title"
                value={title}
                maxLength={120}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="page-content">Content</Label>
                <div className="inline-flex rounded-lg border border-border p-0.5 text-xs font-medium">
                  {(["edit", "preview"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTab(t)}
                      className={cn(
                        "rounded-md px-3 py-1 capitalize transition-colors",
                        tab === t
                          ? "bg-ink text-white"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {tab === "edit" ? (
                <>
                  <div className="flex flex-wrap gap-1 rounded-lg border border-border bg-secondary p-1">
                    {tools.map(({ kind, label, icon: Icon }) => (
                      <Button
                        key={kind}
                        type="button"
                        variant="ghost"
                        size="sm"
                        title={label}
                        aria-label={label}
                        onClick={() => format(kind)}
                        className="h-8 gap-1.5 px-2.5"
                      >
                        <Icon className="h-4 w-4" />
                        <span className="hidden text-xs sm:inline">{label}</span>
                      </Button>
                    ))}
                  </div>
                  <Textarea
                    id="page-content"
                    ref={textareaRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[480px] font-mono text-[13px] leading-6"
                    spellCheck
                  />
                  <p className="text-xs text-muted-foreground">
                    Use <code>## Heading</code>, <code>- bullet</code>, <code>1. numbered</code>,{" "}
                    <code>**bold**</code> and <code>[text](https://link)</code>. Leave a blank line
                    between paragraphs.
                  </p>
                </>
              ) : (
                <div className="min-h-[480px] rounded-lg border border-border bg-white p-6">
                  <h2 className="mb-5 text-2xl font-bold text-foreground">{title}</h2>
                  <RichText content={content} />
                </div>
              )}

              <p
                className={cn(
                  "text-right text-xs",
                  tooLong ? "text-destructive" : "text-muted-foreground"
                )}
              >
                {content.length.toLocaleString()} / {MAX_CONTENT.toLocaleString()} characters
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <Button
                type="button"
                variant="outline"
                onClick={reset}
                disabled={busy || saved.isDefault}
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Restore built-in text
              </Button>
              <div className="flex items-center gap-3">
                {dirty && <span className="text-xs font-medium text-primary">Unsaved changes</span>}
                <Button type="button" onClick={save} disabled={!canSave}>
                  {busy ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Save changes
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
