"use client";

import { useEffect, useState } from "react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { Activity, Wifi, Zap, Cpu, HardDrive, Monitor } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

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

    useEffect(() => {
        const fetchSysInfo = async () => {
            try {
                let data;
                // Use Electron IPC if available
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

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Dashboard</h1>
                <p className="text-gray-400 mt-1">Real-time system and network monitoring.</p>
            </div>

            {/* System Monitor Section */}
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Activity size={20} className="text-primary" /> System Status (Live)
            </h2>

            {/* Graphs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* CPU Graph */}
                <Card className="bg-surface/30 min-h-[300px] flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-primary"><Cpu size={18} /> CPU Usage</CardTitle>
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
                            <CardTitle className="flex items-center gap-2 text-secondary"><HardDrive size={18} /> Memory Usage</CardTitle>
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
                                        <stop offset="5%" stopColor="#d2006d" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#d2006d" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                <XAxis dataKey="time" hide />
                                <YAxis stroke="#666" domain={[0, 100]} />
                                <Tooltip contentStyle={{ backgroundColor: '#111', borderColor: '#333' }} itemStyle={{ color: '#fff' }} labelFormatter={() => ''} />
                                <Area type="monotone" dataKey="ram" stroke="#d2006d" fillOpacity={1} fill="url(#colorRam)" isAnimationActive={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="flex flex-col justify-center items-center py-8 hover:bg-white/5 transition-colors cursor-pointer border-dashed border-2 border-white/10"
                    onClick={() => window.location.href = '/analyzer'}
                >
                    <Activity size={48} className="text-primary mb-4" />
                    <h3 className="text-xl font-bold text-white">Network Analyzer</h3>
                    <p className="text-sm text-gray-500 mt-2">Ping, Jitter, Traceroute</p>
                </Card>

                <Card className="flex flex-col justify-center items-center py-8 hover:bg-white/5 transition-colors cursor-pointer border-dashed border-2 border-white/10"
                    onClick={() => window.location.href = '/tools'}
                >
                    <Zap size={48} className="text-secondary mb-4" />
                    <h3 className="text-xl font-bold text-white">Gamer Tools</h3>
                    <p className="text-sm text-gray-500 mt-2">FPS Test, Aim Trainer, WiFi Analyzer</p>
                </Card>
            </div>
        </div>
    );
}
