import type { PostRecord, QuestionInput } from "../engine/types";
import { stableScore } from "../engine/stableScore";

export const POST_STORAGE_KEY = "insultoverflow:posts:v1";

interface CreatePostInput extends QuestionInput {
}

function isPostRecord(value: unknown): value is PostRecord {
  if (!value || typeof value !== "object") return false;
  const post = value as Partial<PostRecord>;
  return typeof post.id === "string"
    && typeof post.title === "string"
    && typeof post.body === "string"
    && typeof post.createdAt === "string"
    && Array.isArray(post.tags);
}

function readPosts() {
  try {
    const stored = localStorage.getItem(POST_STORAGE_KEY);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.filter(isPostRecord) : [];
  } catch {
    return [];
  }
}

function writePosts(posts: PostRecord[]) {
  localStorage.setItem(POST_STORAGE_KEY, JSON.stringify(posts));
}

function createId(title: string) {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now().toString(36)}-${stableScore(title, 100000, 999999)}`;
}

export function createPost(input: CreatePostInput) {
  const id = createId(input.title);
  const post: PostRecord = {
    ...input,
    id,
    createdAt: new Date().toISOString(),
    questionScore: stableScore(`${id}:question`, -20, 5),
    responseScore: stableScore(`${id}:response`, 1, 60),
  };
  writePosts([post, ...readPosts()]);
  return post;
}

export function getPost(id: string) {
  return readPosts().find((post) => post.id === id) ?? null;
}

export function listPosts() {
  return readPosts().sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}
