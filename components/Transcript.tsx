'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic, Copy, Check, Download, Sparkles } from 'lucide-react';
import { Messages } from '@/types';
import { toast } from 'sonner';

interface TranscriptProps {
  messages: Messages[];
  currentMessage: string;
  currentUserMessage: string;
  bookTitle?: string;
  onSelectPrompt?: (prompt: string) => void;
}

const suggestedPrompts = [
  "💡 Give me a 2-minute summary of the core message",
  "🎯 What are the top 3 actionable lessons?",
  "🧠 Quiz me on the key concepts of this book",
  "🇮🇳 Ise easy Hindi / Hinglish me explain karo",
];

const Transcript = ({ messages, currentMessage, currentUserMessage, bookTitle = 'Book', onSelectPrompt }: TranscriptProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentMessage, currentUserMessage]);

  const handleCopy = async () => {
    if (messages.length === 0) return;
    const formatted = messages
      .map((m) => `${m.role === 'user' ? 'You' : 'AI'}: ${m.content}`)
      .join('\n\n');

    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      toast.success('Transcript copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy transcript');
    }
  };

  const handleDownload = () => {
    if (messages.length === 0) return;
    const formatted = `# VoxRead Conversation Notes: ${bookTitle}\nDate: ${new Date().toLocaleDateString()}\n\n---\n\n` +
      messages
        .map((m) => `### ${m.role === 'user' ? '👤 You' : '🤖 AI Companion'}\n${m.content}\n`)
        .join('\n');

    const blob = new Blob([formatted], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${bookTitle.replace(/\s+/g, '_').toLowerCase()}_voxread_notes.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Conversation notes downloaded as Markdown!');
  };

  const isEmpty = messages.length === 0 && !currentMessage && !currentUserMessage;

  return (
    <div className="flex flex-col h-full w-full">
      {/* Action Bar when transcript has content */}
      {!isEmpty && (
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[rgba(33,42,59,0.08)]">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#3d485e]">
            Live Conversation Transcript ({messages.length} messages)
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#212a3b] bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors shadow-sm cursor-pointer"
              title="Copy transcript"
            >
              {copied ? <Check className="size-3.5 text-green-600" /> : <Copy className="size-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#212a3b] rounded-lg hover:bg-[#3d485e] transition-colors shadow-sm cursor-pointer"
              title="Download notes"
            >
              <Download className="size-3.5" />
              Download Notes
            </button>
          </div>
        </div>
      )}

      {isEmpty ? (
        <div className="transcript-empty flex flex-col items-center justify-center flex-1 py-8">
          <div className="w-16 h-16 rounded-full bg-[#f3e4c7]/40 flex items-center justify-center mb-4">
            <Mic className="size-8 text-[#212a3b]" />
          </div>
          <h2 className="transcript-empty-text text-xl font-bold font-serif text-[#212a3b] mb-1">
            Start Your Voice Session
          </h2>
          <p className="transcript-empty-hint text-sm text-[#3d485e] max-w-sm text-center mb-6">
            Click the microphone button above to discuss, ask questions, or learn from this book.
          </p>

          {/* Suggested Starter Questions */}
          <div className="w-full max-w-md space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#777] mb-2 px-1">
              <Sparkles className="size-3.5 text-[#b5892c]" />
              <span>Suggested topics to ask:</span>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {suggestedPrompts.map((prompt, idx) => (
                <div
                  key={idx}
                  onClick={() => onSelectPrompt?.(prompt)}
                  className="text-xs text-left px-3.5 py-2.5 rounded-xl bg-white/70 hover:bg-white border border-gray-200/80 text-[#212a3b] transition-all cursor-pointer hover:shadow-sm"
                >
                  {prompt}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div ref={scrollRef} className="transcript-messages overflow-y-auto pr-2 flex-1 space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`transcript-message ${
                message.role === 'user' ? 'transcript-message-user' : 'transcript-message-assistant'
              }`}
            >
              <div
                className={`transcript-bubble ${
                  message.role === 'user' ? 'transcript-bubble-user' : 'transcript-bubble-assistant'
                }`}
              >
                {message.content}
              </div>
            </div>
          ))}

          {/* User Streaming Message */}
          {currentUserMessage && (
            <div className="transcript-message transcript-message-user">
              <div className="transcript-bubble transcript-bubble-user">
                {currentUserMessage}
                <span className="transcript-cursor" />
              </div>
            </div>
          )}

          {/* Assistant Streaming Message */}
          {currentMessage && (
            <div className="transcript-message transcript-message-assistant">
              <div className="transcript-bubble transcript-bubble-assistant">
                {currentMessage}
                <span className="transcript-cursor" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Transcript;
