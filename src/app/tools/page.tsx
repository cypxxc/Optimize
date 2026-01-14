"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { Monitor, MousePointer2, Globe, Wifi, Shield, Crosshair, Cpu, Target, Volume2, Eye, Power } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

// --- Main Page Component ---
export default function Tools() {
    const [activeTab, setActiveTab] = useState("monitor");

    const tabs = [
        { id: "monitor", label: "Refresh Rate", icon: Monitor, color: "text-primary", border: "bg-primary" },
        { id: "reaction", label: "Reaction Time", icon: MousePointer2, color: "text-secondary", border: "bg-secondary" },
        { id: "dns", label: "DNS Benchmark", icon: Globe, color: "text-accent", border: "bg-accent" },
        { id: "wifi", label: "WiFi Analyzer", icon: Wifi, color: "text-purple-400", border: "bg-purple-400" },
        { id: "mtu", label: "MTU Finder", icon: Shield, color: "text-green-400", border: "bg-green-400" },
        { id: "aim", label: "Aim Gridshot", icon: Target, color: "text-red-400", border: "bg-red-400" },
        { id: "crosshair", label: "Crosshair Gen", icon: Crosshair, color: "text-orange-400", border: "bg-orange-400" },
        { id: "polling", label: "Polling Rate", icon: MousePointer2, color: "text-cyan-400", border: "bg-cyan-400" },
        { id: "process", label: "Process Killer", icon: Cpu, color: "text-pink-400", border: "bg-pink-400" },
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Gamer Tools</h1>
                <p className="text-gray-400 mt-1">Advanced utilities for hardware, network, and aim training.</p>
            </div>

            <div className="border-b border-white/10 pb-1 overflow-x-auto no-scrollbar">
                <div className="flex gap-2">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={clsx(
                                "flex items-center gap-2 px-4 py-3 text-sm font-bold transition-all rounded-t-lg relative whitespace-nowrap",
                                activeTab === tab.id ? `${tab.color} bg-white/5` : "text-gray-500 hover:text-white"
                            )}
                        >
                            <tab.icon size={18} />
                            {tab.label}
                            {activeTab === tab.id && (
                                <motion.div
                                    layoutId="activeToolTab"
                                    className={`absolute bottom-[-1px] left-0 right-0 h-[2px] ${tab.border}`}
                                />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            <div className="min-h-[400px]">
                {activeTab === "monitor" && <RefreshRateTest />}
                {activeTab === "reaction" && <ReactionTimeTest />}
                {activeTab === "dns" && <DNSBenchmark />}
                {activeTab === "wifi" && <WiFiAnalyzer />}
                {activeTab === "mtu" && <MTUFinder />}
                {activeTab === "aim" && <AimGridshot />}
                {activeTab === "crosshair" && <CrosshairGenerator />}
                {activeTab === "polling" && <PollingRateTest />}
                {activeTab === "process" && <ProcessMonitor />}
            </div>
        </div>
    );
}

// --- Components ---

function PollingRateTest() {
    const [rate, setRate] = useState(0);
    const [maxRate, setMaxRate] = useState(0);
    const [isMoving, setIsMoving] = useState(false);

    // Refs for performance
    const eventsRef = useRef<number[]>([]);
    const lastUpdateRef = useRef(0);
    const timeoutRef = useRef<NodeJS.Timeout>();

    const handleMouseMove = () => {
        const now = performance.now();
        eventsRef.current.push(now);
        setIsMoving(true);

        // Clear stopping timeout
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            setIsMoving(false);
            setRate(0);
        }, 100); // Stop if no movement for 100ms

        // Update UI every 500ms or so to show Average Hz
        if (now - lastUpdateRef.current > 200) {
            // Calculate rate: count events in last 1000ms
            const oneSecondAgo = now - 1000;
            // Filter old events
            eventsRef.current = eventsRef.current.filter(t => t > oneSecondAgo);

            const currentRate = eventsRef.current.length;
            setRate(currentRate);
            if (currentRate > maxRate) setMaxRate(currentRate);

            lastUpdateRef.current = now;
        }
    };

    return (
        <Card
            className="p-10 flex flex-col items-center justify-center min-h-[500px] cursor-crosshair relative overflow-hidden"
            onMouseMove={handleMouseMove}
        >
            <div className="absolute inset-0 pointer-events-none opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-500 via-transparent to-transparent" />

            <div className="text-center z-10 pointer-events-none select-none">
                <h2 className="text-2xl font-bold text-gray-400 mb-8">Move your mouse in circles continuously</h2>

                <div className="mb-4">
                    <div className={clsx("text-8xl font-black tracking-tighter transition-colors duration-100", isMoving ? "text-cyan-400" : "text-gray-600")}>
                        {rate}
                    </div>
                    <div className="text-xl font-bold text-gray-500 uppercase tracking-widest">Hz</div>
                </div>

                <div className="mt-8 flex gap-8 justify-center">
                    <div className="bg-surface/50 p-4 rounded border border-white/10">
                        <div className="text-xs text-gray-500 uppercase">Max Rate</div>
                        <div className="text-2xl font-bold text-white">{maxRate} Hz</div>
                    </div>
                    <div className="bg-surface/50 p-4 rounded border border-white/10">
                        <div className="text-xs text-gray-500 uppercase">Status</div>
                        <div className={clsx("text-2xl font-bold", isMoving ? "text-green-400" : "text-red-400")}>
                            {isMoving ? "Measuring" : "Idle"}
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}

function RefreshRateTest() {
    const [fps, setFps] = useState(0);
    const [frames, setFrames] = useState(0);
    const lastTimeRef = useRef(performance.now());
    const requestRef = useRef<number>();

    useEffect(() => {
        const animate = (time: number) => {
            setFrames(prev => prev + 1);
            if (time - lastTimeRef.current >= 1000) {
                setFps(Math.round(frames * 1000 / (time - lastTimeRef.current)));
                setFrames(0);
                lastTimeRef.current = time;
            }
            requestRef.current = requestAnimationFrame(animate);
        };
        requestRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef.current!);
    }, [frames]);

    return (
        <Card className="flex flex-col items-center justify-center p-10 min-h-[400px]">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-white mb-2">Monitor Refresh Rate</h2>
                <div className="relative flex items-center justify-center w-64 h-64 mx-auto my-8">
                    <div className="absolute inset-0 border-4 border-white/5 rounded-full"></div>
                    <motion.div
                        className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent"
                        animate={{ rotate: 360 }}
                        transition={{ ease: "linear", duration: 1, repeat: Infinity }}
                    />
                    <div className="text-center z-10">
                        <div className="text-6xl font-black text-white tracking-tighter shadow-glow">{fps}</div>
                        <div className="text-xl font-bold text-gray-500 uppercase tracking-widest mt-2">Hz / FPS</div>
                    </div>
                </div>
            </div>
        </Card>
    );
}

