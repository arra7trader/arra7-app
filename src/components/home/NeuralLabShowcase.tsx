'use client';

import Link from 'next/link';

const split = [
    { label: 'Train', date: '2021–2024', width: '60%', color: 'bg-blue-600' },
    { label: 'Validation', date: '2024–2025', width: '20%', color: 'bg-violet-500' },
    { label: 'Holdout', date: '2025–2026', width: '20%', color: 'bg-amber-500' },
];

function SummaryCard({ label, value, detail }: { label: string; value: string; detail: string }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">{label}</p>
            <p className="mt-1 font-['Space_Grotesk'] text-xl font-extrabold text-slate-950">{value}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{detail}</p>
        </div>
    );
}

export default function NeuralLabShowcase() {
    return (
        <section className="mx-auto my-14 w-full max-w-5xl px-4">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-9">
                <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-100/70 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-violet-100/70 blur-3xl" />

                <div className="relative z-10 flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 md:flex-row md:items-center">
                    <div>
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-blue-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                            Riset time series · lima tahun
                        </div>
                        <h2 className="font-['Space_Grotesk'] text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">PICA Neural Lab</h2>
                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                            Dashboard pelatihan dan evaluasi model arah XAU/USD untuk M5, M15, dan target 24 jam. Tidak menampilkan setup trading atau prediksi live.
                        </p>
                    </div>
                    <Link href="/xauusd-neural-lab" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800">
                        Buka dashboard riset <span aria-hidden="true">→</span>
                    </Link>
                </div>

                <div className="relative z-10 mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Pemisahan data berdasarkan waktu</p>
                                <p className="mt-1 text-xs text-slate-500">2021-10-07 sampai 2026-10-06</p>
                            </div>
                            <span className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[9px] font-extrabold text-rose-700">HOLDOUT RISET</span>
                        </div>
                        <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-slate-200" aria-label="Train 3 tahun, validation 1 tahun, holdout 1 tahun">
                            {split.map((item) => <div key={item.label} className={`${item.color} h-full`} style={{ width: item.width }} />)}
                        </div>
                        <div className="mt-4 grid grid-cols-3 gap-2">
                            {split.map((item) => (
                                <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-3">
                                    <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase text-slate-700"><span className={`h-2 w-2 rounded-full ${item.color}`} />{item.label}</p>
                                    <p className="mt-1 text-[11px] font-semibold text-slate-500">{item.date}</p>
                                    <p className="text-[10px] text-slate-400">{item.label === 'Train' ? '3 tahun' : '1 tahun'}</p>
                                </div>
                            ))}
                        </div>
                        <p className="mt-4 text-[10px] leading-relaxed text-slate-500">Holdout historis sudah pernah diperiksa pada eksperimen sebelumnya. Hasilnya masih bukti pengembangan, belum uji independen.</p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <SummaryCard label="Eksperimen" value="M5 · M15" detail="LSTM dan Transformer; checkpoint dipilih lewat validation." />
                        <SummaryCard label="Target harian" value="24H" detail="Kandidat belum mengalahkan baseline selalu-UP." />
                        <SummaryCard label="24H · epoch 7" value="43,99%" detail="Akurasi holdout vs baseline 47,57%." />
                        <SummaryCard label="Keputusan" value="Belum aktif" detail="Tidak digunakan sebagai sinyal pasar live." />
                    </div>
                </div>
            </div>
        </section>
    );
}
