import { pgTable, text, timestamp, integer, uuid, jsonb } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const googleAccounts = pgTable("google_accounts", {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
    accessToken: text("access_token").notNull(),
    refreshToken: text("refresh_token").notNull(),
    tokenExpiresAt: timestamp("token_expires_at").notNull(),
    emailAddress: text("email_address").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const leads = pgTable("leads", {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
    youtubeChannelId: text("youtube_channel_id").notNull(),
    channelTitle: text("channel_title").notNull(),
    channelUrl: text("channel_url").notNull(),
    country: text("country"),
    category: text("category"),
    subscriberCount: integer("subscriber_count"),
    viewCount: integer("view_count"),
    videoCount: integer("video_count"),
    lastPublishedAt: timestamp("last_published_at"),
    contactEmail: text("contact_email"),
    status: text("status", { enum: ["new", "emailed", "replied", "closed", "discarded"] }).default("new").notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const outreachEmails = pgTable("outreach_emails", {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: 'cascade' }).notNull(),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    previewBody: text("preview_body"),
    sentFrom: text("sent_from"),
    sentTo: text("sent_to").notNull(),
    sentAt: timestamp("sent_at"),
    status: text("status", { enum: ["draft", "queued", "sent", "failed"] }).default("draft").notNull(),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const searchJobs = pgTable("search_jobs", {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
    queryText: text("query_text").notNull(),
    keywords: jsonb("keywords"),
    minSubscribers: integer("min_subscribers"),
    country: text("country"),
    status: text("status").default("pending").notNull(),
    foundChannelsCount: integer("found_channels_count").default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
