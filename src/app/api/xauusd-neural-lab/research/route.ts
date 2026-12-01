import { NextResponse } from 'next/server';
import { resolveUserOrDevice } from '@/lib/auth-device';
import { XAUUSD_NEURAL_LAB_RESEARCH } from '@/lib/xauusd-neural-lab-research';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const timeframe = new URL(request.url).searchParams.get('timeframe');
        const validTimeframes = ['M5', 'M15', '24H'] as const;
        if (timeframe && !validTimeframes.includes(timeframe as typeof validTimeframes[number])) {
            return NextResponse.json(
                { status: 'error', error: 'Timeframe riset tidak didukung.' },
                { status: 400 },
            );
        }

        const access = await resolveUserOrDevice(request);
        if (!access.isFullAccess) {
            return NextResponse.json(
                { status: 'error', error: 'Akses riset memerlukan lisensi VVIP.' },
                { status: 403 },
            );
        }

        const research = timeframe
            ? { [timeframe]: XAUUSD_NEURAL_LAB_RESEARCH[timeframe as typeof validTimeframes[number]] }
            : XAUUSD_NEURAL_LAB_RESEARCH;
        return NextResponse.json(
            { status: 'success', research },
            { headers: { 'Cache-Control': 'private, no-store' } },
        );
    } catch (error) {
        console.error('[PICA Neural Lab] Research access error:', error);
        return NextResponse.json(
            { status: 'error', error: 'Data riset gagal dimuat.' },
            { status: 500 },
        );
    }
}
