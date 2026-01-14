import { NextResponse } from 'next/server';
import { execa } from 'execa';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const host = searchParams.get('host') || '8.8.8.8';
    const size = searchParams.get('size');

    if (!size) {
        return NextResponse.json({ error: 'Size is required' }, { status: 400 });
    }

    try {
        // Windows: ping -f -l <size> <host>
        // -f: Set Don't Fragment flag for IPv4.
        // -l: Send buffer size.
        // -n 1: Send only 1 packet
        // -w 1000: Timeout 1000ms
        const { stdout } = await execa('ping', ['-f', '-l', size, '-n', '1', '-w', '1000', host]);

        // Check for "Packet needs to be fragmented"
        const needsFragment = stdout.includes("Packet needs to be fragmented");
        const timeout = stdout.includes("Request timed out");

        return NextResponse.json({
            success: !needsFragment && !timeout,
            fragmented: needsFragment,
            timeout: timeout
        });
    } catch (error) {
        // If execa fails (non-zero exit code), it often means ping failed (timeout or error)
        return NextResponse.json({
            success: false,
            error: 'Ping failed'
        });
    }
}
