'use server';

import { CreateBook, IBook, IBookSegment, TextSegment } from "@/types";
import { sql, initDatabase } from "@/database/postgres";
import { generateSlug, serializeData } from "@/lib/utils";
import { v4 as uuidv4 } from "uuid";

// Helper to map PostgreSQL snake_case row to IBook camelCase format
function mapBookRow(row: Record<string, unknown>): IBook {
    return {
        _id: String(row._id || row.id || ''),
        id: String(row._id || row.id || ''),
        clerkId: String(row.clerk_id || ''),
        title: String(row.title || ''),
        slug: String(row.slug || ''),
        author: String(row.author || ''),
        persona: row.persona ? String(row.persona) : undefined,
        fileURL: String(row.file_url || ''),
        fileBlobKey: String(row.file_blob_key || ''),
        coverURL: String(row.cover_url || ''),
        coverBlobKey: row.cover_blob_key ? String(row.cover_blob_key) : undefined,
        fileSize: Number(row.file_size || 0),
        totalSegments: Number(row.total_segments || 0),
        createdAt: row.created_at as string | Date,
        updatedAt: row.updated_at as string | Date,
    };
}

// Helper to map PostgreSQL snake_case row to IBookSegment
function mapSegmentRow(row: Record<string, unknown>): IBookSegment {
    return {
        _id: String(row._id || row.id || ''),
        id: String(row._id || row.id || ''),
        clerkId: String(row.clerk_id || ''),
        bookId: String(row.book_id || ''),
        content: String(row.content || ''),
        segmentIndex: Number(row.segment_index || 0),
        pageNumber: row.page_number ? Number(row.page_number) : undefined,
        wordCount: Number(row.word_count || 0),
        createdAt: row.created_at as string | Date,
        updatedAt: row.updated_at as string | Date,
    };
}

export const getAllBooks = async (search?: string) => {
    try {
        await initDatabase();

        let rows: Record<string, unknown>[];

        if (search && search.trim()) {
            const searchTerm = `%${search.trim()}%`;
            rows = await sql`
                SELECT * FROM books
                WHERE title ILIKE ${searchTerm} OR author ILIKE ${searchTerm}
                ORDER BY created_at DESC
            `;
        } else {
            rows = await sql`
                SELECT * FROM books
                ORDER BY created_at DESC
            `;
        }

        const books = rows.map(mapBookRow);

        return {
            success: true,
            data: serializeData(books),
        };
    } catch (e) {
        console.error('Error connecting to Neon database in getAllBooks', e);
        return {
            success: false,
            error: (e as Error).message,
        };
    }
};

export const checkBookExists = async (title: string) => {
    try {
        await initDatabase();

        const slug = generateSlug(title);

        const rows = await sql`
            SELECT * FROM books
            WHERE slug = ${slug}
            LIMIT 1
        `;

        if (rows.length > 0) {
            return {
                exists: true,
                book: serializeData(mapBookRow(rows[0])),
            };
        }

        return {
            exists: false,
        };
    } catch (e) {
        console.error('Error checking book exists', e);
        return {
            exists: false,
            error: (e as Error).message,
        };
    }
};

export const createBook = async (data: CreateBook) => {
    try {
        await initDatabase();

        const slug = generateSlug(data.title);

        const existingRows = await sql`
            SELECT * FROM books
            WHERE slug = ${slug}
            LIMIT 1
        `;

        if (existingRows.length > 0) {
            return {
                success: true,
                data: serializeData(mapBookRow(existingRows[0])),
                alreadyExists: true,
            };
        }

        const { getUserPlan } = await import("@/lib/subscription.server");
        const { PLAN_LIMITS } = await import("@/lib/subscription-constants");
        const { auth } = await import("@clerk/nextjs/server");
        const { userId } = await auth();

        if (!userId || userId !== data.clerkId) {
            return { success: false, error: "Unauthorized" };
        }

        const plan = await getUserPlan();
        const limits = PLAN_LIMITS[plan];

        const countResult = await sql`
            SELECT COUNT(*)::int as count FROM books
            WHERE clerk_id = ${userId}
        `;

        const bookCount = countResult[0]?.count || 0;

        if (bookCount >= limits.maxBooks) {
            const { revalidatePath } = await import("next/cache");
            revalidatePath("/");

            return {
                success: false,
                error: `You have reached the maximum number of books allowed for your ${plan} plan (${limits.maxBooks}). Please upgrade to add more books.`,
                isBillingError: true,
            };
        }

        const bookId = uuidv4();

        const insertedRows = await sql`
            INSERT INTO books (
                _id, clerk_id, title, slug, author, persona,
                file_url, file_blob_key, cover_url, cover_blob_key,
                file_size, total_segments, created_at, updated_at
            ) VALUES (
                ${bookId},
                ${userId},
                ${data.title},
                ${slug},
                ${data.author},
                ${data.persona || null},
                ${data.fileURL},
                ${data.fileBlobKey},
                ${data.coverURL || null},
                ${data.coverBlobKey || null},
                ${data.fileSize},
                0,
                NOW(),
                NOW()
            )
            RETURNING *
        `;

        return {
            success: true,
            data: serializeData(mapBookRow(insertedRows[0])),
        };
    } catch (e) {
        console.error('Error creating a book in Neon', e);
        return {
            success: false,
            error: (e as Error).message,
        };
    }
};

