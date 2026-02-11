import { useEffect } from 'react';
import { DOMParser } from '@tiptap/pm/model';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { Bold, Italic, List, Heading2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Helper to handle WhatsApp-style formatting
// Helper to handle WhatsApp-style formatting and preserve paragraphs
const transformPlainText = (text: string) => {
    const htmlLines = text
        .split(/\n\s*\n/) // Split by double newlines for paragraphs
        .map(para => {
            const formatted = para
                .replace(/\*(.*?)\*/g, '<strong>$1</strong>') // Bold: *text*
                .replace(/_(.*?)_/g, '<em>$1</em>')           // Italic: _text_
                .replace(/~(.*?)~/g, '<del>$1</del>')         // Strike: ~text~
                .replace(/\n/g, '<br />');                    // Single newline to <br>
            return `<p>${formatted}</p>`;
        });
    return htmlLines.join('');
};

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export const RichTextEditor = ({ value, onChange, placeholder, className }: RichTextEditorProps) => {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: {
                    levels: [2],
                },
            }),
            Placeholder.configure({
                placeholder: placeholder || 'Write something...',
            }),
        ],
        content: value,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
        editorProps: {
            attributes: {
                class: 'p-4 min-h-[300px] outline-none prose dark:prose-invert max-w-none [&>ul]:list-disc [&>ul]:pl-4',
            },
            handlePaste: (view, event) => {
                const text = event.clipboardData?.getData('text/plain');
                const html = event.clipboardData?.getData('text/html');

                // If it's plain text and looks like WhatsApp markdown
                // If it's plain text, preserve line breaks and handle WhatsApp-style markdown
                if (text && !html) {
                    const transformed = transformPlainText(text);
                    const element = document.createElement('div');
                    element.innerHTML = transformed;
                    const slice = DOMParser.fromSchema(view.state.schema).parseSlice(element);
                    view.dispatch(view.state.tr.replaceSelection(slice));
                    return true;
                }

                // If it's HTML (like from Google Docs), TipTap's StarterKit handles basic sanitization.
                // We'll let it process normally.
                return false;
            },
        },
    });

    // Sync external value when it changes (e.g. on load)
    useEffect(() => {
        if (editor && value !== editor.getHTML()) {
            editor.commands.setContent(value);
        }
    }, [value, editor]);

    if (!editor) return null;

    return (
        <div className={cn(
            "border border-input rounded-md bg-background focus-within:ring-1 focus-within:ring-gold focus-within:ring-opacity-50",
            className
        )}>
            <div className="flex items-center gap-1 p-2 border-b bg-muted/20 rounded-t-md">
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={cn("h-8 w-8 p-0", editor.isActive('bold') && "bg-muted")}
                    title="Bold"
                >
                    <Bold className="h-4 w-4" />
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={cn("h-8 w-8 p-0", editor.isActive('italic') && "bg-muted")}
                    title="Italic"
                >
                    <Italic className="h-4 w-4" />
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={cn("h-8 w-8 p-0", editor.isActive('bulletList') && "bg-muted")}
                    title="List"
                >
                    <List className="h-4 w-4" />
                </Button>
                <div className="w-px h-4 bg-border mx-1" />
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    className={cn("h-8 w-8 p-0", editor.isActive('heading', { level: 2 }) && "bg-muted")}
                    title="Heading 2"
                >
                    <Heading2 className="h-4 w-4" />
                </Button>
            </div>

            <EditorContent editor={editor} />
        </div>
    );
};
