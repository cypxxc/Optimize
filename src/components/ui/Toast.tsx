"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, AlertCircle, Info, X } from "lucide-react";
import clsx from "clsx";

interface Toast {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    duration?: number;
}

interface ToastContainerProps {
    toasts: Toast[];
    onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
    return (
        <div className="fixed top-4 right-4 z-50 space-y-2">
            <AnimatePresence>
                {toasts.map((toast) => {
                    const icons = {
                        success: CheckCircle2,
                        error: XCircle,
                        warning: AlertCircle,
                        info: Info,
                    };
                    const Icon = icons[toast.type];

                    const colors = {
                        success: "bg-green-500/20 border-green-500/40 text-green-400",
                        error: "bg-red-500/20 border-red-500/40 text-red-400",
                        warning: "bg-yellow-500/20 border-yellow-500/40 text-yellow-400",
                        info: "bg-blue-500/20 border-blue-500/40 text-blue-400",
                    };

                    return (
                        <motion.div
                            key={toast.id}
                            initial={{ opacity: 0, x: 100 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 100 }}
                            className={clsx(
                                "flex items-center gap-3 p-4 rounded-lg border shadow-lg min-w-[300px] max-w-md",
                                colors[toast.type]
                            )}
                        >
                            <Icon size={20} />
                            <p className="flex-1 text-sm font-bold">{toast.message}</p>
                            <button
                                onClick={() => onRemove(toast.id)}
                                className="text-gray-400 hover:text-white transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
}
