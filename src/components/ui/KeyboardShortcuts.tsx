"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Keyboard, X } from "lucide-react";
import clsx from "clsx";

const shortcuts = [
    { key: "Ctrl + K", description: "Open search" },
    { key: "Ctrl + /", description: "Show keyboard shortcuts" },
    { key: "Esc", description: "Close dialogs" },
    { key: "Ctrl + S", description: "Export settings" },
    { key: "Ctrl + R", description: "Refresh logs" },
];

export function KeyboardShortcutsModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
            if (e.ctrlKey && e.key === '/') {
                e.preventDefault();
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
            return () => document.removeEventListener('keydown', handleKeyDown);
        }
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-surface border border-white/10 rounded-lg p-6 max-w-md w-full mx-4"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Keyboard className="text-primary" size={24} />
                            <h2 className="text-xl font-bold text-white">Keyboard Shortcuts</h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-white transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="space-y-2">
                        {shortcuts.map((shortcut, idx) => (
                            <div
                                key={idx}
                                className="flex items-center justify-between p-3 rounded-lg bg-black/20 border border-white/5"
                            >
                                <span className="text-gray-300 text-sm">{shortcut.description}</span>
                                <kbd className="px-2 py-1 bg-primary/20 text-primary rounded text-xs font-mono border border-primary/30">
                                    {shortcut.key}
                                </kbd>
                            </div>
                        ))}
                    </div>

                    <p className="text-xs text-gray-400 mt-4 text-center">
                        Press <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-xs">Esc</kbd> to close
                    </p>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
