import type {
  PostRecord,
  QuestionInput,
  VoteState,
  Answer,
} from "../engine/types";
import { questionScore } from "../engine/questionScore";
import { stableScore } from "../engine/stableScore";
import { analyzeQuestion } from "../engine/analyzeQuestion";
import { generateAnswers } from "../generator/generateAnswers";

export const POST_STORAGE_KEY = "insultoverflow:posts:v1";

interface CreatePostInput extends QuestionInput {
  answers: Answer[];
}

function isPostRecord(value: unknown): value is PostRecord {
  if (!value || typeof value !== "object") return false;
  const post = value as Partial<PostRecord>;
  return (
    typeof post.id === "string" &&
    typeof post.title === "string" &&
    typeof post.body === "string" &&
    typeof post.createdAt === "string" &&
    Array.isArray(post.tags)
  );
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

export function createAnswer(input: QuestionInput): Answer[] {
  const answer: Answer = {
    id: createId(input.title),
    author: "insultoverflow",
    persona: "genuinely-helpful",
    body: "No response has been generated yet.",
    createdAt: new Date().toISOString(),
    score: 0,
  };
  return [answer];
}

export function createPost(input: QuestionInput) {
  const id = createId(input.title);
  const createdAt = new Date().toISOString();
  const analysis = analyzeQuestion(input);
  const answers = generateAnswers(input, analysis, id, createdAt);

  const post: PostRecord = {
    ...input,
    id,
    createdAt,
    answers,
    questionScore: questionScore(analysis),
    userQuestionVote: 0,
    userAnswerVotes: {},
  };

  writePosts([post, ...readPosts()]);
  return post;
}

export function getPost(id: string) {
  return readPosts().find((post) => post.id === id) ?? null;
}

export function listPosts() {
  return readPosts().sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );
}

// Get the user's vote state for a question or answer.
export function getVoteState(
  postId: string,
  type: "question" | "answer",
  answerId?: string,
): VoteState {
  const post = getPost(postId);
  if (!post) return 0;

  if (type === "question") {
    return post.userQuestionVote ?? 0;
  }

  if (type === "answer" && answerId) {
    return post.userAnswerVotes?.[answerId] ?? 0;
  }

  return 0;
}

// Set the user's vote state for a question or answer.
export function setVoteState(
  postId: string,
  type: "question" | "answer",
  newVote: VoteState,
  answerId?: string,
): void {
  const posts = readPosts();
  const post = posts.find((p) => p.id === postId);

  if (!post) return;

  if (type === "question") {
    post.userQuestionVote = newVote;
  } else if (type === "answer" && answerId) {
    post.userAnswerVotes = post.userAnswerVotes ?? {};
    post.userAnswerVotes[answerId] = newVote;
  }

  writePosts(posts);
}
