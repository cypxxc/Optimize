"use client";

import { useState, useEffect } from "react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { Settings, Download, Upload, FileText, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import clsx from "clsx";

export default function SettingsPage() {
    const [appliedIds, setAppliedIds] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    useEffect(() => {
        const loadState = async () => {
            if (typeof window !== 'undefined' && window.electronAPI) {
                try {
                    const state = await window.electronAPI.getAppliedOptimizations();
                    if (state && state.appliedIds) {
                        setAppliedIds(state.appliedIds);
                    }
                } catch (e) {
                    console.error('Failed to load state:', e);
                }
            } else {
                const saved = localStorage.getItem('appliedOptimizations');
                if (saved) {
                    setAppliedIds(JSON.parse(saved));
                }
            }
            setLoading(false);
        };

        loadState();
    }, []);

    const exportSettings = () => {
        try {
            const data = {
                appliedIds,
                exportDate: new Date().toISOString(),
                version: "1.0.0"
            };
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `gamer-optimizer-settings-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            setStatus({ type: 'success', message: 'Settings exported successfully!' });
        } catch (e) {
            setStatus({ type: 'error', message: 'Failed to export settings' });
        }
    };

    const importSettings = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'application/json';
        input.onchange = async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (!file) return;

            try {
                const text = await file.text();
                const data = JSON.parse(text);

                if (!data.appliedIds || !Array.isArray(data.appliedIds)) {
                    throw new Error('Invalid settings file format');
                }

                // Save to Electron or localStorage
                if (typeof window !== 'undefined' && window.electronAPI) {
                    // For Electron, we'd need to apply each optimization
                    // For now, just save to localStorage
                    localStorage.setItem('appliedOptimizations', JSON.stringify(data.appliedIds));
                } else {
                    localStorage.setItem('appliedOptimizations', JSON.stringify(data.appliedIds));
                }

                setAppliedIds(data.appliedIds);
                setStatus({ type: 'success', message: `Imported ${data.appliedIds.length} optimizations!` });
            } catch (e) {
                setStatus({ type: 'error', message: 'Failed to import settings. Invalid file format.' });
            }
        };
        input.click();
    };

    const clearAllSettings = async () => {
        if (!confirm('Are you sure you want to clear all applied optimizations? This will not revert them, just clear the tracking.')) {
            return;
        }

        try {
            if (typeof window !== 'undefined' && window.electronAPI) {
                await window.electronAPI.clearAppliedState();
            }
            localStorage.removeItem('appliedOptimizations');
            setAppliedIds([]);
            setStatus({ type: 'success', message: 'All settings cleared!' });
        } catch (e) {
            setStatus({ type: 'error', message: 'Failed to clear settings' });
        }
    };

    useEffect(() => {
        if (status) {
            const timer = setTimeout(() => setStatus(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [status]);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Settings</h1>
                <p className="text-gray-400 mt-1">Manage your optimization settings and preferences.</p>
            </div>

            {status && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={clsx(
                        "flex items-center gap-3 p-4 rounded-lg border",
                        status.type === 'success' 
                            ? "bg-green-500/10 border-green-500/30 text-green-400" 
                            : "bg-red-500/10 border-red-500/30 text-red-400"
                    )}
                >
                    {status.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                    <span className="font-bold">{status.message}</span>
                </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <Settings className="text-primary" size={24} />
                        <CardTitle>Current Status</CardTitle>
                    </div>
                    <CardDescription className="mb-4">
                        {loading ? "Loading..." : `${appliedIds.length} optimization(s) currently applied`}
                    </CardDescription>
                    {appliedIds.length > 0 && (
                        <div className="space-y-2">
                            <p className="text-xs text-gray-400 font-bold">Applied Optimizations:</p>
                            <div className="max-h-40 overflow-y-auto custom-scrollbar space-y-1">
                                {appliedIds.map((id) => (
                                    <div key={id} className="text-xs text-gray-300 bg-black/20 p-2 rounded border border-white/5">
                                        {id}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </Card>

                <Card className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <Download className="text-green-400" size={24} />
                        <CardTitle>Export Settings</CardTitle>
                    </div>
                    <CardDescription className="mb-4">
                        Save your current optimization settings to a JSON file. You can import this later on another PC.
                    </CardDescription>
                    <button
                        onClick={exportSettings}
                        disabled={appliedIds.length === 0}
                        className={clsx(
                            "w-full px-4 py-3 rounded-lg font-bold text-sm transition-all",
                            appliedIds.length === 0
                                ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                                : "bg-green-500/20 text-green-400 border border-green-500/40 hover:bg-green-500/30"
                        )}
                    >
                        <Download className="inline mr-2" size={16} />
                        Export Settings ({appliedIds.length})
                    </button>
                </Card>

                <Card className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <Upload className="text-blue-400" size={24} />
                        <CardTitle>Import Settings</CardTitle>
                    </div>
                    <CardDescription className="mb-4">
                        Load optimization settings from a previously exported JSON file.
                    </CardDescription>
                    <button
                        onClick={importSettings}
                        className="w-full px-4 py-3 rounded-lg font-bold text-sm transition-all bg-blue-500/20 text-blue-400 border border-blue-500/40 hover:bg-blue-500/30"
                    >
                        <Upload className="inline mr-2" size={16} />
                        Import Settings
                    </button>
                </Card>

                <Card className="p-6 border-red-500/20">
                    <div className="flex items-center gap-3 mb-4">
                        <Trash2 className="text-red-400" size={24} />
                        <CardTitle>Clear All Settings</CardTitle>
                    </div>
                    <CardDescription className="mb-4">
                        Clear all tracking of applied optimizations. This does NOT revert the optimizations, only clears the app's memory.
                    </CardDescription>
                    <button
                        onClick={clearAllSettings}
                        className="w-full px-4 py-3 rounded-lg font-bold text-sm transition-all bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30"
                    >
                        <Trash2 className="inline mr-2" size={16} />
                        Clear All
                    </button>
                </Card>
            </div>
        </div>
    );
}
