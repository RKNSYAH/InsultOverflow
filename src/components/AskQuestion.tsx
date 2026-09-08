import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent, ReactNode, RefObject } from "react";
import { Link, useNavigate } from "react-router";
import type { QuestionDraft, QuestionType } from "../engine/types";
import { createPost } from "../repository/postRepository";
import PostBody from "./PostBody";

const DRAFT_STORAGE_KEY = "insultoverflow:draft:v1";
const TITLE_MIN = 15;
const TITLE_MAX = 150;
const BODY_MIN = 220;

const emptyDraft: QuestionDraft = {
  type: "howto",
  title: "",
  body: "",
  tags: [],
  tagInput: "",
};

const types: Array<{ value: QuestionType; label: string }> = [
  { value: "howto", label: "How-to / Troubleshooting" },
  { value: "tooling", label: "Tooling recommendation" },
  { value: "practices", label: "Best practices" },
  { value: "general", label: "General advice / other" },
];

type FieldName = "type" | "title" | "body" | "tags";
type Errors = Partial<Record<FieldName, string>>;

function loadDraft(): QuestionDraft {
  try {
    const stored = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!stored) return emptyDraft;
    const parsed = JSON.parse(stored) as Partial<QuestionDraft>;
    return {
      type: types.some((type) => type.value === parsed.type) ? parsed.type as QuestionType : "howto",
      title: typeof parsed.title === "string" ? parsed.title.slice(0, TITLE_MAX) : "",
      body: typeof parsed.body === "string" ? parsed.body : "",
      tags: Array.isArray(parsed.tags) ? parsed.tags.filter((tag): tag is string => typeof tag === "string").slice(0, 5) : [],
      tagInput: typeof parsed.tagInput === "string" ? parsed.tagInput : "",
    };
  } catch {
    return emptyDraft;
  }
}

function normalizeTag(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9+#.-]/g, "");
}

function mergeTags(tags: string[], raw: string) {
  const next = [...tags];
  for (const part of raw.split(",")) {
    const tag = normalizeTag(part);
    if (tag && !next.includes(tag) && next.length < 5) next.push(tag);
  }
  return next;
}

function validate(draft: QuestionDraft): Errors {
  const errors: Errors = {};
  if (!draft.type) errors.type = "Choose a question type.";
  const titleLength = draft.title.trim().length;
  if (titleLength < TITLE_MIN) errors.title = `Enter at least ${TITLE_MIN} characters; you currently have ${titleLength}.`;
  if (draft.title.length > TITLE_MAX) errors.title = `Keep the title under ${TITLE_MAX} characters.`;
  const bodyLength = draft.body.trim().length;
  if (bodyLength < BODY_MIN) errors.body = `Enter at least ${BODY_MIN} characters; you currently have ${bodyLength}.`;
  if (draft.tags.length === 0) errors.tags = "Add at least one tag.";
  return errors;
}

interface ToolButtonProps {
  label: string;
  children: ReactNode;
  onClick: () => void;
}

function ToolButton({ label, children, onClick }: ToolButtonProps) {
  return <button type="button" className="inline-flex min-h-8 min-w-8 cursor-pointer items-center justify-center rounded-[3px] border-0 bg-transparent px-1.75 py-1.25 text-[15px] font-bold text-ink-secondary hover:bg-surface-soft hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary max-sm:min-h-10 max-sm:min-w-10" aria-label={label} title={label} onClick={onClick}>{children}</button>;
}

const guidanceSections = [
  {
    title: "Summarize the problem",
    bullets: ["Include details about your goal", "Describe expected and actual results", "Include exact error messages"],
  },
  {
    title: "Describe what you’ve tried",
    bullets: ["Explain what you already attempted", "Mention relevant documentation you read", "Do not write only “it doesn’t work”"],
  },
  {
    title: "Show some code",
    bullets: ["Include a minimal reproducible example", "Remove unrelated code", "Format code using the editor toolbar"],
  },
];

