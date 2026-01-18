"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Zap, Rocket, Shield, ShieldAlert, Settings, FileText, Layers, BarChart3, CheckCircle, HelpCircle, GitBranch } from "lucide-react";
import { motion } from "framer-motion";
import clsx from "clsx";
import { useEffect, useState } from "react";

const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "One-Click Optimize", href: "/optimizer", icon: Rocket },
    { name: "Presets", href: "/presets", icon: Layers },
    { name: "Statistics", href: "/statistics", icon: BarChart3 },
    { name: "System Check", href: "/system-check", icon: CheckCircle },
    { name: "Settings", href: "/settings", icon: Settings },
    { name: "Logs", href: "/logs", icon: FileText },
    { name: "Help", href: "/help", icon: HelpCircle },
    { name: "Changelog", href: "/changelog", icon: GitBranch },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
    const [appVersion, setAppVersion] = useState<string>("");

    useEffect(() => {
        const checkAdmin = async () => {
            if (typeof window !== 'undefined' && window.electronAPI) {
                try {
                    const result = await window.electronAPI.checkAdmin();
                    setIsAdmin(result.isAdmin);
                } catch (e) {
                    setIsAdmin(false);
                }
            }
        };

        const getVersion = async () => {
            if (typeof window !== 'undefined' && window.electronAPI) {
                try {
                    const version = await window.electronAPI.getAppVersion();
                    setAppVersion(version);
                } catch (e) {
                    setAppVersion("1.0.0");
                }
            }
        };

        checkAdmin();
        getVersion();
    }, []);

    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-white/10 bg-surface/80 backdrop-blur-md">
            <div className="flex h-full flex-col px-4 py-8">
                <div className="mb-10 flex items-center gap-3 px-2">
                    <div className="h-8 w-8 rounded bg-gradient-to-br from-cyan-500 to-purple-600 shadow-[0_0_20px_rgba(168,85,247,0.5)]"></div>
                    <h1 className="text-xl font-bold tracking-wider text-white">
                        PC<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">OPT</span>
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

                <div className="border-t border-white/5 pt-4 space-y-2">
                    <div className="rounded-lg bg-surfaceHover p-3">
                        <p className="text-xs text-gray-500">Gaming Mode</p>
                        <div className="flex items-center gap-2 mt-1">
                            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
                            <span className="text-xs font-mono text-gray-300">READY</span>
                        </div>
                    </div>
                    
                    {isAdmin !== null && (
                        <div className={clsx(
                            "rounded-lg p-3 border",
                            isAdmin ? "bg-green-500/10 border-green-500/30" : "bg-red-500/10 border-red-500/30"
                        )}>
                            <div className="flex items-center gap-2">
                                {isAdmin ? (
                                    <Shield className="h-4 w-4 text-green-400" />
                                ) : (
                                    <ShieldAlert className="h-4 w-4 text-red-400" />
                                )}
                                <div>
                                    <p className="text-xs font-bold text-white">
                                        {isAdmin ? "Admin Mode" : "User Mode"}
                                    </p>
                                    {!isAdmin && (
                                        <p className="text-[10px] text-red-300 mt-0.5">
                                            Run as Admin for full access
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {appVersion && (
                        <div className="rounded-lg bg-surfaceHover p-2">
                            <p className="text-[10px] text-gray-500 text-center">v{appVersion}</p>
                        </div>
                    )}
                </div>
            </div>
        </aside>
    );
}
