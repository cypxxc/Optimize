"use client";

import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { HelpCircle, Book, Video, MessageCircle, AlertCircle, CheckCircle2, Zap } from "lucide-react";
import { motion } from "framer-motion";

const faq = [
    {
        question: "Do I need to run as Administrator?",
        answer: "Yes, most optimizations require administrator rights to modify system settings. Check the sidebar for admin status indicator."
    },
    {
        question: "Can I revert all changes?",
        answer: "Yes, use the 'Revert All' button in the Optimizer page to undo all applied optimizations at once."
    },
    {
        question: "Will this affect my system security?",
        answer: "Some optimizations (like disabling VBS/Defender) reduce security. Only apply if you understand the risks. Always review warnings before applying."
    },
    {
        question: "How do I know what's applied?",
        answer: "Check the Settings tab or Logs tab for a complete history of all applied optimizations."
    },
    {
        question: "Can I use this on multiple PCs?",
        answer: "Yes, export your settings from Settings page and import on another PC."
    },
    {
        question: "What if an optimization fails?",
        answer: "Ensure you're running as Administrator. Check if the optimization requires a restart. Review the error message in the output log."
    },
];

const tutorials = [
    {
        title: "Getting Started",
        steps: [
            "Run the app as Administrator (right-click → Run as Administrator)",
            "Navigate to Optimizer tab",
            "Choose a category or use Presets for quick setup",
            "Click Apply on desired optimizations",
            "Review warnings before applying"
        ]
    },
    {
        title: "Using Presets",
        steps: [
            "Go to Presets page",
            "Choose a profile (Gaming, Streaming, or Work)",
            "Click Apply Preset",
            "Wait for all optimizations to complete",
            "Check Logs to see what was applied"
        ]
    },
    {
        title: "Export/Import Settings",
        steps: [
            "Go to Settings page",
            "Click Export Settings to save your profile",
            "On another PC, go to Settings",
            "Click Import Settings and select your saved file",
            "All optimizations will be tracked"
        ]
    },
];

export default function HelpPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Help & Tutorials</h1>
                <p className="text-gray-400 mt-1">Learn how to use the Gamer Optimizer effectively.</p>
            </div>

            {/* Quick Start */}
            <Card className="p-6 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                <div className="flex items-center gap-3 mb-4">
                    <Zap className="text-primary" size={24} />
                    <CardTitle>Quick Start Guide</CardTitle>
                </div>
                <div className="space-y-3">
                    <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">1</div>
                        <div>
                            <p className="text-white font-bold">Run as Administrator</p>
                            <p className="text-gray-400 text-sm">Right-click the app icon and select "Run as Administrator" for full functionality.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">2</div>
                        <div>
                            <p className="text-white font-bold">Choose Your Profile</p>
                            <p className="text-gray-400 text-sm">Use Presets for quick setup or customize in Optimizer tab.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">3</div>
                        <div>
                            <p className="text-white font-bold">Review & Apply</p>
                            <p className="text-gray-400 text-sm">Read warnings carefully before applying optimizations.</p>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Tutorials */}
            <div>
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                    <Book className="text-primary" size={24} />
                    Tutorials
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {tutorials.map((tutorial, idx) => (
                        <Card key={idx} className="p-6">
                            <CardTitle className="mb-4">{tutorial.title}</CardTitle>
                            <ol className="space-y-2">
                                {tutorial.steps.map((step, stepIdx) => (
                                    <li key={stepIdx} className="flex items-start gap-2 text-sm text-gray-300">
                                        <span className="text-primary font-bold">{stepIdx + 1}.</span>
                                        <span>{step}</span>
                                    </li>
                                ))}
                            </ol>
                        </Card>
                    ))}
                </div>
            </div>

            {/* FAQ */}
            <div>
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                    <HelpCircle className="text-primary" size={24} />
                    Frequently Asked Questions
                </h2>
                <div className="space-y-4">
                    {faq.map((item, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                        >
                            <Card className="p-6">
                                <div className="flex items-start gap-3">
                                    <HelpCircle className="text-primary shrink-0 mt-1" size={20} />
                                    <div>
                                        <CardTitle className="text-lg mb-2">{item.question}</CardTitle>
                                        <CardDescription>{item.answer}</CardDescription>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Tips */}
            <Card className="p-6 border-yellow-500/20 bg-yellow-500/5">
                <div className="flex items-start gap-3">
                    <AlertCircle className="text-yellow-400 shrink-0" size={24} />
                    <div>
                        <h3 className="text-white font-bold mb-3">Important Tips</h3>
                        <ul className="space-y-2 text-sm text-gray-300">
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="text-green-400 shrink-0 mt-0.5" size={16} />
                                <span>Always run as Administrator for best results</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="text-green-400 shrink-0 mt-0.5" size={16} />
                                <span>Read warnings before applying optimizations</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="text-green-400 shrink-0 mt-0.5" size={16} />
                                <span>Some optimizations require system restart</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="text-green-400 shrink-0 mt-0.5" size={16} />
                                <span>Use System Check to verify requirements</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="text-green-400 shrink-0 mt-0.5" size={16} />
                                <span>Export settings before major changes</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </Card>
        </div>
    );
}