function ReactionTimeTest() {
    const [state, setState] = useState<'idle' | 'waiting' | 'ready' | 'result'>('idle');
    const [startTime, setStartTime] = useState(0);
    const [result, setResult] = useState<number | null>(null);
    const timeoutRef = useRef<NodeJS.Timeout>();

    const start = () => {
        setState('waiting');
        setResult(null);
        const randomDelay = Math.floor(Math.random() * 2000) + 2000;
        timeoutRef.current = setTimeout(() => {
            setState('ready');
            setStartTime(Date.now());
        }, randomDelay);
    };

    const handleClick = () => {
        if (state === 'waiting') {
            clearTimeout(timeoutRef.current);
            setState('idle');
            alert("Too early!");
            return;
        }
        if (state === 'ready') {
            const time = Date.now() - startTime;
            setResult(time);
            setState('result');
        }
    };

    return (
        <Card
            className={clsx(
                "flex flex-col items-center justify-center p-10 min-h-[400px] cursor-pointer transition-colors select-none",
                state === 'idle' && "bg-surface",
                state === 'waiting' && "bg-red-900/20 border-red-500/50",
                state === 'ready' && "bg-green-500 hover:bg-green-400",
                state === 'result' && "bg-surface"
            )}
            onClick={state === 'ready' || state === 'waiting' ? handleClick : undefined}
        >
            {state === 'idle' && (
                <div className="text-center">
                    <h2 className="text-3xl font-bold text-white mb-4">Reaction Time Test</h2>
                    <button onClick={(e) => { e.stopPropagation(); start(); }} className="px-8 py-4 bg-secondary text-white font-bold rounded-lg text-lg">Start Game</button>
                </div>
            )}
            {state === 'waiting' && <h2 className="text-4xl font-bold text-red-500">Wait for Green...</h2>}
            {state === 'ready' && <h2 className="text-6xl font-black text-white">CLICK!</h2>}
            {state === 'result' && (
                <div className="text-center">
                    <div className="text-8xl font-black text-white mb-4">{result} <span className="text-4xl text-gray-500">ms</span></div>
                    <button onClick={(e) => { e.stopPropagation(); start(); }} className="px-8 py-4 bg-secondary text-white font-bold rounded-lg text-lg">Try Again</button>
                    <button onClick={(e) => { e.stopPropagation(); setState('idle'); }} className="ml-4 px-8 py-4 bg-surfaceHover text-white font-bold rounded-lg text-lg">Menu</button>
                </div>
            )}
        </Card>
    );
}

