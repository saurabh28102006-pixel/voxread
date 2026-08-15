import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Sparkles, BookOpen, Cpu, Headphones } from 'lucide-react';

const HeroSection = () => {
    return (
        <section className="wrapper mb-10 md:mb-14">
            <div className="library-hero-card relative overflow-hidden">
                <div className="library-hero-content relative z-10">
                    {/* Left Part */}
                    <div className="library-hero-text">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-[rgba(33,42,59,0.1)] text-[#212a3b] text-xs font-semibold tracking-wide mb-3 shadow-xs">
                            <Sparkles className="size-3.5 text-[#b5892c]" />
                            <span>Conversational AI for Books</span>
                        </div>

                        <h1 className="library-hero-title text-4xl sm:text-5xl font-serif font-bold text-[#212a3b] tracking-tight leading-tight">
                            Your Smart <br className="hidden sm:block" />
                            Voice Library
                        </h1>
                        <p className="library-hero-description text-base text-[#3d485e] max-w-md mt-2">
                            Transform any PDF book into interactive real-time AI voice discussions. Ask questions, explore concepts, and learn verbally.
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-3 mt-5">
                            <Link href="/books/new" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#212a3b] hover:bg-[#3d485e] text-white font-medium text-sm transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5">
                                <Plus className="size-4" />
                                <span>Upload New Book</span>
                            </Link>
                        </div>
                    </div>

                    {/* Center Part - Desktop */}
                    <div className="library-hero-illustration-desktop">
                        <Image
                            src="/assets/hero-illustration.png"
                            alt="Vintage books and a globe"
                            width={380}
                            height={380}
                            className="object-contain drop-shadow-sm"
                            priority
                        />
                    </div>

                    {/* Center Part - Mobile (Hidden on Desktop) */}
                    <div className="library-hero-illustration">
                        <Image
                            src="/assets/hero-illustration.png"
                            alt="Vintage books and a globe"
                            width={280}
                            height={280}
                            className="object-contain"
                        />
                    </div>

                    {/* Right Part - Steps Card */}
                    <div className="library-steps-card min-w-[270px] max-w-[290px] z-10 bg-white/95 backdrop-blur-sm border border-[rgba(33,42,59,0.08)] rounded-2xl p-5 shadow-soft-md">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#777] block mb-4">
                            How it works:
                        </span>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <div className="w-8 h-8 min-w-8 min-h-8 rounded-xl bg-[#f8f4e9] border border-[#212a3b]/10 flex items-center justify-center font-bold text-xs text-[#212a3b]">
                                    <BookOpen className="size-4 text-[#b5892c]" />
                                </div>
                                <div className="flex flex-col">
                                    <h3 className="text-sm font-bold text-[#212a3b]">1. Upload PDF</h3>
                                    <p className="text-xs text-gray-500">Drop your book file</p>
                                </div>
                            </li>

                            <li className="flex items-start gap-3">
                                <div className="w-8 h-8 min-w-8 min-h-8 rounded-xl bg-[#f8f4e9] border border-[#212a3b]/10 flex items-center justify-center font-bold text-xs text-[#212a3b]">
                                    <Cpu className="size-4 text-[#b5892c]" />
                                </div>
                                <div className="flex flex-col">
                                    <h3 className="text-sm font-bold text-[#212a3b]">2. AI Ingestion</h3>
                                    <p className="text-xs text-gray-500">Deep semantic indexing</p>
                                </div>
                            </li>

                            <li className="flex items-start gap-3">
                                <div className="w-8 h-8 min-w-8 min-h-8 rounded-xl bg-[#f8f4e9] border border-[#212a3b]/10 flex items-center justify-center font-bold text-xs text-[#212a3b]">
                                    <Headphones className="size-4 text-[#b5892c]" />
                                </div>
                                <div className="flex flex-col">
                                    <h3 className="text-sm font-bold text-[#212a3b]">3. Voice Chat</h3>
                                    <p className="text-xs text-gray-500">Natural voice Q&A</p>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
