"use client";

import { useState, useEffect } from "react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { Monitor, Wifi, Crosshair, ChevronsRight, Play, ShieldAlert, CheckCircle2, Globe, Zap, Gamepad2, Cpu, Power as PowerIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import clsx from "clsx";

const tabs = [
    { id: "windows", label: "Windows OS", icon: Monitor },
    { id: "network", label: "Network", icon: Wifi },
    { id: "ingame", label: "In-Game", icon: Crosshair },
    { id: "esports", label: "Competitive", icon: Gamepad2 },
    { id: "auto", label: "Automations", icon: Play },
];

const content: Record<string, { title: string, description: string, action: string, impact: string }[]> = {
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
            title: "Manage CPU Core Parking",
            description: "Prevents Windows from putting CPU cores to sleep, which causes micro-stutters when they wake up.",
            action: "Requires third-party tool like 'ParkControl' or Registry Edit to unhide options.",
            impact: "High",
        },
        {
            title: "Timer Resolution (Input Delay)",
            description: "Windows system timer default is 15.6ms. Lowering it improves input responsiveness.",
            action: "Use 'Intelligent Standby List Cleaner (ISLC)' to force 0.5ms timer resolution.",
            impact: "Medium",
        },
        {
            title: "Auto HDR (Windows 11)",
            description: "Adds HDR colors to older games. Can slightly impact performance but improves visuals.",
            action: "Settings > System > Display > HDR > Turn ON 'Auto HDR'.",
            impact: "Low",
        },
        {
            title: "Virtual Memory (Pagefile)",
            description: "Setting a static pagefile size prevents disk thrashing during intense gameplay.",
            action: "System Properties > Advanced > Performance > Settings > Advanced > Change > Set Custom size (e.g., 16384 MB).",
            impact: "Medium",
        },
        {
            title: "Windows Game Mode",
            description: "Prioritizes your game processes and pauses background activities.",
            action: "Settings > Gaming > Game Mode > Turn ON.",
            impact: "High",
        },
        {
            title: "Ultimate Performance Power Plan",
            description: "Hidden power plan for extreme workstations that eliminates micro-latencies.",
            action: "Open CMD as Admin > Run: powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61",
            impact: "High",
        },
        {
            title: "Disable Transparency Effects",
            description: "Reduces GPU load on the Desktop Window Manager (DWM).",
            action: "Settings > Personalization > Colors > Turn OFF 'Transparency effects'.",
            impact: "Medium",
        },
        {
            title: "Focus Settings (Notifications)",
            description: "Suppresses notifications that can cause CPU spikes or Alt-Tab issues.",
            action: "Settings > System > Focus > Ensure notifications don't interrupt your gameplay.",
            impact: "Medium",
        },
        {
            title: "Hardware-Accelerated GPU Scheduling (HAGS)",
            description: "Allows the GPU to manage its own memory, reducing CPU overhead and latency.",
            action: "Settings > System > Display > Graphics > Default graphics settings > Turn on HAGS (Requires Restart).",
            impact: "High",
        },
        {
            title: "Optimizations for Windowed Games (Win 11)",
            description: "Improves latency for games running in Windowed or Borderless Windowed mode using Flip Model.",
            action: "Settings > System > Display > Graphics > Default graphics settings > Turn on 'Optimizations for windowed games'.",
            impact: "High",
        },
        {
            title: "Disable VBS / Core Isolation",
            description: "Virtualization-based security can cause significant FPS drops in competitive games.",
            action: "Settings > Privacy & Security > Windows Security > Device security > Core isolation details > Turn Off 'Memory integrity' (Requires Restart).",
            impact: "Critical",
        },
        {
            title: "Mouse Acceleration (Enhance Pointer Precision)",
            description: "Windows 'Enhance Pointer Precision' modifies your aim curve non-linearly.",
            action: "Control Panel > Mouse > Pointer Options > Uncheck 'Enhance pointer precision'.",
            impact: "Critical",
        },
    ],
    esports: [
        {
            title: "ULTIMATE ESPORTS MODE (One-Click)",
            description: "Apply ALL competitive optimizations at once: CPU Scheduler, RAM Compression OFF, Network Latency, USB Power Saving, and Safe Debloat. (System Restart Required)",
            action: "esports_mode",
            impact: "Critical",
        },
        {
            title: "Manual Tweaks Guide",
            description: "Open the advanced guide for BIOS, Registry, and NVIDIA Control Panel tweaks that cannot be automated.",
            action: "Open 'Esports Optimization Guide' artifact",
            impact: "High",
        }
    ],
    network: [
        {
            title: "Ethernet vs Wi-Fi",
            description: "Wi-Fi is half-duplex and subject to interference. Ethernet is full-duplex.",
            action: "Always use a CAT6 LAN cable for competitive gaming.",
            impact: "Critical",
        },
        {
            title: "Disable Large Send Offload (LSO)",
            description: "Prevents the OS from offloading packet segmentation to the NIC, which can cause latency spikes.",
            action: "Device Manager > Network Adapters > [Your NIC] > Properties > Advanced > Disable all 'Large Send Offload' variants.",
            impact: "High",
        },
        {
            title: "Energy Efficient Ethernet (Green Ethernet)",
            description: "Powers down the LAN port during low activity, causing a delay (wake-up) when data is sent.",
            action: "Device Manager > Network Adapters > [Your NIC] > Properties > Advanced > Disable 'Energy Efficient Ethernet'.",
            impact: "High",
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

const automations = [
    {
        id: "disable_gamebar",
        title: "Disable Game Bar & DVR",
        description: "Removes background recording services which are known to cause input lag, stuttering, and FPS drops in Windows 11.",
        icon: Gamepad2,
        color: "text-red-500",
        warning: "Disables 'Win+G' and built-in screen recording."
    },
    {
        id: "gpu_priority",
        title: "Boost GPU Priority (Games)",
        description: "Tweaks Windows Multimedia Class Scheduler to give 'Games' absolute priority for GPU and CPU cycles.",
        icon: Zap,
        color: "text-orange-500",
    },
    {
        id: "disable_throttling",
        title: "Disable Power Throttling",
        description: "Forces Windows to provide 100% power to all game processes, preventing the OS from 'throttling' them for efficiency.",
        icon: Cpu,
        color: "text-pink-500",
    },
    {
        id: "disable_hibernation",
        title: "Disable Hibernation (Remove Latency)",
        description: "Disables deep sleep services and deletes hiberfil.sys, reducing background disk I/O and freeing up SSD space.",
        icon: PowerIcon,
        color: "text-gray-400",
    },
    {
        id: "ultimate_power",
        title: "Enable Ultimate Performance Plan",
        description: "Creates and enables the hidden High Performance power plan for maximum CPU frequency.",
        icon: Play,
        color: "text-primary",
    },
    {
        id: "flush_dns",
        title: "Flush DNS Cache",
        description: "Clears outdated DNS entries which can resolve some 'cannot connect' issues.",
        icon: Play,
        color: "text-blue-400",
    },
    {
        id: "net_reset",
        title: "Reset Network Stack (Winsock)",
        description: "Resets internal Windows networking components. Fixes rare ping spikes.",
        icon: Play,
        color: "text-purple-400",
        warning: "Requires Restart after running."
    },
    {
        id: "set_dns_google",
        title: "Set Google DNS (8.8.8.8)",
        description: "Automatically sets your Wi-Fi and Ethernet DNS to Google's fast servers.",
        icon: Globe,
        color: "text-blue-500",
    },
    {
        id: "remove_throttling",
        title: "Disable Network Throttling",
        description: "Prevents Windows from limiting network processing power when you have multimedia apps open.",
        icon: Zap,
        color: "text-yellow-500",
    },
    {
        id: "ip_renew",
        title: "Reset IP Address",
        description: "Releases and renews your local IP address. Useful if the router is being sluggish.",
        icon: Wifi,
        color: "text-cyan-500",
    },
    {
        id: "clean_temp",
        title: "Wipe Temporary Files",
        description: "Deletes files in %TEMP% directory to free up space and potentially improve disk IO.",
        icon: Play,
        color: "text-green-400",
    }
];

export default function Optimizer() {
    const [activeTab, setActiveTab] = useState("windows");
    const [running, setRunning] = useState<string | null>(null);
    const [status, setStatus] = useState<{ id: string, msg: string, error?: boolean, hint?: string, output?: string } | null>(null);
    const [isElectron, setIsElectron] = useState(false);
    const [appliedIds, setAppliedIds] = useState<string[]>([]);

    useEffect(() => {
        // Load applied optimizations from localStorage
        const saved = localStorage.getItem('appliedOptimizations');
        if (saved) {
            setAppliedIds(JSON.parse(saved));
        }

        if (typeof window !== 'undefined' && window.electronAPI) {
            setIsElectron(true);
        }
    }, []);

    const saveAppliedState = (id: string, isRevert: boolean) => {
        let newIds;
        if (isRevert) {
            newIds = appliedIds.filter(aid => aid !== id);
        } else {
            if (!appliedIds.includes(id)) newIds = [...appliedIds, id];
            else newIds = appliedIds;
        }
        if (newIds) {
            setAppliedIds(newIds);
            localStorage.setItem('appliedOptimizations', JSON.stringify(newIds));
        }
    };

    const applyOptimization = async (id: string, isRevert: boolean = false) => {
        setRunning(id);
        setStatus(null);
        try {
            if (typeof window !== 'undefined' && window.electronAPI) {
                const result = await window.electronAPI.runOptimization(id, isRevert);
                if (result.success) {
                    setStatus({ id, msg: result.message || 'Success!', output: result.output });
                    saveAppliedState(id, isRevert);
                } else {
                    setStatus({ id, msg: result.error || 'Failed', error: true, hint: result.hint, output: result.output });
                }
            } else {
                // Legacy web fallback (no revert logical implemented for web)
                if (isRevert) {
                    setStatus({ id, msg: "Restore not available in web mode", error: true });
                    return;
                }
                const res = await fetch('/api/optimize/apply', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: id })
                });
                const data = await res.json();
                if (data.success) {
                    setStatus({ id, msg: data.message });
                } else {
                    setStatus({ id, msg: data.error || data.detail, error: true, hint: data.hint });
                }
            }
        } catch (e) {
            setStatus({ id, msg: "Connection failed", error: true });
        } finally {
            setRunning(null);
        }
    };


    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Game Optimizer</h1>
                <p className="text-gray-400 mt-1">Engineering-based recommendations and one-click automations.</p>
            </div>

            <div className="flex gap-4 border-b border-white/10 pb-1 overflow-x-auto no-scrollbar">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={clsx(
                                "flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all rounded-t-lg relative whitespace-nowrap",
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

                    {activeTab === "esports" ? (
                        <div className="space-y-6">
                            <div className={clsx(
                                "p-4 rounded-lg flex items-center gap-4 border",
                                isElectron ? "bg-purple-500/10 border-purple-500/20" : "bg-primary/10 border-primary/20"
                            )}>
                                <Gamepad2 className="text-purple-400 shrink-0" size={24} />
                                <div>
                                    <h4 className="text-white font-bold text-sm">
                                        Competitive Mode
                                    </h4>
                                    <p className="text-gray-400 text-xs mt-1">
                                        These optimizations are designed for maximum FPS and lowest input lag. They may disable some Windows features like Animations, Power Saving, and Background Services.
                                    </p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-6">
                                {content.esports.map((item, idx) => (
                                    <Card key={idx} className="p-6 flex flex-col justify-between border-purple-500/20">
                                        <div>
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-3">
                                                    <h3 className="text-lg font-bold text-white">{item.title}</h3>
                                                    {item.action === 'esports_mode' && <span className="bg-purple-500 text-white text-[10px] font-bold px-2 py-0.5 rounded">ULTIMATE</span>}
                                                </div>
                                                <span className={clsx(
                                                    "text-xs px-2 py-1 rounded border",
                                                    item.impact === "Critical" ? "border-red-500/50 text-red-400 bg-red-500/10" : "border-blue-500/50 text-blue-400 bg-blue-500/10"
                                                )}>
                                                    {item.impact} Impact
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-400 mb-4 bg-black/20 p-3 rounded border border-white/5">{item.description}</p>
                                        </div>

                                        <div className="mt-4 flex flex-col gap-3">
                                            {item.action.startsWith('Open') ? (
                                                <div className="text-sm text-gray-400 italic">
                                                    * Check the "Files" provided in the chat response for the "Esports Optimization Guide" artifact.
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <button
                                                            onClick={() => applyOptimization(item.action, false)}
                                                            disabled={running !== null}
                                                            className={clsx(
                                                                "px-4 py-3 rounded font-bold text-sm transition-all flex-1",
                                                                appliedIds.includes(item.action)
                                                                    ? "bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30"
                                                                    : (running === item.action ? "bg-gray-700 text-gray-400 cursor-wait" : "bg-purple-500/20 text-purple-400 border border-purple-500/40 hover:bg-purple-500/30 hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]")
                                                            )}
                                                        >
                                                            {running === item.action ? "Running Optimization..." : (appliedIds.includes(item.action) ? "OPTIMIZATIONS ACTIVE ✓" : "APPLY COMPETITIVE SETTINGS")}
                                                        </button>

                                                        {appliedIds.includes(item.action) && (
                                                            <button
                                                                onClick={() => applyOptimization(item.action, true)}
                                                                disabled={running !== null}
                                                                className="px-4 py-3 rounded font-bold text-sm transition-all bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30"
                                                                title="Restore default settings"
                                                            >
                                                                Revert
                                                            </button>
                                                        )}
                                                    </div>

                                                    {status?.id === item.action && (
                                                        <motion.div
                                                            initial={{ opacity: 0, scale: 0.8 }}
                                                            animate={{ opacity: 1, scale: 1 }}
                                                            className={clsx("flex items-center gap-1 text-xs font-bold mt-2", status.error ? "text-red-400" : "text-green-400")}
                                                        >
                                                            {status.error ? <ShieldAlert size={14} /> : <CheckCircle2 size={14} />}
                                                            {status.error ? "Failed" : "Optimization Applied Successfully"}
                                                        </motion.div>
                                                    )}

                                                    {status?.id === item.action && !status.error && status.output && (
                                                        <motion.details
                                                            initial={{ opacity: 0 }}
                                                            animate={{ opacity: 1 }}
                                                            className="text-[10px] text-gray-400 mt-1 cursor-pointer"
                                                        >
                                                            <summary className="hover:text-white transition-colors">View Output Log</summary>
                                                            <div className="mt-2 p-3 bg-black/80 rounded border border-white/10 font-mono whitespace-pre-wrap max-h-48 overflow-y-auto custom-scrollbar text-xs">
                                                                {status.output}
                                                            </div>
                                                        </motion.details>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ) : activeTab === "auto" ? (
                        <div className="space-y-6">
                            <div className={clsx(
                                "p-4 rounded-lg flex items-center gap-4 border",
                                isElectron ? "bg-green-500/10 border-green-500/20" : "bg-primary/10 border-primary/20"
                            )}>
                                <ShieldAlert className={isElectron ? "text-green-400 shrink-0" : "text-primary shrink-0"} size={24} />
                                <div>
                                    <h4 className="text-white font-bold text-sm">
                                        {isElectron ? "✓ Desktop Mode Active" : "Administrator Rights Required"}
                                    </h4>
                                    <p className="text-gray-400 text-xs mt-1">
                                        {isElectron
                                            ? "Running as Electron app. Right-click the app icon and 'Run as Administrator' for full access."
                                            : "These automations modify system settings. Run the app as Admin for 100% functionality."
                                        }
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {automations.map((item) => (
                                    <Card key={item.id} className="p-6 flex flex-col justify-between">
                                        <div>
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                                                <item.icon className={item.color} />
                                            </div>
                                            <p className="text-sm text-gray-400 mb-4">{item.description}</p>
                                            {item.warning && (
                                                <div className="flex items-center gap-2 text-xs text-orange-400 bg-orange-400/10 p-2 rounded border border-orange-400/20 mb-4">
                                                    <ShieldAlert size={14} /> {item.warning}
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-4 flex flex-col gap-3">
                                            <div className="flex items-center justify-between gap-2">
                                                <button
                                                    onClick={() => applyOptimization(item.id, false)}
                                                    disabled={running !== null}
                                                    className={clsx(
                                                        "px-4 py-2 rounded font-bold text-sm transition-all flex-1",
                                                        appliedIds.includes(item.id)
                                                            ? "bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30"
                                                            : (running === item.id ? "bg-gray-700 text-gray-400 cursor-wait" : "bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30")
                                                    )}
                                                >
                                                    {running === item.id ? "Running..." : (appliedIds.includes(item.id) ? "ACTIVE ✓" : "Optimize")}
                                                </button>

                                                {appliedIds.includes(item.id) && (
                                                    <button
                                                        onClick={() => applyOptimization(item.id, true)}
                                                        disabled={running !== null}
                                                        className="px-3 py-2 rounded font-bold text-sm transition-all bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30"
                                                        title="Restore default settings"
                                                    >
                                                        Restore
                                                    </button>
                                                )}
                                            </div>

                                            {status?.id === item.id && (
                                                <motion.div
                                                    initial={{ opacity: 0, scale: 0.8 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    className={clsx("flex items-center gap-1 text-xs font-bold", status.error ? "text-red-400" : "text-green-400")}
                                                >
                                                    {status.error ? <ShieldAlert size={14} /> : <CheckCircle2 size={14} />}
                                                    {status.error ? "Failed" : "Success"}
                                                </motion.div>
                                            )}
                                        </div>

                                        {status?.id === item.id && status.error && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                className="text-[10px] bg-red-500/10 border border-red-500/20 p-2 rounded overflow-hidden"
                                            >
                                                <p className="text-red-400 font-mono break-all">{status.msg}</p>
                                                <p className="text-gray-400 mt-1 italic font-sans italic">Hint: {(status as any).hint || "Check Administrator permissions."}</p>
                                            </motion.div>
                                        )}

                                        {status?.id === item.id && !status.error && (
                                            <div className="space-y-2">
                                                <motion.p
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    className="text-[11px] text-green-400/80 font-medium"
                                                >
                                                    {status.msg}
                                                </motion.p>

                                                {status.output && (
                                                    <motion.details
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        className="text-[10px] text-gray-400 mt-1 cursor-pointer"
                                                    >
                                                        <summary className="hover:text-white transition-colors">View Output Log</summary>
                                                        <div className="mt-2 p-2 bg-black/50 rounded border border-white/5 font-mono whitespace-pre-wrap max-h-32 overflow-y-auto custom-scrollbar">
                                                            {status.output}
                                                        </div>
                                                    </motion.details>
                                                )}
                                            </div>
                                        )}
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ) : (
                        content[activeTab as keyof typeof content].map((item, idx) => (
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
                        ))
                    )}
                </motion.div>
            </AnimatePresence>
        </div >
    );
}
