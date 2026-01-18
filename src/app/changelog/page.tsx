"use client";

import { Card, CardTitle } from "@/components/ui/Card";
import { GitBranch, Calendar } from "lucide-react";
import { motion } from "framer-motion";

const changelog = [
    {
        version: "1.3.0",
        date: "2024-12-19",
        changes: [
            { type: "feature", text: "Search & Filter - ค้นหา optimizations แบบ real-time" },
            { type: "feature", text: "Presets/Profiles - Gaming, Streaming, และ Work profiles" },
            { type: "feature", text: "Statistics Dashboard - สรุปสถิติการใช้งานพร้อมกราฟ" },
            { type: "feature", text: "System Requirements Check - ตรวจสอบความพร้อมของระบบ" },
            { type: "feature", text: "Favorites/Bookmarks - บันทึก optimization ที่ใช้บ่อย" },
            { type: "feature", text: "Help & Tutorials - คู่มือใช้งานและ FAQ" },
            { type: "feature", text: "Changelog Page - ประวัติการเปลี่ยนแปลงเวอร์ชัน" },
            { type: "feature", text: "Keyboard Shortcuts - ทางลัดคีย์บอร์ด" },
            { type: "improvement", text: "Admin Status Indicator ใน Sidebar" },
            { type: "improvement", text: "Version Display แสดงใน Sidebar" },
            { type: "improvement", text: "Revert All Optimizations button" },
            { type: "improvement", text: "เพิ่มคำเตือนความเสี่ยงเป็นภาษาไทยให้ทุก optimization" },
        ]
    },
    {
        version: "1.0.0",
        date: "2024-01-15",
        changes: [
            { type: "feature", text: "Initial release with 100+ optimizations" },
            { type: "feature", text: "Admin status indicator" },
            { type: "feature", text: "Export/Import settings" },
            { type: "feature", text: "Optimization history and logs" },
            { type: "feature", text: "Presets for Gaming, Streaming, and Work" },
            { type: "feature", text: "Statistics dashboard" },
            { type: "feature", text: "System requirements check" },
            { type: "feature", text: "Search and filter optimizations" },
            { type: "feature", text: "Favorites/bookmarks" },
            { type: "feature", text: "Revert all optimizations" },
            { type: "feature", text: "Comprehensive warnings for all optimizations" },
        ]
    },
];

export default function ChangelogPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Changelog</h1>
                <p className="text-gray-400 mt-1">Version history and updates.</p>
            </div>

            <div className="space-y-6">
                {changelog.map((release, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                    >
                        <Card className="p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 rounded-lg bg-primary/20">
                                    <GitBranch className="text-primary" size={20} />
                                </div>
                                <div>
                                    <CardTitle className="text-xl">Version {release.version}</CardTitle>
                                    <div className="flex items-center gap-2 text-sm text-gray-400 mt-1">
                                        <Calendar size={14} />
                                        {new Date(release.date).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                {release.changes.map((change, changeIdx) => (
                                    <div
                                        key={changeIdx}
                                        className={`
                                            flex items-start gap-2 p-2 rounded text-sm
                                            ${change.type === 'feature' ? 'bg-green-500/10 text-green-300' :
                                              change.type === 'fix' ? 'bg-blue-500/10 text-blue-300' :
                                              change.type === 'improvement' ? 'bg-purple-500/10 text-purple-300' :
                                              'bg-gray-500/10 text-gray-300'}
                                        `}
                                    >
                                        <span className="font-bold">
                                            {change.type === 'feature' ? '✨' :
                                             change.type === 'fix' ? '🐛' :
                                             change.type === 'improvement' ? '⚡' : '📝'}
                                        </span>
                                        <span>{change.text}</span>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
