"use client";

import { useState } from "react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { Monitor, Wifi, Crosshair, ChevronsRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

const tabs = [
    { id: "windows", label: "Windows OS", icon: Monitor },
    { id: "network", label: "Network", icon: Wifi },
    { id: "ingame", label: "In-Game", icon: Crosshair },
];

const content = {
    windows: [
        {
            title: "Power Plan Settings",
            description: "Ensure your CPU runs at maximum frequency constantly to reduce micro-stutters.",
            action: "Control Panel > Hardware and Sound > Power Options > High Performance (or Ultimate Performance).",
            impact: "High",
        },
        {
            title: "Disable Fullscreen Optimizations",
            description: "Can cause input lag in some older DX9/DX11 titles.",
            action: "Right click game .exe > Properties > Compatibility > Check 'Disable fullscreen optimizations'.",
            impact: "Medium",
        },
        {
            title: "Mouse Acceleration",
            description: "Windows 'Enhance Pointer Precision' modifies your aim curve.",
            action: "Mouse Settings > Additional Mouse Options > Pointer Options > Uncheck 'Enhance pointer precision'.",
            impact: "Critical",
        },
    ],
    network: [
        {
            title: "Ethernet vs Wi-Fi",
            description: "Wi-Fi is half-duplex and subject to interference. Ethernet is full-duplex.",
            action: "Always use a CAT6 LAN cable for competitive gaming.",
            impact: "Critical",
        },
        {
            title: "DNS Configuration",
            description: "Faster DNS lookup can slightly improve initial connection times, but not in-game ping.",
            action: "Use Cloudflare (1.1.1.1) or Google (8.8.8.8).",
            impact: "Low",
        },
        {
            title: "TCP No-Delay (Nagle's Algorithm)",
            description: "Disabling Nagle's algorithm sends small packets immediately instead of bundling them.",
            action: "Requires Registry Edit (TcpAckFrequency). *Advanced User Only*",
            impact: "Medium",
        },
    ],
    ingame: [
        {
            title: "Nvidia Reflex / AMD Anti-Lag",
            description: "Reduces the render queue to lower system latency.",
            action: "Set to 'On + Boost' in video settings.",
            impact: "High",
        },
        {
            title: "Fullscreen Mode",
            description: "Exclusive Fullscreen bypasses the DWM (Desktop Window Manager) compositor.",
            action: "Always choose 'Fullscreen' over 'Borderless Window'.",
            impact: "Medium",
        },
        {
            title: "Frame Rate Cap",
            description: "Capping FPS slightly below your Max GPU usage prevents maxing out the GPU queue.",
            action: "Cap FPS to 3-4 frames below your refresh rate if using G-Sync.",
            impact: "High",
        },
    ],
};

export default function Optimizer() {
    const [activeTab, setActiveTab] = useState("windows");

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Game Optimizer</h1>
                <p className="text-gray-400 mt-1">Engineering-based recommendations to minimize latency.</p>
            </div>

            <div className="flex gap-4 border-b border-white/10 pb-1">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={clsx(
                                "flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all rounded-t-lg relative",
                                isActive ? "text-primary bg-white/5" : "text-gray-500 hover:text-white"
                            )}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                            {isActive && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-primary"
                                />
                            )}
                        </button>
                    );
                })}
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="grid gap-4"
                >
                    {content[activeTab as keyof typeof content].map((item, idx) => (
                        <Card key={idx} className="group hover:border-primary/20">
                            <div className="flex items-start gap-4">
                                <div className="mt-1 p-2 rounded bg-surface border border-white/5 group-hover:bg-primary/10 transition-colors">
                                    <ChevronsRight size={20} className="text-gray-500 group-hover:text-primary" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-base group-hover:text-primary transition-colors">{item.title}</CardTitle>
                                        <span className={clsx(
                                            "text-xs px-2 py-1 rounded border",
                                            item.impact === "Critical" ? "border-red-500/50 text-red-400 bg-red-500/10" :
                                                item.impact === "High" ? "border-orange-500/50 text-orange-400 bg-orange-500/10" :
                                                    "border-blue-500/50 text-blue-400 bg-blue-500/10"
                                        )}>
                                            {item.impact} Impact
                                        </span>
                                    </div>
                                    <CardDescription className="mt-1">{item.description}</CardDescription>
                                    <div className="mt-3 p-3 rounded bg-black/40 border border-white/5 font-mono text-sm text-gray-300">
                                        <span className="text-primary mr-2">$</span>
                                        {item.action}
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
