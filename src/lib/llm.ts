import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

// ─── Provider Registry ────────────────────────────────────────────────
// Each provider returns an AI SDK-compatible LanguageModel.
// Local providers (Ollama / LM Studio) use the OpenAI-compatible client
// with a custom baseURL and no real API key.

export type ProviderId =
    | "local-ollama"
    | "local-lmstudio"
    | "openai"
    | "anthropic"
    | "google";

export interface ProviderInfo {
    id: ProviderId;
    label: string;
    defaultModel: string;
    models: string[];
    requiresApiKey: boolean;
    isConfigured: boolean;
}

// ─── Provider factories ───────────────────────────────────────────────

const ollamaProvider = createOpenAI({
    apiKey: "ollama",
    baseURL: process.env.OLLAMA_BASE_URL || "http://localhost:11434/v1",
});

const lmStudioProvider = createOpenAI({
    apiKey: "lm-studio",
    baseURL: process.env.LMSTUDIO_BASE_URL || "http://localhost:1234/v1",
});

const openaiProvider = createOpenAI({
    apiKey: process.env.OPENAI_API_KEY || "missing",
});

const anthropicProvider = createAnthropic({
    apiKey: process.env.ANTHROPIC_API_KEY || "missing",
});

const googleProvider = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || "missing",
});

// ─── getModel ─────────────────────────────────────────────────────────
// Returns an AI SDK LanguageModel for the given provider + model string.
// Falls back to env defaults when arguments are omitted.

export function getModel(
    provider?: string,
    model?: string,
) {
    const pid = (provider || process.env.DEFAULT_LLM_PROVIDER || "local-ollama") as ProviderId;
    const mid = model || process.env.DEFAULT_LLM_MODEL || "llama3";

    switch (pid) {
        case "local-ollama":
            return ollamaProvider(mid);

        case "local-lmstudio":
            return lmStudioProvider(mid);

        case "openai":
            return openaiProvider(mid);

        case "anthropic":
            return anthropicProvider(mid);

        case "google":
            return googleProvider(mid);

        default:
            // Fallback: treat unknown provider as Ollama-compatible
            return ollamaProvider(mid);
    }
}

// ─── getAvailableProviders ────────────────────────────────────────────
// Returns metadata about each provider so the frontend can show a selector.

export function getAvailableProviders(): ProviderInfo[] {
    return [
        {
            id: "local-ollama",
            label: "Ollama (Local)",
            defaultModel: "llama3.1",
            models: [
                "llama3.1",
                "deepseek-r1:8b",
                "qwen3:30b",
                "qwen3:8b",
                "qwen3:4b",
                "qwen3-vl:30b",
                "qwen3-vl:8b",
                "qwen3-vl:4b",
                "gemma3:27b",
                "gemma3:12b",
                "gemma3:4b",
                "gemma3:1b",
                "gpt-oss:120b",
                "gpt-oss:20b",
                "llama3",
                "mistral"
            ],
            requiresApiKey: false,
            isConfigured: true, // always available if Ollama is running
        },
        {
            id: "local-lmstudio",
            label: "LM Studio (Local)",
            defaultModel: "llama3",
            models: ["llama3", "deepseek-r1", "qwen3", "gemma2", "mistral"],
            requiresApiKey: false,
            isConfigured: true,
        },
        {
            id: "openai",
            label: "OpenAI",
            defaultModel: "gpt-4o",
            models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"],
            requiresApiKey: true,
            isConfigured: !!process.env.OPENAI_API_KEY,
        },
        {
            id: "anthropic",
            label: "Anthropic Claude",
            defaultModel: "claude-3-5-sonnet-20241022",
            models: ["claude-3-5-sonnet-20241022", "claude-3-haiku-20240307", "claude-3-opus-20240229"],
            requiresApiKey: true,
            isConfigured: !!process.env.ANTHROPIC_API_KEY,
        },
        {
            id: "google",
            label: "Google Gemini",
            defaultModel: "gemini-2.0-flash",
            models: ["gemini-2.0-flash", "gemini-1.5-pro", "gemini-1.5-flash"],
            requiresApiKey: true,
            isConfigured: !!process.env.GOOGLE_GENERATIVE_AI_API_KEY,
        },
    ];
}
