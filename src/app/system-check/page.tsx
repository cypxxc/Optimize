"use client";

import { useState, useEffect } from "react";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { CheckCircle2, XCircle, AlertCircle, Shield, Cpu, HardDrive, Monitor, Zap } from "lucide-react";
import { motion } from "framer-motion";
import clsx from "clsx";

interface CheckResult {
    name: string;
    status: 'pass' | 'fail' | 'warning';
    message: string;
    icon: any;
}

export default function SystemCheckPage() {
    const [checks, setChecks] = useState<CheckResult[]>([]);
    const [loading, setLoading] = useState(true);
    const [sysInfo, setSysInfo] = useState<any>(null);
    const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

    useEffect(() => {
        const runChecks = async () => {
            setLoading(true);
            const results: CheckResult[] = [];

            // Check Admin
            if (typeof window !== 'undefined' && window.electronAPI) {
                try {
                    const adminResult = await window.electronAPI.checkAdmin();
                    setIsAdmin(adminResult.isAdmin);
                    results.push({
                        name: "Administrator Rights",
                        status: adminResult.isAdmin ? 'pass' : 'fail',
                        message: adminResult.isAdmin 
                            ? "Running with administrator privileges" 
                            : "Not running as administrator. Some optimizations may fail.",
                        icon: Shield
                    });
                } catch (e) {
                    results.push({
                        name: "Administrator Rights",
                        status: 'warning',
                        message: "Could not check admin status",
                        icon: Shield
                    });
                }

                // Get System Info
                try {
                    const info = await window.electronAPI.getSystemInfo();
                    setSysInfo(info);

                    // Check OS
                    if (info.os) {
                        const isWindows = info.os.platform === 'win32';
                        results.push({
                            name: "Operating System",
                            status: isWindows ? 'pass' : 'fail',
                            message: isWindows 
                                ? `Windows ${info.os.release} (${info.os.arch})` 
                                : "This app is designed for Windows only",
                            icon: Monitor
                        });
                    }

                    // Check CPU
                    if (info.cpu) {
                        const cores = info.cpu.cores || 0;
                        results.push({
                            name: "CPU",
                            status: cores >= 2 ? 'pass' : 'warning',
                            message: `${info.cpu.brand || 'Unknown'} - ${cores} cores`,
                            icon: Cpu
                        });
                    }

                    // Check RAM
                    if (info.mem) {
                        const totalGB = Math.round(info.mem.total / (1024 * 1024 * 1024));
                        results.push({
                            name: "Memory (RAM)",
                            status: totalGB >= 4 ? 'pass' : 'warning',
                            message: `${totalGB} GB total RAM`,
                            icon: HardDrive
                        });
                    }
                } catch (e) {
                    results.push({
                        name: "System Information",
                        status: 'warning',
                        message: "Could not retrieve system information",
                        icon: Zap
                    });
                }
            } else {
                results.push({
                    name: "Electron App",
                    status: 'fail',
                    message: "Not running in Electron. Full functionality requires the desktop app.",
                    icon: Monitor
                });
            }

            setChecks(results);
            setLoading(false);
        };

        runChecks();
    }, []);

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pass':
                return <CheckCircle2 className="text-green-400" size={24} />;
            case 'fail':
                return <XCircle className="text-red-400" size={24} />;
            case 'warning':
                return <AlertCircle className="text-yellow-400" size={24} />;
            default:
                return <AlertCircle className="text-gray-400" size={24} />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pass':
                return "bg-green-500/10 border-green-500/30";
            case 'fail':
                return "bg-red-500/10 border-red-500/30";
            case 'warning':
                return "bg-yellow-500/10 border-yellow-500/30";
            default:
                return "bg-gray-500/10 border-gray-500/30";
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">System Check</h1>
                <p className="text-gray-400 mt-1">Verify your system meets the requirements for optimal performance.</p>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {checks.map((check, idx) => {
                            const Icon = check.icon;
                            return (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.1 }}
                                >
                                    <Card className={clsx("p-6 border-2", getStatusColor(check.status))}>
                                        <div className="flex items-start gap-4">
                                            <div className={clsx(
                                                "p-3 rounded-lg",
                                                check.status === 'pass' ? "bg-green-500/20" :
                                                check.status === 'fail' ? "bg-red-500/20" :
                                                "bg-yellow-500/20"
                                            )}>
                                                <Icon className={clsx(
                                                    check.status === 'pass' ? "text-green-400" :
                                                    check.status === 'fail' ? "text-red-400" :
                                                    "text-yellow-400"
                                                )} size={24} />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between mb-2">
                                                    <CardTitle className="text-lg">{check.name}</CardTitle>
                                                    {getStatusIcon(check.status)}
                                                </div>
                                                <CardDescription>{check.message}</CardDescription>
                                            </div>
                                        </div>
                                    </Card>
                                </motion.div>
                            );
                        })}
                    </div>

                    {sysInfo && (
                        <Card className="p-6">
                            <CardTitle className="mb-4">System Information</CardTitle>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {sysInfo.cpu && (
                                    <div>
                                        <p className="text-xs text-gray-400 mb-1">CPU</p>
                                        <p className="text-sm font-bold text-white">{sysInfo.cpu.brand}</p>
                                        <p className="text-xs text-gray-500">{sysInfo.cpu.cores} cores</p>
                                    </div>
                                )}
                                {sysInfo.mem && (
                                    <div>
                                        <p className="text-xs text-gray-400 mb-1">Memory</p>
                                        <p className="text-sm font-bold text-white">
                                            {Math.round(sysInfo.mem.total / (1024 * 1024 * 1024))} GB
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {Math.round((sysInfo.mem.used / sysInfo.mem.total) * 100)}% used
                                        </p>
                                    </div>
                                )}
                                {sysInfo.os && (
                                    <div>
                                        <p className="text-xs text-gray-400 mb-1">Operating System</p>
                                        <p className="text-sm font-bold text-white">
                                            Windows {sysInfo.os.release}
                                        </p>
                                        <p className="text-xs text-gray-500">{sysInfo.os.arch}</p>
                                    </div>
                                )}
                            </div>
                        </Card>
                    )}

                    <Card className="p-6 border-blue-500/20 bg-blue-500/5">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="text-blue-400 shrink-0 mt-0.5" size={20} />
                            <div>
                                <h3 className="text-white font-bold mb-2">Recommendations</h3>
                                <ul className="text-sm text-gray-300 space-y-1 list-disc list-inside">
                                    {!isAdmin && (
                                        <li>Run the app as Administrator for full functionality</li>
                                    )}
                                    <li>Ensure you have at least 4GB of RAM for optimal performance</li>
                                    <li>Close unnecessary applications before applying optimizations</li>
                                    <li>Create a system restore point before making major changes</li>
                                    <li>Review warnings for each optimization before applying</li>
                                </ul>
                            </div>
                        </div>
                    </Card>
                </>
            )}
        </div>
    );
}
