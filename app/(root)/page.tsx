import React from 'react';
import HeroSection from "@/components/HeroSection";
import BookCard from "@/components/BookCard";
import { getAllBooks } from "@/lib/actions/book.actions";
import Search from "@/components/Search";
import { BookOpen, Sparkles, Plus, SearchX } from "lucide-react";
import Link from "next/link";
import { IBook } from "@/types";

const Page = async ({ searchParams }: { searchParams: Promise<{ query?: string }> }) => {
    const { query } = await searchParams;

    const bookResults = await getAllBooks(query);
    const allBooks: IBook[] = bookResults.success ? bookResults.data ?? [] : [];

    // Separate user uploaded books from system classic books
    const userUploadedBooks = allBooks.filter((b) => b.clerkId !== 'system');
    const systemBooks = allBooks.filter((b) => b.clerkId === 'system');

    const hasUserUploads = userUploadedBooks.length > 0;
    const totalVisibleBooks = allBooks.length;

    return (
        <main className="wrapper container pb-20 pt-4">
            <HeroSection />

            {/* Library Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <div className="flex items-center gap-2.5">
                        <h2 className="text-3xl font-serif font-bold text-[#212a3b]">
                            {query ? `Search Results for "${query}"` : 'Library & Classics'}
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#212a3b]/10 text-[#212a3b] text-xs font-bold">
                            {totalVisibleBooks} {totalVisibleBooks === 1 ? 'Book' : 'Books'}
                        </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#777] mt-1">
                        Click any book to start an interactive AI voice conversation
                    </p>
                </div>

                <div className="w-full sm:w-80">
                    <Search />
                </div>
            </div>

            {/* 1. User Uploaded Books (if any) */}
            {hasUserUploads && (
                <section className="mb-12">
                    <div className="flex items-center justify-between mb-5 pb-2 border-b border-[rgba(33,42,59,0.08)]">
                        <div className="flex items-center gap-2">
                            <Sparkles className="size-4 text-[#b5892c]" />
                            <h3 className="text-xl font-serif font-bold text-[#212a3b]">
                                Your Uploads ({userUploadedBooks.length})
                            </h3>
                        </div>
                        <Link
                            href="/books/new"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#212a3b] hover:text-[#b5892c] transition-colors"
                        >
                            <Plus className="size-3.5" />
                            <span>Upload Another</span>
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                        {userUploadedBooks.map((book) => (
                            <BookCard
                                key={book._id}
                                title={book.title}
                                author={book.author}
                                coverURL={book.coverURL}
                                slug={book.slug}
                                badge="Your Book"
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* 2. System Classic Books */}
            {systemBooks.length > 0 && (
                <section>
                    {hasUserUploads && !query && (
                        <div className="flex items-center gap-2 mb-5 pb-2 border-b border-[rgba(33,42,59,0.08)]">
                            <BookOpen className="size-4 text-[#3d485e]" />
                            <h3 className="text-xl font-serif font-bold text-[#212a3b]">
                                Featured Classics & Best-Sellers
                            </h3>
                        </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                        {systemBooks.map((book) => (
                            <BookCard
                                key={book._id}
                                title={book.title}
                                author={book.author}
                                coverURL={book.coverURL}
                                slug={book.slug}
                            />
                        ))}
                    </div>
                </section>
            )}

            {/* 3. Empty Search State */}
            {totalVisibleBooks === 0 && (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-2xl bg-white/50 border border-dashed border-gray-300">
                    <div className="w-14 h-14 rounded-full bg-[#f8f4e9] flex items-center justify-center mb-4">
                        <SearchX className="size-7 text-[#777]" />
                    </div>
                    <h3 className="text-xl font-serif font-bold text-[#212a3b] mb-1">
                        No books found for &ldquo;{query}&rdquo;
                    </h3>
                    <p className="text-sm text-[#777] max-w-md mb-6">
                        We couldn&apos;t find any books matching your search. Try a different title or author, or upload your own PDF!
                    </p>
                    <div className="flex items-center gap-3">
                        <Link
                            href="/"
                            className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-[#212a3b] hover:bg-gray-50 shadow-xs"
                        >
                            Clear Search
                        </Link>
                        <Link
                            href="/books/new"
                            className="px-4 py-2 rounded-xl bg-[#212a3b] text-xs font-semibold text-white hover:bg-[#3d485e] shadow-xs"
                        >
                            Upload this Book
                        </Link>
                    </div>
                </div>
            )}
        </main>
    );
};

export default Page;
