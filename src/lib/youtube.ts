import { google } from "googleapis";

const youtube = google.youtube({
    version: "v3",
    auth: process.env.YOUTUBE_API_KEY,
});

export async function searchChannelsByKeyword(
    query: string,
    maxResults: number = 10,
    regionCode?: string
) {
    const response = await youtube.search.list({
        part: ["snippet"],
        q: query,
        type: ["channel"],
        maxResults,
        regionCode,
    });

    return response.data.items || [];
}

export async function getChannelDetails(channelId: string) {
    const response = await youtube.channels.list({
        part: ["snippet", "statistics", "topicDetails", "brandingSettings"],
        id: [channelId],
    });

    const channel = response.data.items?.[0];
    if (!channel) return null;
    return channel;
}

export function extractContactEmail(text?: string | null): string | null {
    if (!text) return null;
    const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi;
    const matches = text.match(emailRegex);
    return matches ? matches[0] : null;
}
