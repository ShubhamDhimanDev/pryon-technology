"use client";

import { useRef } from "react";
import { EditorContent, useEditor, useEditorState, type Editor as TiptapEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { uploadImage } from "./upload";

type Tool = { label: string; icon: LucideIcon; run: (e: TiptapEditor) => void; on?: (e: TiptapEditor) => boolean };

function askLink(editor: TiptapEditor) {
  const current = editor.getAttributes("link").href as string | undefined;
  const url = window.prompt("Link address (https://… or /page). Leave empty to remove the link.", current ?? "");
  if (url === null) return;
  if (!url.trim()) editor.chain().focus().extendMarkRange("link").unsetLink().run();
  else editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
}

const TOOLS: Tool[] = [
  { label: "Heading", icon: Heading2, run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(), on: (e) => e.isActive("heading", { level: 2 }) },
  { label: "Subheading", icon: Heading3, run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(), on: (e) => e.isActive("heading", { level: 3 }) },
  { label: "Bold", icon: Bold, run: (e) => e.chain().focus().toggleBold().run(), on: (e) => e.isActive("bold") },
  { label: "Italic", icon: Italic, run: (e) => e.chain().focus().toggleItalic().run(), on: (e) => e.isActive("italic") },
  { label: "Underline", icon: Underline, run: (e) => e.chain().focus().toggleUnderline().run(), on: (e) => e.isActive("underline") },
  { label: "Strikethrough", icon: Strikethrough, run: (e) => e.chain().focus().toggleStrike().run(), on: (e) => e.isActive("strike") },
  { label: "Bulleted list", icon: List, run: (e) => e.chain().focus().toggleBulletList().run(), on: (e) => e.isActive("bulletList") },
  { label: "Numbered list", icon: ListOrdered, run: (e) => e.chain().focus().toggleOrderedList().run(), on: (e) => e.isActive("orderedList") },
  { label: "Quote", icon: Quote, run: (e) => e.chain().focus().toggleBlockquote().run(), on: (e) => e.isActive("blockquote") },
  { label: "Code block", icon: Code, run: (e) => e.chain().focus().toggleCodeBlock().run(), on: (e) => e.isActive("codeBlock") },
  { label: "Link", icon: Link2, run: askLink, on: (e) => e.isActive("link") },
  { label: "Divider", icon: Minus, run: (e) => e.chain().focus().setHorizontalRule().run() },
  { label: "Undo", icon: Undo2, run: (e) => e.chain().focus().undo().run() },
  { label: "Redo", icon: Redo2, run: (e) => e.chain().focus().redo().run() },
];

const toolClass = "grid h-9 w-9 place-items-center rounded-lg transition-colors";

/** Visual editor. Produces the small set of HTML the blog understands. */
export default function Editor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const picker = useRef<HTMLInputElement>(null);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false, autolink: true } }),
      Image.configure({ allowBase64: false }),
      Placeholder.configure({ placeholder: "Write your post…" }),
    ],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
    editorProps: { attributes: { class: "post-body min-h-96 px-5 py-4 focus:outline-none", "aria-label": "Post content" } },
  });

  const active = useEditorState({
    editor,
    selector: ({ editor }) => (editor ? TOOLS.map((t) => t.on?.(editor) ?? false) : []),
  });

  async function addImage(file: File) {
    if (!editor) return;
    try {
      const { url, width, height } = await uploadImage(file);
      const alt = window.prompt("Describe the image for people who cannot see it (used by search engines too):", "") ?? "";
      editor.chain().focus().setImage({ src: url, alt, width, height }).run();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "The upload failed.");
    }
  }

  return (
    <div className="rounded-xl border border-line bg-white focus-within:border-blue">
      <div
        role="toolbar"
        aria-label="Formatting"
        onMouseDown={(event) => event.preventDefault()} // clicking a button must not take the cursor out of the text
        className="sticky top-0 z-10 flex flex-wrap gap-0.5 rounded-t-xl border-b border-line bg-white p-1.5">
        {TOOLS.map((tool, i) => (
          <button
            key={tool.label}
            type="button"
            title={tool.label}
            aria-label={tool.label}
            aria-pressed={tool.on ? Boolean(active?.[i]) : undefined}
            onClick={() => editor && tool.run(editor)}
            className={toolClass + (active?.[i] ? " bg-navy text-white" : " text-slate hover:bg-mist hover:text-navy")}
          >
            <tool.icon size={17} aria-hidden="true" />
          </button>
        ))}
        <button type="button" title="Add image" aria-label="Add image" onClick={() => picker.current?.click()} className={toolClass + " text-slate hover:bg-mist hover:text-navy"}>
          <ImagePlus size={17} aria-hidden="true" />
        </button>
        <input
          ref={picker}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void addImage(file);
            event.target.value = "";
          }}
        />
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
