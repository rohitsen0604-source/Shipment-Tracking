"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  FileText,
  Search,
} from "lucide-react";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import {
  resolveServiceImageUrl,
  useWebsiteCms,
} from "@/components/providers/CmsProvider";
import { Card } from "@/components/ui/Card";

export default function PostsPage() {
  const { content, posts, isLoaded } = useWebsiteCms();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(posts.map((p) => p.category).filter(Boolean))
    );
    return ["All", ...unique];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const catMatch =
        selectedCategory === "All" || post.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q)
      );
    });
  }, [posts, query, selectedCategory]);

  return (
    <CustomerLayout>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-1.5 text-xs text-zinc-500"
        >
          <Link href="/" className="hover:text-charcoal">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
          <span className="font-medium text-charcoal">Posts</span>
        </nav>

        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            {content.postsPageEyebrow || "Latest Posts & Updates"}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
            {content.postsPageTitle || "Courier Insights, Updates & Guides"}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-zinc-500">
            {content.postsPageDescription ||
              "Fresh stories, shipping checklists, and service updates straight from Skypost Express."}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? "bg-accent text-white"
                    : "border border-border-subtle bg-white text-zinc-600 hover:border-charcoal hover:text-charcoal"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search posts..."
              className="h-10 w-full rounded-xl border border-border-subtle bg-white pr-3.5 pl-10 text-xs text-charcoal outline-none transition-colors focus:border-accent"
            />
          </div>
        </div>

        {!isLoaded ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-2xl border border-border-subtle bg-white"
              />
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <Card className="mt-10 p-10 text-center">
            <FileText className="mx-auto h-8 w-8 text-zinc-300" />
            <h2 className="mt-3 text-base font-semibold text-charcoal">
              No matching posts found
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Try another keyword or clear your category filter.
            </p>
          </Card>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.map((post) => {
              const coverSrc = resolveServiceImageUrl(post.coverImageUrl);
              return (
                <Card
                  key={post.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border-black/[0.06] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div>
                    {coverSrc ? (
                      <div className="h-44 w-full overflow-hidden border-b border-zinc-100 bg-surface-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={coverSrc}
                          alt={post.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                    ) : null}
                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-semibold text-accent">
                          {post.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-zinc-400">
                          <Calendar className="h-3.5 w-3.5" />
                          {post.publishedDate}
                        </span>
                      </div>

                      <h2 className="mt-3 text-base font-bold leading-snug text-charcoal transition-colors group-hover:text-accent">
                        <Link href={`/posts/${post.slug}`}>{post.title}</Link>
                      </h2>

                      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-zinc-500">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-zinc-100 px-6 py-4">
                    <Link
                      href={`/posts/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-hover"
                    >
                      Read full post
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
