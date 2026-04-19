import Link from 'next/link';
import type { Post } from '@/lib/notion';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const formattedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  return (
    <Link href={`/posts/${post.slug}`}>
      <article className="group h-full rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:border-blue-300 hover:shadow-md">
        <div className="mb-3 flex items-center gap-2">
          {post.category && (
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">
              {post.category}
            </span>
          )}
          {formattedDate && <span className="text-xs text-gray-400">{formattedDate}</span>}
        </div>

        <h2 className="mb-2 text-lg font-bold text-gray-900 transition-colors group-hover:text-blue-600 line-clamp-2">
          {post.title}
        </h2>

        {post.description && (
          <p className="mb-4 text-sm text-gray-500 line-clamp-2">{post.description}</p>
        )}

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </article>
    </Link>
  );
}
