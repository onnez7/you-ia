import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { Bot, Users, Settings, Workflow } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "YouTube Prospecting Agent",
  description: "AI-powered automated YouTube prospecting via Gmail",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-background text-foreground flex`}>
        {/* Sidebar */}
        <aside className="w-64 border-r border-border bg-card/50 backdrop-blur-xl flex flex-col p-4 space-y-4">
          <div className="flex items-center space-x-2 px-2 py-4">
            <div className="bg-primary p-2 rounded-lg">
              <Bot className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="font-bold text-lg tracking-tight">Agent<span className="text-primary">OS</span></h1>
          </div>
          <nav className="flex-1 space-y-2 mt-8">
            <Link href="/" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors group">
              <Workflow className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="font-medium">Workspace</span>
            </Link>
            <Link href="/leads" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors group">
              <Users className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="font-medium">Leads CRM</span>
            </Link>
            <Link href="/settings" className="flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors group">
              <Settings className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="font-medium">Settings</span>
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-h-screen overflow-hidden bg-gradient-to-br from-background to-background/95">
          {children}
        </main>

        {/* Toaster for notifications */}
        <Toaster />
      </body>
    </html>
  );
}
