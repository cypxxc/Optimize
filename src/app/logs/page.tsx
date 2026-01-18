"use client";

import { useState, useEffect } from "react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { FileText, RefreshCw, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import clsx from "clsx";

interface LogEntry {
    action: string;
    type: 'apply' | 'revert';
    timestamp: string;
}

export default function LogsPage() {
    const [history, setHistory] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);

    const loadHistory = async () => {
        setLoading(true);
        try {
            if (typeof window !== 'undefined' && window.electronAPI) {
                const data = await window.electronAPI.getOptimizationHistory();
                if (data && Array.isArray(data)) {
                    setHistory(data.reverse() as LogEntry[]); // Show newest first
                }
            }
        } catch (e) {
            console.error('Failed to load history:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHistory();
    }, []);

    const formatDate = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-white">Optimization Logs</h1>
                    <p className="text-gray-400 mt-1">View history of all applied and reverted optimizations.</p>
                </div>
                <button
                    onClick={loadHistory}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 disabled:opacity-50"
                >
                    <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                    Refresh
                </button>
            </div>

            <Card className="p-6">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <RefreshCw className="animate-spin text-primary" size={32} />
                    </div>
                ) : history.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <FileText className="text-gray-500 mb-4" size={48} />
                        <p className="text-gray-400 font-bold">No optimization history found</p>
                        <p className="text-gray-500 text-sm mt-2">Applied optimizations will appear here</p>
                    </div>
                ) : (
                    <div className="space-y-2 max-h-[600px] overflow-y-auto custom-scrollbar">
                        {history.map((entry, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.02 }}
                                className={clsx(
                                    "flex items-center gap-4 p-4 rounded-lg border",
                                    entry.type === 'apply'
                                        ? "bg-green-500/10 border-green-500/20"
                                        : "bg-red-500/10 border-red-500/20"
                                )}
                            >
                                {entry.type === 'apply' ? (
                                    <CheckCircle2 className="text-green-400 shrink-0" size={20} />
                                ) : (
                                    <XCircle className="text-red-400 shrink-0" size={20} />
                                )}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-bold text-white text-sm">
                                            {entry.type === 'apply' ? 'Applied' : 'Reverted'}
                                        </span>
                                        <span className="text-xs text-gray-400 font-mono bg-black/40 px-2 py-0.5 rounded">
                                            {entry.action}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500">{formatDate(entry.timestamp)}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    );
}
