"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, CheckCircle, ShieldAlert, Cpu, Cloud, Zap, AlertCircle } from "lucide-react";

interface ProviderInfo {
    id: string;
    label: string;
    defaultModel: string;
    models: string[];
    requiresApiKey: boolean;
    isConfigured: boolean;
}

export default function SettingsPage() {
    const [isConnected, setIsConnected] = useState(false);
    const [providers, setProviders] = useState<ProviderInfo[]>([]);
    const [defaultProvider, setDefaultProvider] = useState("");
    const [defaultModel, setDefaultModel] = useState("");

    useEffect(() => {
        setIsConnected(false);

        // Fetch LLM provider status
        fetch("/api/settings/providers")
            .then(r => r.json())
            .then(data => {
                setProviders(data.providers || []);
                setDefaultProvider(data.defaultProvider || "local-ollama");
                setDefaultModel(data.defaultModel || "llama3");
            })
            .catch(() => { });
    }, []);

    const connectGoogle = () => {
        window.location.href = "/api/auth/google";
    };

    return (
        <div className="p-8 w-full max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Settings</h1>
                <p className="text-muted-foreground">Manage your integrations and agent preferences.</p>
            </div>

            {/* ─── Google Account Integration ─── */}
            <Card className="bg-card/50 backdrop-blur-sm border-border">
                <CardHeader>
                    <div className="flex items-center space-x-3">
                        <Mail className="w-8 h-8 text-blue-500" />
                        <div>
                            <CardTitle>Google Account Integration</CardTitle>
                            <CardDescription>Connect Gmail to allow the agent to send automated outreach emails.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl border border-border">
                        <div className="flex items-center space-x-4">
                            {isConnected ? (
                                <>
                                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                                    <div>
                                        <h4 className="font-semibold text-emerald-500">Connected</h4>
                                        <p className="text-sm text-muted-foreground">Your Agent has permission to send emails.</p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <ShieldAlert className="w-6 h-6 text-amber-500" />
                                    <div>
                                        <h4 className="font-semibold text-amber-500">Not Connected</h4>
                                        <p className="text-sm text-muted-foreground">The agent cannot send emails until connected.</p>
                                    </div>
                                </>
                            )}
                        </div>

                        <Button onClick={connectGoogle} variant={isConnected ? "outline" : "default"} className="min-w-[140px]">
                            {isConnected ? "Reconnect Account" : "Connect Google"}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* ─── LLM Providers ─── */}
            <Card className="bg-card/50 backdrop-blur-sm border-border">
                <CardHeader>
                    <div className="flex items-center space-x-3">
                        <Zap className="w-8 h-8 text-amber-500" />
                        <div>
                            <CardTitle>AI Model Configuration</CardTitle>
                            <CardDescription>
                                Default: <span className="font-mono text-foreground">{defaultProvider}</span> ·{" "}
                                <span className="font-mono text-foreground">{defaultModel}</span>
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-3">
                    {providers.map(provider => {
                        const isLocal = provider.id.startsWith("local");
                        const isReady = !provider.requiresApiKey || provider.isConfigured;

                        return (
                            <div
                                key={provider.id}
                                className={`flex items-center justify-between p-4 rounded-xl border transition-all ${isReady
                                        ? "bg-muted/30 border-border hover:border-border/80"
                                        : "bg-muted/10 border-border/50 opacity-60"
                                    }`}
                            >
                                <div className="flex items-center space-x-4">
                                    {isLocal ? (
                                        <Cpu className="w-6 h-6 text-blue-500" />
                                    ) : (
                                        <Cloud className="w-6 h-6 text-violet-500" />
                                    )}
                                    <div>
                                        <h4 className="font-semibold text-sm">{provider.label}</h4>
                                        <p className="text-xs text-muted-foreground font-mono">
                                            {provider.models.slice(0, 3).join(", ")}
                                            {provider.models.length > 3 && ` +${provider.models.length - 3} more`}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-2">
                                    {isReady ? (
                                        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                                            <CheckCircle className="w-3.5 h-3.5" />
                                            Ready
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1.5 text-xs font-medium text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-full">
                                            <AlertCircle className="w-3.5 h-3.5" />
                                            No API Key
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    <p className="text-xs text-muted-foreground pt-2">
                        Configure API keys in your <code className="bg-muted px-1 py-0.5 rounded">.env</code> file. Local models (Ollama / LM Studio) require no API key.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
