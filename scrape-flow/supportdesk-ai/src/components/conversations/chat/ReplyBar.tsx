"use client";

import { useState, useRef, useEffect } from "react";
import { useConversationActions } from "@/hooks/conversations/useConversationActions";
import { cn } from "@/lib/utils";
import { Lock, Sparkles, X, Paperclip, Smile, Zap, Bold, Link, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { getGlobalSocket } from "@/lib/socket";

export function ReplyBar({ conversationId }: { conversationId: string }) {
  const [mode, setMode] = useState<'reply' | 'note'>('reply');
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { sendMessage, isAiSuggesting, aiSuggestion, generateAiSuggestion, clearAiSuggestion } = useConversationActions(conversationId);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [text]);

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage({ content: text, isPrivateNote: mode === 'note' });
    setText('');
    clearAiSuggestion();
    
    const socket = getGlobalSocket();
    if (socket) {
      socket.emit('agent:typing:stop', { conversationId });
    }
  };

  const handleTextChange = (val: string) => {
    setText(val);
    if (mode === 'reply') {
      const socket = getGlobalSocket();
      if (socket) {
        socket.emit('agent:typing:start', { conversationId });
        
        // Debounce stop typing (handled simpler on frontend for now)
        if ((window as any)._typingTimeout) {
          clearTimeout((window as any)._typingTimeout);
        }
        (window as any)._typingTimeout = setTimeout(() => {
          socket.emit('agent:typing:stop', { conversationId });
        }, 2000);
      }
    }
  };

  return (
    <div className="border-t border-border/50 bg-background shrink-0 transition-all duration-200">
      {/* Mode Switcher */}
      <div className="flex items-center gap-0 border-b border-border/30 px-3 bg-muted/10">
        <button
          onClick={() => setMode('reply')}
          className={cn(
            'text-[12px] px-4 py-2.5 border-b-2 transition-colors font-medium',
            mode === 'reply'
              ? 'border-indigo-500 text-indigo-500 dark:text-indigo-400'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          Reply
        </button>
        <button
          onClick={() => setMode('note')}
          className={cn(
            'text-[12px] px-4 py-2.5 border-b-2 transition-colors font-medium flex items-center gap-1.5',
            mode === 'note'
              ? 'border-amber-500 text-amber-600 dark:text-amber-500'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <Lock size={12} /> Private Note
        </button>
      </div>

      {/* AI Suggestion */}
      <AnimatePresence>
        {aiSuggestion && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-4 py-2.5 bg-indigo-50 dark:bg-indigo-500/10 border-b border-indigo-100 dark:border-indigo-500/20"
          >
            <div className="flex items-start gap-2.5">
              <Sparkles size={14} className="text-indigo-500 dark:text-indigo-400 mt-0.5 shrink-0" />
              <div className="flex-1 flex flex-col gap-1.5">
                <p className="text-[12px] text-foreground/80 leading-relaxed">{aiSuggestion.suggestion}</p>
                {aiSuggestion.kbChunksUsed ? (
                  <p className="text-[10px] text-muted-foreground">
                    Based on: {aiSuggestion.basedOn?.join(', ') || 'Knowledge Base'}
                  </p>
                ) : null}
              </div>
              <button
                onClick={() => { setText(aiSuggestion.suggestion); clearAiSuggestion(); }}
                className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
              >
                Insert ↵
              </button>
              <button onClick={clearAiSuggestion} className="text-muted-foreground/60 hover:text-foreground shrink-0 mt-0.5">
                <X size={12} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toolbar */}
      <div className="flex items-center gap-1 px-3 py-2 border-b border-border/20">
        <TooltipProvider>
          <Tooltip><TooltipTrigger className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground"><Paperclip size={14} /></TooltipTrigger><TooltipContent>Attach file</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground"><Smile size={14} /></TooltipTrigger><TooltipContent>Emoji</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground"><Zap size={14} /></TooltipTrigger><TooltipContent>Canned responses</TooltipContent></Tooltip>
          <div className="w-px h-4 bg-border/50 mx-1" />
          <Tooltip><TooltipTrigger className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground"><Bold size={14} /></TooltipTrigger><TooltipContent>Bold</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger className="p-1.5 hover:bg-muted rounded text-muted-foreground hover:text-foreground"><Link size={14} /></TooltipTrigger><TooltipContent>Link</TooltipContent></Tooltip>
          
          <div className="ml-auto">
            <Tooltip>
              <TooltipTrigger
                onClick={generateAiSuggestion}
                disabled={isAiSuggesting}
                className={cn(
                  'flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors',
                  isAiSuggesting ? 'bg-indigo-500/10 text-indigo-500 animate-pulse' : 'text-muted-foreground hover:text-indigo-500 hover:bg-indigo-500/10'
                )}
              >
                <Sparkles size={12} /> {isAiSuggesting ? 'Thinking...' : 'AI Suggest'}
              </TooltipTrigger>
              <TooltipContent>Draft a reply with AI</TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      </div>

      {/* Text input area */}
      <div className={cn(
        "flex items-end gap-2 px-4 py-3 transition-colors",
        mode === 'note' ? "bg-amber-500/5" : ""
      )}>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={e => handleTextChange(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder={mode === 'reply' ? 'Type your reply... (Cmd/Ctrl + Enter to send)' : 'Write a private note... (only visible to team)'}
          rows={1}
          className={cn(
            'flex-1 resize-none bg-transparent text-[13px] leading-relaxed focus:outline-none placeholder:text-muted-foreground/50 py-1.5 min-h-[36px] max-h-[150px]',
            mode === 'note' && 'placeholder:text-amber-600/40 text-amber-900 dark:text-amber-100'
          )}
        />
        <motion.button
          onClick={handleSend}
          disabled={!text.trim()}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={cn(
            'shrink-0 p-2.5 rounded-lg transition-all shadow-sm',
            text.trim()
              ? mode === 'reply'
                ? 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-indigo-500/20'
                : 'bg-amber-500 text-white hover:bg-amber-600 shadow-amber-500/20'
              : 'bg-muted text-muted-foreground/40 cursor-not-allowed shadow-none'
          )}
        >
          <Send size={15} />
        </motion.button>
      </div>
    </div>
  );
}
