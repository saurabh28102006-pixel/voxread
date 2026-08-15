import { neon } from '@neondatabase/serverless';
import { sampleBooks } from '@/lib/constants';

export const sql = neon(process.env.DATABASE_URL || '');

let tablesInitialized = false;

// Sample rich knowledge content for sample books to enable full voice interaction
const sampleBookData: Record<string, { summary: string; segments: string[] }> = {
    'clean-code': {
        summary: 'Clean Code by Robert C. Martin provides principles and best practices for writing readable, maintainable, and craftsmanship-quality software.',
        segments: [
            'Chapter 1: Clean Code. Clean code is simple and direct. It reads like well-written prose and never obscures the designer intent. The Boy Scout Rule states: always leave the code cleaner than you found it.',
            'Chapter 2: Meaningful Names. Use intention-revealing names. Choose pronounceable and searchable names. Avoid disinformation and cryptic abbreviations.',
            'Chapter 3: Functions. Functions should do one thing, do it well, and do it only. They should be small, have no side effects, and accept ideally 0 to 2 arguments.',
            'Chapter 4: Comments. Comments do not make up for bad code. Clear and expressive code with few comments is far superior to cluttered code with lots of comments.',
            'Chapter 6: Error Handling. Use exceptions rather than return error codes. Do not return null and do not pass null.',
        ],
    },
    'rich-dad-poor-dad': {
        summary: 'Rich Dad Poor Dad by Robert Kiyosaki teaches financial literacy, the difference between assets and liabilities, and building passive income through entrepreneurship and investing.',
        segments: [
            'Lesson 1: The Rich Don’t Work for Money. The poor and middle class work for money. The rich make money work for them through assets and investments.',
            'Lesson 2: Why Teach Financial Literacy. It is not how much money you make; it is how much money you keep. An asset puts money in your pocket. A liability takes money out of your pocket.',
            'Lesson 3: Mind Your Own Business. Keep your daytime job, but start acquiring real assets like real estate, stocks, and intellectual property rather than liabilities.',
            'Lesson 4: The History of Taxes and the Power of Corporations. The rich use corporate structures to earn, spend before taxes, and pay tax only on what remains.',
            'Lesson 5: The Rich Invent Money. Financial intelligence gives you the ability to identify opportunities, raise capital, and organize smart people.',
        ],
    },
    'atomic-habits': {
        summary: 'Atomic Habits by James Clear explains how tiny 1% changes compound into remarkable transformations using the four laws of behavior change.',
        segments: [
            'The 1st Law: Make It Obvious. Design your environment to make the cues of good habits prominent and obvious, such as habit stacking.',
            'The 2nd Law: Make It Attractive. Use temptation bundling and join a culture where your desired behavior is the normal behavior.',
            'The 3rd Law: Make It Easy. Reduce friction for good habits, increase friction for bad habits, and apply the Two-Minute Rule to start.',
            'The 4th Law: Make It Satisfying. Use immediate reinforcement, habit trackers, and never miss twice to sustain consistency over time.',
        ],
    },
    'deep-work': {
        summary: 'Deep Work by Cal Newport reveals how focused, uninterrupted work is becoming rare and increasingly valuable in our distracted economy.',
        segments: [
            'Rule 1: Work Deeply. Choose a depth philosophy (monastic, bimodal, rhythmic, or journalistic) and build strong rituals and shutdown routines.',
            'Rule 2: Embrace Boredom. Overcome mental restlessness and train your ability to focus without reaching for constant distractions.',
            'Rule 3: Quit Social Media. Apply the law of the vital few to your digital tools and curate only high-value communication channels.',
            'Rule 4: Drain the Shallows. Schedule every minute of your day, cap your work day, and ruthlessly minimize shallow logistics.',
        ],
    },
};

/**
 * Initializes tables in Neon PostgreSQL and seeds sample books.
 */
