"use client";

import { useState } from "react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { Gamepad2, Video, Briefcase, Zap, CheckCircle2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import clsx from "clsx";

const presets = {
    gaming: {
        name: "Gaming Profile",
        icon: Gamepad2,
        color: "from-purple-500/20 to-purple-900/20",
        borderColor: "border-purple-500/50",
        description: "Maximum FPS and lowest input lag for competitive gaming",
        optimizations: [
            "esports_mode",
            "disable_vbs",
            "disable_gamebar",
            "gpu_priority",
            "disable_throttling",
            "ultimate_power",
            "max_cpu_performance",
            "disable_mouse_accel",
            "disable_visual_effects",
            "game_priority",
            "disable_nagle",
            "msi_mode_gpu",
            "disable_core_parking",
            "gpu_prerender_frames",
        ]
    },
    streaming: {
        name: "Streaming Profile",
        icon: Video,
        color: "from-blue-500/20 to-blue-900/20",
        borderColor: "border-blue-500/50",
        description: "Balanced performance for gaming while streaming",
        optimizations: [
            "enable_game_mode",
            "gpu_priority",
            "disable_gamebar",
            "disable_background_apps",
            "disable_notifications",
            "enable_focus_assist",
            "disable_throttling",
            "ultimate_power",
        ]
    },
    work: {
        name: "Work Profile",
        icon: Briefcase,
        color: "from-green-500/20 to-green-900/20",
        borderColor: "border-green-500/50",
        description: "Optimized for productivity and stability",
        optimizations: [
            "enable_game_mode",
            "disable_background_apps",
            "disable_notifications",
            "optimize_services",
            "disable_indexing",
            "disable_telemetry",
            "flush_dns",
        ]
    }
};

export default function PresetsPage() {
    const [applying, setApplying] = useState<string | null>(null);
    const [status, setStatus] = useState<{ preset: string, success: boolean, message: string } | null>(null);

    const applyPreset = async (presetKey: keyof typeof presets) => {
        const preset = presets[presetKey];
        setApplying(presetKey);
        setStatus(null);

        try {
            if (typeof window !== 'undefined' && window.electronAPI) {
                let successCount = 0;
                let failCount = 0;

                for (const optId of preset.optimizations) {
                    try {
                        const result = await window.electronAPI.runOptimization(optId, false);
                        if (result.success) {
                            successCount++;
                        } else {
                            failCount++;
                        }
                    } catch (e) {
                        failCount++;
                    }
                }

                setStatus({
                    preset: presetKey,
                    success: failCount === 0,
                    message: `Applied ${successCount} optimization(s)${failCount > 0 ? `. ${failCount} failed.` : ' successfully!'}`
                });
            } else {
                setStatus({
                    preset: presetKey,
                    success: false,
                    message: "Presets require Electron app. Please use the desktop version."
                });
            }
        } catch (e) {
            setStatus({
                preset: presetKey,
                success: false,
                message: "Failed to apply preset"
            });
        } finally {
            setApplying(null);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Optimization Presets</h1>
                <p className="text-gray-400 mt-1">Apply pre-configured optimization profiles for different use cases.</p>
            </div>

            {status && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={clsx(
                        "flex items-center gap-3 p-4 rounded-lg border",
                        status.success
                            ? "bg-green-500/10 border-green-500/30 text-green-400"
                            : "bg-red-500/10 border-red-500/30 text-red-400"
                    )}
                >
                    {status.success ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                    <span className="font-bold">{status.message}</span>
                </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {Object.entries(presets).map(([key, preset]) => {
                    const Icon = preset.icon;
                    const isApplying = applying === key;
                    return (
                        <Card key={key} className={clsx(
                            "p-6 border-2 bg-gradient-to-br",
                            preset.color,
                            preset.borderColor
                        )}>
                            <div className="flex items-center gap-3 mb-4">
                                <div className={clsx(
                                    "p-3 rounded-lg",
                                    key === 'gaming' ? "bg-purple-500/20" :
                                    key === 'streaming' ? "bg-blue-500/20" :
                                    "bg-green-500/20"
                                )}>
                                    <Icon className={clsx(
                                        key === 'gaming' ? "text-purple-400" :
                                        key === 'streaming' ? "text-blue-400" :
                                        "text-green-400"
                                    )} size={24} />
                                </div>
                                <div>
                                    <CardTitle className="text-xl">{preset.name}</CardTitle>
                                    <p className="text-xs text-gray-400 mt-1">{preset.optimizations.length} optimizations</p>
                                </div>
                            </div>
                            <CardDescription className="mb-4">{preset.description}</CardDescription>
                            
                            <div className="mb-4">
                                <p className="text-xs text-gray-400 font-bold mb-2">Includes:</p>
                                <div className="space-y-1 max-h-32 overflow-y-auto custom-scrollbar">
                                    {preset.optimizations.slice(0, 5).map((opt, idx) => (
                                        <div key={idx} className="text-xs text-gray-300 bg-black/20 p-1.5 rounded border border-white/5">
                                            {opt}
                                        </div>
                                    ))}
                                    {preset.optimizations.length > 5 && (
                                        <p className="text-xs text-gray-500">+{preset.optimizations.length - 5} more...</p>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={() => applyPreset(key as keyof typeof presets)}
                                disabled={isApplying || applying !== null}
                                className={clsx(
                                    "w-full px-4 py-3 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2",
                                    isApplying
                                        ? "bg-gray-700 text-gray-400 cursor-wait"
                                        : key === 'gaming'
                                            ? "bg-purple-500/20 text-purple-400 border border-purple-500/40 hover:bg-purple-500/30"
                                            : key === 'streaming'
                                                ? "bg-blue-500/20 text-blue-400 border border-blue-500/40 hover:bg-blue-500/30"
                                                : "bg-green-500/20 text-green-400 border border-green-500/40 hover:bg-green-500/30"
                                )}
                            >
                                {isApplying ? (
                                    <>
                                        <Zap className="animate-pulse" size={16} />
                                        Applying...
                                    </>
                                ) : (
                                    <>
                                        <Zap size={16} />
                                        Apply Preset
                                    </>
                                )}
                            </button>
                        </Card>
                    );
                })}
            </div>

            <Card className="p-6 border-yellow-500/20 bg-yellow-500/5">
                <div className="flex items-start gap-3">
                    <AlertCircle className="text-yellow-400 shrink-0 mt-0.5" size={20} />
                    <div>
                        <h3 className="text-white font-bold mb-2">Important Notes</h3>
                        <ul className="text-sm text-gray-300 space-y-1 list-disc list-inside">
                            <li>Presets will apply multiple optimizations at once</li>
                            <li>Some optimizations may require a system restart</li>
                            <li>Review warnings for each optimization before applying</li>
                            <li>You can revert individual optimizations or use "Revert All"</li>
                            <li>Make sure you're running as Administrator for full functionality</li>
                        </ul>
                    </div>
                </div>
            </Card>
        </div>
    );
}
