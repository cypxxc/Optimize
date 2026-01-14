"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardTitle, CardDescription, CardValue } from "@/components/ui/Card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Play, Square, Activity, Wifi, Route } from "lucide-react";
import clsx from "clsx";

interface PingData {
    elapsed: number; // time since start in s
    latency: number | null;
}

interface TraceHop {
    hop: number;
    ip: string;
    rtt: number | string;
}

export default function NetworkAnalyzer() {
    const [isRunning, setIsRunning] = useState(false);
    const [data, setData] = useState<PingData[]>([]);
    const [stats, setStats] = useState({
        avgPing: 0,
        jitter: 0,
        packetLoss: 0,
        minPing: 0,
        maxPing: 0
    });

    // Traceroute States
    const [isTracing, setIsTracing] = useState(false);
    const [traceData, setTraceData] = useState<TraceHop[]>([]);

    const startTimeRef = useRef<number | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const calculateStats = (newData: PingData[]) => {
        const validPings = newData.filter(d => d.latency !== null).map(d => d.latency as number);
        const totalPings = newData.length;

        if (validPings.length === 0) return;

        const min = Math.min(...validPings);
        const max = Math.max(...validPings);
        const avg = validPings.reduce((a, b) => a + b, 0) / validPings.length;

        // Jitter: Average of absolute difference between consecutive latencies
        let jitterSum = 0;
        for (let i = 1; i < validPings.length; i++) {
            jitterSum += Math.abs(validPings[i] - validPings[i - 1]);
        }
        const jitter = validPings.length > 1 ? jitterSum / (validPings.length - 1) : 0;

        const loss = ((totalPings - validPings.length) / totalPings) * 100;

        setStats({
            avgPing: Math.round(avg),
            jitter: parseFloat(jitter.toFixed(2)),
            packetLoss: parseFloat(loss.toFixed(1)),
            minPing: min,
            maxPing: max
        });
    };

    const fetchPing = async () => {
        try {
            let result;
            // Use Electron IPC if available
            if (typeof window !== 'undefined' && window.electronAPI) {
                result = await window.electronAPI.pingHost('8.8.8.8');
            } else {
                const res = await fetch('/api/ping?host=8.8.8.8');
                result = await res.json();
            }

            const now = Date.now();
            if (!startTimeRef.current) startTimeRef.current = now;
            const elapsed = (now - startTimeRef.current) / 1000;

            setData(prev => {
                const newData = [...prev, { elapsed, latency: result.latency }];
                if (newData.length > 60) newData.shift();
                calculateStats(newData);
                return newData;
            });

        } catch (e) {
            console.error(e);
        }
    };

    const startTest = () => {
        setIsRunning(true);
        setData([]);
        setStats({ avgPing: 0, jitter: 0, packetLoss: 0, minPing: 0, maxPing: 0 });
        startTimeRef.current = Date.now();
        fetchPing(); // Initial call
        intervalRef.current = setInterval(fetchPing, 1000);
    };

    const stopTest = () => {
        setIsRunning(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
    };

    const runTraceroute = async () => {
        setIsTracing(true);
        setTraceData([]);
        try {
            let result;
            // Use Electron IPC if available
            if (typeof window !== 'undefined' && window.electronAPI) {
                result = await window.electronAPI.tracerouteHost('8.8.8.8');
                setTraceData(result.hops || []);
            } else {
                const res = await fetch('/api/traceroute?host=8.8.8.8');
                result = await res.json();
                setTraceData(result);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsTracing(false);
        }
    };

    useEffect(() => {
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

    return (
        <div className="flex h-full flex-col space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-white">Network Analyzer</h1>
                    <p className="text-gray-400 mt-1">Real-time latency and packet loss diagnostics.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={runTraceroute}
                        disabled={isTracing}
                        className="px-6 py-2 bg-secondary/10 border border-secondary/20 hover:bg-secondary/20 text-secondary font-bold rounded flex items-center gap-2 transition-colors disabled:opacity-50"
                    >
                        <Route size={18} /> {isTracing ? 'Tracing...' : 'Trace Route'}
                    </button>

                    {!isRunning ? (
                        <button
                            onClick={startTest}
                            className="px-6 py-2 bg-primary hover:bg-primary/80 text-black font-bold rounded flex items-center gap-2 transition-colors"
                        >
                            <Play size={18} fill="currentColor" /> Start Ping Test
                        </button>
                    ) : (
                        <button
                            onClick={stopTest}
                            className="px-6 py-2 bg-danger hover:bg-danger/80 text-white font-bold rounded flex items-center gap-2 transition-colors"
                        >
                            <Square size={18} fill="currentColor" /> Stop Test
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <Card className="bg-surface/30">
                    <CardTitle className="text-xs uppercase text-gray-500 tracking-wider">Avg Latency</CardTitle>
                    <CardValue className="text-white text-2xl">{stats.avgPing}<span className="text-sm text-gray-500 ml-1">ms</span></CardValue>
                </Card>
                <Card className="bg-surface/30">
                    <CardTitle className="text-xs uppercase text-gray-500 tracking-wider">Jitter</CardTitle>
                    <CardValue className="text-secondary text-2xl">{stats.jitter}<span className="text-sm text-gray-500 ml-1">ms</span></CardValue>
                </Card>
                <Card className="bg-surface/30">
                    <CardTitle className="text-xs uppercase text-gray-500 tracking-wider">Packet Loss</CardTitle>
                    <CardValue className={clsx("text-2xl", stats.packetLoss > 0 ? "text-danger" : "text-accent")}>
                        {stats.packetLoss}<span className="text-sm text-gray-500 ml-1">%</span>
                    </CardValue>
                </Card>
                <Card className="bg-surface/30">
                    <CardTitle className="text-xs uppercase text-gray-500 tracking-wider">Peak</CardTitle>
                    <CardValue className="text-gray-300 text-2xl">{stats.maxPing}<span className="text-sm text-gray-500 ml-1">ms</span></CardValue>
                </Card>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[400px]">
                <Card className="lg:col-span-2 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <CardTitle>Latency Graph</CardTitle>
                        <div className="flex gap-4 text-xs text-gray-500">
                            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-primary rounded-full"></div> Ping</div>
                        </div>
                    </div>
                    <div className="flex-1 w-full relative min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                <XAxis
                                    dataKey="elapsed"
                                    stroke="#666"
                                    tickFormatter={(val) => val.toFixed(0) + 's'}
                                    type="number"
                                    domain={['auto', 'auto']}
                                    allowDataOverflow={false}
                                />
                                <YAxis stroke="#666" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#111', borderColor: '#333' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="latency"
                                    stroke="#00e5ff"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
                                    isAnimationActive={false}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="flex flex-col overflow-hidden">
                    <CardTitle className="mb-4">Trace Route</CardTitle>
                    <div className="flex-1 overflow-auto -mx-6 px-6">
                        {traceData.length === 0 && !isTracing ? (
                            <div className="h-full flex flex-col items-center justify-center text-gray-500 text-sm">
                                <Route className="opacity-20 mb-2" size={48} />
                                Click 'Trace Route' to analyze hips.
                            </div>
                        ) : (
                            <table className="w-full text-left text-sm">
                                <thead className="bg-surface border-b border-white/5 text-gray-500 uppercase text-xs">
                                    <tr>
                                        <th className="py-2 pl-2">#</th>
                                        <th className="py-2">IP Address</th>
                                        <th className="py-2 text-right pr-2">RTT</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {traceData.map((hop) => (
                                        <tr key={hop.hop} className="hover:bg-white/5 transition-colors">
                                            <td className="py-2 pl-2 text-gray-400 font-mono">{hop.hop}</td>
                                            <td className="py-2 text-white font-mono">{hop.ip}</td>
                                            <td className={clsx("py-2 text-right pr-2 font-mono font-bold",
                                                hop.rtt === '*' ? 'text-danger' :
                                                    Number(hop.rtt) < 50 ? 'text-accent' : 'text-warning'
                                            )}>
                                                {hop.rtt === '*' ? 'Timeout' : `${hop.rtt}ms`}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                        {isTracing && (
                            <div className="flex items-center justify-center py-4 text-primary animate-pulse">
                                Running diagnostics...
                            </div>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}
