"use client";

import { useState, useEffect } from "react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { BarChart3, TrendingUp, CheckCircle2, Clock, Zap, AlertTriangle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { motion } from "framer-motion";
import clsx from "clsx";

export default function StatisticsPage() {
    const [appliedIds, setAppliedIds] = useState<string[]>([]);
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                if (typeof window !== 'undefined' && window.electronAPI) {
                    const state = await window.electronAPI.getAppliedOptimizations();
                    const hist = await window.electronAPI.getOptimizationHistory();
                    
                    if (state && state.appliedIds) {
                        setAppliedIds(state.appliedIds);
                    }
                    if (hist && Array.isArray(hist)) {
                        setHistory(hist);
                    }
                } else {
                    const saved = localStorage.getItem('appliedOptimizations');
                    if (saved) {
                        setAppliedIds(JSON.parse(saved));
                    }
                }
            } catch (e) {
                console.error('Failed to load data:', e);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const categoryStats = {
        'CPU & Memory': appliedIds.filter(id => ['ultimate_power', 'max_cpu_performance', 'disable_throttling', 'game_priority', 'memory_priority'].includes(id)).length,
        'GPU': appliedIds.filter(id => ['msi_mode_gpu', 'gpu_priority', 'enable_hags', 'nvidia_optimize', 'amd_anti_lag'].includes(id)).length,
        'Network': appliedIds.filter(id => ['disable_nagle', 'tcp_optimizer', 'remove_throttling', 'set_dns_google'].includes(id)).length,
        'Windows': appliedIds.filter(id => ['disable_gamebar', 'disable_vbs', 'disable_visual_effects', 'enable_game_mode'].includes(id)).length,
        'Services': appliedIds.filter(id => ['disable_background_apps', 'disable_notifications', 'optimize_services', 'disable_telemetry'].includes(id)).length,
        'Other': appliedIds.filter(id => !['ultimate_power', 'max_cpu_performance', 'disable_throttling', 'game_priority', 'memory_priority', 'msi_mode_gpu', 'gpu_priority', 'enable_hags', 'nvidia_optimize', 'amd_anti_lag', 'disable_nagle', 'tcp_optimizer', 'remove_throttling', 'set_dns_google', 'disable_gamebar', 'disable_vbs', 'disable_visual_effects', 'enable_game_mode', 'disable_background_apps', 'disable_notifications', 'optimize_services', 'disable_telemetry'].includes(id)).length,
    };

    const chartData = Object.entries(categoryStats).map(([name, value]) => ({ name, value }));

    const pieData = [
        { name: 'Applied', value: history.filter(h => h.type === 'apply').length },
        { name: 'Reverted', value: history.filter(h => h.type === 'revert').length },
    ];

    const COLORS = ['#10b981', '#ef4444'];

    const recentActivity = history.slice(-10).reverse();

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Statistics</h1>
                <p className="text-gray-400 mt-1">View your optimization statistics and performance metrics.</p>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                </div>
            ) : (
                <>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card className="p-6 bg-gradient-to-br from-green-500/10 to-green-900/10 border-green-500/20">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-400">Total Applied</p>
                                    <p className="text-3xl font-bold text-white mt-2">{appliedIds.length}</p>
                                </div>
                                <CheckCircle2 className="text-green-400" size={32} />
                            </div>
                        </Card>

                        <Card className="p-6 bg-gradient-to-br from-blue-500/10 to-blue-900/10 border-blue-500/20">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-400">Total Actions</p>
                                    <p className="text-3xl font-bold text-white mt-2">{history.length}</p>
                                </div>
                                <BarChart3 className="text-blue-400" size={32} />
                            </div>
                        </Card>

                        <Card className="p-6 bg-gradient-to-br from-purple-500/10 to-purple-900/10 border-purple-500/20">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-400">Applied</p>
                                    <p className="text-3xl font-bold text-white mt-2">{history.filter(h => h.type === 'apply').length}</p>
                                </div>
                                <TrendingUp className="text-purple-400" size={32} />
                            </div>
                        </Card>

                        <Card className="p-6 bg-gradient-to-br from-red-500/10 to-red-900/10 border-red-500/20">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-400">Reverted</p>
                                    <p className="text-3xl font-bold text-white mt-2">{history.filter(h => h.type === 'revert').length}</p>
                                </div>
                                <Zap className="text-red-400" size={32} />
                            </div>
                        </Card>
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card className="p-6">
                            <CardTitle className="mb-4">Optimizations by Category</CardTitle>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                                    <YAxis stroke="#9ca3af" fontSize={12} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#1a1a1a',
                                            border: '1px solid #ffffff20',
                                            borderRadius: '8px',
                                        }}
                                    />
                                    <Bar dataKey="value" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </Card>

                        <Card className="p-6">
                            <CardTitle className="mb-4">Apply vs Revert</CardTitle>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#1a1a1a',
                                            border: '1px solid #ffffff20',
                                            borderRadius: '8px',
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </Card>
                    </div>

                    {/* Recent Activity */}
                    <Card className="p-6">
                        <CardTitle className="mb-4">Recent Activity</CardTitle>
                        <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                            {recentActivity.length === 0 ? (
                                <p className="text-gray-400 text-center py-8">No activity yet</p>
                            ) : (
                                recentActivity.map((item, idx) => (
                                    <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className={clsx(
                                            "flex items-center gap-3 p-3 rounded-lg border",
                                            item.type === 'apply'
                                                ? "bg-green-500/10 border-green-500/20"
                                                : "bg-red-500/10 border-red-500/20"
                                        )}
                                    >
                                        {item.type === 'apply' ? (
                                            <CheckCircle2 className="text-green-400" size={18} />
                                        ) : (
                                            <AlertTriangle className="text-red-400" size={18} />
                                        )}
                                        <div className="flex-1">
                                            <p className="text-sm font-bold text-white">
                                                {item.type === 'apply' ? 'Applied' : 'Reverted'} {item.action}
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                {new Date(item.timestamp).toLocaleString()}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </Card>
                </>
            )}
        </div>
    );
}