function QuestionGuidance() {
  const [openSection, setOpenSection] = useState(0);

  return (
    <aside className="min-w-0 bg-surface-muted [box-shadow:50vw_0_0_50vw_var(--color-surface-muted)] max-[980px]:[box-shadow:24px_0_0_var(--color-surface-muted),-24px_0_0_var(--color-surface-muted)]" aria-labelledby="draft-guidance-title">
      <div className="px-7.5 pt-25.25 pb-12.5 text-sm leading-[1.45] max-[980px]:px-0 max-[980px]:pt-7.5 max-[980px]:pb-10.5">
        <h2 className="mb-4 font-header text-[17px] font-bold text-ink-strong" id="draft-guidance-title">Draft your question</h2>
        <p className="m-0 text-ink">Give the system enough context to determine exactly how badly you deserve the response.</p>
        <div className="mt-6 [&_sect  ion+section]:mt-0.5">
          {guidanceSections.map((section, index) => {
            const isOpen = openSection === index;
            const contentId = `guidance-section-${index}`;
            return (
              <section key={section.title}>
                <button className="flex min-h-11.5 w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent px-0.75 py-2 text-left text-sm font-bold text-ink-strong active:border-2 rounded-sm active:border-black hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary max-sm:min-h-11" type="button" aria-expanded={isOpen} aria-controls={contentId} onClick={() => setOpenSection(isOpen ? -1 : index)}>
                  <span><span className="mr-1.75 text-lg font-bold text-primary">{index + 1}.</span> {section.title}</span>
                  <span className={`size-2.5 shrink-0 border-r-3 border-b-3 border-ink transition-transform duration-120 ${isOpen ? "-translate-x-0.5 -translate-y-0.5 rotate-225" : "rotate-45"}`} aria-hidden="true" />
                </button>
                <div id={contentId} hidden={!isOpen}>
                  <ul className="mr-0 mb-3 ml-14 list-disc pl-4 [&_li]:mb-2">{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                </div>
              </section>
            );
          })}
        </div>
        <section className="mt-7" aria-labelledby="helpful-links-title">
          <h2 className="mb-3.25 font-header text-[17px] font-bold text-ink-strong" id="helpful-links-title">Helpful links</h2>
          <ul className="[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-primary-hover [&_li+li]:mt-2.5">
            <li><Link to="/help/how-to-ask">How to ask a tolerable question</Link></li>
            <li><Link to="/help/formatting">Formatting help</Link></li>
            <li><Link to="/help/duplicates">Why your question was probably marked duplicate</Link></li>
          </ul>
        </section>
      </div>
    </aside>
  );
}

export default function AskQuestion() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<QuestionDraft>(loadDraft);
  const [errors, setErrors] = useState<Errors>({});
  const [titleFocused, setTitleFocused] = useState(false);
  const [preview, setPreview] = useState(false);
  const [showEditorHelp, setShowEditorHelp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const tagsRef = useRef<HTMLInputElement>(null);
  const typeRef = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    try {
      const hasContent = draft.title !== "" || draft.body !== "" || draft.tags.length > 0 || draft.tagInput !== "";
      if (hasContent) localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      else localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Draft autosave is optional; submission reports persistence failures separately.
    }
  }, [draft]);

  function updateDraft<K extends keyof QuestionDraft>(field: K, value: QuestionDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
    if (field in errors) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validateField(field: FieldName, nextDraft = draft) {
    const message = validate(nextDraft)[field];
    setErrors((current) => ({ ...current, [field]: message }));
  }

  function replaceSelection(before: string, after = before, placeholder = "text") {
    const textarea = bodyRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = draft.body.slice(start, end) || placeholder;
    const replacement = `${before}${selected}${after}`;
    updateDraft("body", `${draft.body.slice(0, start)}${replacement}${draft.body.slice(end)}`);
    setPreview(false);
    const selectionStart = start + before.length;
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(selectionStart, selectionStart + selected.length);
    });
  }

  function prefixLines(prefix: string, ordered = false) {
    const textarea = bodyRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const lineStart = draft.body.lastIndexOf("\n", start - 1) + 1;
    const selected = draft.body.slice(lineStart, end) || "list item";
    const replacement = selected.split("\n").map((line, index) => `${ordered ? `${index + 1}. ` : prefix}${line}`).join("\n");
    updateDraft("body", `${draft.body.slice(0, lineStart)}${replacement}${draft.body.slice(end)}`);
    setPreview(false);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(lineStart, lineStart + replacement.length);
    });
  }

  function addTags(raw = draft.tagInput) {
    const tags = mergeTags(draft.tags, raw);
    setDraft((current) => ({ ...current, tags, tagInput: "" }));
    setErrors((current) => ({ ...current, tags: undefined }));
  }

  function handleTagKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTags();
    }
  }

  function removeTag(tag: string) {
    updateDraft("tags", draft.tags.filter((item) => item !== tag));
    requestAnimationFrame(() => tagsRef.current?.focus());
  }

  function focusFirstInvalid(nextErrors: Errors) {
    const refs: Record<FieldName, RefObject<HTMLElement | null>> = {
      type: typeRef,
      title: titleRef,
      body: bodyRef,
      tags: tagsRef,
    };
    const first = (["type", "title", "body", "tags"] as FieldName[]).find((field) => nextErrors[field]);
    if (first) {
      if (first === "body") setPreview(false);
      requestAnimationFrame(() => {
        refs[first].current?.focus();
        refs[first].current?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const finalizedDraft = { ...draft, tags: mergeTags(draft.tags, draft.tagInput), tagInput: "" };
    setDraft(finalizedDraft);
    const nextErrors = validate(finalizedDraft);
    setErrors(nextErrors);
    setSubmitError("");
    if (Object.keys(nextErrors).length > 0) {
      focusFirstInvalid(nextErrors);
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 0));
    try {
      const input = {
        type: finalizedDraft.type,
        title: finalizedDraft.title.trim(),
        body: finalizedDraft.body.trim(),
        tags: finalizedDraft.tags,
      };
      const post = createPost(input);
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      navigate(`/questions/${post.id}`);
    } catch {
      setSubmitError("The post could not be saved in this browser. Check that local storage is available and try again.");
      setIsSubmitting(false);
    }
  }

  function discardDraft() {
    if (!window.confirm("Discard this draft? This cannot be undone.")) return;
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    setDraft(emptyDraft);
    setErrors({});
    setSubmitError("");
    setPreview(false);
    requestAnimationFrame(() => titleRef.current?.focus());
  }

  return (
    <main className="min-h-[calc(100vh-57px)] bg-surface font-sans text-ink">
      <div className="mx-24 px-28 grid min-h-[calc(100vh-57px)] max-w-322.5 grid-cols-[minmax(0,890px)_360px] gap-7.5 min-[1351px]:mx-auto max-[980px]:grid-cols-1 max-[980px]:gap-0 max-sm:mx-20">
        <section className="min-w-0 pt-8.5 pb-12 max-[980px]:pb-9 max-sm:pt-6" aria-labelledby="ask-question-title">
          <div className="mb-8 flex items-center justify-between gap-6 max-sm:mb-6 max-sm:items-start">
            <h1 className="m-0 font-header text-2xl leading-[1.2] font-bold text-ink-strong max-sm:text-[27px]" id="ask-question-title">Ask question</h1>
            <p className="mt-2.25 mr-4.5 mb-0 whitespace-nowrap text-[13px] text-ink max-sm:mr-0 max-sm:text-xs">Required fields <span className="text-danger" aria-hidden="true">*</span></p>
          </div>

          <form className="flex flex-col gap-7 max-sm:gap-6" noValidate onSubmit={handleSubmit}>
            <div>
              <label className="mb-0.75 block text-[15px] leading-[1.3] font-semibold text-ink" htmlFor="question-type">Type<span className="text-danger" aria-hidden="true">*</span></label>
              <select className={`block min-h-10.5 w-full cursor-pointer rounded-sm border bg-surface px-2.75 py-2 text-sm text-ink-strong focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none ${errors.type ? "border-danger-border" : "border-border-input"}`} ref={typeRef} id="question-type" required value={draft.type} aria-describedby={errors.type ? "type-error" : undefined} aria-invalid={Boolean(errors.type)} onChange={(event) => updateDraft("type", event.target.value as QuestionType)} onBlur={() => validateField("type")}>
                {types.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
              </select>
              {errors.type && <p className="mt-1.75 flex items-center gap-1.5 text-xs text-danger" id="type-error" role="alert"><span className="inline-flex size-4 items-center justify-center rounded-full border border-current text-[10px] font-bold" aria-hidden="true">!</span>{errors.type}</p>}
            </div>

            <div>
              <label className="mb-0.75 block text-[15px] leading-[1.3] font-semibold text-ink" htmlFor="question-title">Title<span className="text-danger" aria-hidden="true">*</span></label>
              <div className="flex items-baseline justify-between gap-3">
                <p className="mb-1.75 text-xs leading-[1.4] text-ink-muted" id="title-helper">Be specific and imagine you're asking a question to another person. Min 15 characters.</p>
                {titleFocused && <span className="mb-1.75 shrink-0 text-xs leading-[1.4] text-ink-muted tabular-nums" id="title-count">{draft.title.length}/{TITLE_MAX}</span>}
              </div>
              <input className={`block min-h-10.5 w-full rounded-sm border bg-surface px-2.75 py-2 text-sm text-ink-strong focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none ${errors.title ? "border-danger-border" : "border-border-input"}`} ref={titleRef} id="question-title" type="text" required minLength={TITLE_MIN} maxLength={TITLE_MAX} value={draft.title} aria-describedby={`title-helper${titleFocused ? " title-count" : ""}${errors.title ? " title-error" : ""}`} aria-invalid={Boolean(errors.title)} onFocus={() => setTitleFocused(true)} onBlur={() => { setTitleFocused(false); validateField("title"); }} onChange={(event) => updateDraft("title", event.target.value)} />
              {errors.title && <p className="mt-1.75 flex items-center gap-1.5 text-xs text-danger" id="title-error" role="alert"><span className="inline-flex size-4 items-center justify-center rounded-full border border-current text-[10px] font-bold" aria-hidden="true">!</span>{errors.title}</p>}
            </div>

            <div>
              <label className="mb-0.75 block text-[15px] leading-[1.3] font-semibold text-ink" htmlFor="question-body">Body<span className="text-danger" aria-hidden="true">*</span></label>
              <div className="flex items-baseline justify-between gap-3">
                <p className="mb-1.75 text-xs leading-[1.4] text-ink-muted" id="body-helper">Include all the information someone would need to answer your question. Min 220 characters.</p>
                <span className="mb-1.75 shrink-0 text-xs leading-[1.4] text-ink-muted tabular-nums" id="body-count">{draft.body.trim().length}</span>
              </div>
              <div className={`overflow-hidden rounded-sm border bg-surface focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15 ${errors.body ? "border-danger-border" : "border-border-input"}`}>
                <div className="flex min-h-12 items-center gap-0.5 border-b border-border-light bg-surface px-2.5 py-1.25 max-sm:flex-wrap max-sm:px-1.25" role="toolbar" aria-label="Markdown formatting">
                  <select className="inline-flex min-h-8 w-12 cursor-pointer appearance-auto items-center rounded-[3px] border-0 bg-transparent px-1 py-1.25 text-left text-[15px] font-bold text-ink-secondary hover:bg-surface-soft hover:text-ink-strong focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary max-sm:min-h-10 max-sm:min-w-10" aria-label="Text style" title="Text style" defaultValue="" onChange={(event) => { if (event.target.value) replaceSelection(event.target.value, "", "Heading"); event.target.value = ""; }}>
                    <option value="">Aa</option>
                    <option value="## ">Heading</option>
                    <option value="### ">Subheading</option>
                  </select>
                  <ToolButton label="Bold" onClick={() => replaceSelection("**")}><strong>B</strong></ToolButton>
                  <ToolButton label="Italic" onClick={() => replaceSelection("_", "_", "emphasis")}><em>I</em></ToolButton>
                  <ToolButton label="Strikethrough" onClick={() => replaceSelection("~~")}><s>S</s></ToolButton>
                  <ToolButton label="Inline code" onClick={() => replaceSelection("`", "`", "code")}><span className="font-mono text-xs font-bold">&lt;/&gt;</span></ToolButton>
                  <ToolButton label="Code block" onClick={() => replaceSelection("```\n", "\n```", "code")}><span className="font-mono text-xs font-bold">[ ]</span></ToolButton>
                  <ToolButton label="Insert link" onClick={() => replaceSelection("[", "](https://example.com)", "link text")}>↗</ToolButton>
                  <ToolButton label="Blockquote" onClick={() => prefixLines("> ")}>❞</ToolButton>
                  <ToolButton label="Image placeholder" onClick={() => replaceSelection("![", "](image-url)", "alt text")}>▣</ToolButton>
                  <ToolButton label="Insert table" onClick={() => replaceSelection("\n| Column | Column |\n| --- | --- |\n| ", " | Value |\n", "Value")}>▦</ToolButton>
                  <ToolButton label="Ordered list" onClick={() => prefixLines("", true)}>1.</ToolButton>
                  <ToolButton label="Unordered list" onClick={() => prefixLines("- ")}>•</ToolButton>
                  <ToolButton label="Horizontal rule" onClick={() => replaceSelection("\n---\n", "", "")}>―</ToolButton>
                  <ToolButton label="Markdown help" onClick={() => setShowEditorHelp((current) => !current)}>?</ToolButton>
                  <div className="ml-auto flex gap-0.5 rounded-[5px] border border-border-input p-0.5 max-sm:ml-0 max-sm:w-full" aria-label="Editor mode">
                    <button className="inline-flex min-h-8 cursor-pointer items-center justify-center rounded-[3px] border-0 bg-primary px-2.25 py-1.25 text-xs font-semibold text-white hover:bg-primary-hover hover:text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-hover aria-pressed:bg-primary-hover max-sm:min-h-10 max-sm:flex-1" type="button" aria-pressed={!preview} onClick={() => setPreview(false)}>Write</button>
                    <button className="inline-flex min-h-8 cursor-pointer items-center justify-center rounded-[3px] border-0 bg-primary px-2.25 py-1.25 text-xs font-semibold text-white hover:bg-primary-hover hover:text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-hover aria-pressed:bg-primary-hover max-sm:min-h-10 max-sm:flex-1" type="button" aria-pressed={preview} onClick={() => setPreview(true)}>Preview</button>
                  </div>
                </div>
                {showEditorHelp && <p className="m-0 border-b border-border-light bg-surface-muted px-3 py-2 text-xs text-ink-muted" id="editor-help">Select text before applying formatting. Markdown supports headings, lists, links, quotes, tables, and fenced code blocks.</p>}
                <textarea className="block min-h-80 w-full resize-y border-0 bg-surface p-3.5 text-sm leading-normal text-ink outline-0 max-sm:min-h-75" hidden={preview} ref={bodyRef} id="question-body" required minLength={BODY_MIN} value={draft.body} aria-describedby={`body-helper body-count${showEditorHelp ? " editor-help" : ""}${errors.body ? " body-error" : ""}`} aria-invalid={Boolean(errors.body)} onBlur={() => validateField("body")} onChange={(event) => updateDraft("body", event.target.value)} />
                {preview && <div className="block min-h-80 w-full overflow-auto border-0 bg-surface p-3.5 text-sm leading-normal text-ink outline-0 max-sm:min-h-75" aria-label="Question body preview">{draft.body ? <PostBody>{draft.body}</PostBody> : <p className="text-ink-subtle italic">Nothing to preview yet.</p>}</div>}
              </div>
              {errors.body && <p className="mt-1.75 flex items-center gap-1.5 text-xs text-danger" id="body-error" role="alert"><span className="inline-flex size-4 items-center justify-center rounded-full border border-current text-[10px] font-bold" aria-hidden="true">!</span>{errors.body}</p>}
            </div>

            <div>
              <label className="mb-0.75 block text-[15px] leading-[1.3] font-semibold text-ink" htmlFor="question-tags">Tags<span className="text-danger" aria-hidden="true">*</span></label>
              <p className="mb-1.75 text-xs leading-[1.4] text-ink-muted" id="tags-helper">Add up to 5 tags to describe what your question is about.</p>
              <div className={`flex min-h-10.5 w-full cursor-text flex-wrap items-center gap-1.25 rounded-sm border bg-surface px-1.75 py-1.25 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15 ${errors.tags ? "border-danger-border" : "border-border-input"}`} onClick={() => tagsRef.current?.focus()}>
                {draft.tags.map((tag) => (
                  <span className="inline-flex min-h-6.75 items-center gap-0.75 rounded-[3px] bg-tag pl-1.75 text-xs font-semibold text-tag-text max-sm:min-h-10" key={tag}>{tag}<button className="inline-flex size-6.75 cursor-pointer items-center justify-center rounded-[3px] border-0 bg-primary text-lg text-white hover:bg-primary-hover hover:text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-hover max-sm:size-10" type="button" aria-label={`Remove ${tag} tag`} onClick={(event) => { event.stopPropagation(); removeTag(tag); }}>×</button></span>
                ))}
                <input className="min-h-7 min-w-40 flex-1 border-0 bg-transparent text-[13px] text-ink outline-0 placeholder:text-ink-subtle" ref={tagsRef} id="question-tags" type="text" disabled={draft.tags.length >= 5} value={draft.tagInput} placeholder={draft.tags.length === 0 ? "e.g. react, typescript" : "Add another tag"} aria-describedby={`tags-helper${errors.tags ? " tags-error" : ""}`} aria-invalid={Boolean(errors.tags)} onKeyDown={handleTagKeyDown} onBlur={() => { addTags(); validateField("tags", { ...draft, tags: mergeTags(draft.tags, draft.tagInput) }); }} onChange={(event) => updateDraft("tagInput", event.target.value)} />
              </div>
              {errors.tags && <p className="mt-1.75 flex items-center gap-1.5 text-xs text-danger" id="tags-error" role="alert"><span className="inline-flex size-4 items-center justify-center rounded-full border border-current text-[10px] font-bold" aria-hidden="true">!</span>{errors.tags}</p>}
            </div>

            {submitError && <p className="-mt-1.25 rounded-[3px] border border-danger-soft bg-danger-surface px-3 py-2.5 text-[13px] text-danger" role="alert">{submitError}</p>}
            <div className="flex items-center gap-3.75">
              <button className="min-h-10 cursor-pointer rounded-[3px] border border-primary bg-primary px-3.25 py-2.25 text-[13px] font-medium text-white shadow-[inset_0_1px_0_rgb(255_255_255/25%)] hover:not-disabled:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-hover disabled:cursor-not-allowed disabled:opacity-55 max-sm:min-h-11" type="submit" disabled={isSubmitting}>{isSubmitting ? "Posting your question…" : "Post your question"}</button>
              <button className="min-h-10 cursor-pointer rounded-[3px] border border-primary bg-primary px-3.25 py-2.25 text-[13px] font-medium text-white hover:not-disabled:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-hover disabled:cursor-not-allowed disabled:opacity-55 max-sm:min-h-11" type="button" disabled={isSubmitting} onClick={discardDraft}>Discard draft</button>
            </div>
          </form>
        </section>
        <QuestionGuidance />
      </div>
    </main>
  );
}
