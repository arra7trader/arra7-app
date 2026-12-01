'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { usePicaDevice } from '@/context/PicaDeviceContext';
import { isAdminUser } from '@/lib/admin-access';
import type { XauusdResearchTimeframe } from '@/lib/xauusd-neural-lab-research';

type ResearchTab = XauusdResearchTimeframe;

interface ResearchModel {
    name: string;
    validationAccuracy: number;
    validationBalanced: number;
    validationLogLoss: string;
    fbs: number;
    justMarkets: number;
    balancedFbs: number | null;
    balancedJustMarkets: number | null;
    logLossFbs: string;
    logLossJustMarkets: string;
}

interface TimeframeResearch {
    title: string;
    target: string;
    rows: string;
    lstmEpoch: number;
    transformerEpoch: number;
    baseline: { label: string; fbsAccuracy: number; justMarketsAccuracy: number; fbsLogLoss: string; justMarketsLogLoss: string };
    models: ResearchModel[];
    selective: { fbs: number; fbsCoverage: number; fbsCount: string; justMarkets: number; justMarketsCoverage: number; justMarketsCount: string; horizon: string };
    bestSelective?: { fbs: number; fbsCoverage: number; justMarkets: number; justMarketsCoverage: number; horizon: string };
}

interface DailyResearch {
    title: string;
    holdoutDates: number;
    holdoutRows: number;
    epoch7: { accuracy: number; baselineAccuracy: number; logLoss: string; baselineLogLoss: string; balancedAccuracy: number };
    epoch300: { accuracy: number; baselineAccuracy: number; logLoss: string; baselineLogLoss: string };
    status: string;
}

interface ResearchPayload {
    M5: TimeframeResearch;
    M15: TimeframeResearch;
    '24H': DailyResearch;
}

const FULL_ACCESS_TIERS = ['VVIP', 'LIFETIME', 'ALL_ACCESS', 'FULL_ACCESS', 'PROMO_125K', 'ADMIN'];

