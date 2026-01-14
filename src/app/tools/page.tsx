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
        { id: "audio", label: "Audio Test", icon: Volume2, color: "text-yellow-400", border: "bg-yellow-400" },
        { id: "display", label: "Monitor Calib", icon: Eye, color: "text-indigo-400", border: "bg-indigo-400" },
        { id: "process", label: "Process Killer", icon: Cpu, color: "text-pink-400", border: "bg-pink-400" },
    ];

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div>
                <h1 className="text-3xl font-bold text-white">Gamer Tools</h1>
                <p className="text-gray-400 mt-1">Advanced utilities for hardware, network, and aim training.</p>
            </div>

            <div className="border-b border-white/10 pb-1 overflow-x-auto no-scrollbar shrink-0">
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

            <div className="flex-1 min-h-[500px] relative">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="h-full"
                    >
                        {activeTab === "monitor" && <RefreshRateTest />}
                        {activeTab === "reaction" && <ReactionTimeTest />}
                        {activeTab === "dns" && <DNSBenchmark />}
                        {activeTab === "wifi" && <WiFiAnalyzer />}
                        {activeTab === "mtu" && <MTUFinder />}
                        {activeTab === "aim" && <AimGridshot />}
                        {activeTab === "crosshair" && <CrosshairGenerator />}
                        {activeTab === "polling" && <PollingRateTest />}
                        {activeTab === "audio" && <AudioTest />}
                        {activeTab === "display" && <MonitorCalibration />}
                        {activeTab === "process" && <ProcessMonitor />}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

// --- Components ---

function RefreshRateTest() {
    const [fps, setFps] = useState(0);
    const [frames, setFrames] = useState(0);
    const lastTimeRef = useRef(performance.now());
    const requestRef = useRef<number>(null);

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
        return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
    }, [frames]);

    return (
        <Card className="flex flex-col items-center justify-center p-10 h-full min-h-[50vh] transition-all">
            <div className="text-center w-full flex flex-col items-center justify-center flex-1">
                <h2 className="text-2xl font-bold text-white mb-8">Monitor Refresh Rate</h2>
                <div className="relative flex items-center justify-center w-[40vmin] h-[40vmin] max-w-[400px] max-h-[400px] aspect-square mx-auto my-4">
                    <div className="absolute inset-0 border-[6px] border-white/5 rounded-full"></div>
                    <motion.div
                        className="absolute inset-0 border-[6px] border-primary rounded-full border-t-transparent"
                        animate={{ rotate: 360 }}
                        transition={{ ease: "linear", duration: 1, repeat: Infinity }}
                    />
                    <div className="text-center z-10">
                        <div className="text-[10vmin] leading-none font-black text-white tracking-tighter shadow-glow">{fps}</div>
                        <div className="text-xl font-bold text-gray-500 uppercase tracking-widest mt-2">Hz / FPS</div>
                    </div>
                </div>
                <p className="text-gray-400 mt-8 max-w-md">
                    This test measures your browser's frame rendering rate, which typically syncs with your monitor's refresh rate (VSync).
                </p>
            </div>
        </Card>
    );
}

