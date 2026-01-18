"use client";

import { motion } from "framer-motion";
import { Zap, Shield, Download, ChevronRight, Github, Rocket, Cpu, Gauge } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function LandingPage() {
    const [downloadUrl] = useState("https://github.com/cypxxc/Optimize/releases");

    return (
        <div className="min-h-screen bg-[#050505] text-white selection:bg-purple-500/30 overflow-x-hidden">
            {/* Background Effects */}
            <div className="fixed inset-0 z-0">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-purple-600/20 rounded-full blur-[120px] opacity-30" />
                <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-cyan-600/10 rounded-full blur-[120px] opacity-20" />
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
            </div>

            {/* Navbar */}
            <nav className="relative z-50 container mx-auto px-6 py-6 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded bg-gradient-to-br from-cyan-500 to-purple-600 shadow-[0_0_20px_rgba(168,85,247,0.5)]"></div>
                    <span className="text-xl font-bold tracking-wider">PC<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">OPT</span></span>
                </div>
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
                    <Link href="#features" className="hover:text-white transition-colors">Features</Link>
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
                        🎮 PC GAMING OPTIMIZER
                    </span>
                    <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-500">
                        One-Click<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">PC Optimization</span>
                    </h1>
                    <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Boost FPS, reduce input lag, and optimize your Windows PC for competitive gaming. All with a single click.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <motion.a
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            href={downloadUrl}
                            target="_blank"
                            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 text-white font-bold text-lg shadow-[0_0_30px_rgba(147,51,234,0.3)] hover:shadow-[0_0_50px_rgba(147,51,234,0.5)] transition-all flex items-center justify-center gap-3"
                        >
                            <Download size={20} /> Download for Windows
                        </motion.a>
                        <motion.a
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            href="#features"
                            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                        >
                            Learn More <ChevronRight size={20} />
                        </motion.a>
                    </div>

                    <div className="mt-12 text-sm text-gray-500 flex items-center justify-center gap-6">
                        <span className="flex items-center gap-2"><Shield size={14} className="text-green-500" /> Safe & Open Source</span>
                        <span className="flex items-center gap-2"><Zap size={14} className="text-yellow-500" /> Windows 10/11</span>
                    </div>
                </motion.div>

                {/* UI Mockup / Visual */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="mt-20 relative mx-auto max-w-5xl"
                >
                    <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-2xl blur opacity-20"></div>
                    <div className="relative rounded-2xl border border-white/10 bg-[#0A0A0A] overflow-hidden shadow-2xl aspect-[16/9] flex items-center justify-center">
                        <div className="text-center">
                            <Rocket size={64} className="text-purple-500 mx-auto mb-4 opacity-50" />
                            <p className="text-gray-500 font-mono">ONE-CLICK OPTIMIZATION</p>
                            <p className="text-xs text-gray-700 mt-2">(Download the app to optimize your PC)</p>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Features Grid */}
            <section id="features" className="relative z-10 container mx-auto px-6 py-32 border-t border-white/5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <FeatureCard
                        icon={<Rocket size={32} className="text-purple-400" />}
                        title="One-Click Optimization"
                        desc="Apply all gaming optimizations instantly. CPU scheduler, power plan, network latency, and more."
                    />
                    <FeatureCard
                        icon={<Gauge size={32} className="text-cyan-400" />}
                        title="Real-Time Monitoring"
                        desc="Monitor CPU and RAM usage in real-time. See the impact of optimizations immediately."
                    />
                    <FeatureCard
                        icon={<Shield size={32} className="text-green-400" />}
                        title="Safe & Reversible"
                        desc="All optimizations are fully reversible. We prioritize system stability with a clear 'Restore' function."
                    />
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/5 bg-black/50 py-12">
                <div className="container mx-auto px-6 text-center">
                    <p className="text-gray-500 text-sm">
                        &copy; {new Date().getFullYear()} PC OPT. Open Source Project.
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
