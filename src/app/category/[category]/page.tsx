import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getPostsByCategory, getCategories } from '@/lib/notion';
import PostCard from '@/components/PostCard';
import type { Metadata } from 'next';

export const revalidate = 60;

interface Props {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  try {
    const categories = await getCategories();
    return categories.map((c) => ({ category: encodeURIComponent(c) }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const decoded = decodeURIComponent(category);
  return { title: `${decoded} 글 목록` };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const decoded = decodeURIComponent(category);
  const posts = await getPostsByCategory(decoded).catch(() => []);

  if (posts.length === 0) notFound();

  return (
    <div>
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        전체 목록
      </Link>

      <div className="mb-10">
        <div className="mb-2 flex items-center gap-3">
          <h1 className="text-3xl font-bold text-gray-900">{decoded}</h1>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600">
            {posts.length}개
          </span>
        </div>
        <p className="text-gray-500">{decoded} 카테고리의 글 목록</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
