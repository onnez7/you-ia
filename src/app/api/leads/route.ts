import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { leads } from "@/drizzle/schema";
import { desc } from "drizzle-orm";

export async function GET() {
    try {
        const allLeads = await db.select().from(leads).orderBy(desc(leads.createdAt));
        return NextResponse.json({ data: allLeads });
    } catch {
        return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 });
    }
}
