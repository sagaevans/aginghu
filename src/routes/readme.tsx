import { createFileRoute } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Footer } from "@/components/Footer";
import { readmeMarkdown } from "@/content/readme";

export const Route = createFileRoute("/readme")({
  head: () => ({
    meta: [
      { title: "README – Rekap Pengelompokan Hutang (RE & KR)" },
      {
        name: "description",
        content:
          "Panduan lengkap Rekap Pengelompokan Hutang: format file SAP, aturan penggabungan RE/KR, dan isi file unduhan.",
      },
      { property: "og:title", content: "README – Rekap Pengelompokan Hutang (RE & KR)" },
      {
        property: "og:description",
        content: "Panduan lengkap aturan pemrosesan rekap hutang tarikan SAP.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReadmePage,
});

function ReadmePage() {
  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <main className="mx-auto max-w-[800px]">
        <h1 className="mb-8 text-2xl font-bold tracking-tight text-foreground">
          README – Rekap Pengelompokan Hutang (RE &amp; KR)
        </h1>
        <article className="readme-prose">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{readmeMarkdown}</ReactMarkdown>
        </article>
        <Footer />
      </main>
    </div>
  );
}
