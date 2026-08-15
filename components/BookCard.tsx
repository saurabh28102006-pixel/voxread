import Link from "next/link";
import { BookCardProps } from "@/types";
import Image from "next/image";
import { Mic } from "lucide-react";

interface ExtendedBookCardProps extends BookCardProps {
    badge?: string;
}

const BookCard = ({ title, author, coverURL, slug, badge }: ExtendedBookCardProps) => {
    return (
        <Link href={`/books/${slug}`} className="group block focus:outline-none">
            <article className="book-card flex flex-col items-center text-center p-3 rounded-2xl transition-all duration-300 hover:bg-white/60 hover:shadow-soft">
                <figure className="book-card-figure relative w-full flex flex-col items-center">
                    <div className="book-card-cover-wrapper relative w-[140px] h-[210px] rounded-xl overflow-hidden shadow-book transition-all duration-300 group-hover:scale-105 group-hover:shadow-soft-lg">
                        <Image
                            src={coverURL || "/images/book-placeholder.png"}
                            alt={title}
                            fill
                            sizes="140px"
                            className="book-card-cover object-cover transition-transform duration-300 group-hover:scale-105"
                        />

                        {/* Subtle spine gradient for authentic book look */}
                        <div className="absolute inset-y-0 left-0 w-3 bg-linear-to-r from-black/20 to-transparent pointer-events-none" />

                        {/* Hover Overlay Button */}
                        <div className="absolute inset-0 bg-[#212a3b]/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 text-[#212a3b] text-xs font-bold shadow-md transform translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
                                <Mic className="size-3.5 text-[#b5892c]" />
                                <span>Voice Chat</span>
                            </span>
                        </div>

                        {badge && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-[#212a3b]/85 text-white text-[10px] font-semibold backdrop-blur-xs">
                                {badge}
                            </span>
                        )}
                    </div>

                    <figcaption className="book-card-meta mt-3.5 w-full px-1 text-center">
                        <h3 className="book-card-title text-sm font-bold font-serif text-[#212a3b] line-clamp-1 group-hover:text-[#b5892c] transition-colors">
                            {title}
                        </h3>
                        <p className="book-card-author text-xs text-[#777] line-clamp-1 mt-0.5">
                            {author}
                        </p>
                    </figcaption>
                </figure>
            </article>
        </Link>
    );
};

export default BookCard;
