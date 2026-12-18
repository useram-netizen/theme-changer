import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CategoryGrid from "@/components/portfolio/CategoryGrid";

export default async function WorkPage() {
  const supabase = createClient();
  const { data: rawCategories } = await supabase
    .from("folders")
    .select("id, name, sort_order")
    .is("parent_id", null)
    .order("sort_order", { ascending: true });

  const categories = await Promise.all(
    (rawCategories ?? []).map(async (cat) => {
      const [{ count: subfolderCount }, { count: fileCount }] = await Promise.all([
        supabase.from("folders").select("*", { count: "exact", head: true }).eq("parent_id", cat.id),
        supabase.from("files").select("*", { count: "exact", head: true }).eq("folder_id", cat.id),
      ]);
      return { ...cat, subfolderCount: subfolderCount ?? 0, fileCount: fileCount ?? 0 };
    })
  );

  return (
    <main
      className="min-h-screen bg-[var(--page-bg)] studio-canvas px-8 pb-24 pt-36"
      style={{ fontFamily: "var(--font-outfit)" }}
    >
      <div className="mx-auto max-w-7xl">
        <Link
          href="/"
          className="mb-10 inline-flex items-center gap-2 text-sm text-[var(--text-subtle)] transition-colors hover:text-[var(--text-primary)]"
        >
          <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 stroke-current">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back home
        </Link>

        <div className="mb-14">
          <p
            className="mb-2 text-xs font-semibold uppercase tracking-[0.18em]"
            style={{ color: "var(--accent-blue-text)" }}
          >
            Portfolio Archive
          </p>
          <h1
            className="font-bold leading-[1.02] tracking-[-0.035em] text-[var(--text-primary)]"
            style={{ fontSize: "clamp(2.75rem, 5.5vw, 4.75rem)" }}
          >
            Our{" "}
            <span
              className="inline-block"
              style={{ color: "var(--accent-blue-text)" }}
            >
              Work
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[var(--text-muted)]">
            Explore our live client systems, automations, and builds organized by category.
          </p>
        </div>

        <CategoryGrid categories={categories ?? []} />
      </div>
    </main>
  );
}
