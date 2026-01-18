"use client";

import { useEffect, useState } from "react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { Cpu, HardDrive, Rocket, CheckCircle2, Loader2 } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from "framer-motion";
import clsx from "clsx";

interface SystemInfo {
    cpu: {
        manufacturer: string;
        brand: string;
        cores: number;
        speed: number;
        load: number;
    };
    mem: {
        total: number;
        used: number;
        free: number;
        percent: number;
    };
    os: {
        platform: string;
        distro: string;
        release: string;
        arch: string;
    };
}

interface HistoryPoint {
    time: number;
    cpu: number;
    ram: number;
}

export default function DashboardHome() {
    const [sysInfo, setSysInfo] = useState<SystemInfo | null>(null);
    const [history, setHistory] = useState<HistoryPoint[]>([]);
    const [optimizing, setOptimizing] = useState(false);
    const [optimized, setOptimized] = useState(false);

    useEffect(() => {
        // Check if already optimized
        const savedOptimized = localStorage.getItem('pcOptimized');
        if (savedOptimized === 'true') {
            setOptimized(true);
        }

        const fetchSysInfo = async () => {
            try {
                let data;
                if (typeof window !== 'undefined' && window.electronAPI) {
                    data = await window.electronAPI.getSystemInfo();
                } else {
                    const res = await fetch('/api/system');
                    data = await res.json();
                }

                if (!data.error) {
                    setSysInfo(data);

                    setHistory(prev => {
                        const newPoint = {
                            time: Date.now(),
                            cpu: data.cpu.load,
                            ram: data.mem.percent
                        };
                        const newHistory = [...prev, newPoint];
                        if (newHistory.length > 60) newHistory.shift();
                        return newHistory;
                    });
                }
            } catch (e) {
                console.error(e);
            }
        };

        fetchSysInfo();
        const interval = setInterval(fetchSysInfo, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleQuickOptimize = async () => {
        setOptimizing(true);
        try {
            if (typeof window !== 'undefined' && window.electronAPI) {
                await window.electronAPI.runOptimization('esports_mode', false);
            }
            setOptimized(true);
            localStorage.setItem('pcOptimized', 'true');
        } catch (e) {
            console.error(e);
        } finally {
            setOptimizing(false);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">PC Gaming Optimizer</h1>
                <p className="text-gray-400 mt-1">Maximize performance with one click</p>
            </div>

            {/* One-Click Optimize Hero Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-900/20 to-cyan-900/20 p-8"
            >
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/20 rounded-full blur-[100px]" />

                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                            <Rocket className="text-purple-400" size={32} />
                            <h2 className="text-2xl font-bold text-white">One-Click Optimization</h2>
                        </div>
                        <p className="text-gray-300 mb-2">
                            Apply all gaming optimizations instantly:
                        </p>
                        <ul className="text-sm text-gray-400 space-y-1">
                            <li>✓ CPU Priority & Scheduler Optimization</li>
                            <li>✓ Disable Power Throttling</li>
                            <li>✓ Network Latency Reduction (Nagle's Algorithm)</li>
                            <li>✓ Game Bar & DVR Disabled</li>
                            <li>✓ Ultimate Performance Power Plan</li>
                        </ul>
                    </div>

                    <div className="flex flex-col items-center gap-4">
                        <motion.button
                            whileHover={{ scale: optimized ? 1 : 1.05 }}
                            whileTap={{ scale: optimized ? 1 : 0.95 }}
                            onClick={handleQuickOptimize}
                            disabled={optimizing || optimized}
                            className={clsx(
                                "relative px-12 py-6 rounded-2xl font-bold text-lg transition-all flex items-center gap-3",
                                optimized
                                    ? "bg-green-500/20 text-green-400 border-2 border-green-500/50 cursor-default"
                                    : optimizing
                                        ? "bg-gray-700 text-gray-400 cursor-wait"
                                        : "bg-gradient-to-r from-purple-600 to-cyan-600 text-white shadow-[0_0_40px_rgba(147,51,234,0.4)] hover:shadow-[0_0_60px_rgba(147,51,234,0.6)]"
                            )}
                        >
                            {optimizing ? (
                                <>
                                    <Loader2 className="animate-spin" size={24} />
                                    Optimizing...
                                </>
                            ) : optimized ? (
                                <>
                                    <CheckCircle2 size={24} />
                                    OPTIMIZED
                                </>
                            ) : (
                                <>
                                    <Rocket size={24} />
                                    OPTIMIZE NOW
                                </>
                            )}
                        </motion.button>

                        {optimized && (
                            <button
                                onClick={() => window.location.href = '/optimizer'}
                                className="text-sm text-gray-400 hover:text-white underline"
                            >
                                View all optimizations →
                            </button>
                        )}
                    </div>
                </div>
            </motion.div>

            {/* System Monitor Section */}
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Cpu size={20} className="text-cyan-400" /> Real-Time System Monitor
            </h2>

            {/* Graphs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* CPU Graph */}
                <Card className="bg-surface/30 min-h-[300px] flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-cyan-400"><Cpu size={18} /> CPU Usage</CardTitle>
                            <CardDescription>{sysInfo?.cpu.brand || "Loading..."}</CardDescription>
                        </div>
                        <div className="text-3xl font-mono font-bold text-white">
                            {sysInfo ? `${sysInfo.cpu.load}%` : "--"}
                        </div>
                    </div>
                    <div className="flex-1 w-full relative min-h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={history}>
                                <defs>
                                    <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                <XAxis dataKey="time" hide />
                                <YAxis stroke="#666" domain={[0, 100]} />
                                <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} itemStyle={{ color: '#fff' }} labelFormatter={() => ''} />
                                <Area type="monotone" dataKey="cpu" stroke="#00e5ff" fillOpacity={1} fill="url(#colorCpu)" isAnimationActive={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                {/* RAM Graph */}
                <Card className="bg-surface/30 min-h-[300px] flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-purple-400"><HardDrive size={18} /> Memory Usage</CardTitle>
                            <CardDescription>{sysInfo ? `${sysInfo.mem.used} GB / ${sysInfo.mem.total} GB` : "Loading..."}</CardDescription>
                        </div>
                        <div className="text-3xl font-mono font-bold text-white">
                            {sysInfo ? `${sysInfo.mem.percent}%` : "--"}
                        </div>
                    </div>
                    <div className="flex-1 w-full relative min-h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={history}>
                                <defs>
                                    <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                <XAxis dataKey="time" hide />
                                <YAxis stroke="#666" domain={[0, 100]} />
                                <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} itemStyle={{ color: '#fff' }} labelFormatter={() => ''} />
                                <Area type="monotone" dataKey="ram" stroke="#a855f7" fillOpacity={1} fill="url(#colorRam)" isAnimationActive={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>
        </div>
    );
}