function ReactionTimeTest() {
    const [state, setState] = useState<'idle' | 'waiting' | 'ready' | 'result'>('idle');
    const [startTime, setStartTime] = useState(0);
    const [result, setResult] = useState<number | null>(null);
    const timeoutRef = useRef<NodeJS.Timeout>(null);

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
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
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
                "flex flex-col items-center justify-center p-10 h-full min-h-[50vh] cursor-pointer transition-all select-none",
                state === 'idle' && "bg-surface",
                state === 'waiting' && "bg-red-900/20 border-red-500/50",
                state === 'ready' && "bg-green-500 hover:bg-green-400 scale-[1.01] shadow-[0_0_50px_rgba(34,197,94,0.3)]",
                state === 'result' && "bg-surface"
            )}
            onClick={state === 'ready' || state === 'waiting' ? handleClick : undefined}
        >
            <div className="flex-1 flex flex-col items-center justify-center w-full h-full">
                {state === 'idle' && (
                    <div className="text-center space-y-6">
                        <MousePointer2 size={64} className="mx-auto text-secondary mb-4" />
                        <h2 className="text-4xl font-bold text-white">Reaction Time Test</h2>
                        <p className="text-gray-400 text-lg">Click anywhere as fast as you can when the box turns green.</p>
                        <button onClick={(e) => { e.stopPropagation(); start(); }} className="px-12 py-6 bg-secondary text-white font-bold rounded-xl text-2xl hover:bg-secondary/80 transition-all shadow-lg hover:shadow-secondary/20 hover:-translate-y-1">Start Game</button>
                    </div>
                )}
                {state === 'waiting' && (
                    <div className="text-center animate-pulse">
                        <h2 className="text-5xl font-bold text-red-500 mb-4">Wait for Green...</h2>
                        <p className="text-red-400/60 text-xl">Get ready!</p>
                    </div>
                )}
                {state === 'ready' && (
                    <div className="text-center">
                        <h2 className="text-[15vmin] font-black text-white drop-shadow-md">CLICK!</h2>
                    </div>
                )}
                {state === 'result' && (
                    <div className="text-center space-y-6">
                        <div className="text-2xl text-gray-400 uppercase tracking-widest">Your Time</div>
                        <div className="text-[12vmin] leading-none font-black text-white">{result} <span className="text-4xl text-gray-500">ms</span></div>
                        <div className="flex gap-4 justify-center mt-8">
                            <button onClick={(e) => { e.stopPropagation(); start(); }} className="px-10 py-5 bg-secondary text-white font-bold rounded-xl text-xl hover:bg-secondary/80 transition-all">Try Again</button>
                            <button onClick={(e) => { e.stopPropagation(); setState('idle'); }} className="px-10 py-5 bg-surfaceHover text-white font-bold rounded-xl text-xl hover:bg-white/10 transition-all">Menu</button>
                        </div>
                    </div>
                )}
            </div>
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
                let data;
                if (typeof window !== 'undefined' && window.electronAPI) {
                    data = await window.electronAPI.pingHost(p.ip);
                } else {
                    const res = await fetch(`/api/ping?host=${p.ip}`);
                    data = await res.json();
                }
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
                    <div key={res.ip} className="flex items-center p-4 bg-surface/50 rounded-lg border border-white/5">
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
            let data;
            if (typeof window !== 'undefined' && window.electronAPI) {
                data = await window.electronAPI.getSystemInfo();
            } else {
                const res = await fetch('/api/system');
                data = await res.json();
            }
            setWifiData(data.wifi || null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { refresh(); }, []);

    return (
        <Card className="p-8 h-full flex flex-col">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold text-white">WiFi Analyzer</h2>
                <button onClick={refresh} className="px-4 py-2 bg-purple-500/20 text-purple-400 border border-purple-500/50 rounded hover:bg-purple-500/30">Refresh</button>
            </div>
            {wifiData ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8 flex-1">
                    <div className="bg-surface/50 p-6 rounded-lg border border-white/5 text-center flex flex-col justify-center">
                        <div className="text-gray-400 mb-2">SSID (Name)</div>
                        <div className="text-3xl font-bold text-white break-all">{wifiData.ssid}</div>
                    </div>
                    <div className="bg-surface/50 p-6 rounded-lg border border-white/5 text-center flex flex-col justify-center">
                        <div className="text-gray-400 mb-2">Signal Quality</div>
                        <div className={clsx("text-4xl font-black", wifiData.quality > 80 ? 'text-green-400' : 'text-yellow-400')}>
                            {wifiData.quality}%
                        </div>
                    </div>
                    <div className="bg-surface/50 p-6 rounded-lg border border-white/5 text-center flex flex-col justify-center">
                        <div className="text-gray-400 mb-2">Channel</div>
                        <div className="text-2xl font-mono text-white">{wifiData.channel}</div>
                    </div>
                    <div className="bg-surface/50 p-6 rounded-lg border border-white/5 text-center flex flex-col justify-center">
                        <div className="text-gray-400 mb-2">Security</div>
                        <div className="text-2xl font-bold text-white">{wifiData.security}</div>
                    </div>
                </div>
            ) : (
                <div className="text-center py-10 text-gray-500 flex-1 flex items-center justify-center">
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

        while (min <= max) {
            const mid = Math.floor((min + max) / 2);
            addToLog(`Testing packet size: ${mid} bytes...`);

            try {
                let data;
                if (typeof window !== 'undefined' && window.electronAPI) {
                    data = await window.electronAPI.testMtu(mid);
                } else {
                    const res = await fetch(`/api/mtu?size=${mid}`);
                    data = await res.json();
                }

                if (data.success) {
                    addToLog(`✅ Success! Packet ${mid} bytes passed.`);
                    optimal = mid;
                    min = mid + 1;
                } else {
                    addToLog(`⛔ Packet ${mid} bytes too large.`);
                    max = mid - 1;
                }
            } catch (e) {
                addToLog(`Internal Error.`);
                break;
            }
            await new Promise(r => setTimeout(r, 500));
        }

        addToLog(`🏁 Done. Optimal Max MTU Payload: ${optimal}`);
        addToLog(`💡 Recommended System MTU Setting: ${optimal + 28} (Payload + IP/ICMP Headers)`);
        setIsRunning(false);
    };

    const addToLog = (msg: string) => setLog(prev => [...prev, msg]);

    return (
        <Card className="p-8 h-full min-h-[50vh] flex flex-col">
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
            <div className="flex-1 min-h-[300px] bg-black/50 rounded p-4 font-mono text-xs text-gray-300 overflow-y-auto space-y-1 custom-scrollbar border border-white/5">
                {log.length === 0 && <div className="text-gray-600 italic h-full flex items-center justify-center">Click start to find optimal packet size...</div>}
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
    const timerRef = useRef<NodeJS.Timeout>(null);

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
        const x = Math.random() * 90 + 5;
        const y = Math.random() * 80 + 10;
        setTargets([{ id: Date.now(), x, y }]);
    };

    const hitTarget = () => {
        setScore(prev => prev + 1);
        spawnTarget();
    };

    return (
        <Card className="h-[70vh] min-h-[500px] flex flex-col relative overflow-hidden select-none border-white/10">
            <div className="flex justify-between items-center p-6 border-b border-white/5 bg-surface/50 z-10 backdrop-blur-md">
                <h2 className="text-2xl font-bold text-white">Aim Gridshot</h2>
                <div className="flex gap-8 font-mono font-bold text-xl">
                    <div className={clsx("transition-colors", timeLeft <= 5 ? "text-red-500 animate-pulse" : "text-gray-300")}>Time: {timeLeft}s</div>
                    <div className="text-white">Score: <span className="text-secondary">{score}</span></div>
                </div>
            </div>

            <div className="flex-1 relative cursor-crosshair bg-black/40 shadow-inner" onMouseDown={(e) => e.preventDefault()}>
                {!isPlaying && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-20 backdrop-blur-sm transition-all">
                        <div className="text-center">
                            <h3 className="text-4xl font-bold text-white mb-8 drop-shadow-lg">Ready?</h3>
                            <button
                                onClick={startGame}
                                className="px-12 py-6 bg-red-500 text-white font-bold rounded-xl text-3xl hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(239,68,68,0.5)]"
                            >
                                {timeLeft === 0 ? 'Play Again' : 'Start Gridshot'}
                            </button>
                            <p className="mt-8 text-gray-400">Click the targets as fast as you can!</p>
                        </div>
                    </div>
                )}

                {targets.map(t => (
                    <motion.div
                        key={t.id}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute bg-red-500 rounded-full border-2 border-white cursor-pointer hover:bg-red-400 active:scale-90 shadow-[0_0_15px_rgba(239,68,68,0.8)]"
                        style={{
                            left: `${t.x}%`,
                            top: `${t.y}%`,
                            width: 'clamp(40px, 8vmin, 80px)',
                            height: 'clamp(40px, 8vmin, 80px)'
                        }}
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
        <Card className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-12 h-full">
            <div className="space-y-8 flex flex-col justify-center">
                <h2 className="text-3xl font-bold text-white mb-2">Crosshair Generator</h2>
                <div className="space-y-6">
                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-sm text-gray-400">Size</label>
                            <span className="text-xs font-mono text-gray-500">{size}px</span>
                        </div>
                        <input type="range" min="2" max="50" value={size} onChange={e => setSize(Number(e.target.value))} className="w-full h-2 bg-surfaceHover rounded-lg appearance-none cursor-pointer accent-orange-500" />
                    </div>
                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-sm text-gray-400">Gap</label>
                            <span className="text-xs font-mono text-gray-500">{gap}px</span>
                        </div>
                        <input type="range" min="0" max="20" value={gap} onChange={e => setGap(Number(e.target.value))} className="w-full h-2 bg-surfaceHover rounded-lg appearance-none cursor-pointer accent-orange-500" />
                    </div>
                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-sm text-gray-400">Thickness</label>
                            <span className="text-xs font-mono text-gray-500">{thickness}px</span>
                        </div>
                        <input type="range" min="1" max="10" value={thickness} onChange={e => setThickness(Number(e.target.value))} className="w-full h-2 bg-surfaceHover rounded-lg appearance-none cursor-pointer accent-orange-500" />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Color</label>
                        <div className="flex gap-4 items-center">
                            <input type="color" value={color} onChange={e => setColor(e.target.value)} className="h-10 w-20 rounded cursor-pointer border-none p-0" />
                            <span className="font-mono text-sm text-gray-300 uppercase">{color}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                        <input type="checkbox" checked={dot} onChange={e => setDot(e.target.checked)} className="w-5 h-5 rounded border-gray-600 text-orange-500 focus:ring-orange-500 bg-surface" />
                        <span className="text-white font-medium">Center Dot</span>
                    </div>
                </div>
            </div>

            <div className="bg-black/80 rounded-xl flex items-center justify-center relative border border-white/10 overflow-hidden shadow-2xl aspect-video lg:aspect-auto lg:h-full min-h-[300px]">
                <div className="absolute inset-0 opacity-40 bg-[url('https://c4.wallpaperflare.com/wallpaper/109/604/233/counter-strike-global-offensive-counter-terrorists-screen-shot-pc-gaming-wallpaper-preview.jpg')] bg-cover bg-center" />
                <div className="relative z-10 drop-shadow-[0_0_2px_rgba(0,0,0,0.8)]">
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

function PollingRateTest() {
    const [rate, setRate] = useState(0);
    const [maxRate, setMaxRate] = useState(0);
    const [isMoving, setIsMoving] = useState(false);

    const eventsRef = useRef<number[]>([]);
    const lastUpdateRef = useRef(0);
    const timeoutRef = useRef<NodeJS.Timeout>(null);

    const handleMouseMove = () => {
        const now = performance.now();
        eventsRef.current.push(now);
        setIsMoving(true);

        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            setIsMoving(false);
            setRate(0);
        }, 100);

        if (now - lastUpdateRef.current > 200) {
            const oneSecondAgo = now - 1000;
            eventsRef.current = eventsRef.current.filter(t => t > oneSecondAgo);

            const currentRate = eventsRef.current.length;
            setRate(currentRate);
            if (currentRate > maxRate) setMaxRate(currentRate);

            lastUpdateRef.current = now;
        }
    };

    return (
        <Card
            className="p-10 flex flex-col items-center justify-center h-[60vh] min-h-[500px] cursor-crosshair relative overflow-hidden"
            onMouseMove={handleMouseMove}
        >
            <div className="absolute inset-0 pointer-events-none opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-cyan-500 via-transparent to-transparent" />

            <div className="text-center z-10 pointer-events-none select-none w-full max-w-2xl">
                <h2 className="text-2xl font-bold text-gray-400 mb-12">Move your mouse in circles continuously</h2>

                <div className="mb-12 relative">
                    <div className={clsx("text-[15vmin] font-black tracking-tighter transition-colors duration-100 leading-none", isMoving ? "text-cyan-400 drop-shadow-[0_0_30px_rgba(34,211,238,0.5)]" : "text-gray-700")}>
                        {rate}
                    </div>
                    <div className="text-3xl font-bold text-gray-500 uppercase tracking-widest mt-2">Hz</div>
                </div>

                <div className="mt-8 flex gap-12 justify-center">
                    <div className="bg-surface/50 p-6 rounded-xl border border-white/10 min-w-[200px] backdrop-blur-sm">
                        <div className="text-sm text-gray-500 uppercase font-bold tracking-wider mb-2">Max Rate</div>
                        <div className="text-4xl font-black text-white">{maxRate} <span className="text-lg text-gray-500 font-medium">Hz</span></div>
                    </div>
                    <div className="bg-surface/50 p-6 rounded-xl border border-white/10 min-w-[200px] backdrop-blur-sm">
                        <div className="text-sm text-gray-500 uppercase font-bold tracking-wider mb-2">Status</div>
                        <div className={clsx("text-4xl font-black", isMoving ? "text-green-400" : "text-gray-500")}>
                            {isMoving ? "Active" : "Idle"}
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}

function AudioTest() {
    const [isPlaying, setIsPlaying] = useState(false);
    const [frequency, setFrequency] = useState(440);
    const [volume, setVolume] = useState(50);
    const [pan, setPan] = useState(0);
    const audioCtxRef = useRef<AudioContext>(null);
    const oscillatorRef = useRef<OscillatorNode>(null);
    const gainNodeRef = useRef<GainNode>(null);
    const pannerNodeRef = useRef<StereoPannerNode>(null);

    useEffect(() => {
        return () => stopSound();
    }, []);

    useEffect(() => {
        if (oscillatorRef.current) oscillatorRef.current.frequency.value = frequency;
        if (gainNodeRef.current) gainNodeRef.current.gain.value = volume / 100;
        if (pannerNodeRef.current) pannerNodeRef.current.pan.value = pan;
    }, [frequency, volume, pan]);

    const toggleSound = () => {
        if (isPlaying) {
            stopSound();
        } else {
            playSound();
        }
    };

    const playSound = () => {
        if (!audioCtxRef.current) {
            audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }

        const ctx = audioCtxRef.current!;
        if (ctx.state === 'suspended') ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const panner = ctx.createStereoPanner();

        osc.type = 'sine';
        osc.frequency.value = frequency;
        gain.gain.value = volume / 100;
        panner.pan.value = pan;

        osc.connect(gain);
        gain.connect(panner);
        panner.connect(ctx.destination);

        osc.start();
        oscillatorRef.current = osc;
        gainNodeRef.current = gain;
        pannerNodeRef.current = panner;
        setIsPlaying(true);
    };

    const stopSound = () => {
        if (oscillatorRef.current) {
            oscillatorRef.current.stop();
            oscillatorRef.current.disconnect();
            oscillatorRef.current = null;
        }
        setIsPlaying(false);
    };

    return (
        <Card className="p-8">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Audio Frequency Generator</h2>
                <div className={clsx("flex items-center gap-2 text-sm", isPlaying ? "text-yellow-400" : "text-gray-500")}>
                    <Volume2 className={isPlaying ? "animate-pulse" : ""} /> {isPlaying ? "Playing" : "Stopped"}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-8">
                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-gray-400">Frequency (Hz)</label>
                            <span className="text-white font-mono font-bold">{frequency} Hz</span>
                        </div>
                        <input
                            type="range" min="20" max="20000" step="1"
                            value={frequency}
                            onChange={e => setFrequency(Number(e.target.value))}
                            className="w-full accent-yellow-400"
                        />
                    </div>

                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-gray-400">Volume</label>
                            <span className="text-white font-mono font-bold">{volume}%</span>
                        </div>
                        <input
                            type="range" min="0" max="100"
                            value={volume}
                            onChange={e => setVolume(Number(e.target.value))}
                            className="w-full accent-yellow-400"
                        />
                    </div>

                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-gray-400">Balance (L/R)</label>
                            <span className="text-white font-mono font-bold">{pan === 0 ? "Center" : pan < 0 ? "Left" : "Right"}</span>
                        </div>
                        <input
                            type="range" min="-1" max="1" step="0.1"
                            value={pan}
                            onChange={e => setPan(Number(e.target.value))}
                            className="w-full accent-yellow-400"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center justify-center space-y-6 bg-surface/30 rounded-lg p-6 border border-white/5">
                    <button
                        onClick={toggleSound}
                        className={clsx(
                            "w-32 h-32 rounded-full flex items-center justify-center border-4 transition-all hover:scale-105 active:scale-95",
                            isPlaying ? "border-yellow-400 bg-yellow-400/20 text-yellow-400" : "border-gray-600 text-gray-500"
                        )}
                    >
                        <Power size={48} />
                    </button>
                    <p className="text-center text-sm text-gray-400">
                        Test your headset response range and channel balance.
                    </p>
                </div>
            </div>
        </Card>
    );
}

function MonitorCalibration() {
    return (
        <Card className="p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Monitor Calibration</h2>
            <div className="space-y-12">
                <div>
                    <h3 className="text-lg font-bold text-white mb-4">Black Level Test</h3>
                    <div className="grid grid-cols-10 h-24 w-full">
                        {Array.from({ length: 10 }).map((_, i) => (
                            <div key={i} style={{ backgroundColor: `rgb(${i * 2},${i * 2},${i * 2})` }} className="flex items-end justify-center pb-1 text-[8px] text-gray-500">{i * 2}</div>
                        ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Adjust your monitor contrast until you can clearly see most blocks except 0.</p>
                </div>

                <div>
                    <h3 className="text-lg font-bold text-white mb-4">White Saturation Test</h3>
                    <div className="grid grid-cols-10 h-24 w-full">
                        {Array.from({ length: 10 }).map((_, i) => (
                            <div key={i} style={{ backgroundColor: `rgb(${255 - i * 2},${255 - i * 2},${255 - i * 2})` }} className="flex items-end justify-center pb-1 text-[8px] text-gray-400">{255 - i * 2}</div>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-lg font-bold text-white mb-4">Gradient Smoothness</h3>
                    <div className="h-24 w-full bg-gradient-to-r from-black to-white rounded"></div>
                    <div className="h-24 w-full bg-gradient-to-r from-black to-red-600 rounded mt-4"></div>
                </div>
            </div>
        </Card>
    );
}

function ProcessMonitor() {
    const [processes, setProcesses] = useState<any[]>([]);

    useEffect(() => {
        const fetchProc = async () => {
            try {
                let data;
                if (typeof window !== 'undefined' && window.electronAPI) {
                    data = await window.electronAPI.getSystemInfo();
                } else {
                    const res = await fetch('/api/system');
                    data = await res.json();
                }
                if (data.processes) setProcesses(data.processes);
            } catch (e) {
                console.error(e);
            }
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
