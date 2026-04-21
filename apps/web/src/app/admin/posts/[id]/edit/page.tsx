"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

interface EditablePost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  status: "DRAFT" | "PUBLISHED" | "SCHEDULED";
  publishedAt: string | null;
  scheduledAt: string | null;
}

export default function EditPostPage(): JSX.Element {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [post, setPost] = useState<EditablePost | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState("");

  useEffect(() => {
    async function load(): Promise<void> {
      setLoading(true);
      try {
        // We look up by slug endpoint with the slug — but here we have id.
        // Fetch list and match; in a fuller impl we'd add GET /posts/id/:id.
        const res = await fetch(
          `${API_BASE}/api/v1/posts?status=DRAFT&limit=50`,
        );
        const all: { data: EditablePost[] } = await res.json();
        const res2 = await fetch(
          `${API_BASE}/api/v1/posts?status=PUBLISHED&limit=50`,
        );
        const pub: { data: EditablePost[] } = await res2.json();
        const res3 = await fetch(
          `${API_BASE}/api/v1/posts?status=SCHEDULED&limit=50`,
        );
        const sched: { data: EditablePost[] } = await res3.json();

        const found = [...all.data, ...pub.data, ...sched.data].find(
          (p) => p.id === params.id,
        );
        setPost(found ?? null);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [params.id]);

  async function onSave(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (!post) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/posts/${post.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          title: post.title,
          slug: post.slug,
          content: post.content,
          excerpt: post.excerpt ?? undefined,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      setMessage("Saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function publish(): Promise<void> {
    if (!post) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/posts/${post.id}/publish`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      if (!res.ok) throw new Error(await res.text());
      setMessage("Published.");
      router.push("/admin");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Publish failed");
    } finally {
      setSaving(false);
    }
  }

  async function remove(): Promise<void> {
    if (!post || !window.confirm("Delete this post permanently?")) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/posts/${post.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      if (!res.ok) throw new Error(await res.text());
      router.push("/admin");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (!post) {
    return <p className="text-sm text-muted-foreground">Post not found.</p>;
  }

  return (
    <div className="mx-auto max-w-article">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold tracking-tight">Edit post</h2>
        <span className="rounded-sm border border-border px-2 py-0.5 text-xs text-muted-foreground">
          {post.status}
        </span>
      </div>

      <form onSubmit={onSave} className="mt-8 flex flex-col gap-5">
        <input
          value={post.title}
          onChange={(e) => setPost({ ...post, title: e.target.value })}
          className="input text-xl font-semibold"
          required
        />
        <input
          value={post.slug}
          onChange={(e) => setPost({ ...post, slug: e.target.value })}
          className="input font-mono text-sm"
          required
        />
        <textarea
          value={post.excerpt ?? ""}
          onChange={(e) => setPost({ ...post, excerpt: e.target.value })}
          rows={2}
          className="input resize-none"
          placeholder="Excerpt"
        />
        <textarea
          value={post.content}
          onChange={(e) => setPost({ ...post, content: e.target.value })}
          rows={20}
          className="input font-mono text-sm"
          required
        />

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Admin API key
          </span>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="input"
            required
          />
        </label>

        {message ? (
          <p className="rounded border border-border bg-muted px-3 py-2 text-sm">
            {message}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded border border-border bg-card px-4 py-2 text-sm font-medium transition-opacity duration-150 ease-out-smooth hover:opacity-70 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            onClick={publish}
            disabled={saving || post.status === "PUBLISHED"}
            className="rounded border border-border bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity duration-150 ease-out-smooth hover:opacity-80 disabled:opacity-50"
          >
            Publish
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={saving}
            className="ml-auto rounded border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors duration-150 ease-out-smooth hover:text-foreground disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </form>

      <style>{`
        .input {
          width: 100%;
          border-radius: 4px;
          border: 1px solid rgb(var(--border));
          background-color: rgb(var(--card));
          color: rgb(var(--foreground));
          padding: 0.5rem 0.75rem;
          font-size: 0.9375rem;
          transition: border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .input:focus {
          outline: none;
          border-color: rgb(var(--foreground));
        }
      `}</style>
    </div>
  );
}
