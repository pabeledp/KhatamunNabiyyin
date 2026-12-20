"use client";

import { useEffect, useState } from "react";
import { Node, mergeAttributes, useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Undo2,
  X,
} from "lucide-react";

const ArabicQuote = Node.create({
  name: "arabicQuote",
  group: "block",
  content: "inline*",
  priority: 1000,
  defining: true,

  parseHTML() {
    return [
      { tag: 'blockquote[dir="rtl"]' },
      { tag: "blockquote.font-arabic" },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "blockquote",
      mergeAttributes(HTMLAttributes, { dir: "rtl", class: "font-arabic" }),
      0,
    ];
  },
});

const EditorialFigure = Node.create({
  name: "editorialFigure",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: { default: "" },
      alt: { default: "" },
      caption: { default: "" },
    };
  },

  parseHTML() {
    return [
      {
        tag: "figure",
        getAttrs: (element) => {
          if (typeof element === "string") return false;
          const img = element.querySelector("img");
          const figcaption = element.querySelector("figcaption");
          if (!img) return false;
          return {
            src: img.getAttribute("src") ?? "",
            alt: img.getAttribute("alt") ?? "",
            caption: figcaption?.textContent ?? "",
          };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const src = String(HTMLAttributes.src ?? "");
    const alt = String(HTMLAttributes.alt ?? "");
    const caption = String(HTMLAttributes.caption ?? "");

    if (caption) {
      return [
        "figure",
        {},
        ["img", { src, alt }],
        ["figcaption", {}, caption],
      ];
    }
    return ["figure", {}, ["img", { src, alt }]];
  },
});

const PRESET_IMAGES = [
  { label: "জাবালে নূর ও হেরা গুহা", src: "/images/articles/hera-jabal-noor.jpg" },
  { label: "মদিনা ও মসজিদে নববী", src: "/images/articles/madinah-masjid-nabawi.jpg" },
  { label: "মদিনার সনদ (চর্মপত্র)", src: "/images/articles/madinah-charter-scroll.jpg" },
  { label: "মক্কার পর্বতমালা (ভোর)", src: "/images/articles/makkah-desert-dawn.jpg" },
  { label: "ধ্রুপদী পান্ডুলিপি", src: "/images/articles/classical-seerah-manuscripts.jpg" },
  { label: "মদিনার গোধূলি খিলান", src: "/images/articles/qasida-madinah-arches.jpg" },
];

interface TiptapEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function TiptapEditor({ value, onChange }: TiptapEditorProps) {
  const [showImagePanel, setShowImagePanel] = useState(false);
  const [imgSrc, setImgSrc] = useState("/images/articles/hera-jabal-noor.jpg");
  const [imgAlt, setImgAlt] = useState("");
  const [imgCaption, setImgCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      ArabicQuote,
      EditorialFigure,
      Placeholder.configure({
        placeholder:
          "এখানে প্রবন্ধ বা অনুবাদ লিখুন... আরবি আয়াত যুক্ত করতে 'আরবি উদ্ধৃতি (RTL)' এবং ছবি যুক্ত করতে 'প্রাসঙ্গিক ছবি' বাটনে ক্লিক করুন।",
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "editorial-prose max-w-none px-5 py-4 focus:outline-none min-h-[340px]",
      },
    },
    onUpdate({ editor: currentEditor }) {
      onChange(currentEditor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value && editor.getHTML() !== value && editor.isEmpty) {
      editor.commands.setContent(value);
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div className="min-h-[380px] rounded-lg border border-border-subtle bg-paper p-4 text-sm text-muted">
        এডিটর লোড হচ্ছে...
      </div>
    );
  }

  function insertArabicQuote() {
    if (!editor) return;
    if (editor.isActive("arabicQuote")) {
      editor.chain().focus().setNode("paragraph").run();
    } else {
      const selectedText = editor.state.doc.textBetween(
        editor.state.selection.from,
        editor.state.selection.to,
        " "
      );
      if (selectedText.trim()) {
        editor.chain().focus().setNode("arabicQuote").run();
      } else {
        editor
          .chain()
          .focus()
          .insertContent(
            '<blockquote dir="rtl" class="font-arabic">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</blockquote><p></p>'
          )
          .run();
      }
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error ?? "আপলোড ব্যর্থ হয়েছে");
      } else {
        setImgSrc(data.url);
      }
    } catch {
      setUploadError("আপলোড করতে সমস্যা হয়েছে");
    } finally {
      setUploading(false);
    }
  }

  function handleInsertImage() {
    if (!editor || !imgSrc.trim()) return;
    editor
      .chain()
      .focus()
      .insertContent({
        type: "editorialFigure",
        attrs: {
          src: imgSrc.trim(),
          alt: imgAlt.trim() || imgCaption.trim() || "সিরাত বিষয়ক প্রাসঙ্গিক ছবি",
          caption: imgCaption.trim(),
        },
      })
      .run();
    setShowImagePanel(false);
    setImgAlt("");
    setImgCaption("");
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border-subtle bg-paper">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-border-subtle bg-surface/90 p-2">
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive("bold")}
          label="গাঢ় (Bold)"
        >
          <Bold className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive("italic")}
          label="বাঁকা (Italic)"
        >
          <Italic className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          active={editor.isActive("heading", { level: 2 })}
          label="শিরোনাম ২"
        >
          <Heading2 className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          active={editor.isActive("heading", { level: 3 })}
          label="শিরোনাম ৩"
        >
          <Heading3 className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive("bulletList")}
          label="তালিকা"
        >
          <List className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive("orderedList")}
          label="ক্রমিক তালিকা"
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive("blockquote")}
          label="বাংলা উদ্ধৃতি"
        >
          <Quote className="h-4 w-4" />
        </ToolbarBtn>

        <button
          type="button"
          onClick={insertArabicQuote}
          className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            editor.isActive("arabicQuote")
              ? "bg-emerald-accent text-white"
              : "border border-emerald-accent/40 bg-emerald-accent/10 text-emerald-accent hover:bg-emerald-accent/20"
          }`}
          title="আরবি আয়াত, হাদিস বা ধ্রুপদী উদ্ধৃতি (RTL) যুক্ত করুন"
        >
          <span className="font-arabic text-sm leading-none">ع</span>
          <span>আরবি উদ্ধৃতি (RTL)</span>
        </button>

        <button
          type="button"
          onClick={() => setShowImagePanel((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded border border-gold-accent/50 bg-gold-accent/10 px-2.5 py-1.5 text-xs font-semibold text-gold-accent transition-colors hover:bg-gold-accent/20"
          title="লেখার ভেতরে প্রাসঙ্গিক ছবি যুক্ত করুন"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>প্রাসঙ্গিক ছবি</span>
        </button>

        <ToolbarBtn
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          active={false}
          label="বিভাজক রেখা"
        >
          <Minus className="h-4 w-4" />
        </ToolbarBtn>

        <div className="ml-auto flex items-center gap-1">
          <ToolbarBtn
            onClick={() => editor.chain().focus().undo().run()}
            active={false}
            label="পূর্বাবস্থা (Undo)"
          >
            <Undo2 className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn
            onClick={() => editor.chain().focus().redo().run()}
            active={false}
            label="পুনরায় (Redo)"
          >
            <Redo2 className="h-4 w-4" />
          </ToolbarBtn>
        </div>
      </div>

      {/* Inline Image Insertion Panel */}
      {showImagePanel && (
        <div className="border-b border-border-subtle bg-surface/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-ink">
              প্রাসঙ্গিক ছবি যুক্ত করুন (যেমন: হেরা গুহা, মদিনা শরিফ, পান্ডুলিপি)
            </h3>
            <button
              type="button"
              onClick={() => setShowImagePanel(false)}
              className="text-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PRESET_IMAGES.map((preset) => (
              <button
                key={preset.src}
                type="button"
                onClick={() => {
                  setImgSrc(preset.src);
                  if (!imgCaption) setImgCaption(preset.label);
                }}
                className={`rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                  imgSrc === preset.src
                    ? "border-emerald-accent bg-emerald-accent/15 text-emerald-accent"
                    : "border-border-subtle bg-paper text-muted hover:text-ink"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-muted">
                ছবির লিংক বা আপলোড
              </label>
              <input
                type="text"
                value={imgSrc}
                onChange={(e) => setImgSrc(e.target.value)}
                placeholder="/images/articles/hera-jabal-noor.jpg"
                className="w-full rounded border border-border-subtle bg-paper px-2.5 py-1.5 font-english text-xs text-ink"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-muted">
                নতুন ছবি আপলোড (JPG/PNG/WebP)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                disabled={uploading}
                className="w-full text-xs text-muted file:mr-2 file:rounded file:border-0 file:bg-emerald-accent/15 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-emerald-accent"
              />
            </div>
          </div>

          {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-muted">
                ক্যাপশন (ছবির নিচে প্রদর্শিত হবে)
              </label>
              <input
                type="text"
                value={imgCaption}
                onChange={(e) => setImgCaption(e.target.value)}
                placeholder="যেমন: জাবালে নূর ও হেরা গুহার প্রান্তর"
                className="w-full rounded border border-border-subtle bg-paper px-2.5 py-1.5 text-xs text-ink"
              />
            </div>
            <div className="flex items-end justify-end">
              <button
                type="button"
                onClick={handleInsertImage}
                disabled={uploading || !imgSrc.trim()}
                className="rounded bg-emerald-accent px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {uploading ? "আপলোড হচ্ছে..." : "লেখায় যুক্ত করুন"}
              </button>
            </div>
          </div>
        </div>
      )}

      <EditorContent editor={editor} />
    </div>
  );
}

function ToolbarBtn({
  onClick,
  active,
  label,
  children,
}: {
  onClick: () => void;
  active: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded transition-colors ${
        active
          ? "bg-emerald-accent text-white"
          : "text-ink/80 hover:bg-paper hover:text-emerald-accent"
      }`}
    >
      {children}
    </button>
  );
}
