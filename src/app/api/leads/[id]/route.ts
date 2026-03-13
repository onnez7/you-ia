import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { leads } from "@/drizzle/schema";
import { eq } from "drizzle-orm";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
    try {
        const { id } = params;
        const { status, notes } = await req.json();

        const result = await db.update(leads)
            .set({ status, notes, updatedAt: new Date() })
            .where(eq(leads.id, id))
            .returning();

        return NextResponse.json({ data: result[0] });
    } catch {
        return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
    }
}
