import type { PostSummary } from "@/lib/types";
import { PostCard } from "./PostCard";

interface PostListProps {
  posts: PostSummary[];
  emptyMessage?: string;
}

export function PostList({
  posts,
  emptyMessage = "No posts yet.",
}: PostListProps): JSX.Element {
  if (posts.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="flex flex-col">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
