import { Client } from "@notionhq/client";
import type {
  PageObjectResponse,
  BlockObjectResponse,
  PartialBlockObjectResponse,
} from "@notionhq/client/build/src/api-endpoints";

export const notion = new Client({ auth: process.env.NOTION_API_KEY });

const DATABASE_ID = process.env.NOTION_DATABASE_ID!;
const REPORTS_DATABASE_ID = process.env.NOTION_REPORTS_DATABASE_ID!;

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

function extractEmail(page: PageObjectResponse, key: string): string {
  const prop = page.properties[key];
  if (prop?.type === "email") {
    return prop.email ?? "";
  }
  return "";
}

export type ReportStatus = "대기중" | "검토중" | "처리완료" | "기각";
export const REPORT_REASONS = [
  "스팸",
  "욕설/혐오표현",
  "저작권침해",
  "잘못된정보",
  "기타",
] as const;

export interface Report {
  id: string;
  postId: string;
  postTitle: string;
  reason: string;
  status: ReportStatus;
  reporterEmail: string;
  adminNote: string;
  reportedAt: string;
}

export async function createReport(data: {
  postId: string;
  postTitle: string;
  reason: string;
  reporterEmail?: string;
}): Promise<void> {
  await notion.pages.create({
    parent: { database_id: REPORTS_DATABASE_ID },
    properties: {
      Title: {
        title: [{ text: { content: `신고: ${data.postTitle}` } }],
      },
      "Post ID": { rich_text: [{ text: { content: data.postId } }] },
      "Post Title": { rich_text: [{ text: { content: data.postTitle } }] },
      Reason: { select: { name: data.reason } },
      Status: { select: { name: "대기중" } },
      ...(data.reporterEmail
        ? { "Reporter Email": { email: data.reporterEmail } }
        : {}),
    },
  });
}

export async function getReports(): Promise<Report[]> {
  const response = await notion.databases.query({
    database_id: REPORTS_DATABASE_ID,
    sorts: [{ timestamp: "created_time", direction: "descending" }],
  });

  return (response.results as PageObjectResponse[]).map((page) => ({
    id: page.id,
    postId: extractText(page, "Post ID"),
    postTitle: extractText(page, "Post Title"),
    reason: extractSelect(page, "Reason"),
    status: (extractSelect(page, "Status") || "대기중") as ReportStatus,
    reporterEmail: extractEmail(page, "Reporter Email"),
    adminNote: extractText(page, "Admin Note"),
    reportedAt: page.created_time,
  }));
}

export async function updateReport(
  id: string,
  data: { status: string; adminNote?: string },
): Promise<void> {
  await notion.pages.update({
    page_id: id,
    properties: {
      Status: { select: { name: data.status } },
      ...(data.adminNote !== undefined
        ? {
            "Admin Note": {
              rich_text: [{ text: { content: data.adminNote } }],
            },
          }
        : {}),
    },
  });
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
