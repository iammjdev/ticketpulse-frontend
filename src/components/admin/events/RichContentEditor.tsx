'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle, Color } from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import Image from '@tiptap/extension-image';
import { Youtube } from '@tiptap/extension-youtube';
import { TableKit } from '@tiptap/extension-table';
import { Placeholder } from '@tiptap/extension-placeholder';
import DOMPurify from 'isomorphic-dompurify';
import {
    Undo2,
    Redo2,
    Bold as BoldIcon,
    Italic as ItalicIcon,
    Underline as UnderlineIcon,
    Strikethrough,
    Heading1,
    Heading2,
    Heading3,
    AlignLeft,
    AlignCenter,
    AlignRight,
    Palette,
    Highlighter,
    Eraser,
    List,
    ListOrdered,
    Quote,
    Minus,
    Link2,
    Image as ImageIcon,
    Video,
    Table2,
    Columns3,
    Rows3,
    Trash2,
    Pencil,
    Columns2,
    Eye,
    Upload,
    Check,
    X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type ViewMode = 'editor' | 'split' | 'preview';
type PopoverKind = 'link' | 'image' | 'video' | null;

interface RichContentEditorProps {
    /** Persisted overview HTML — Tiptap's serialized output, stored as-is inside the
     *  `overview` field of description_rich's JSON blob (see lib/richContent.ts). */
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
}

function ToolbarButton({
    active,
    onClick,
    disabled,
    label,
    children,
}: {
    active?: boolean;
    onClick: () => void;
    disabled?: boolean;
    label: string;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            aria-pressed={active}
            title={label}
            className={cn(
                'grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-surface hover:text-ink disabled:opacity-30 disabled:pointer-events-none',
                active && 'bg-primary/15 text-primary hover:bg-primary/15 hover:text-primary'
            )}
        >
            {children}
        </button>
    );
}

function ToolbarDivider() {
    return <div className="mx-0.5 h-5 w-px shrink-0 bg-line" />;
}

const MAX_INLINE_IMAGE_MB = 2;

/** Tiptap-powered WYSIWYG for an event's free-form overview copy — 50:50 split-pane on
 *  desktop (editor canvas + live forum-style prose preview), collapsing to an Editor/Preview
 *  segmented tab switcher on mobile. Output is sanitized HTML persisted verbatim into
 *  RichContentDraft.overview; the structured Lineup/Schedule/Rules/FAQ builder lives in the
 *  sibling EventStructuredContentEditor and is untouched by this component. */
export default function RichContentEditor({ value, onChange, placeholder }: RichContentEditorProps) {
    const [viewMode, setViewMode] = useState<ViewMode>('split');
    const [popover, setPopover] = useState<PopoverKind>(null);
    const [popoverInput, setPopoverInput] = useState('');
    const [imageError, setImageError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const extensions = useMemo(
        () => [
            StarterKit.configure({
                heading: { levels: [1, 2, 3] },
                link: {
                    openOnClick: false,
                    autolink: true,
                    HTMLAttributes: { class: 'text-primary underline underline-offset-2' },
                },
            }),
            TextStyle,
            Color,
            Highlight.configure({ multicolor: true }),
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            Image.configure({ HTMLAttributes: { class: 'rounded-2xl shadow-lg' } }),
            Youtube.configure({ width: 640, height: 360, HTMLAttributes: { class: 'rounded-xl w-full aspect-video' } }),
            TableKit.configure({ table: { resizable: true, HTMLAttributes: { class: 'w-full' } } }),
            Placeholder.configure({ placeholder: placeholder ?? 'Write something…' }),
        ],
        [placeholder]
    );

    const editor = useEditor({
        extensions,
        content: value,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: 'prose prose-invert prose-purple max-w-none focus:outline-none min-h-[400px] prose-headings:font-bold prose-img:rounded-2xl prose-img:shadow-lg prose-a:text-primary',
            },
        },
        onUpdate: ({ editor: e }) => onChange(e.getHTML()),
    });

    // The editor is uncontrolled internally — push external value changes (loading an existing
    // event into the edit modal, switching between events) back in without echoing our own edits.
    useEffect(() => {
        if (!editor) return;
        if (value !== editor.getHTML()) {
            editor.commands.setContent(value, { emitUpdate: false });
        }
    }, [value, editor]);

    const closePopover = () => {
        setPopover(null);
        setPopoverInput('');
    };

    const confirmPopover = () => {
        if (!editor) return;
        const url = popoverInput.trim();
        if (!url) return closePopover();
        if (popover === 'link') {
            editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
        } else if (popover === 'image') {
            editor.chain().focus().setImage({ src: url }).run();
        } else if (popover === 'video') {
            editor.commands.setYoutubeVideo({ src: url });
        }
        closePopover();
    };

    const handleImageFile = (file: File) => {
        setImageError(null);
        if (!file.type.startsWith('image/')) {
            setImageError('Please choose an image file.');
            return;
        }
        if (file.size > MAX_INLINE_IMAGE_MB * 1024 * 1024) {
            setImageError(`Image must be ${MAX_INLINE_IMAGE_MB}MB or smaller.`);
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                editor?.chain().focus().setImage({ src: reader.result }).run();
                closePopover();
            }
        };
        reader.onerror = () => setImageError('Failed to read the selected file.');
        reader.readAsDataURL(file);
    };

    if (!editor) {
        return <div className="h-[400px] rounded-xl border border-line bg-surface tp-shimmer" />;
    }

    const inTable = editor.isActive('table');

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="hidden md:flex items-center gap-1 rounded-lg border border-line bg-surface p-1">
                    <ToolbarButton label="Editor only" active={viewMode === 'editor'} onClick={() => setViewMode('editor')}>
                        <Pencil className="h-3.5 w-3.5" />
                    </ToolbarButton>
                    <ToolbarButton label="Split view" active={viewMode === 'split'} onClick={() => setViewMode('split')}>
                        <Columns2 className="h-3.5 w-3.5" />
                    </ToolbarButton>
                    <ToolbarButton label="Preview only" active={viewMode === 'preview'} onClick={() => setViewMode('preview')}>
                        <Eye className="h-3.5 w-3.5" />
                    </ToolbarButton>
                </div>
                <div className="flex md:hidden items-center gap-1 rounded-lg border border-line bg-surface p-1 w-full">
                    <button
                        type="button"
                        onClick={() => setViewMode('editor')}
                        className={cn(
                            'flex-1 rounded-md py-1.5 text-[11px] font-bold transition',
                            viewMode !== 'preview' ? 'bg-primary text-white' : 'text-muted'
                        )}
                    >
                        Editor
                    </button>
                    <button
                        type="button"
                        onClick={() => setViewMode('preview')}
                        className={cn(
                            'flex-1 rounded-md py-1.5 text-[11px] font-bold transition',
                            viewMode === 'preview' ? 'bg-primary text-white' : 'text-muted'
                        )}
                    >
                        Preview
                    </button>
                </div>
            </div>

            <div className={cn('grid grid-cols-1 gap-4', viewMode === 'split' && 'md:grid-cols-2')}>
                {/* Left pane — formatting toolbar + editor canvas */}
                <div className={cn('space-y-2 min-w-0', viewMode === 'preview' && 'hidden')}>
                    <div className="flex flex-wrap items-center gap-0.5 rounded-xl border border-line bg-surface p-1.5">
                        <ToolbarButton label="Undo" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
                            <Undo2 className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Redo" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
                            <Redo2 className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarDivider />
                        <ToolbarButton label="Heading 1" active={editor.isActive('heading', { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>
                            <Heading1 className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Heading 2" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
                            <Heading2 className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Heading 3" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
                            <Heading3 className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarDivider />
                        <ToolbarButton label="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
                            <BoldIcon className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
                            <ItalicIcon className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Underline" active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}>
                            <UnderlineIcon className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Strikethrough" active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()}>
                            <Strikethrough className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarDivider />
                        <ToolbarButton label="Align left" active={editor.isActive({ textAlign: 'left' })} onClick={() => editor.chain().focus().setTextAlign('left').run()}>
                            <AlignLeft className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Align center" active={editor.isActive({ textAlign: 'center' })} onClick={() => editor.chain().focus().setTextAlign('center').run()}>
                            <AlignCenter className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Align right" active={editor.isActive({ textAlign: 'right' })} onClick={() => editor.chain().focus().setTextAlign('right').run()}>
                            <AlignRight className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarDivider />
                        <label
                            title="Text color"
                            aria-label="Text color"
                            className="relative grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted transition hover:bg-surface-alt hover:text-ink"
                        >
                            <Palette className="h-3.5 w-3.5" />
                            <input
                                type="color"
                                onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
                                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                            />
                        </label>
                        <label
                            title="Highlight color"
                            aria-label="Highlight color"
                            className="relative grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted transition hover:bg-surface-alt hover:text-ink"
                        >
                            <Highlighter className="h-3.5 w-3.5" />
                            <input
                                type="color"
                                onChange={(e) => editor.chain().focus().toggleHighlight({ color: e.target.value }).run()}
                                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                            />
                        </label>
                        <ToolbarButton label="Clear formatting" onClick={() => editor.chain().focus().unsetAllMarks().unsetColor().run()}>
                            <Eraser className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarDivider />
                        <ToolbarButton label="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
                            <List className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
                            <ListOrdered className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Blockquote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
                            <Quote className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Horizontal rule" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
                            <Minus className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarDivider />
                        <ToolbarButton label="Insert link" active={editor.isActive('link')} onClick={() => setPopover(popover === 'link' ? null : 'link')}>
                            <Link2 className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Insert image" onClick={() => setPopover(popover === 'image' ? null : 'image')}>
                            <ImageIcon className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Embed video" onClick={() => setPopover(popover === 'video' ? null : 'video')}>
                            <Video className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        <ToolbarButton label="Insert table" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
                            <Table2 className="h-3.5 w-3.5" />
                        </ToolbarButton>
                        {inTable && (
                            <>
                                <ToolbarButton label="Add column" onClick={() => editor.chain().focus().addColumnAfter().run()}>
                                    <Columns3 className="h-3.5 w-3.5" />
                                </ToolbarButton>
                                <ToolbarButton label="Add row" onClick={() => editor.chain().focus().addRowAfter().run()}>
                                    <Rows3 className="h-3.5 w-3.5" />
                                </ToolbarButton>
                                <ToolbarButton label="Delete table" onClick={() => editor.chain().focus().deleteTable().run()}>
                                    <Trash2 className="h-3.5 w-3.5" />
                                </ToolbarButton>
                            </>
                        )}
                    </div>

                    {popover && (
                        <div className="flex items-center gap-2 rounded-xl border border-line bg-surface p-2">
                            {popover === 'image' && (
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 text-[11px] font-semibold text-ink hover:bg-line/40"
                                >
                                    <Upload className="h-3.5 w-3.5" />
                                    Upload
                                </button>
                            )}
                            <input
                                autoFocus
                                value={popoverInput}
                                onChange={(e) => setPopoverInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        confirmPopover();
                                    } else if (e.key === 'Escape') {
                                        closePopover();
                                    }
                                }}
                                placeholder={
                                    popover === 'link' ? 'https://…' : popover === 'image' ? 'Image URL, or upload…' : 'YouTube video URL…'
                                }
                                className="min-w-0 flex-1 rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30"
                            />
                            <button
                                type="button"
                                onClick={confirmPopover}
                                aria-label="Confirm"
                                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary text-white hover:opacity-90"
                            >
                                <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={closePopover}
                                aria-label="Cancel"
                                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-alt hover:text-ink"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleImageFile(file);
                                }}
                            />
                        </div>
                    )}
                    {imageError && <p className="text-[10px] font-semibold text-danger">{imageError}</p>}

                    <div className="rounded-xl border border-line bg-surface p-4">
                        <EditorContent editor={editor} />
                    </div>
                </div>

                {/* Right pane — live forum-style preview */}
                <div className={cn('min-w-0', viewMode === 'editor' && 'hidden')}>
                    <div className="h-full max-h-[600px] overflow-y-auto rounded-xl border border-line bg-surface-alt p-6">
                        {editor.isEmpty ? (
                            <p className="text-xs text-muted">Nothing to preview yet — start writing on the left.</p>
                        ) : (
                            <div
                                className="prose prose-invert prose-purple max-w-none prose-headings:font-bold prose-img:rounded-2xl prose-img:shadow-lg prose-a:text-primary"
                                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(value) }}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