export async function initDatabase() {
    if (tablesInitialized) return;

    if (!process.env.DATABASE_URL) {
        throw new Error('DATABASE_URL is missing in environment variables');
    }

    try {
        const client = neon(process.env.DATABASE_URL);

        // 1. Books Table
        await client`
            CREATE TABLE IF NOT EXISTS books (
                _id VARCHAR(255) PRIMARY KEY,
                clerk_id VARCHAR(255) NOT NULL,
                title TEXT NOT NULL,
                slug TEXT UNIQUE NOT NULL,
                author TEXT NOT NULL,
                persona TEXT,
                file_url TEXT NOT NULL,
                file_blob_key TEXT NOT NULL,
                cover_url TEXT,
                cover_blob_key TEXT,
                file_size BIGINT NOT NULL,
                total_segments INT DEFAULT 0,
                created_at TIMESTAMPTZ DEFAULT NOW(),
                updated_at TIMESTAMPTZ DEFAULT NOW()
            );
        `;

        // 2. Book Segments Table
        await client`
            CREATE TABLE IF NOT EXISTS book_segments (
                _id VARCHAR(255) PRIMARY KEY,
                clerk_id VARCHAR(255) NOT NULL,
                book_id VARCHAR(255) NOT NULL,
                content TEXT NOT NULL,
                segment_index INT NOT NULL,
                page_number INT,
                word_count INT NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW(),
                updated_at TIMESTAMPTZ DEFAULT NOW()
            );
        `;

        // 3. Voice Sessions Table (unconstrained book_id for sample & custom books)
        await client`
            CREATE TABLE IF NOT EXISTS voice_sessions (
                _id VARCHAR(255) PRIMARY KEY,
                clerk_id VARCHAR(255) NOT NULL,
                book_id VARCHAR(255) NOT NULL,
                started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                ended_at TIMESTAMPTZ,
                duration_seconds INT NOT NULL DEFAULT 0,
                billing_period_start TIMESTAMPTZ NOT NULL,
                created_at TIMESTAMPTZ DEFAULT NOW(),
                updated_at TIMESTAMPTZ DEFAULT NOW()
            );
        `;

        // Drop foreign key constraints on existing tables if they exist to prevent constraint errors
        try {
            await client`ALTER TABLE voice_sessions DROP CONSTRAINT IF EXISTS voice_sessions_book_id_fkey;`;
            await client`ALTER TABLE book_segments DROP CONSTRAINT IF EXISTS book_segments_book_id_fkey;`;
        } catch {
            // Ignore if constraints do not exist
        }

        // Create indexes
        await client`CREATE INDEX IF NOT EXISTS idx_books_slug ON books(slug);`;
        await client`CREATE INDEX IF NOT EXISTS idx_books_clerk_id ON books(clerk_id);`;
        await client`CREATE INDEX IF NOT EXISTS idx_book_segments_book_id ON book_segments(book_id);`;
        await client`CREATE INDEX IF NOT EXISTS idx_voice_sessions_clerk_billing ON voice_sessions(clerk_id, billing_period_start);`;

        // Seed sample books into books and book_segments table
        for (const book of sampleBooks) {
            const extraData = sampleBookData[book.slug] || {
                summary: `${book.title} by ${book.author}. A classic book for discussion and insight.`,
                segments: [
                    `${book.title} by ${book.author}. This book contains essential concepts and life lessons.`,
                    `Key Themes in ${book.title}: Deep exploration of core principles, practical ideas, and perspectives.`,
                ],
            };

            await client`
                INSERT INTO books (
                    _id, clerk_id, title, slug, author, persona,
                    file_url, file_blob_key, cover_url, cover_blob_key,
                    file_size, total_segments, created_at, updated_at
                ) VALUES (
                    ${book._id},
                    'system',
                    ${book.title},
                    ${book.slug},
                    ${book.author},
                    'rachel',
                    ${book.coverURL},
                    'sample',
                    ${book.coverURL},
                    'sample',
                    1024000,
                    ${extraData.segments.length},
                    NOW(),
                    NOW()
                )
                ON CONFLICT (slug) DO UPDATE SET
                    cover_url = EXCLUDED.cover_url,
                    total_segments = EXCLUDED.total_segments;
            `;

            // Insert book segments for search & Vapi
            for (let idx = 0; idx < extraData.segments.length; idx++) {
                const segText = extraData.segments[idx];
                const segId = `seg-${book._id}-${idx}`;
                await client`
                    INSERT INTO book_segments (
                        _id, clerk_id, book_id, content, segment_index, page_number, word_count, created_at, updated_at
                    ) VALUES (
                        ${segId},
                        'system',
                        ${book._id},
                        ${segText},
                        ${idx},
                        ${idx + 1},
                        ${segText.split(' ').length},
                        NOW(),
                        NOW()
                    )
                    ON CONFLICT (_id) DO NOTHING;
                `;
            }
        }

        tablesInitialized = true;
        console.log('Neon PostgreSQL tables & sample books initialized and seeded successfully.');
    } catch (error) {
        console.error('Error initializing PostgreSQL tables:', error);
        throw error;
    }
}
