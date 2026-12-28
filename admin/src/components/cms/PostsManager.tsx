"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  ImageIcon,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  createAdminWebsitePost,
  deleteAdminWebsitePost,
  resolveAdminServiceImageUrl,
  updateAdminWebsitePost,
  uploadAdminPostImage,
  type WebsitePostPayload,
} from "@/lib/api/cms";
import type { WebsitePostDto } from "@/types/cms";

interface PostsManagerProps {
  posts: WebsitePostDto[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM: WebsitePostPayload = {
  title: "",
  slug: "",
  category: "Updates",
  excerpt: "",
  content: "",
  coverImageUrl: null,
  publishedDate: new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }),
  sortOrder: 0,
  isPublished: true,
};

export function PostsManager({ posts, onRefresh }: PostsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState<WebsitePostPayload>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCreate = () => {
    setEditingId(null);
    setIsCreating(true);
    setForm({
      ...EMPTY_FORM,
      sortOrder: posts.length + 1,
    });
    setFeedback(null);
    setError(null);
  };

  const startEdit = (post: WebsitePostDto) => {
    setIsCreating(false);
    setEditingId(post.id);
    setForm({
      title: post.title,
      slug: post.slug,
      category: post.category,
      excerpt: post.excerpt,
      content: post.content,
      coverImageUrl: post.coverImageUrl,
      publishedDate: post.publishedDate,
      sortOrder: post.sortOrder,
      isPublished: post.isPublished,
    });
    setFeedback(null);
    setError(null);
  };

  const cancelForm = () => {
    setIsCreating(false);
    setEditingId(null);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setFeedback(null);

    try {
      const payload: WebsitePostPayload = {
        ...form,
        slug: form.slug?.trim() || undefined,
        coverImageUrl: form.coverImageUrl?.trim() || null,
      };
      if (isCreating) {
        const res = await createAdminWebsitePost(payload);
        setFeedback(res.message);
        setIsCreating(false);
      } else if (editingId) {
        const res = await updateAdminWebsitePost(editingId, payload);
        setFeedback(res.message);
        setEditingId(null);
      }
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save post.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadImage = async (id: string, file: File) => {
    setUploadingId(id);
    setError(null);
    setFeedback(null);
    try {
      const res = await uploadAdminPostImage(id, file);
      setFeedback(res.message);
      if (editingId === id) {
        setForm((p) => ({ ...p, coverImageUrl: res.post.coverImageUrl }));
      }
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to upload post cover image."
      );
    } finally {
      setUploadingId(null);
    }
  };

  const handleTogglePublish = async (post: WebsitePostDto) => {
    setError(null);
    setFeedback(null);
    try {
      const res = await updateAdminWebsitePost(post.id, {
        isPublished: !post.isPublished,
      });
      setFeedback(res.message);
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update post visibility."
      );
    }
  };

  const handleDelete = async (post: WebsitePostDto) => {
    if (!window.confirm(`Delete post "${post.title}" permanently?`)) {
      return;
    }
    setDeletingId(post.id);
    setError(null);
    setFeedback(null);
    try {
      const res = await deleteAdminWebsitePost(post.id);
      setFeedback(res.message);
      if (editingId === post.id) {
        setEditingId(null);
      }
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete post.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
        <div>
          <h2 className="text-base font-bold text-charcoal">
            Posts &amp; Updates Manager
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Create, edit, publish/unpublish, upload cover images, or delete posts shown on /posts.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={startCreate}
        >
          <Plus className="h-4 w-4" />
          New Post
        </Button>
      </div>

      {error ? (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {feedback ? (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      ) : null}

      {(isCreating || editingId) ? (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="mt-5 space-y-4 rounded-2xl border border-[#00A0E3]/25 bg-accent-soft/30 p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-charcoal">
              {isCreating ? "Create New Post" : "Edit Post"}
            </h3>
            <button
              type="button"
              onClick={cancelForm}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-white hover:text-charcoal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Post Title"
                required
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="e.g. Before arranging international courier services..."
              />
            </div>

            <Input
              label="Category"
              required
              value={form.category}
              onChange={(e) =>
                setForm((p) => ({ ...p, category: e.target.value }))
              }
              placeholder="e.g. International Shipping, Delivery Tips"
            />

            <Input
              label="Published Date"
              required
              value={form.publishedDate}
              onChange={(e) =>
                setForm((p) => ({ ...p, publishedDate: e.target.value }))
              }
              placeholder="e.g. December 28, 2026"
            />

            <Input
              label="URL Slug (leave blank to auto-generate)"
              value={form.slug ?? ""}
              onChange={(e) =>
                setForm((p) => ({ ...p, slug: e.target.value }))
              }
              placeholder="e.g. international-shipping-guide"
            />

            <Input
              label="Display Order"
              type="number"
              min={0}
              max={999}
              value={String(form.sortOrder)}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  sortOrder: Number(e.target.value) || 0,
                }))
              }
            />

            <div className="sm:col-span-2">
              <Input
                label="Cover Image URL (optional, or upload image after saving)"
                value={form.coverImageUrl ?? ""}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    coverImageUrl: e.target.value || null,
                  }))
                }
                placeholder="https://... or /images/..."
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                Short Summary / Excerpt *
              </label>
              <textarea
                rows={2}
                required
                value={form.excerpt}
                onChange={(e) =>
                  setForm((p) => ({ ...p, excerpt: e.target.value }))
                }
                className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
                placeholder="Brief 1-2 line summary shown on the /posts listing card..."
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-charcoal">
                Full Post Content * (separate paragraphs with a blank line)
              </label>
              <textarea
                rows={7}
                required
                value={form.content}
                onChange={(e) =>
                  setForm((p) => ({ ...p, content: e.target.value }))
                }
                className="w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2 text-xs text-charcoal outline-none focus:border-accent"
                placeholder="Write the complete post article here..."
              />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-charcoal">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) =>
                setForm((p) => ({ ...p, isPublished: e.target.checked }))
              }
              className="h-4 w-4 rounded border-border-strong accent-accent"
            />
            Publish immediately on Customer website (/posts)
          </label>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={cancelForm}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSaving}
            >
              <Save className="h-3.5 w-3.5" />
              {isSaving ? "Saving..." : isCreating ? "Create Post" : "Save Post"}
            </Button>
          </div>
        </form>
      ) : null}

      <div className="mt-5 space-y-3">
        {posts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border-subtle p-6 text-center text-xs text-zinc-500">
            No posts yet. Click &quot;New Post&quot; to publish your first update.
          </p>
        ) : (
          posts.map((post) => {
            const imgSrc = resolveAdminServiceImageUrl(post.coverImageUrl);
            return (
              <div
                key={post.id}
                className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-canvas p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 gap-3.5">
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-white">
                    {imgSrc ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={imgSrc}
                        alt={post.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-zinc-300">
                        <ImageIcon className="h-5 w-5" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-[#00A0E3]/25 bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                        {post.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                        <Calendar className="h-3 w-3" />
                        {post.publishedDate}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          post.isPublished
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-zinc-200 text-zinc-600"
                        }`}
                      >
                        {post.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-sm font-bold text-charcoal">
                      {post.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-600">
                      {post.excerpt}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-zinc-400">
                      /posts/{post.slug}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border-subtle bg-white px-2.5 text-xs font-medium text-charcoal hover:border-accent hover:text-accent">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingId === post.id ? "Uploading..." : "Cover"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      disabled={uploadingId === post.id}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleUploadImage(post.id, file);
                        e.target.value = "";
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => void handleTogglePublish(post)}
                    title={post.isPublished ? "Move to Draft" : "Publish"}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-zinc-600 hover:border-charcoal hover:text-charcoal"
                  >
                    {post.isPublished ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => startEdit(post)}
                    title="Edit Post"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-zinc-600 hover:border-accent hover:text-accent"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={deletingId === post.id}
                    onClick={() => void handleDelete(post)}
                    title="Delete Post"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
