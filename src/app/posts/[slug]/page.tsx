import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, Tag } from 'lucide-react';
import { getPost, getPostBlocks, getPosts } from '@/lib/notion';
import NotionBlockRenderer from '@/components/NotionBlockRenderer';
import ReportButton from '@/components/ReportButton';
import type { BlockObjectResponse } from '@notionhq/client/build/src/api-endpoints';
import type { Metadata } from 'next';

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const posts = await getPosts();
    return posts.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return { title: post.title, description: post.description };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [post, blocks] = await Promise.all([getPost(slug), getPostBlocks(slug)]);

  if (!post) notFound();

  const formattedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  return (
    <article>
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        목록으로 돌아가기
      </Link>

      <header className="mb-8 border-b border-gray-200 pb-8">
        {post.category && (
          <Link href={`/category/${encodeURIComponent(post.category)}`}>
            <span className="mb-3 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600 hover:bg-blue-100">
              {post.category}
            </span>
          </Link>
        )}

        <h1 className="mb-4 text-3xl font-bold leading-snug text-gray-900 sm:text-4xl">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
          {formattedDate && (
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {formattedDate}
            </span>
          )}
          {post.tags.length > 0 && (
            <span className="flex flex-wrap items-center gap-1.5">
              <Tag className="h-4 w-4" />
              {post.tags.map((tag) => (
                <span key={tag} className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                  #{tag}
                </span>
              ))}
            </span>
          )}
        </div>
      </header>

      <div className="prose prose-gray max-w-none">
        <NotionBlockRenderer blocks={blocks.filter((b): b is BlockObjectResponse => 'type' in b)} />
      </div>

      <div className="mt-10 flex justify-end border-t border-gray-100 pt-6">
        <ReportButton postId={post.id} postTitle={post.title} />
      </div>
    </article>
  );
}
