import { NextResponse } from 'next/server';
import { tracerouteHost } from '@/lib/network';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const host = searchParams.get('host') || '8.8.8.8';

    const result = await tracerouteHost(host);

    return NextResponse.json(result);
}