function DNSBenchmark() {
    const [status, setStatus] = useState<'idle' | 'running' | 'done'>('idle');
    const [results, setResults] = useState<{ name: string, ip: string, latency: number | null }[]>([]);

    const runBenchmark = async () => {
        setStatus('running');
        const DNS_PROVIDERS = [
            { name: "Google DNS", ip: "8.8.8.8" },
            { name: "Cloudflare", ip: "1.1.1.1" },
            { name: "OpenDNS", ip: "208.67.222.222" },
            { name: "Quad9", ip: "9.9.9.9" },
        ];
        const newResults = [];
        for (const p of DNS_PROVIDERS) {
            try {
                const res = await fetch(`/api/ping?host=${p.ip}`);
                const data = await res.json();
                newResults.push({ ...p, latency: data.latency });
            } catch {
                newResults.push({ ...p, latency: null });
            }
            setResults([...newResults]);
        }
        newResults.sort((a, b) => (a.latency || 999) - (b.latency || 999));
        setResults(newResults);
        setStatus('done');
    };

    return (
        <Card className="p-8">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">DNS Benchmark</h2>
                {status !== 'running' && <button onClick={runBenchmark} className="px-6 py-2 bg-accent text-black font-bold rounded">Run Benchmark</button>}
            </div>
            {status === 'running' && <div className="text-accent animate-pulse mb-4">Testing servers...</div>}
            <div className="space-y-3">
                {results.map((res, idx) => (
                    <div key={res.ip} className="flex items-center p-4 bg-surface/50 rounded-lg border border-white/5" data-winner={idx === 0 && status === 'done'}>
                        <div className="flex-1 text-white font-bold">{res.name}</div>
                        <div className="font-mono text-white">{res.latency !== null ? `${res.latency} ms` : "Timeout"}</div>
                    </div>
                ))}
            </div>
        </Card>
    );
}

function WiFiAnalyzer() {
    const [wifiData, setWifiData] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const refresh = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/system');
            const data = await res.json();
            setWifiData(data.wifi || null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { refresh(); }, []);

    return (
        <Card className="p-8">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold text-white">WiFi Analyzer</h2>
                <button onClick={refresh} className="px-4 py-2 bg-purple-500/20 text-purple-400 border border-purple-500/50 rounded hover:bg-purple-500/30">Refresh</button>
            </div>
            {wifiData ? (
                <div className="grid grid-cols-2 gap-8">
                    <div className="bg-surface/50 p-6 rounded-lg border border-white/5 text-center">
                        <div className="text-gray-400 mb-2">SSID (Name)</div>
                        <div className="text-3xl font-bold text-white">{wifiData.ssid}</div>
                    </div>
                    <div className="bg-surface/50 p-6 rounded-lg border border-white/5 text-center">
                        <div className="text-gray-400 mb-2">Signal Quality</div>
                        <div className={clsx("text-4xl font-black", wifiData.quality > 80 ? 'text-green-400' : 'text-yellow-400')}>
                            {wifiData.quality}%
                        </div>
                    </div>
                    <div className="bg-surface/50 p-6 rounded-lg border border-white/5 text-center">
                        <div className="text-gray-400 mb-2">Channel</div>
                        <div className="text-2xl font-mono text-white">{wifiData.channel}</div>
                    </div>
                    <div className="bg-surface/50 p-6 rounded-lg border border-white/5 text-center">
                        <div className="text-gray-400 mb-2">Security</div>
                        <div className="text-2xl font-bold text-white">{wifiData.security}</div>
                    </div>
                </div>
            ) : (
                <div className="text-center py-10 text-gray-500">
                    No WiFi connection detected or permission denied.
                </div>
            )}
        </Card>
    );
}

