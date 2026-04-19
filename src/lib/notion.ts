import { Client } from "@notionhq/client";
import type {
  PageObjectResponse,
  BlockObjectResponse,
  PartialBlockObjectResponse,
} from "@notionhq/client/build/src/api-endpoints";

export const notion = new Client({ auth: process.env.NOTION_API_KEY });

const DATABASE_ID = process.env.NOTION_DATABASE_ID!;

export interface Post {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  publishedAt: string;
}

function extractTitle(page: PageObjectResponse): string {
  const title = page.properties["Title"];
  if (title?.type === "title") {
    return title.title.map((t) => t.plain_text).join("");
  }
  return "제목 없음";
}

function extractText(page: PageObjectResponse, key: string): string {
  const prop = page.properties[key];
  if (prop?.type === "rich_text") {
    return prop.rich_text.map((t) => t.plain_text).join("");
  }
  return "";
}

function extractSelect(page: PageObjectResponse, key: string): string {
  const prop = page.properties[key];
  if (prop?.type === "select") {
    return prop.select?.name ?? "";
  }
  return "";
}

function extractMultiSelect(page: PageObjectResponse, key: string): string[] {
  const prop = page.properties[key];
  if (prop?.type === "multi_select") {
    return prop.multi_select.map((s) => s.name);
  }
  return [];
}

function extractDate(page: PageObjectResponse, key: string): string {
  const prop = page.properties[key];
  if (prop?.type === "date") {
    return prop.date?.start ?? "";
  }
  return "";
}

export async function getPosts(): Promise<Post[]> {
  const response = await notion.databases.query({
    database_id: DATABASE_ID,
    filter: {
      property: "Status",
      select: { equals: "발행됨" },
    },
    sorts: [{ property: "Published", direction: "descending" }],
  });

  return (response.results as PageObjectResponse[]).map((page) => ({
    id: page.id,
    slug: page.id.replace(/-/g, ""),
    title: extractTitle(page),
    description: extractText(page, "Description"),
    category: extractSelect(page, "Category"),
    tags: extractMultiSelect(page, "Tags"),
    publishedAt: extractDate(page, "Published"),
  }));
}

export async function getPostsByCategory(category: string): Promise<Post[]> {
  const response = await notion.databases.query({
    database_id: DATABASE_ID,
    filter: {
      and: [
        { property: "Status", select: { equals: "발행됨" } },
        { property: "Category", select: { equals: category } },
      ],
    },
    sorts: [{ property: "Published", direction: "descending" }],
  });

  return (response.results as PageObjectResponse[]).map((page) => ({
    id: page.id,
    slug: page.id.replace(/-/g, ""),
    title: extractTitle(page),
    description: extractText(page, "Description"),
    category: extractSelect(page, "Category"),
    tags: extractMultiSelect(page, "Tags"),
    publishedAt: extractDate(page, "Published"),
  }));
}

export async function getPost(slug: string): Promise<Post | null> {
  const pageId = slug.replace(
    /(.{8})(.{4})(.{4})(.{4})(.{12})/,
    "$1-$2-$3-$4-$5",
  );

  try {
    const page = (await notion.pages.retrieve({
      page_id: pageId,
    })) as PageObjectResponse;
    return {
      id: page.id,
      slug,
      title: extractTitle(page),
      description: extractText(page, "Description"),
      category: extractSelect(page, "Category"),
      tags: extractMultiSelect(page, "Tags"),
      publishedAt: extractDate(page, "Published"),
    };
  } catch {
    return null;
  }
}

export async function getPostBlocks(
  slug: string,
): Promise<(BlockObjectResponse | PartialBlockObjectResponse)[]> {
  const pageId = slug.replace(
    /(.{8})(.{4})(.{4})(.{4})(.{12})/,
    "$1-$2-$3-$4-$5",
  );
  const response = await notion.blocks.children.list({ block_id: pageId });
  return response.results;
}

export async function getCategories(): Promise<string[]> {
  const posts = await getPosts();
  const set = new Set(posts.map((p) => p.category).filter(Boolean));
  return Array.from(set).sort();
}
