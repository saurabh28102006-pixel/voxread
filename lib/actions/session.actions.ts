'use server';

import { EndSessionResult, StartSessionResult } from "@/types";
import { sql, initDatabase } from "@/database/postgres";
import { getCurrentBillingPeriodStart } from "@/lib/subscription-constants";
import { v4 as uuidv4 } from "uuid";

export const startVoiceSession = async (clerkId: string, bookId: string): Promise<StartSessionResult> => {
    try {
        await initDatabase();

        const { getUserPlan } = await import("@/lib/subscription.server");
        const { PLAN_LIMITS } = await import("@/lib/subscription-constants");

        const plan = await getUserPlan();
        const limits = PLAN_LIMITS[plan];
        const billingPeriodStart = getCurrentBillingPeriodStart();

        const countResult = await sql`
            SELECT COUNT(*)::int as count FROM voice_sessions
            WHERE clerk_id = ${clerkId}
            AND billing_period_start >= ${billingPeriodStart.toISOString()}
        `;

        const sessionCount = countResult[0]?.count || 0;

        if (sessionCount >= limits.maxSessionsPerMonth) {
            const { revalidatePath } = await import("next/cache");
            revalidatePath("/");

            return {
                success: false,
                error: `You have reached the monthly session limit for your ${plan} plan (${limits.maxSessionsPerMonth}). Please upgrade for more sessions.`,
                isBillingError: true,
            };
        }

        const sessionId = uuidv4();

        await sql`
            INSERT INTO voice_sessions (
                _id, clerk_id, book_id, started_at, duration_seconds,
                billing_period_start, created_at, updated_at
            ) VALUES (
                ${sessionId},
                ${clerkId},
                ${bookId},
                NOW(),
                0,
                ${billingPeriodStart.toISOString()},
                NOW(),
                NOW()
            )
        `;

        return {
            success: true,
            sessionId: sessionId,
            maxDurationMinutes: limits.maxDurationPerSession,
        };
    } catch (e) {
        console.error('Error starting voice session in Neon', e);
        return { success: false, error: 'Failed to start voice session. Please try again later.' };
    }
};

export const endVoiceSession = async (sessionId: string, durationSeconds: number): Promise<EndSessionResult> => {
    try {
        await initDatabase();

        await sql`
            UPDATE voice_sessions
            SET ended_at = NOW(), duration_seconds = ${durationSeconds}, updated_at = NOW()
            WHERE _id = ${sessionId}
        `;

        return { success: true };
    } catch (e) {
        console.error('Error ending voice session in Neon', e);
        return { success: false, error: 'Failed to end voice session. Please try again later.' };
    }
};
