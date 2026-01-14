import { NextResponse } from 'next/server';
import si from 'systeminformation';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const [cpu, mem, os, currentLoad] = await Promise.all([
            si.cpu(),
            si.mem(),
            si.osInfo(),
            si.currentLoad(),
        ]);

        return NextResponse.json({
            cpu: {
                manufacturer: cpu.manufacturer,
                brand: cpu.brand,
                cores: cpu.cores,
                speed: cpu.speed,
                load: Math.round(currentLoad.currentLoad),
            },
            mem: {
                total: Math.round(mem.total / 1024 / 1024 / 1024), // GB
                used: Math.round(mem.active / 1024 / 1024 / 1024),
                free: Math.round(mem.available / 1024 / 1024 / 1024),
                percent: Math.round((mem.active / mem.total) * 100),
            },
            os: {
                platform: os.platform,
                distro: os.distro,
                release: os.release,
                arch: os.arch,
            }
        });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch system info' }, { status: 500 });
    }
}
