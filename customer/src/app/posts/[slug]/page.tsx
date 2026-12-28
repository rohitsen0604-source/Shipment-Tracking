"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Phone,
  Search,
} from "lucide-react";
import { CustomerLayout } from "@/components/layouts/CustomerLayout";
import {
  resolveServiceImageUrl,
  useWebsiteCms,
} from "@/components/providers/CmsProvider";
import { useCustomerCompany } from "@/components/providers/CompanyProvider";
import { Card } from "@/components/ui/Card";
import { frontendEnv } from "@/config/env";
import type { WebsitePostDto } from "@/types/cms";

export default function PostDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const { posts, isLoaded } = useWebsiteCms();
  const company = useCustomerCompany();

  const [fetchedPost, setFetchedPost] = useState<WebsitePostDto | null>(null);
  const [notFound, setNotFound] = useState(false);

  const cachedPost = posts.find((p) => p.slug === slug) ?? null;
  const post = cachedPost ?? fetchedPost;

  useEffect(() => {
    if (!slug || cachedPost) return;
    let active = true;
    fetch(
      `${frontendEnv.apiBaseUrl}/public/cms/posts/${encodeURIComponent(slug)}`,
      { cache: "no-store" }
    )
      .then(async (res) => {
        if (!res.ok) throw new Error("Not found");
        const json = await res.json();
        if (active && json?.data?.post) {
          setFetchedPost(json.data.post as WebsitePostDto);
        } else if (active) {
          setNotFound(true);
        }
      })
      .catch(() => {
        if (active && isLoaded) setNotFound(true);
      });
    return () => {
      active = false;
    };
  }, [cachedPost, isLoaded, slug]);

  const coverSrc = resolveServiceImageUrl(post?.coverImageUrl);
  const paragraphs = (post?.content ?? "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <CustomerLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500"
        >
          <Link href="/" className="hover:text-charcoal">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
          <Link href="/posts" className="hover:text-charcoal">
            Posts
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
          <span className="truncate font-medium text-charcoal">
            {post ? post.title : "Post Details"}
          </span>
        </nav>

        {!post && !notFound ? (
          <div className="h-72 animate-pulse rounded-2xl border border-border-subtle bg-white" />
        ) : notFound || !post ? (
          <Card className="p-10 text-center">
            <h1 className="text-xl font-bold text-charcoal">
              Post Not Found
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              This post may have been removed or unpublished.
            </p>
            <Link
              href="/posts"
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to All Posts
            </Link>
          </Card>
        ) : (
          <article>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-full bg-accent-soft px-3 py-1 font-semibold text-accent">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-zinc-500">
                <Calendar className="h-3.5 w-3.5" />
                Published · {post.publishedDate}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-charcoal sm:text-4xl">
              {post.title}
            </h1>

            {coverSrc ? (
              <div className="mt-6 overflow-hidden rounded-2xl border border-black/[0.06] bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverSrc}
                  alt={post.title}
                  className="max-h-[420px] w-full object-cover"
                />
              </div>
            ) : null}

            <Card className="mt-8 rounded-2xl border-black/[0.06] bg-white p-6 sm:p-9">
              <div className="space-y-4 text-sm leading-relaxed text-zinc-700 sm:text-base">
                {paragraphs.map((para, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {para}
                  </p>
                ))}
              </div>
            </Card>

            <Card className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border-black/[0.06] bg-white p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-bold text-charcoal">
                  Need help with a shipment?
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Track your consignment live or speak with our dispatch desk.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/track"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  <Search className="h-3.5 w-3.5" />
                  Track Shipment
                </Link>
                {company.supportPhone ? (
                  <a
                    href={`tel:${company.supportPhone.replace(/[^+\d]/g, "")}`}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border-subtle bg-canvas px-4 text-xs font-semibold text-charcoal hover:border-charcoal"
                  >
                    <Phone className="h-3.5 w-3.5 text-accent" />
                    Call Us
                  </a>
                ) : null}
              </div>
            </Card>

            <div className="mt-6">
              <Link
                href="/posts"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-charcoal"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Latest Posts
              </Link>
            </div>
          </article>
        )}
      </div>
    </CustomerLayout>
  );
}
