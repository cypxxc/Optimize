import { execa } from 'execa';

export interface PingResult {
    host: string;
    latency: number | null; // ms
    status: 'alive' | 'dead';
    timestamp: string;
}

export interface TraceHop {
    hop: number;
    ip: string;
    rtt: number | string; // ms or '*'
}

/**
 * Pings a host once and returns the latency.
 * Uses Windows 'ping' command.
 */
export async function pingHost(host: string): Promise<PingResult> {
    const timestamp = new Date().toISOString();
    try {
        // Windows: ping -n 1 -w 1000 <host>
        const { stdout } = await execa('ping', ['-n', '1', '-w', '1000', host]);

        // Parse output: "Reply from ... time=24ms ..." or "time<1ms"
        const timeMatch = stdout.match(/time[=<](\d+)ms/);

        if (timeMatch) {
            return {
                host,
                latency: parseInt(timeMatch[1], 10),
                status: 'alive',
                timestamp,
            };
        } else {
            if (stdout.includes("time<1ms")) {
                return { host, latency: 0, status: 'alive', timestamp };
            }
        }

        return { host, latency: null, status: 'dead', timestamp };
    } catch (error) {
        return { host, latency: null, status: 'dead', timestamp };
    }
}

/**
 * Runs a traceroute to the specified host.
 * Uses Windows 'tracert' command.
 * Note: specific to Windows output parsing.
 */
export async function tracerouteHost(host: string): Promise<TraceHop[]> {
    try {
        // Windows: tracert -d (no dns) -h 15 (max hops) -w 500 (timeout) <host>
        const { stdout } = await execa('tracert', ['-d', '-h', '15', '-w', '500', host]);

        const lines = stdout.split('\n');
        const hops: TraceHop[] = [];

        // Parse lines like: "  1    <1 ms    <1 ms    <1 ms  192.168.1.1"
        // Regex to match hop number and the IP at the end
        const hopRegex = /^\s*(\d+)\s+(.+)\s+([0-9.]+|Request timed out\.)$/;

        for (const line of lines) {
            const trimmed = line.trim();
            // Skip headers/footers
            if (!/^\d/.test(trimmed)) continue;

            const parts = trimmed.split(/\s+/);
            if (parts.length < 5) continue;

            const hopNum = parseInt(parts[0], 10);

            // Getting the LAST element as IP is usually safest in varied output, 
            // unless it's "Request timed out."
            let ip = parts[parts.length - 1];
            if (ip === "out.") ip = "*"; // "Request timed out."

            // Average the times? or just take the first non-star?
            // Windows shows 3 columns of times. Let's simplistically take the first one that looks like a number.
            // columns 1, 3, 5 usually (indices 1, 2, 3 etc depending on spaces)
            // Actually, simply scanning for "X ms" or "<1 ms" is easier.

            const times = trimmed.match(/(<1|\d+) ms/g);
            let rtt: number | string = '*';

            if (times && times.length > 0) {
                // Clean up "<1 ms" -> "0"
                const firstTime = times[0].replace(' ms', '').replace('<', '');
                rtt = parseInt(firstTime, 10);
            }

            hops.push({
                hop: hopNum,
                ip: ip,
                rtt: rtt
            });
        }

        return hops;

    } catch (e) {
        console.error("Traceroute failed:", e);
        return [];
    }
}
