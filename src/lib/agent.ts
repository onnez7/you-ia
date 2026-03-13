/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { tool } from "ai";
import { z } from "zod";
import { searchChannelsByKeyword, getChannelDetails, extractContactEmail } from "./youtube";
import { db } from "./db";
import { leads } from "../drizzle/schema";

// ─── Tools ────────────────────────────────────────────────────────────

export const parseProspectingRequest = tool({
    description: "Parses the user prompt to extract prospecting criteria.",
    parameters: z.object({
        keywords: z.array(z.string()).describe("List of search keywords or topics"),
        country: z.string().optional().describe("2-letter ISO country code"),
        minSubscribers: z.number().optional().describe("Minimum number of subscribers"),
        maxResults: z.number().optional().describe("Maximum number of results to fetch"),
        language: z.string().optional().describe("Language for search"),
    }),
    execute: async (
        { keywords, country, minSubscribers, maxResults, language }: any,
        _options: any
    ) => {
        return {
            status: "parsed" as const,
            keywords,
            country,
            minSubscribers,
            maxResults,
            language
        };
    },
} as any);

export const youtubeSearchChannels = tool({
    description: "Searches YouTube for channels matching the criteria.",
    parameters: z.object({
        keywords: z.array(z.string()).describe("List of keywords to search"),
        maxResults: z.number().default(5).describe("Max results per query"),
        regionCode: z.string().optional().describe("2-letter ISO country code"),
    }),
    execute: async ({ keywords, maxResults, regionCode }: any, _options: any) => {
        const results = [];
        for (const kw of keywords) {
            const channels = await searchChannelsByKeyword(kw, maxResults, regionCode);
            results.push(...channels);
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const uniqueChannels = Array.from(new Map(results.map((item: any) => [item.id?.channelId, item])).values());
        return { status: "success" as const, channelsFound: uniqueChannels.length, channels: uniqueChannels };
    },
} as any);

export const enrichAndSaveLeads = tool({
    description: "Fetches deep channel details, extracts email, and saves leads to the database.",
    parameters: z.object({
        channelIds: z.array(z.string()).describe("List of YouTube Channel IDs"),
    }),
    execute: async ({ channelIds }: any, _options: any) => {
        const mockUserId = "00000000-0000-0000-0000-000000000000";
        let savedCount = 0;

        for (const id of channelIds) {
            const details = await getChannelDetails(id);
            if (!details) continue;

            const description = details.snippet?.description || "";
            const email = extractContactEmail(description);

            try {
                await db.insert(leads).values({
                    userId: mockUserId,
                    youtubeChannelId: id,
                    channelTitle: details.snippet?.title || "Unknown",
                    channelUrl: `https://www.youtube.com/channel/${id}`,
                    country: details.snippet?.country,
                    subscriberCount: parseInt(details.statistics?.subscriberCount || "0", 10),
                    viewCount: parseInt(details.statistics?.viewCount || "0", 10),
                    videoCount: parseInt(details.statistics?.videoCount || "0", 10),
                    contactEmail: email,
                    status: "new",
                });
                savedCount++;
            } catch (e) {
                console.error("Failed to save lead", id, e);
            }
        }
        return { status: "success" as const, savedLeadsCount: savedCount };
    },
} as any);

export const generateEmailForLead = tool({
    description: "Generates a personalized outreach email for a given lead and saves it as a draft.",
    parameters: z.object({
        leadId: z.string().describe("Database ID of the lead"),
        context: z.string().describe("Context or specific request for the email content"),
    }),
    execute: async ({ leadId, context }: any, _options: any) => {
        return {
            status: "draft_created" as const,
            leadId,
            preview: `Email drafted using context: ${context.substring(0, 50)}...`,
        };
    },
} as any);

export const sendEmailForLead = tool({
    description: "Sends the drafted email for a lead using Gmail API.",
    parameters: z.object({
        leadId: z.string().describe("Database ID of the lead"),
    }),
    execute: async ({ leadId }: any, _options: any) => {
        return { status: "sent_simulated" as const, leadId };
    },
} as any);

export const listSummaryOfLeads = tool({
    description: "Returns a summary of the current leads in the database.",
    parameters: z.object({}),
    execute: async (_input: any, _options: any) => {
        const allLeads = await db.select().from(leads);
        return { total: allLeads.length, leads: allLeads.map(l => ({ title: l.channelTitle, status: l.status })) };
    },
} as any);

export const debugWorkflowStep = tool({
    description: "Logs a structured debug message to display on the visual workflow canvas.",
    parameters: z.object({
        stepName: z.string(),
        details: z.string().describe("JSON string with step details"),
    }),
    execute: async ({ stepName, details }: any, _options: any) => {
        console.log(`[WORKFLOW ENGINE] Step: ${stepName}`, details);
        return { logged: true, stepName };
    },
} as any);

export const agentTools = {
    parseProspectingRequest,
    youtubeSearchChannels,
    enrichAndSaveLeads,
    generateEmailForLead,
    sendEmailForLead,
    listSummaryOfLeads,
    debugWorkflowStep,
};
