import { streamText } from 'ai';
import { getModel } from '@/lib/llm';
import { agentTools } from '@/lib/agent';

export async function POST(req: Request) {
    const { messages, provider, model } = await req.json();

    const result = await streamText({
        model: getModel(provider, model),
        messages,
        system: "You are an automated YouTube Channel Prospecting Agent. Your job is to parse the user's intent, search YouTube, enrich the data and save them as leads, draft emails, and possibly send them. ALWAYS use your tools to perform these actions rather than just responding with text when data processing is requested. Give concise summary of what you did.",
        tools: agentTools,
    });

    return result.toTextStreamResponse();
}
