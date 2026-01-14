"use client";

import { motion } from "framer-motion";
import { ArrowRight, Zap, Activity, Shield, Download, ChevronRight, Github } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function LandingPage() {
    const [downloadUrl, setDownloadUrl] = useState("https://github.com/cypxxc/Optimize/releases");

    return (
        <div className="min-h-screen bg-[#050505] text-white selection:bg-purple-500/30 overflow-x-hidden">
            {/* Background Effects */}
            <div className="fixed inset-0 z-0">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] opacity-30" />
                <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] opacity-20" />
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
            </div>

            {/* Navbar */}
            <nav className="relative z-50 container mx-auto px-6 py-6 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded bg-gradient-to-br from-purple-500 to-blue-500 shadow-[0_0_15px_rgba(168,85,247,0.5)]"></div>
                    <span className="text-xl font-bold tracking-wider">NET<span className="text-purple-500">OPT</span></span>
                </div>
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
                    <Link href="#features" className="hover:text-white transition-colors">Features</Link>
                    <Link href="#tools" className="hover:text-white transition-colors">Tools</Link>
                    <Link href="https://github.com/cypxxc/Optimize" target="_blank" className="hover:text-white transition-colors">GitHub</Link>
                </div>
                <motion.a
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    href={downloadUrl}
                    target="_blank"
                    className="px-6 py-2.5 rounded-full bg-white/5 border border-white/10 text-sm font-bold hover:bg-white/10 transition-all flex items-center gap-2"
                >
                    <Github size={16} /> Star on GitHub
                </motion.a>
            </nav>

            {/* Hero Section */}
            <section className="relative z-10 container mx-auto px-6 pt-20 pb-32 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <span className="inline-block px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold mb-6 tracking-wide">
                        V1.0.0 STABLE RELEASE
                    </span>
                    <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-500">
                        Maximize Your <br />
                        <span className="text-white">Gaming Potential</span>
                    </h1>
                    <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                        The ultimate open-source toolkit for competitive gamers. Reduce input lag, optimize network latency, and boost FPS with safety-first backend automations.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <motion.a
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            href={downloadUrl}
                            target="_blank"
                            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold text-lg shadow-[0_0_30px_rgba(147,51,234,0.3)] hover:shadow-[0_0_50px_rgba(147,51,234,0.5)] transition-all flex items-center justify-center gap-3"
                        >
                            <Download size={20} /> Download for Windows
                        </motion.a>
                        <motion.a
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            href="#features"
                            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                        >
                            Explore Features <ChevronRight size={20} />
                        </motion.a>
                    </div>

                    <div className="mt-12 text-sm text-gray-500 flex items-center justify-center gap-6">
                        <span className="flex items-center gap-2"><Shield size={14} className="text-green-500" /> Safe & Open Source</span>
                        <span className="flex items-center gap-2"><Zap size={14} className="text-yellow-500" /> Windows 10/11 Optimized</span>
                    </div>
                </motion.div>

                {/* UI Mockup / Visual */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="mt-20 relative mx-auto max-w-5xl"
                >
                    <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl blur opacity-20"></div>
                    <div className="relative rounded-2xl border border-white/10 bg-[#0A0A0A] overflow-hidden shadow-2xl aspect-[16/9] flex items-center justify-center">
                        <div className="text-center">
                            <Activity size={64} className="text-purple-500 mx-auto mb-4 opacity-50" />
                            <p className="text-gray-500 font-mono">APP INTERFACE PREVIEW</p>
                            <p className="text-xs text-gray-700 mt-2">(Download the app to see the live dashboard)</p>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Features Grid */}
            <section id="features" className="relative z-10 container mx-auto px-6 py-32 border-t border-white/5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <FeatureCard
                        icon={<Zap size={32} className="text-yellow-400" />}
                        title="Esports Optimization"
                        desc="One-click script to optimize CPU scheduler, disable Nagle's algorithm, and reduce system latency for competitive play."
                    />
                    <FeatureCard
                        icon={<Activity size={32} className="text-blue-400" />}
                        title="Network Analyzer"
                        desc="Real-time Ping, Jitter, and Traceroute tools to diagnose connection issues and find the best game servers."
                    />
                    <FeatureCard
                        icon={<Shield size={32} className="text-green-400" />}
                        title="Safety First"
                        desc="All optimizations are fully reversible. We prioritize system stability and include a clear 'Restore' function."
                    />
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/5 bg-black/50 py-12">
                <div className="container mx-auto px-6 text-center">
                    <p className="text-gray-500 text-sm">
                        &copy; {new Date().getFullYear()} NetOpt. Open Source Project. Not affiliated with Microsoft.
                    </p>
                </div>
            </footer>
        </div>
    );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
    return (
        <div className="p-8 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/30 hover:bg-white/10 transition-all group">
            <div className="mb-6 p-4 rounded-xl bg-black/40 w-fit group-hover:scale-110 transition-transform duration-300 border border-white/5">
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
            <p className="text-gray-400 leading-relaxed text-sm">
                {desc}
            </p>
        </div>
    );
}
