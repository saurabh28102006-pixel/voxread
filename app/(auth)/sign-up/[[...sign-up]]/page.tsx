import { SignUp } from "@clerk/nextjs";
import { CLERK_AUTH_APPEARANCE_OVERRIDE } from "@/lib/constants";
import Link from "next/link";
import Image from "next/image";

export default function SignUpPage() {
    return (
        <main className="min-h-screen flex flex-col items-center justify-center py-12 px-4 bg-(--bg-primary)">
            <Link href="/" className="flex items-center gap-2.5 mb-8 group">
                <div className="w-10 h-10 rounded-xl bg-white border border-[rgba(33,42,59,0.1)] flex items-center justify-center shadow-xs transition-transform group-hover:scale-105">
                    <Image src="/assets/logo.svg" alt="VoxRead" width={26} height={26} priority />
                </div>
                <span className="text-3xl font-serif font-bold text-[#212a3b]">
                    Vox<span className="text-[#b5892c]">Read</span>
                </span>
            </Link>

            <div className="w-full max-w-md bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-2xl border border-[rgba(33,42,59,0.08)] shadow-soft-lg">
                <SignUp
                    appearance={{
                        elements: CLERK_AUTH_APPEARANCE_OVERRIDE,
                    }}
                />
            </div>
        </main>
    );
}
