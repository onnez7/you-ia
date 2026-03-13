import { NextResponse } from "next/server";
import { getAvailableProviders } from "@/lib/llm";

export async function GET() {
    const providers = getAvailableProviders();
    const defaultProvider = process.env.DEFAULT_LLM_PROVIDER || "local-ollama";
    const defaultModel = process.env.DEFAULT_LLM_MODEL || "llama3";

    return NextResponse.json({
        providers,
        defaultProvider,
        defaultModel,
    });
}
