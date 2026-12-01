import type { ReactNode } from "react";
import { Link } from "react-router-dom";

/**
 * Renders the small Markdown subset used by the editable site pages:
 *   ## Heading   ### Sub-heading   - bullet   1. numbered   **bold**   [text](url)
 * Blank lines separate paragraphs. Everything is rendered as React elements
 * (never as raw HTML), and links are limited to safe schemes.
 *
 * Keep in sync with the Flutter renderer in mobile/lib/widgets/rich_text.dart.
 */

type Block = { type: "h2" | "h3" | "p"; text: string } | { type: "ul" | "ol"; items: string[] };

export const slugifyHeading = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { type: "ul" | "ol"; items: string[] } | null = null;

  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: "p", text: paragraph.join(" ") });
    paragraph = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };

  for (const raw of source.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trim();
    const bullet = line.match(/^[-*]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);

    if (!line) {
      flushParagraph();
      flushList();
    } else if (line.startsWith("### ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h3", text: line.slice(4).trim() });
    } else if (line.startsWith("## ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h2", text: line.slice(3).trim() });
    } else if (line.startsWith("# ")) {
      // The page title is shown separately, so treat a leading H1 as a section.
      flushParagraph();
      flushList();
      blocks.push({ type: "h2", text: line.slice(2).trim() });
    } else if (bullet || numbered) {
      flushParagraph();
      const type = bullet ? "ul" : "ol";
      if (list && list.type !== type) flushList();
      if (!list) list = { type, items: [] };
      list.items.push((bullet ?? numbered)?.[1] ?? "");
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushList();
  return blocks;
}

/** Section headings, used for the "On this page" list. */
export function extractHeadings(source: string): { id: string; text: string }[] {
  return parseBlocks(source)
    .filter((b): b is { type: "h2"; text: string } => b.type === "h2")
    .map((b) => ({ id: slugifyHeading(b.text), text: b.text }));
}

const SAFE_EXTERNAL = /^(https?:|mailto:|tel:)/i;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) {
      return (
        <strong key={key} className="font-semibold text-foreground">
          {bold[1]}
        </strong>
      );
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, label, href] = link;
      const cls = "font-medium text-primary underline-offset-2 hover:underline";
      if (href.startsWith("/")) {
        return (
          <Link key={key} to={href} className={cls}>
            {label}
          </Link>
        );
      }
      if (SAFE_EXTERNAL.test(href)) {
        return (
          <a key={key} href={href} target="_blank" rel="noreferrer noopener" className={cls}>
            {label}
          </a>
        );
      }
      return label; // unsafe scheme (e.g. javascript:): show the text only
    }
    return part;
  });
}

export function RichText({ content }: { content: string }) {
  const blocks = parseBlocks(content);

  return (
    <div className="space-y-4 text-[15px] leading-7 text-muted-foreground">
      {blocks.map((b, i) => {
        const key = `b${i}`;
        switch (b.type) {
          case "h2":
            return (
              <h2
                key={key}
                id={slugifyHeading(b.text)}
                className="scroll-mt-28 pt-4 text-xl font-semibold text-foreground"
              >
                {b.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={key} className="pt-2 text-base font-semibold text-foreground">
                {b.text}
              </h3>
            );
          case "ul":
            return (
              <ul key={key} className="list-disc space-y-1.5 pl-5 marker:text-primary">
                {b.items.map((item, j) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static content, never reordered
                  <li key={`${key}-${j}`}>{renderInline(item, `${key}-${j}`)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={key} className="list-decimal space-y-1.5 pl-5 marker:text-primary">
                {b.items.map((item, j) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static content, never reordered
                  <li key={`${key}-${j}`}>{renderInline(item, `${key}-${j}`)}</li>
                ))}
              </ol>
            );
          default:
            return <p key={key}>{renderInline(b.text, key)}</p>;
        }
      })}
    </div>
  );
}
