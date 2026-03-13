"use client";

import { useChat } from "@ai-sdk/react";
import { useState, useEffect, useRef } from "react";
import { Send, Bot, User, Play, Loader2, Sparkles, ChevronDown, Cpu, Cloud, Zap } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

// React Flow Canvas Components
import { ReactFlow, Background, Controls } from "@xyflow/react";
import "@xyflow/react/dist/style.css";

// ─── Provider / Model types ────────────────────────────────────────
interface ProviderInfo {
  id: string;
  label: string;
  defaultModel: string;
  models: string[];
  requiresApiKey: boolean;
  isConfigured: boolean;
}

// ─── Provider icon helper ──────────────────────────────────────────
function ProviderIcon({ id, className }: { id: string; className?: string }) {
  if (id.startsWith("local")) return <Cpu className={className} />;
  return <Cloud className={className} />;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const initialNodes: any[] = [
  { id: "start", position: { x: 250, y: 50 }, data: { label: "Ready for Prompt" }, type: "input" },
];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const initialEdges: any[] = [];

export default function Workspace() {
  const [mounted, setMounted] = useState(false);

  // Initialize useChat - Version 6 API
  // Based on debug logs, we have messages, sendMessage, status, etc.
  const chat = useChat() as any;
  const { messages, sendMessage, status } = chat;
  const isLoading = status === "streaming" || status === "submitting" || status === "loading";

  // Use local state for input
  const [localInput, setLocalInput] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);

  // ─── Provider / Model state ────────────────────────────────────
  const [providers, setProviders] = useState<ProviderInfo[]>([]);
  const [selectedProvider, setSelectedProvider] = useState("local-ollama");
  const [selectedModel, setSelectedModel] = useState("llama3");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Set mounted and fetch providers
  useEffect(() => {
    setMounted(true);
    fetch("/api/settings/providers")
      .then(r => r.json())
      .then(data => {
        setProviders(data.providers || []);
        if (data.defaultProvider) setSelectedProvider(data.defaultProvider);
        if (data.defaultModel) setSelectedModel(data.defaultModel);
      })
      .catch(e => console.error("Failed to fetch providers:", e));
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Explicit message submission for SDK v6
  const handleSend = () => {
    const val = localInput.trim();
    if (!val || isLoading) return;

    console.log("Submitting to v6 sendMessage:", val);

    try {
      // v6 often expects an object with parts
      sendMessage({
        parts: [{ type: 'text', text: val }]
      }, {
        body: {
          provider: selectedProvider,
          model: selectedModel
        },
      });
      setLocalInput(""); // Clear the local state
    } catch (err) {
      console.error("sendMessage failed:", err);
      // Fallback for some v6 versions that might take text directly in an object
      try {
        sendMessage({ text: val }, { body: { provider: selectedProvider, model: selectedModel } });
        setLocalInput("");
      } catch (err2) {
        console.error("sendMessage fallback failed:", err2);
      }
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

    // Update workflow nodes
    const newNodes = [...initialNodes];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const newEdges: any[] = [];

    let yPos = 150;
    const msgsArray = Array.isArray(messages) ? messages : [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    msgsArray.filter((m: any) => m.toolInvocations || m.parts?.some((p: any) => p.type === 'tool-call')).forEach((m: any, idx: number) => {
      // Handle both legacy toolInvocations and new parts structure
      const tools = m.toolInvocations || m.parts?.filter((p: any) => p.type === 'tool-call').map((p: any) => p.toolCall) || [];

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      tools.forEach((tool: any, tIdx: number) => {
        const toolCallId = tool.toolCallId || tool.id;
        const toolName = tool.toolName || tool.functionName;
        const id = `node-${toolCallId}`;

        newNodes.push({
          id,
          position: { x: 250, y: yPos },
          data: { label: `Tool: ${toolName}` },
          style: { background: "#1e1e24", color: "#fff", border: "1px solid #3b82f6", borderRadius: "12px", padding: "10px 20px" }
        });

        let sourceId = "start";
        if (tIdx > 0) {
          const prevTool = tools[tIdx - 1];
          sourceId = `node-${prevTool.toolCallId || prevTool.id}`;
        } else if (idx > 0) {
          const prevMsg = msgsArray[idx - 1] as any;
          const prevTools = prevMsg.toolInvocations || prevMsg.parts?.filter((p: any) => p.type === 'tool-call').map((p: any) => p.toolCall) || [];
          if (prevTools.length > 0) {
            const lastTool = prevTools[prevTools.length - 1];
            sourceId = `node-${lastTool.toolCallId || lastTool.id}`;
          }
        }

        newEdges.push({
          id: `edge-${toolCallId}`,
          source: sourceId,
          target: id,
          animated: true,
        });
        yPos += 100;
      });
    });

    if (newNodes.length > 1) {
      setNodes(newNodes);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setEdges(newEdges as any);
    }
  }, [messages]);

  if (!mounted) return null;

  // Helper to extract text from message
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getMessageContent = (m: any) => {
    if (typeof m.content === 'string' && m.content) return m.content;
    if (Array.isArray(m.parts)) {
      return m.parts
        .filter((p: any) => p.type === 'text')
        .map((p: any) => p.text)
        .join('\n');
    }
    return '';
  };

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      {/* Sidebar Navigation */}
      <div className="w-16 border-r border-border flex flex-col items-center py-4 gap-4 bg-muted/20 z-30">
        <div className="p-2 bg-primary rounded-lg text-primary-foreground mb-4">
          <Zap className="w-6 h-6" />
        </div>
        <Button variant="ghost" size="icon" className="bg-primary/10 text-primary"><Bot className="w-5 h-5" /></Button>
        <Button variant="ghost" size="icon" className="text-muted-foreground"><User className="w-5 h-5" /></Button>
      </div>

      {/* Main Chat Area */}
      <div className="w-1/3 min-w-[400px] border-r border-border flex flex-col relative z-20 bg-card/10 backdrop-blur-sm">
        <header className="p-4 border-b border-border flex items-center justify-between bg-card/50">
          <div>
            <h2 className="font-bold">Chat Agent</h2>
            <div className="text-[10px] text-muted-foreground uppercase tracking-widest">{selectedModel} @ {selectedProvider}</div>
          </div>

          <div className="relative" ref={dropdownRef}>
            <Button variant="outline" size="sm" onClick={() => setDropdownOpen(!dropdownOpen)}>
              Settings <ChevronDown className="w-3 h-3 ml-2" />
            </Button>
            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-card border border-border rounded-lg shadow-xl z-50 p-2">
                {providers.map(p => (
                  <div key={p.id} className="mb-2">
                    <div className="text-[9px] font-bold text-muted-foreground px-2">{p.label}</div>
                    {p.models.map(m => (
                      <button
                        key={m}
                        className={`w-full text-left text-xs p-2 rounded hover:bg-muted ${selectedModel === m ? 'bg-primary/10 text-primary' : ''}`}
                        onClick={() => { setSelectedProvider(p.id); setSelectedModel(m); setDropdownOpen(false); }}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </header>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4 pb-20">
            {(!Array.isArray(messages) || messages.length === 0) && (
              <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-2 opacity-30">
                <Bot className="w-12 h-12" />
                <p className="text-xs uppercase tracking-widest">Awaiting Command</p>
              </div>
            )}
            {Array.isArray(messages) && messages.map((m: any) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-2xl max-w-[90%] text-sm shadow-sm ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted border border-border/50'}`}>
                  <div className="whitespace-pre-wrap">{getMessageContent(m)}</div>

                  {/* Tool Rendering */}
                  {m.toolInvocations?.map((tool: any) => (
                    <div key={tool.toolCallId} className="mt-2 text-[10px] border-t border-border/20 pt-2 opacity-80 italic flex items-center gap-2">
                      {tool.state === 'call' ? <Loader2 className="w-2 h-2 animate-spin" /> : <div className="w-2 h-2 bg-emerald-500 rounded-full" />}
                      {tool.state === 'call' ? 'Executing ' : 'Finished '}{tool.toolName}
                    </div>
                  ))}
                  {m.parts?.filter((p: any) => p.type === 'tool-call').map((p: any) => (
                    <div key={p.toolCall.id} className="mt-2 text-[10px] border-t border-border/20 pt-2 opacity-80 italic flex items-center gap-2">
                      <Loader2 className="w-2 h-2 animate-spin" />
                      Executing {p.toolCall.functionName}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border bg-background/50 backdrop-blur-md">
          <div className="flex gap-2">
            <Input
              value={localInput}
              onChange={(e) => setLocalInput(e.target.value)}
              placeholder="Type your message..."
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="rounded-full px-4 bg-muted/30 border-border/50"
            />
            <Button size="icon" onClick={handleSend} disabled={isLoading || !localInput.trim()}>
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Visual Workflow */}
      <div className="flex-1 relative bg-muted/5">
        <ReactFlow nodes={nodes} edges={edges} fitView colorMode="dark">
          <Background gap={20} color="#ffffff05" />
          <Controls />
        </ReactFlow>
        <div className="absolute top-4 right-4 bg-card/80 p-3 rounded-lg border border-border shadow-2xl backdrop-blur-md text-[10px]">
          <div className="font-bold mb-1 flex items-center gap-2 text-primary">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            PIPELINE ACTIVE
          </div>
          <div className="text-muted-foreground flex justify-between gap-4">
            <span>Model:</span>
            <span className="font-mono text-white">{selectedModel}</span>
          </div>
          <div className="text-muted-foreground flex justify-between gap-4">
            <span>Provider:</span>
            <span className="font-mono text-white">{selectedProvider}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
