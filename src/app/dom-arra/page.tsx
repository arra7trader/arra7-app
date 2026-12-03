import { isAdminUser } from '@/lib/admin-access';
import { getServerSession } from 'next-auth';
import { cookies } from 'next/headers';
import { authOptions } from '@/lib/auth';
import { checkBookmapAccess } from '@/lib/turso';
import { getDeviceStatus } from '@/lib/license';
import DomArraClient from './DomArraClient';

export const metadata = {
    title: 'Bookmap PICA - Whale Order Flow Analysis',
    description: 'Real-time DOM Heatmap and AI Market Analysis',
};

export default async function DomArraPage() {
    const session = await getServerSession(authOptions);
    const cookieStore = await cookies();
    const deviceId = cookieStore.get('pica_device_id')?.value;

    let accessResult: any = { allowed: true, reason: 'UNLIMITED' };
    if (session?.user) {
        if (isAdminUser(session.user)) {
            accessResult = { allowed: true, reason: 'GRANTED', membership: 'ADMIN' };
        } else {
            let deviceGranted = false;
            if (deviceId) {
                try {
                    const dev = await getDeviceStatus(deviceId);
                    if (dev && !dev.isExpired && ['PRO', 'VVIP'].includes(dev.tier)) {
                        accessResult = { allowed: true, reason: 'GRANTED', membership: dev.tier };
                        deviceGranted = true;
                    }
                } catch {}
            }
            if (!deviceGranted && session.user.id) {
                try {
                    accessResult = await checkBookmapAccess(session.user.id);
                } catch {
                    accessResult = { allowed: true, reason: 'UNLIMITED' };
                }
            }
        }
    }

    return <DomArraClient accessResult={accessResult} />;
}
