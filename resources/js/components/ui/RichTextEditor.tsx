import React, { useEffect, useRef } from 'react';
import { Bold, Italic, List, Heading2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export const RichTextEditor = ({ value, onChange, placeholder, className }: RichTextEditorProps) => {
    const editorRef = useRef<HTMLDivElement>(null);

    // Sync external value to innerHTML when not focused to prevent cursor jumping
    // Sync external value to innerHTML when not focused to prevent cursor jumping
    useEffect(() => {
        // Ensure paragraphs are created on Enter
        document.execCommand('defaultParagraphSeparator', false, 'p');

        if (editorRef.current && document.activeElement !== editorRef.current) {
            // Only update if content is different to avoid cursor reset on mere re-renders
            if (editorRef.current.innerHTML !== value) {
                // Handle null/undefined gracefullly
                editorRef.current.innerHTML = value || "";
            }
        }
    }, [value]);

    const exec = (command: string, arg?: string) => {
        document.execCommand(command, false, arg);
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
            editorRef.current.focus();
        }
    };

    return (
        <div className={cn("border border-input rounded-md bg-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2", className)}>
            <div className="flex items-center gap-1 p-2 border-b bg-muted/20 rounded-t-md">
                <Button type="button" variant="ghost" size="sm" onClick={() => exec('bold')} className="h-8 w-8 p-0" title="Bold">
                    <Bold className="h-4 w-4" />
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => exec('italic')} className="h-8 w-8 p-0" title="Italic">
                    <Italic className="h-4 w-4" />
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => exec('insertUnorderedList')} className="h-8 w-8 p-0" title="List">
                    <List className="h-4 w-4" />
                </Button>
                <div className="w-px h-4 bg-border mx-1" />
                <Button type="button" variant="ghost" size="sm" onClick={() => exec('formatBlock', '<h2>')} className="h-8 w-8 p-0" title="Heading 2">
                    <Heading2 className="h-4 w-4" />
                </Button>
            </div>

            <div className="relative">
                <div
                    ref={editorRef}
                    contentEditable
                    className="p-4 min-h-[400px] outline-none prose dark:prose-invert max-w-none [&>ul]:list-disc [&>ul]:pl-4 [&>p]:mb-4"
                    onInput={(e) => {
                        const html = e.currentTarget.innerHTML;
                        // Avoid setting "<br>" as value when empty
                        onChange(html === '<br>' ? '' : html);
                    }}
                    onBlur={(e) => {
                        const html = e.currentTarget.innerHTML;
                        onChange(html === '<br>' ? '' : html);
                    }}
                />
                {!value && placeholder && (
                    <div className="absolute top-4 left-4 text-muted-foreground/40 pointer-events-none">
                        {placeholder}
                    </div>
                )}
            </div>
        </div>
    );
};
