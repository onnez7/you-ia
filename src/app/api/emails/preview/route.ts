import { NextResponse } from "next/server";
import { generateText } from "ai";
import { getModel } from "@/lib/llm";
import { db } from "@/lib/db";
import { leads, outreachEmails } from "@/drizzle/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
    try {
        const { leadId, context, provider, model } = await req.json();

        const leadRecords = await db.select().from(leads).where(eq(leads.id, leadId));
        if (!leadRecords.length) {
            return NextResponse.json({ error: "Lead not found" }, { status: 404 });
        }
        const lead = leadRecords[0];

        // Generate email preview using the selected LLM
        const prompt = `Write a personalized outreach email to ${lead.channelTitle}. Context: ${context}. Keep it professional and concise.`;
        const result = await generateText({
            model: getModel(provider, model),
            prompt,
        });

        const body = result.text;
        const subject = `Collaboration with ${lead.channelTitle}`;

        const newEmail = await db.insert(outreachEmails).values({
            userId: lead.userId,
            leadId: lead.id,
            subject,
            body,
            previewBody: body.substring(0, 100),
            sentTo: lead.contactEmail || "",
            status: "draft",
        }).returning();

        return NextResponse.json({ data: newEmail[0] });
    } catch {
        return NextResponse.json({ error: "Failed to generate email" }, { status: 500 });
    }
}
