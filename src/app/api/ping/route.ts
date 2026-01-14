import { NextResponse } from 'next/server';
import { pingHost } from '@/lib/network';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const host = searchParams.get('host') || '8.8.8.8'; // Default to Google DNS

    const result = await pingHost(host);

    return NextResponse.json(result);
}