function MTUFinder() {
    const [mtu, setMtu] = useState(1500);
    const [log, setLog] = useState<string[]>([]);
    const [isRunning, setIsRunning] = useState(false);

    const findMtu = async () => {
        setIsRunning(true);
        setLog([]);
        let min = 500, max = 1500;
        let optimal = 1500;

        addToLog(`Starting MTU discovery on 8.8.8.8...`);

        // Simple Binary Search for MTU
        while (min <= max) {
            const mid = Math.floor((min + max) / 2);
            addToLog(`Testing packet size: ${mid} bytes...`);

            try {
                const res = await fetch(`/api/mtu?size=${mid}`);
                const data = await res.json();

                if (data.success) {
                    addToLog(`✅ Success! Packet ${mid} bytes passed.`);
                    optimal = mid;
                    min = mid + 1;
                } else if (data.fragmented) {
                    addToLog(`⛔ Fragmented! Packet ${mid} bytes too large.`);
                    max = mid - 1;
                } else {
                    addToLog(`❌ Timeout/Error.`);
                    break; // Stop on error
                }
            } catch (e) {
                addToLog(`Internal Error.`);
                break;
            }
            await new Promise(r => setTimeout(r, 500)); // Delay
        }

        addToLog(`🏁 Done. Optimal Max MTU Payload: ${optimal}`);
        addToLog(`💡 Recommended System MTU Setting: ${optimal + 28} (Payload + IP/ICMP Headers)`);
        setIsRunning(false);
    };

    const addToLog = (msg: string) => setLog(prev => [...prev, msg]);

    return (
        <Card className="p-8">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Optimal MTU Finder</h2>
                <button
                    onClick={findMtu}
                    disabled={isRunning}
                    className="px-6 py-2 bg-green-500/20 text-green-400 border border-green-500/50 rounded hover:bg-green-500/30 disabled:opacity-50"
                >
                    {isRunning ? 'Scannning...' : 'Start Scan'}
                </button>
            </div>
            <div className="h-64 bg-black/50 rounded p-4 font-mono text-xs text-gray-300 overflow-y-auto space-y-1">
                {log.length === 0 && <div className="text-gray-600 italic">Click start to find optimal packet size...</div>}
                {log.map((l, i) => <div key={i}>{l}</div>)}
            </div>
        </Card>
    );
}

function AimGridshot() {
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(30);
    const [isPlaying, setIsPlaying] = useState(false);
    const [targets, setTargets] = useState<{ id: number, x: number, y: number }[]>([]);
    const timerRef = useRef<NodeJS.Timeout>();

    const startGame = () => {
        setScore(0);
        setTimeLeft(30);
        setIsPlaying(true);
        spawnTarget();
        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    endGame();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const endGame = () => {
        setIsPlaying(false);
        if (timerRef.current) clearInterval(timerRef.current);
        setTargets([]);
    };

    const spawnTarget = () => {
        // Random position within 0-90% to avoid edge clipping
        const x = Math.random() * 80 + 10;
        const y = Math.random() * 80 + 10;
        setTargets([{ id: Date.now(), x, y }]);
    };

    const hitTarget = () => {
        setScore(prev => prev + 1);
        spawnTarget();
    };

    return (
        <Card className="min-h-[500px] flex flex-col relative overflow-hidden select-none">
            <div className="flex justify-between items-center p-4 border-b border-white/5 bg-surface/50 z-10">
                <h2 className="text-xl font-bold text-white">Aim Gridshot</h2>
                <div className="flex gap-6 font-mono font-bold">
                    <div className="text-red-400">Time: {timeLeft}s</div>
                    <div className="text-white">Score: {score}</div>
                </div>
            </div>

            <div className="flex-1 relative cursor-crosshair bg-black/20" onMouseDown={(e) => e.preventDefault()}>
                {!isPlaying && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-20 backdrop-blur-sm">
                        <button
                            onClick={startGame}
                            className="px-8 py-4 bg-red-500 text-white font-bold rounded-lg text-2xl hover:scale-110 transition-transform"
                        >
                            {timeLeft === 0 ? 'Play Again' : 'Start Gridshot'}
                        </button>
                    </div>
                )}

                {targets.map(t => (
                    <motion.div
                        key={t.id}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute w-12 h-12 bg-red-500 rounded-full border-2 border-white cursor-pointer hover:bg-red-400 active:scale-90"
                        style={{ left: `${t.x}%`, top: `${t.y}%` }}
                        onMouseDown={hitTarget}
                    />
                ))}
            </div>
        </Card>
    );
}

