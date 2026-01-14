"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Activity, Zap, BookOpen, Settings, MousePointer2 } from "lucide-react";
import { motion } from "framer-motion";
import clsx from "clsx";

const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Network Analyzer", href: "/analyzer", icon: Activity },
    { name: "Game Optimizer", href: "/optimizer", icon: Zap },
    { name: "Gamer Tools", href: "/tools", icon: MousePointer2 },
    { name: "Education", href: "/education", icon: BookOpen },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-white/10 bg-surface/80 backdrop-blur-md">
            <div className="flex h-full flex-col px-4 py-8">
                <div className="mb-10 flex items-center gap-3 px-2">
                    <div className="h-8 w-8 rounded bg-primary shadow-[0_0_15px_rgba(0,229,255,0.5)]"></div>
                    <h1 className="text-xl font-bold tracking-wider text-white">
                        NET<span className="text-primary">OPT</span>
                    </h1>
                </div>

                <nav className="flex flex-1 flex-col gap-2">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={clsx(
                                    "relative flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                                    isActive
                                        ? "text-white"
                                        : "text-gray-400 hover:bg-surfaceHover hover:text-white"
                                )}
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="activeNav"
                                        className="absolute inset-0 rounded-lg bg-white/5 border border-white/10"
                                        initial={false}
                                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    />
                                )}
                                <item.icon className="relative z-10 h-5 w-5" />
                                <span className="relative z-10">{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-white/5 pt-4">
                    <div className="rounded-lg bg-surfaceHover p-3">
                        <p className="text-xs text-gray-500">System Status</p>
                        <div className="flex items-center gap-2 mt-1">
                            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
                            <span className="text-xs font-mono text-gray-300">ONLINE</span>
                        </div>
                    </div>
                </div>
            </div>
        </aside>
    );
}
