import { useState } from 'react';
import { MarkdownRenderer } from './MarkdownRenderer';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { Bold, Italic, Heading2, List, ListOrdered, Link as LinkIcon, Image as ImageIcon, Minus } from 'lucide-react';

interface MarkdownEditorProps {
  value: string;
  onChange: (val: string) => void;
  className?: string;
  minHeight?: string;
}

export function MarkdownEditor({ value, onChange, className, minHeight = "200px" }: MarkdownEditorProps) {
  const [tab, setTab] = useState<'write' | 'preview'>('write');

  const insertText = (before: string, after: string = '') => {
    const textarea = document.getElementById('markdown-editor-textarea') as HTMLTextAreaElement;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const newText = value.substring(0, start) + before + selectedText + after + value.substring(end);
    
    onChange(newText);
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  };

  return (
    <div className={cn("border border-zinc-200 rounded-xl overflow-hidden bg-white", className)}>
      <div className="flex flex-wrap items-center justify-between border-b border-zinc-200 bg-zinc-50 px-3 py-2">
        <div className="flex space-x-1">
          <Button type="button" variant={tab === 'write' ? 'secondary' : 'ghost'} size="sm" onClick={() => setTab('write')} className="text-xs h-8">Write</Button>
          <Button type="button" variant={tab === 'preview' ? 'secondary' : 'ghost'} size="sm" onClick={() => setTab('preview')} className="text-xs h-8">Preview</Button>
        </div>
        
        {tab === 'write' && (
          <div className="flex items-center space-x-1 ml-4 border-l border-zinc-200 pl-4">
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-600 hover:text-zinc-900" onClick={() => insertText('**', '**')} title="Bold">
              <Bold className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-600 hover:text-zinc-900" onClick={() => insertText('*', '*')} title="Italic">
              <Italic className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-600 hover:text-zinc-900" onClick={() => insertText('## ', '')} title="Heading 2">
              <Heading2 className="h-4 w-4" />
            </Button>
            <div className="w-px h-4 bg-zinc-300 mx-1" />
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-600 hover:text-zinc-900" onClick={() => insertText('- ', '')} title="Bullet List">
              <List className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-600 hover:text-zinc-900" onClick={() => insertText('1. ', '')} title="Numbered List">
              <ListOrdered className="h-4 w-4" />
            </Button>
            <div className="w-px h-4 bg-zinc-300 mx-1" />
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-600 hover:text-zinc-900" onClick={() => insertText('[', '](url)')} title="Link">
              <LinkIcon className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-600 hover:text-zinc-900" onClick={() => insertText('![alt](', ')')} title="Image">
              <ImageIcon className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-zinc-600 hover:text-zinc-900" onClick={() => insertText('\n---\n')} title="Divider">
              <Minus className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      <div className="p-0">
        {tab === 'write' ? (
          <Textarea 
            id="markdown-editor-textarea"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="border-0 focus-visible:ring-0 rounded-none resize-y p-4 min-h-[200px]"
            style={{ minHeight }}
            placeholder="Describe your service here. You can use Markdown for formatting."
          />
        ) : (
          <div className="p-4 bg-white overflow-y-auto" style={{ minHeight }}>
            {value ? (
              <MarkdownRenderer content={value} />
            ) : (
              <p className="text-zinc-400 italic text-sm">Nothing to preview</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
