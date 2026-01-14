// TypeScript declarations for Electron API exposed via preload
interface ElectronAPI {
    runOptimization: (action: string, isRevert?: boolean) => Promise<{
        success: boolean;
        message?: string;
        error?: string;
        hint?: string;
        output?: string;
    }>;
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
}

declare global {
    interface Window {
        electronAPI?: ElectronAPI;
    }
}

export { };
