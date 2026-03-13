import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { outreachEmails, googleAccounts, leads } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { getGmailClientForUser, sendEmail } from "@/lib/gmail";

export async function POST(req: Request) {
    try {
        const { emailId } = await req.json();

        const emailRecords = await db.select().from(outreachEmails).where(eq(outreachEmails.id, emailId));
        if (!emailRecords.length) {
            return NextResponse.json({ error: "Email draft not found" }, { status: 404 });
        }
        const emailData = emailRecords[0];

        const accountRecords = await db.select().from(googleAccounts).where(eq(googleAccounts.userId, emailData.userId));
        if (!accountRecords.length) {
            return NextResponse.json({ error: "Google account not connected" }, { status: 400 });
        }
        const account = accountRecords[0];

        const gmail = await getGmailClientForUser(account.accessToken, account.refreshToken);

        await sendEmail(gmail, emailData.sentTo, emailData.subject, emailData.body);

        await db.update(outreachEmails)
            .set({ status: "sent", sentAt: new Date() })
            .where(eq(outreachEmails.id, emailId));

        await db.update(leads)
            .set({ status: "emailed" })
            .where(eq(leads.id, emailData.leadId));

        return NextResponse.json({ success: true });
    } catch (err: unknown) {
        console.error("Send email error:", err);
        return NextResponse.json({ error: "Failed to send email", details: err instanceof Error ? err.message : String(err) }, { status: 500 });
    }
}