function CrosshairGenerator() {
    const [size, setSize] = useState(10);
    const [gap, setGap] = useState(2);
    const [thickness, setThickness] = useState(2);
    const [color, setColor] = useState("#00ff00");
    const [dot, setDot] = useState(false);

    return (
        <Card className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
                <h2 className="text-2xl font-bold text-white mb-6">Crosshair Generator</h2>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Size</label>
                    <input type="range" min="2" max="50" value={size} onChange={e => setSize(Number(e.target.value))} className="w-full accent-orange-500" />
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Gap</label>
                    <input type="range" min="0" max="20" value={gap} onChange={e => setGap(Number(e.target.value))} className="w-full accent-orange-500" />
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Thickness</label>
                    <input type="range" min="1" max="10" value={thickness} onChange={e => setThickness(Number(e.target.value))} className="w-full accent-orange-500" />
                </div>
                <div>
                    <label className="block text-sm text-gray-400 mb-2">Color</label>
                    <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-full h-10 rounded cursor-pointer" />
                </div>
                <div className="flex items-center gap-2">
                    <input type="checkbox" checked={dot} onChange={e => setDot(e.target.checked)} className="w-4 h-4" />
                    <span className="text-white">Center Dot</span>
                </div>
            </div>

            <div className="bg-black/80 rounded-lg flex items-center justify-center relative border border-white/10" style={{ minHeight: '300px' }}>
                {/* Background Image Placeholder */}
                <div className="absolute inset-0 opacity-20 bg-[url('https://c4.wallpaperflare.com/wallpaper/109/604/233/counter-strike-global-offensive-counter-terrorists-screen-shot-pc-gaming-wallpaper-preview.jpg')] bg-cover bg-center" />

                {/* Crosshair */}
                <div className="relative z-10">
                    <div style={{ backgroundColor: color, width: thickness, height: size, position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -${50 + gap + (size / 2)}%)` }} />
                    <div style={{ backgroundColor: color, width: thickness, height: size, position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, ${gap + (size / 2)}%)` }} />
                    <div style={{ backgroundColor: color, width: size, height: thickness, position: 'absolute', left: '50%', top: '50%', transform: `translate(-${50 + gap + (size / 2)}%, -50%)` }} />
                    <div style={{ backgroundColor: color, width: size, height: thickness, position: 'absolute', left: '50%', top: '50%', transform: `translate(${gap + (size / 2)}%, -50%)` }} />
                    {dot && <div style={{ backgroundColor: color, width: thickness, height: thickness, position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', borderRadius: '50%' }} />}
                </div>
            </div>
        </Card>
    );
}

function ProcessMonitor() {
    const [processes, setProcesses] = useState<any[]>([]);

    useEffect(() => {
        const fetchProc = async () => {
            const res = await fetch('/api/system');
            const data = await res.json();
            if (data.processes) setProcesses(data.processes);
        };
        fetchProc();
        const interval = setInterval(fetchProc, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <Card className="p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Top Resource Hogs</h2>
            <div className="overflow-hidden bg-surface/50 rounded-lg border border-white/5">
                <table className="w-full text-left">
                    <thead className="bg-white/5 text-gray-400 text-xs uppercase">
                        <tr>
                            <th className="p-4">Process Name</th>
                            <th className="p-4">CPU %</th>
                            <th className="p-4">Memory (MB)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {processes.map((p, i) => (
                            <tr key={i}>
                                <td className="p-4 font-bold text-white">{p.name}</td>
                                <td className={clsx("p-4 font-mono", Number(p.cpu) > 10 ? "text-red-400" : "text-gray-300")}>{p.cpu}%</td>
                                <td className="p-4 font-mono text-gray-300">{p.mem} MB</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
}
