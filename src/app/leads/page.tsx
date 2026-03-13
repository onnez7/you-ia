"use client";

import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2, Mail, ExternalLink, RefreshCw } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";

type Lead = {
    id: string;
    channelTitle: string;
    channelUrl: string;
    subscriberCount: number;
    contactEmail?: string;
    status: string;
};

export default function LeadsPage() {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [generating, setGenerating] = useState(false);
    const { toast } = useToast();

    const fetchLeads = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/leads");
            if (res.ok) {
                const { data } = await res.json();
                setLeads(data);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeads();
    }, []);

    const handleGenerateEmail = async (leadId: string) => {
        setGenerating(true);
        try {
            const res = await fetch("/api/emails/preview", {
                method: "POST",
                body: JSON.stringify({ leadId, context: "We love your content and want to sponsor you." })
            });
            if (res.ok) {
                toast({ title: "Email Draft Generated", description: "You can now edit and send it." });
                fetchLeads();
            }
        } catch {
            toast({ title: "Generation failed", variant: "destructive" });
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className="p-8 w-full max-w-6xl mx-auto space-y-6 flex flex-col h-full">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Leads CRM</h1>
                    <p className="text-muted-foreground">Manage your prospect pipeline.</p>
                </div>
                <div className="flex space-x-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search channels..." className="pl-9 w-64 bg-background" />
                    </div>
                    <Button variant="outline" onClick={fetchLeads}><RefreshCw className="w-4 h-4 mr-2" /> Refresh</Button>
                </div>
            </div>

            <div className="border bg-card/50 backdrop-blur-sm rounded-xl overflow-hidden shadow-sm flex-1">
                <Table>
                    <TableHeader className="bg-muted/50">
                        <TableRow>
                            <TableHead>Channel</TableHead>
                            <TableHead>Subscribers</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-64 text-center">
                                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                                </TableCell>
                            </TableRow>
                        ) : leads.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-64 text-center text-muted-foreground">
                                    No leads found. Ask the Agent to find some!
                                </TableCell>
                            </TableRow>
                        ) : (
                            leads.map((lead) => (
                                <TableRow key={lead.id} className="cursor-pointer hover:bg-muted/40" onClick={() => setSelectedLead(lead)}>
                                    <TableCell className="font-medium flex items-center space-x-2">
                                        <span>{lead.channelTitle}</span>
                                    </TableCell>
                                    <TableCell>{lead.subscriberCount?.toLocaleString() || "N/A"}</TableCell>
                                    <TableCell>{lead.contactEmail || "Missing"}</TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold
                      ${lead.status === 'new' ? 'bg-blue-500/20 text-blue-500' :
                                                lead.status === 'emailed' ? 'bg-amber-500/20 text-amber-500' : 'bg-green-500/20 text-green-500'}`}>
                                            {lead.status.toUpperCase()}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedLead(lead); }}>Details</Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <Sheet open={!!selectedLead} onOpenChange={(v) => !v && setSelectedLead(null)}>
                <SheetContent className="w-[400px] sm:w-[540px]">
                    <SheetHeader className="mb-6">
                        <SheetTitle className="text-xl flex items-center">
                            {selectedLead?.channelTitle}
                            <a href={selectedLead?.channelUrl} target="_blank" rel="noreferrer" title="Open YouTube Channel" className="ml-3 text-muted-foreground hover:text-primary"><ExternalLink className="w-4 h-4" /></a>
                        </SheetTitle>
                        <SheetDescription>Lead detailed view and actions</SheetDescription>
                    </SheetHeader>

                    <div className="space-y-6">
                        <div className="p-4 bg-muted/30 border rounded-lg space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-muted-foreground font-semibold">Subscribers</label>
                                    <p className="font-medium">{selectedLead?.subscriberCount?.toLocaleString() || "N/A"}</p>
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground font-semibold">Contact Email</label>
                                    <p className="font-medium">{selectedLead?.contactEmail || "Not Extracted"}</p>
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground font-semibold">Status</label>
                                    <p className="font-medium capitalize">{selectedLead?.status}</p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t space-y-3">
                            <h3 className="font-semibold flex items-center"><Mail className="w-4 h-4 mr-2" /> Outreach Actions</h3>
                            <p className="text-sm text-muted-foreground mb-4">You can use the AI Agent to draft a personalized email, or manually trigger generation here.</p>

                            <Button
                                onClick={() => selectedLead?.id && handleGenerateEmail(selectedLead.id)}
                                disabled={generating || !selectedLead?.contactEmail}
                                className="w-full"
                            >
                                {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                Generate Personalized Email Draft
                            </Button>

                            {/* Note: In a fully finished view we'd load the generated draft here and offer the 'Send Email' button securely */}
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
