'use client';

import { useState, useMemo } from 'react';
import type { Post } from '@/lib/notion';
import PostCard from './PostCard';
import SearchInput from './SearchInput';
import CategoryTabs from './CategoryTabs';

interface PostListClientProps {
  posts: Post[];
  categories: string[];
  initialCategory?: string;
}

export default function PostListClient({
  posts,
  categories,
  initialCategory = '',
}: PostListClientProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const filtered = useMemo(() => {
    return posts.filter((post) => {
      const matchesCategory = !selectedCategory || post.category === selectedCategory;
      const q = query.toLowerCase();
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [posts, query, selectedCategory]);

  return (
    <div className="space-y-6">
      <SearchInput value={query} onChange={setQuery} />
      <CategoryTabs
        categories={categories}
        selected={selectedCategory}
        onSelect={setSelectedCategory}
      />

      {filtered.length === 0 ? (
        <p className="py-16 text-center text-gray-400">검색 결과가 없습니다.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
