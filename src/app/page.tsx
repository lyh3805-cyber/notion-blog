import { getPosts, getCategories } from '@/lib/notion';
import PostListClient from '@/components/PostListClient';

export const revalidate = 60;

export default async function HomePage() {
  const [posts, categories] = await Promise.all([
    getPosts().catch(() => []),
    getCategories().catch(() => []),
  ]);

  return (
    <div>
      <div className="mb-10">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">최근 글</h1>
        <p className="text-gray-500">총 {posts.length}개의 글</p>
      </div>
      <PostListClient posts={posts} categories={categories} />
    </div>
  );
}