export const getBookBySlug = async (slug: string) => {
    try {
        await initDatabase();

        const rows = await sql`
            SELECT * FROM books
            WHERE slug = ${slug}
            LIMIT 1
        `;

        if (rows.length === 0) {
            const { sampleBooks } = await import("@/lib/constants");
            const sample = sampleBooks.find((b) => b.slug === slug);
            if (sample) {
                return {
                    success: true,
                    data: {
                        _id: sample._id,
                        id: sample._id,
                        clerkId: 'system',
                        title: sample.title,
                        slug: sample.slug,
                        author: sample.author,
                        persona: 'rachel',
                        fileURL: '',
                        fileBlobKey: '',
                        coverURL: sample.coverURL,
                        fileSize: 1024,
                        totalSegments: 0,
                    } as IBook,
                };
            }
            return { success: false, error: 'Book not found' };
        }

        return {
            success: true,
            data: serializeData(mapBookRow(rows[0])),
        };
    } catch (e) {
        console.error('Error fetching book by slug', e);
        return {
            success: false,
            error: (e as Error).message,
        };
    }
};

export const saveBookSegments = async (bookId: string, clerkId: string, segments: TextSegment[]) => {
    try {
        await initDatabase();

        console.log(`Saving ${segments.length} book segments to Neon PostgreSQL...`);

        // Batch insert in chunks of 50 to avoid oversized SQL queries
        const chunkSize = 50;
        for (let i = 0; i < segments.length; i += chunkSize) {
            const chunk = segments.slice(i, i + chunkSize);

            for (const seg of chunk) {
                const segId = uuidv4();
                await sql`
                    INSERT INTO book_segments (
                        _id, clerk_id, book_id, content, segment_index, page_number, word_count, created_at, updated_at
                    ) VALUES (
                        ${segId},
                        ${clerkId},
                        ${bookId},
                        ${seg.text},
                        ${seg.segmentIndex},
                        ${seg.pageNumber || null},
                        ${seg.wordCount},
                        NOW(),
                        NOW()
                    )
                `;
            }
        }

        await sql`
            UPDATE books
            SET total_segments = ${segments.length}, updated_at = NOW()
            WHERE _id = ${bookId}
        `;

        console.log('Book segments saved successfully to Neon PostgreSQL.');

        return {
            success: true,
            data: { segmentsCreated: segments.length },
        };
    } catch (e) {
        console.error('Error saving book segments', e);
        return {
            success: false,
            error: (e as Error).message,
        };
    }
};

// Searches book segments using PostgreSQL ILIKE matching
export const searchBookSegments = async (bookId: string, query: string, limit: number = 5) => {
    try {
        await initDatabase();

        console.log(`Searching for: "${query}" in book ${bookId}`);

        // Resolve bookId whether passed as UUID, ID or slug
        let resolvedBookId = bookId;
        const bookCheck = await sql`
            SELECT _id FROM books 
            WHERE _id = ${bookId} OR slug = ${bookId} 
            LIMIT 1
        `;
        if (bookCheck.length > 0) {
            resolvedBookId = bookCheck[0]._id;
        }

        const keywords = query.split(/\s+/).filter((k) => k.length > 2);

        let rows: Record<string, unknown>[] = [];

        if (keywords.length > 0) {
            const pattern = `%${keywords.join('%')}%`;
            rows = await sql`
                SELECT _id, book_id, content, segment_index, page_number, word_count
                FROM book_segments
                WHERE book_id = ${resolvedBookId} AND content ILIKE ${pattern}
                ORDER BY segment_index ASC
                LIMIT ${limit}
            `;
        }

        // Fallback to first keyword if compound pattern yielded no results
        if (rows.length === 0 && keywords.length > 0) {
            const firstKeyword = `%${keywords[0]}%`;
            rows = await sql`
                SELECT _id, book_id, content, segment_index, page_number, word_count
                FROM book_segments
                WHERE book_id = ${resolvedBookId} AND content ILIKE ${firstKeyword}
                ORDER BY segment_index ASC
                LIMIT ${limit}
            `;
        }

        // If still empty, return top segments of the book
        if (rows.length === 0) {
            rows = await sql`
                SELECT _id, book_id, content, segment_index, page_number, word_count
                FROM book_segments
                WHERE book_id = ${resolvedBookId}
                ORDER BY segment_index ASC
                LIMIT ${limit}
            `;
        }

        console.log(`Search complete. Found ${rows.length} results`);

        const data = rows.map(mapSegmentRow);

        return {
            success: true,
            data: serializeData(data),
        };
    } catch (error) {
        console.error('Error searching segments in PostgreSQL:', error);
        return {
            success: false,
            error: (error as Error).message,
            data: [],
        };
    }
};
