'use client';

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SignedIn, SignedOut, SignInButton, UserButton, useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { BookOpen, PlusCircle } from "lucide-react";

const navItems = [
    { label: "Library", href: "/", icon: BookOpen },
    { label: "Upload Book", href: "/books/new", icon: PlusCircle },
];

const Navbar = () => {
    const pathName = usePathname();
    const { user } = useUser();

    return (
        <header className="w-full fixed top-0 left-0 z-50 bg-[#f8f4e9]/90 backdrop-blur-md border-b border-[rgba(33,42,59,0.06)] shadow-xs transition-all">
            <div className="wrapper navbar-height py-3.5 flex justify-between items-center">
                {/* Brand Logo */}
                <Link href="/" className="flex gap-2.5 items-center group">
                    <div className="w-9 h-9 rounded-xl bg-white/80 border border-[rgba(33,42,59,0.1)] flex items-center justify-center shadow-xs transition-transform duration-200 group-hover:scale-105">
                        <Image src="/assets/logo.svg" alt="VoxRead" width={24} height={24} priority />
                    </div>
                    <span className="text-2xl font-serif font-bold tracking-tight text-[#212a3b]">
                        Vox<span className="text-[#b5892c]">Read</span>
                    </span>
                </Link>

                {/* Nav Links */}
                <nav className="flex gap-4 sm:gap-6 items-center">
                    <div className="flex items-center gap-1.5 bg-white/60 p-1 rounded-xl border border-[rgba(33,42,59,0.08)]">
                        {navItems.map(({ label, href, icon: Icon }) => {
                            const isActive = pathName === href || (href !== '/' && pathName.startsWith(href));

                            return (
                                <Link
                                    href={href}
                                    key={label}
                                    className={cn(
                                        'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                                        isActive
                                            ? 'bg-[#212a3b] text-white shadow-xs'
                                            : 'text-[#3d485e] hover:text-[#212a3b] hover:bg-white/80'
                                    )}
                                >
                                    <Icon className="size-3.5" />
                                    <span>{label}</span>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Auth Area */}
                    <div className="flex items-center gap-3">
                        <SignedOut>
                            <SignInButton mode="modal">
                                <button className="px-4 py-2 rounded-xl bg-[#212a3b] hover:bg-[#3d485e] text-white text-xs font-semibold transition-all shadow-xs cursor-pointer">
                                    Sign In
                                </button>
                            </SignInButton>
                        </SignedOut>
                        <SignedIn>
                            <div className="flex items-center gap-2.5 pl-2">
                                <UserButton />
                                {user?.firstName && (
                                    <span className="text-xs font-bold text-[#212a3b] hidden sm:inline-block">
                                        {user.firstName}
                                    </span>
                                )}
                            </div>
                        </SignedIn>
                    </div>
                </nav>
            </div>
        </header>
    );
};

export default Navbar;
