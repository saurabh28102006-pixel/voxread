'use client';

import { useState, useEffect } from "react";
import { Mic, MicOff, MessageSquare, Lightbulb, HelpCircle, Languages } from "lucide-react";
import useVapi from "@/hooks/useVapi";
import { IBook } from "@/types";
import Image from "next/image";
import Transcript from "@/components/Transcript";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type ConversationMode = 'chat' | 'summary' | 'quiz' | 'hindi';

const modes: { id: ConversationMode; label: string; icon: typeof MessageSquare; desc: string }[] = [
    { id: 'chat', label: 'Discussion', icon: MessageSquare, desc: 'Natural discussion & Q&A' },
    { id: 'summary', label: 'Key Takeaways', icon: Lightbulb, desc: 'Summary & core concepts' },
    { id: 'quiz', label: 'Quiz Mode', icon: HelpCircle, desc: 'Interactive comprehension test' },
    { id: 'hindi', label: 'Hindi / Hinglish', icon: Languages, desc: 'Hindi me baat karein' },
];

const VapiControls = ({ book }: { book: IBook }) => {
    const [activeMode, setActiveMode] = useState<ConversationMode>('chat');
    const {
        status,
        isActive,
        messages,
        currentMessage,
        currentUserMessage,
        duration,
        start,
        stop,
        clearError,
        limitError,
        isBillingError,
    } = useVapi(book);
    const router = useRouter();

    useEffect(() => {
        if (limitError) {
            toast.error(limitError);
            if (isBillingError) {
                router.push("/subscriptions");
            } else {
                router.push("/");
            }
            clearError();
        }
    }, [isBillingError, limitError, router, clearError]);

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const getStatusDisplay = () => {
        switch (status) {
            case 'connecting': return { label: 'Connecting...', color: 'vapi-status-dot-connecting' };
            case 'starting': return { label: 'Starting...', color: 'vapi-status-dot-starting' };
            case 'listening': return { label: 'Listening', color: 'vapi-status-dot-listening' };
            case 'thinking': return { label: 'Thinking...', color: 'vapi-status-dot-thinking' };
            case 'speaking': return { label: 'Speaking', color: 'vapi-status-dot-speaking' };
            default: return { label: 'Ready to Chat', color: 'vapi-status-dot-ready' };
        }
    };

    const statusDisplay = getStatusDisplay();

    const handleToggleCall = (modeToUse: ConversationMode = activeMode) => {
        if (isActive) {
            stop();
        } else {
            start(modeToUse);
        }
    };

    return (
        <div className="max-w-4xl mx-auto flex flex-col gap-6">
            {/* Header Card */}
            <div className="vapi-header-card">
                <div className="vapi-cover-wrapper">
                    <Image
                        src={book.coverURL || "/images/book-placeholder.png"}
                        alt={book.title}
                        width={120}
                        height={180}
                        className="vapi-cover-image !w-[120px] !h-auto shadow-md rounded-lg"
                        priority
                    />
                    <div className="vapi-mic-wrapper relative">
                        {isActive && (status === 'speaking' || status === 'thinking') && (
                            <div className="absolute inset-0 rounded-full bg-white animate-ping opacity-75" />
                        )}
                        <button
                            onClick={() => handleToggleCall(activeMode)}
                            disabled={status === 'connecting'}
                            className={`vapi-mic-btn shadow-md !w-[60px] !h-[60px] z-10 transition-all duration-200 ${
                                isActive ? 'vapi-mic-btn-active scale-105' : 'vapi-mic-btn-inactive hover:scale-105'
                            }`}
                            title={isActive ? 'End Call' : 'Start Voice Chat'}
                        >
                            {isActive ? (
                                <Mic className="size-7 text-white" />
                            ) : (
                                <MicOff className="size-7 text-[#212a3b]" />
                            )}
                        </button>
                    </div>
                </div>

                <div className="flex flex-col gap-4 flex-1">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#212a3b] mb-1">
                            {book.title}
                        </h1>
                        <p className="text-[#3d485e] font-medium">by {book.author}</p>
                    </div>

                    <div className="flex flex-wrap gap-2.5 items-center">
                        <div className="vapi-status-indicator">
                            <span className={`vapi-status-dot ${statusDisplay.color}`} />
                            <span className="vapi-status-text font-medium">{statusDisplay.label}</span>
                        </div>

                        <div className="vapi-status-indicator">
                            <span className="vapi-status-text">Voice: {book.persona || "Rachel"}</span>
                        </div>

                        <div className="vapi-status-indicator">
                            <span className="vapi-status-text">
                                {formatDuration(duration)}
                            </span>
                        </div>
                    </div>

                    {/* Mode Selector */}
                    <div className="pt-2 border-t border-[rgba(33,42,59,0.08)]">
                        <span className="text-xs font-semibold text-[#777] uppercase tracking-wider block mb-2">
                            Choose Conversation Mode:
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {modes.map(({ id, label, icon: Icon }) => {
                                const isSelected = activeMode === id;
                                return (
                                    <button
                                        key={id}
                                        type="button"
                                        disabled={isActive}
                                        onClick={() => {
                                            setActiveMode(id);
                                            toast.info(`Mode set to: ${label}`);
                                        }}
                                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                                            isSelected
                                                ? 'bg-[#212a3b] text-white border-[#212a3b] shadow-sm'
                                                : 'bg-white/80 text-[#212a3b] border-gray-200 hover:bg-white hover:border-gray-300'
                                        } ${isActive ? 'opacity-60 cursor-not-allowed' : ''}`}
                                    >
                                        <Icon className={`size-3.5 ${isSelected ? 'text-[#d4a853]' : 'text-[#3d485e]'}`} />
                                        <span>{label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Transcript Card */}
            <div className="vapi-transcript-wrapper">
                <div className="transcript-container min-h-[400px]">
                    <Transcript
                        messages={messages}
                        currentMessage={currentMessage}
                        currentUserMessage={currentUserMessage}
                        bookTitle={book.title}
                        onSelectPrompt={(_prompt) => {
                            void _prompt;
                            if (!isActive) {
                                toast.info('Starting voice call...');
                                handleToggleCall(activeMode);
                            }
                        }}
                    />
                </div>
            </div>
        </div>
    );
};

export default VapiControls;
