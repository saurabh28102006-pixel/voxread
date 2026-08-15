import { getBookBySlug } from "@/lib/actions/book.actions";
import VapiControls from "@/components/VapiControls";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { redirect } from "next/navigation";

export default async function BookDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getBookBySlug(slug);

  if (!result.success || !result.data) {
    redirect("/");
  }

  const book = result.data;

  return (
    <main className="min-h-screen py-10 px-4 pt-24 bg-(--bg-primary)">
      <div className="max-w-4xl mx-auto mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/80 hover:bg-white border border-[rgba(33,42,59,0.08)] text-[#212a3b] text-xs font-semibold shadow-xs transition-all hover:shadow-sm"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Library</span>
        </Link>
      </div>

      <VapiControls book={book} />
    </main>
  );
}
