"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";

export default function HybridLayout({ children }: { children: React.ReactNode }) {
    const [isElectron, setIsElectron] = useState<boolean | null>(null);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            if (window.electronAPI) {
                setIsElectron(true);
            } else {
                setIsElectron(false);
            }
        }
    }, []);

    // Prevent hydration mismatch or flash by rendering nothing or a shell until checked
    // For this app, defaulting to "App Mode" style might be jarring if it switches.
    // Let's render a neutral background while checking.
    if (isElectron === null) {
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center">
                {/* Optional: Loading spinner */}
            </div>
        );
    }

    if (isElectron) {
        return (
            <div className="flex min-h-screen">
                <Sidebar />
                <main className="ml-64 flex-1 p-8 cyber-grid-bg relative">
                    {/* Background overlay for vignetting */}
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#050505_90%)]" />
                    <div className="relative z-10">
                        {children}
                    </div>
                </main>
            </div>
        );
    }

    // Web Mode (Landing Page) - Full Width, No Sidebar
    return (
        <main className="min-h-screen relative bg-[#050505]">
            {children}
        </main>
    );
}
