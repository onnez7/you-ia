import { NextResponse } from "next/server";
import { getOAuth2Client } from "@/lib/gmail";
import { db } from "@/lib/db";
import { googleAccounts } from "@/drizzle/schema";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code");

    if (!code) {
        return NextResponse.json({ error: "No code provided" }, { status: 400 });
    }

    try {
        const oauth2Client = getOAuth2Client();
        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);

        // Hardcode user ID for mockup purposes
        const mockUserId = "00000000-0000-0000-0000-000000000000";

        // You can get the email address via a fast API call here if you wish, 
        // but for now we store the token.
        await db.insert(googleAccounts).values({
            userId: mockUserId,
            accessToken: tokens.access_token || "",
            refreshToken: tokens.refresh_token || "",
            tokenExpiresAt: new Date(tokens.expiry_date || Date.now() + 3600000),
            emailAddress: "user@example.com", // Normally fetch via userinfo API
        });

        return NextResponse.redirect(new URL("/settings", req.url));
    } catch (error) {
        console.error("Auth error", error);
        return NextResponse.json({ error: "Failed to authenticate" }, { status: 500 });
    }
}
