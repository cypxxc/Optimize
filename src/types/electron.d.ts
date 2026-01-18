// TypeScript declarations for Electron API exposed via preload
interface ElectronAPI {
    runOptimization: (action: string, isRevert?: boolean) => Promise<{
        success: boolean;
        message?: string;
        error?: string;
        hint?: string;
        output?: string;
    }>;
    // State Management
    getAppliedOptimizations: () => Promise<{
        appliedIds: string[];
        history: Array<{ action: string; type: string; timestamp: string }>;
    }>;
    getOptimizationHistory: () => Promise<Array<{ action: string; type: string; timestamp: string }>>;
    clearAppliedState: () => Promise<{ success: boolean; error?: string }>;
    getBackups: () => Promise<Record<string, { applied: boolean; command: string; revertCommand: string | null; timestamp: string }>>;
    // System Information
    getSystemInfo: () => Promise<{
        cpu: { manufacturer: string; brand: string; cores: number; speed: number; load: number };
        mem: { total: number; used: number; free: number; percent: number };
        os: { platform: string; distro: string; release: string; arch: string };
        error?: string;
    }>;
    pingHost: (host: string) => Promise<{
        status: string;
        latency: number | null;
        host?: string;
        timestamp?: number;
    }>;
    tracerouteHost: (host: string) => Promise<{
        hops: Array<{ hop: number; ip: string; rtt: number | string }>;
        host: string;
    }>;
    testMtu: (size: number) => Promise<{ size: number; success: boolean }>;
    isElectron: () => Promise<boolean>;
    checkAdmin: () => Promise<{ isAdmin: boolean; error?: string }>;
    getAppVersion: () => Promise<string>;
}

declare global {
    interface Window {
        electronAPI?: ElectronAPI;
    }
}

export { };