function ScoreBar({ label, value, color = 'bg-blue-600' }: { label: string; value: number; color?: string }) {
    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-semibold text-slate-600">{label}</span>
                <span className="font-mono font-bold text-slate-900">{value.toFixed(2)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, value)}%` }} />
            </div>
        </div>
    );
}

function Metric({ label, value, detail }: { label: string; value: string; detail?: string }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
            <p className="mt-1 font-['Space_Grotesk'] text-xl font-extrabold text-slate-950">{value}</p>
            {detail && <p className="mt-1 text-xs leading-relaxed text-slate-500">{detail}</p>}
        </div>
    );
}

export default function XauusdNeuralLabPage() {
    const { data: session, status } = useSession();
    const { isVvip: isDeviceVvip, openActivation, tier: deviceTier } = usePicaDevice();
    const [isCheckingMembership, setIsCheckingMembership] = useState(true);
    const [isDbVvip, setIsDbVvip] = useState(false);
    const [activeTab, setActiveTab] = useState<ResearchTab>('M5');
    const [research, setResearch] = useState<ResearchPayload | null>(null);
    const [researchError, setResearchError] = useState(false);

    const isAdmin = Boolean(isAdminUser(session?.user));
    const sessionTier = String((session?.user as { tier?: string; membership?: string } | undefined)?.tier
        || (session?.user as { membership?: string } | undefined)?.membership || '').toUpperCase();
    const cleanDeviceTier = String(deviceTier || '').toUpperCase();
    const isFullAccess = Boolean(
        isAdmin || isDeviceVvip || FULL_ACCESS_TIERS.includes(cleanDeviceTier)
        || isDbVvip || FULL_ACCESS_TIERS.includes(sessionTier),
    );

    useEffect(() => {
        if (isAdmin || isDeviceVvip || FULL_ACCESS_TIERS.includes(cleanDeviceTier)) {
            setIsDbVvip(true);
            setIsCheckingMembership(false);
            return;
        }

        if (status === 'authenticated') {
            let cancelled = false;
            const checkMembership = async () => {
                try {
                    const response = await fetch('/api/user/quota');
                    const result = await response.json();
                    const membership = String(result.quota?.membership || 'BASIC').toUpperCase();
                    if (!cancelled) setIsDbVvip(result.status === 'success' && ['VVIP', 'ADMIN'].includes(membership));
                } catch {
                    if (!cancelled) setIsDbVvip(false);
                } finally {
                    if (!cancelled) setIsCheckingMembership(false);
                }
            };
            void checkMembership();
            return () => { cancelled = true; };
        }

        setIsDbVvip(false);
        setIsCheckingMembership(false);
    }, [status, isAdmin, isDeviceVvip, cleanDeviceTier]);

    useEffect(() => {
        if (!isFullAccess) return;
        let cancelled = false;
        const loadResearch = async () => {
            try {
                const response = await fetch('/api/xauusd-neural-lab/research');
                const result = await response.json();
                if (!response.ok || result.status !== 'success') throw new Error('Research request failed');
                if (!cancelled) setResearch(result.research as ResearchPayload);
            } catch {
                if (!cancelled) setResearchError(true);
            }
        };
        void loadResearch();
        return () => { cancelled = true; };
    }, [isFullAccess]);

    if (status === 'loading' || isCheckingMembership) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 pt-24">
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                    <span className="text-sm font-semibold text-slate-600">Memeriksa akses PICA Neural Lab…</span>
                </div>
            </main>
        );
    }

    if (!isFullAccess) {
        return (
            <main className="flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 pb-16 pt-28 text-white">
                <section className="relative w-full max-w-xl rounded-3xl border border-slate-800 bg-slate-900/95 p-7 text-center shadow-2xl sm:p-10">
                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/30 bg-amber-400/10 text-2xl text-amber-300">🔒</div>
                    <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-200">AKSES VVIP</span>
                    <h1 className="mt-4 font-['Space_Grotesk'] text-3xl font-extrabold">PICA Neural Lab</h1>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-300">
                        Area riset pelatihan dan evaluasi model XAU/USD lima tahun. Masuk dengan lisensi VVIP untuk membuka dashboard penelitian.
                    </p>
                    <div className="mt-7 space-y-3">
                        <button type="button" onClick={openActivation} className="w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-500">
                            Aktivasi lisensi
                        </button>
                        <Link href="/pricing" className="block w-full rounded-xl border border-white/15 bg-white/5 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/10">
                            Lihat lisensi VVIP
                        </Link>
                        <Link href="/" className="inline-block pt-1 text-xs text-slate-400 underline underline-offset-4 hover:text-white">Kembali ke beranda</Link>
                    </div>
                </section>
            </main>
        );
    }

    if (!research && !researchError) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 pt-24">
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                    <span className="text-sm font-semibold text-slate-600">Memuat hasil riset terverifikasi…</span>
                </div>
            </main>
        );
    }

    if (researchError || !research) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 pt-24">
                <section className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                    <h1 className="font-['Space_Grotesk'] text-xl font-extrabold">Hasil riset belum termuat</h1>
                    <p className="mt-2 text-sm text-slate-600">Server belum mengembalikan data penelitian untuk sesi ini.</p>
                    <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800">Coba lagi</button>
                </section>
            </main>
        );
    }

    const selectedResearch = activeTab === '24H' ? null : research[activeTab];

    return (
        <main className="min-h-screen bg-slate-50 px-4 pb-16 pt-28 text-slate-900 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl space-y-6">
                <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.15em] text-blue-700">PICA · RISET MODEL</span>
                                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-800">Belum untuk sinyal live</span>
                            </div>
                            <h1 className="mt-3 font-['Space_Grotesk'] text-3xl font-extrabold tracking-tight sm:text-4xl">Training &amp; validasi XAU/USD</h1>
                            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
                                Fokus halaman ini hanya pada eksperimen time series: dataset, checkpoint, pemisahan waktu, dan hasil holdout untuk M5, M15, serta target arah 24 jam.
                            </p>
                        </div>
                        {isAdmin && <Link href="/admin" className="shrink-0 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">Dashboard admin ↗</Link>}
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Pilih eksperimen timeframe">
                        {(['M5', 'M15', '24H'] as const).map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                role="tab"
                                aria-selected={activeTab === tab}
                                onClick={() => setActiveTab(tab)}
                                className={`rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${activeTab === tab ? 'bg-blue-700 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-700'}`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </header>

                <section className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-start">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-100 font-black text-rose-700">!</span>
                    <div>
                        <h2 className="text-sm font-extrabold text-rose-950">Hasil ini bukti pengembangan, bukan validasi independen</h2>
                        <p className="mt-1 text-xs leading-relaxed text-rose-900/80">
                            Periode holdout 7 Okt 2025–6 Okt 2026 pernah dipakai pada eksperimen PICA sebelumnya. FBS dan JustMarkets mengamati banyak tanggal pasar yang sama; angkanya tidak boleh dijumlahkan sebagai sampel independen. Belum ada kandidat yang mencapai target akurasi 80–90%.
                        </p>
                    </div>
                </section>

                {activeTab === '24H' ? (
                    <>
                        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <Metric label="Target" value="Arah 24 jam" detail="Close tepat 24 jam ke depan dibanding close saat ini" />
                            <Metric label="Data" value="5 tahun" detail="2021–2026 · candle historis dua broker" />
                            <Metric label="Checkpoint" value="Epoch 7" detail="BiLSTM dipilih dengan validation log-loss" />
                            <Metric label="Holdout unik" value={`${research['24H'].holdoutDates} tanggal`} detail={`${research['24H'].holdoutRows} baris lintas broker; tanggal saling tumpang tindih`} />
                        </section>

                        <section className="grid gap-5 lg:grid-cols-2">
                            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-700">Checkpoint terpilih · epoch 7</p>
                                <h2 className="mt-2 font-['Space_Grotesk'] text-xl font-extrabold">Model kalah dari baseline</h2>
                                <p className="mt-2 text-xs leading-relaxed text-slate-600">Baseline selalu-UP dipakai karena UP adalah kelas mayoritas pada data train. Kedua skor memakai holdout historis yang sama dan sudah pernah diperiksa.</p>
                                <div className="mt-5 space-y-5">
                                    <ScoreBar label={`BiLSTM · holdout ${research['24H'].epoch7.accuracy.toFixed(2)}%`} value={research['24H'].epoch7.accuracy} color="bg-rose-500" />
                                    <ScoreBar label={`Baseline selalu-UP · ${research['24H'].epoch7.baselineAccuracy.toFixed(2)}%`} value={research['24H'].epoch7.baselineAccuracy} color="bg-slate-500" />
                                </div>
                                <div className="mt-5 grid grid-cols-2 gap-3">
                                    <Metric label="Log-loss model" value={research['24H'].epoch7.logLoss} detail="Lebih tinggi = probabilitas lebih buruk" />
                                    <Metric label="Log-loss baseline" value={research['24H'].epoch7.baselineLogLoss} detail={`Balanced accuracy model ${research['24H'].epoch7.balancedAccuracy.toFixed(2)}%`} />
                                </div>
                            </div>
                            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-700">Uji epoch tetap · 300</p>
                                <h2 className="mt-2 font-['Space_Grotesk'] text-xl font-extrabold">Epoch lebih banyak memperburuk hasil</h2>
                                <p className="mt-2 text-xs leading-relaxed text-slate-600">Akurasi naik mendekati baseline, tetapi kualitas probabilitas runtuh. Ini bukan bukti generalisasi yang lebih baik.</p>
                                <div className="mt-5 space-y-5">
                                    <ScoreBar label={`300 epoch · holdout ${research['24H'].epoch300.accuracy.toFixed(2)}%`} value={research['24H'].epoch300.accuracy} color="bg-amber-500" />
                                    <ScoreBar label={`Baseline selalu-UP · ${research['24H'].epoch300.baselineAccuracy.toFixed(2)}%`} value={research['24H'].epoch300.baselineAccuracy} color="bg-slate-500" />
                                </div>
                                <div className="mt-5 grid grid-cols-2 gap-3">
                                    <Metric label="Log-loss · 300 epoch" value={research['24H'].epoch300.logLoss} detail={`Baseline log-loss ${research['24H'].epoch300.baselineLogLoss}`} />
                                    <Metric label="Status model" value={research['24H'].status} detail="Tidak dipakai untuk prediksi live" />
                                </div>
                            </div>
                        </section>
                        <section className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-600">
                            <strong className="text-slate-900">Keputusan riset:</strong> kandidat 24H belum layak diaktifkan. Tambahan data berita berstempel waktu, pemetaan UTC/DST, spread/komisi/slippage, dan pengujian forward baru masih diperlukan.
                        </section>
                    </>
                ) : selectedResearch ? (
                    <>
                        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <Metric label="Data riset" value="5 tahun" detail="7 Okt 2021 – 6 Okt 2026 · candle XAU/USD" />
                            <Metric label="Pemisahan waktu" value="3 / 1 / 1 tahun" detail="Train / validation / holdout berurutan" />
                            <Metric label="Checkpoint LSTM" value={`Epoch ${selectedResearch.lstmEpoch}`} detail="Dipilih dari validation log-loss" />
                            <Metric label="Checkpoint Transformer" value={`Epoch ${selectedResearch.transformerEpoch}`} detail="Dipilih dari validation log-loss" />
                        </section>

                        <section className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
                            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-700">Spesifikasi eksperimen</p>
                                <h2 className="mt-2 font-['Space_Grotesk'] text-xl font-extrabold">{selectedResearch.title}</h2>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{selectedResearch.target}</p>
                                <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-xs">
                                    <div className="flex justify-between gap-4"><span className="text-slate-500">Cakupan sumber</span><span className="text-right font-semibold text-slate-800">{selectedResearch.rows}</span></div>
                                    <div className="flex justify-between gap-4"><span className="text-slate-500">Urutan split</span><span className="text-right font-semibold text-slate-800">Train → validation → holdout</span></div>
                                    <div className="flex justify-between gap-4"><span className="text-slate-500">Input model</span><span className="text-right font-semibold text-slate-800">24 candle sebelumnya</span></div>
                                    <div className="flex justify-between gap-4"><span className="text-slate-500">Status pemakaian</span><span className="text-right font-bold text-amber-700">Riset offline</span></div>
                                </div>
                            </div>

                            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-700">Hasil holdout historis</p>
                                        <h2 className="mt-2 font-['Space_Grotesk'] text-xl font-extrabold">Akurasi arah seluruh kelas</h2>
                                    </div>
                                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">FBS vs transfer broker</span>
                                </div>
                                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                    {selectedResearch.models.map((model) => (
                                        <div key={model.name} className="rounded-2xl border border-slate-200 p-4">
                                            <div className="mb-4 flex items-center justify-between"><h3 className="font-extrabold">{model.name}</h3><span className="text-[10px] font-bold text-slate-400">HOLDOUT</span></div>
                                            <div className="mb-4 rounded-xl bg-slate-50 px-3 py-2 text-[10px] text-slate-600">
                                                Validation: <strong className="text-slate-800">{model.validationAccuracy.toFixed(2)}%</strong> akurasi · balanced <strong className="text-slate-800">{model.validationBalanced.toFixed(2)}%</strong> · log-loss <strong className="text-slate-800">{model.validationLogLoss}</strong>
                                            </div>
                                            <div className="space-y-4">
                                                <ScoreBar label="FBS" value={model.fbs} color="bg-blue-600" />
                                                <ScoreBar label="JustMarkets" value={model.justMarkets} color="bg-indigo-500" />
                                            </div>
                                            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-[10px] text-slate-500">
                                                <div>Log-loss FBS <strong className="text-slate-700">{model.logLossFbs}</strong></div>
                                                <div>Log-loss JM <strong className="text-slate-700">{model.logLossJustMarkets}</strong></div>
                                                {model.balancedFbs !== null && model.balancedJustMarkets !== null && <>
                                                    <div>Balanced FBS <strong className="text-slate-700">{model.balancedFbs.toFixed(2)}%</strong></div>
                                                    <div>Balanced JM <strong className="text-slate-700">{model.balancedJustMarkets.toFixed(2)}%</strong></div>
                                                </>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
                                    <strong className="text-slate-800">Baseline yang dipelajari dari train:</strong> {selectedResearch.baseline.label}. Akurasi konstanta: FBS {selectedResearch.baseline.fbsAccuracy.toFixed(2)}% · JustMarkets {selectedResearch.baseline.justMarketsAccuracy.toFixed(2)}%. Prior log-loss: FBS {selectedResearch.baseline.fbsLogLoss} · JustMarkets {selectedResearch.baseline.justMarketsLogLoss}.
                                </div>
                                <p className="mt-4 text-[11px] leading-relaxed text-slate-500">Akurasi selective signal terpisah; jangan dibaca tanpa cakupan dan jumlah prediksi di bawah.</p>
                            </div>
                        </section>

                        <section className="rounded-3xl border border-blue-200 bg-blue-50/70 p-5 sm:p-6">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                    <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-blue-800">Model selective · ambang dibekukan dari validation</p>
                                    <h2 className="mt-2 font-['Space_Grotesk'] text-xl font-extrabold text-slate-950">Akurasi bersama cakupan</h2>
                                    <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600">Model boleh abstain pada prediksi berkeyakinan rendah. Karena hanya sebagian bar diprediksi, akurasi ini tidak sebanding langsung dengan akurasi seluruh kelas.</p>
                                </div>
                                <span className="w-fit rounded-full border border-blue-200 bg-white px-3 py-1 text-[10px] font-bold text-blue-800">Horizon {selectedResearch.selective.horizon}</span>
                            </div>
                            <div className="mt-5 grid gap-3 md:grid-cols-2">
                                <div className="rounded-2xl border border-white bg-white p-4">
                                    <p className="text-xs font-extrabold text-slate-800">FBS · holdout</p>
                                    <div className="mt-3 grid grid-cols-3 gap-3">
                                        <Metric label="Akurasi" value={`${selectedResearch.selective.fbs.toFixed(2)}%`} />
                                        <Metric label="Coverage" value={`${selectedResearch.selective.fbsCoverage.toFixed(2)}%`} />
                                        <Metric label="Sinyal" value={selectedResearch.selective.fbsCount} />
                                    </div>
                                </div>
                                <div className="rounded-2xl border border-white bg-white p-4">
                                    <p className="text-xs font-extrabold text-slate-800">JustMarkets · transfer holdout</p>
                                    <div className="mt-3 grid grid-cols-3 gap-3">
                                        <Metric label="Akurasi" value={`${selectedResearch.selective.justMarkets.toFixed(2)}%`} />
                                        <Metric label="Coverage" value={`${selectedResearch.selective.justMarketsCoverage.toFixed(2)}%`} />
                                        <Metric label="Sinyal" value={selectedResearch.selective.justMarketsCount} />
                                    </div>
                                </div>
                            </div>
                            {selectedResearch.bestSelective && <p className="mt-4 rounded-xl border border-blue-200 bg-white/80 p-3 text-xs leading-relaxed text-slate-700"><strong>Kandidat M5 → {selectedResearch.bestSelective.horizon} terpilih:</strong> {selectedResearch.bestSelective.fbs.toFixed(2)}% FBS pada coverage {selectedResearch.bestSelective.fbsCoverage.toFixed(2)}% dan {selectedResearch.bestSelective.justMarkets.toFixed(2)}% JustMarkets pada coverage {selectedResearch.bestSelective.justMarketsCoverage.toFixed(2)}%. Ambang dipilih lewat validation dengan target coverage 1%; angka holdout ini tetap bukti pengembangan karena periode pernah ditinjau sebelumnya.</p>}
                        </section>
                    </>
                ) : null}

                <footer className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <h2 className="text-sm font-extrabold text-slate-900">Syarat sebelum model bisa dinilai siap</h2>
                            <p className="mt-1 max-w-4xl text-xs leading-relaxed text-slate-600">Perlu evaluasi walk-forward yang belum tersentuh, coverage memadai, ketidakpastian per tanggal, kalibrasi probabilitas, biaya eksekusi lengkap, dan forward demo setelah model dibekukan. News historis dan sesi Asia/London/US belum tervalidasi.</p>
                        </div>
                        {!isAdmin && <button type="button" onClick={openActivation} className="shrink-0 text-left text-xs font-bold text-blue-700 underline underline-offset-4 hover:text-blue-900">Status lisensi</button>}
                    </div>
                </footer>
            </div>
        </main>
    );
}
