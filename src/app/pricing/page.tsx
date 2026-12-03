'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSession, signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckIcon, XIcon, SparklesIcon, StarSolidIcon, BoltIcon, CrownIcon, RobotIcon, GemIcon, TrendUpIcon, IndicatorMakerIcon, EaMakerIcon } from '@/components/PremiumIcons';

const DURATION_OPTIONS: Record<string, Array<{ duration: string; days: number; label: string; price: string; originalPrice?: string | null; savingsText?: string; promoSlots?: number; period?: string }>> = {
    ALL_BUNDLE_24H: [
        { duration: 'lifetime', days: 0, label: 'Lifetime Selamanya (Promo 24 Jam)', price: 'Rp 99.000', originalPrice: 'Rp 1.999.000', savingsText: 'Promo 24 Jam • Akses Lifetime All Produk', period: '/ sekali bayar (Lifetime)' },
    ],
    ALL_ACCESS: [
        { duration: 'lifetime', days: 0, label: 'Lifetime Selamanya', price: 'Rp 125.000', originalPrice: 'Rp 1.499.000', savingsText: 'Hemat Rp 1.374.000 • Diskon 90%', promoSlots: 100, period: '/ sekali bayar' },
    ],
    PRO: [
        { duration: '1month', days: 30, label: '1 Bulan', price: 'Rp 99.000', originalPrice: 'Rp 149.000' },
        { duration: '3months', days: 90, label: '3 Bulan', price: 'Rp 290.000', originalPrice: 'Rp 447.000', savingsText: 'Hemat Rp 157Rb', promoSlots: 15 },
        { duration: '6months', days: 180, label: '6 Bulan', price: 'Rp 590.000', originalPrice: 'Rp 894.000', savingsText: 'Hemat Rp 304Rb', promoSlots: 15 },
        { duration: '1year', days: 365, label: '1 Tahun', price: 'Rp 1.000.000', originalPrice: 'Rp 1.788.000', savingsText: 'Hemat Rp 788Rb', promoSlots: 15 },
    ],
    VVIP: [
        { duration: '1month', days: 30, label: '1 Bulan', price: 'Rp 249.000', originalPrice: 'Rp 399.000' },
        { duration: '3months', days: 90, label: '3 Bulan', price: 'Rp 740.000', originalPrice: 'Rp 1.197.000', savingsText: 'Hemat Rp 457Rb', promoSlots: 15 },
        { duration: '6months', days: 180, label: '6 Bulan', price: 'Rp 1.490.000', originalPrice: 'Rp 2.394.000', savingsText: 'Hemat Rp 904Rb', promoSlots: 15 },
        { duration: '1year', days: 365, label: '1 Tahun', price: 'Rp 2.800.000', originalPrice: 'Rp 4.788.000', savingsText: 'Hemat Rp 1.98M', promoSlots: 15 },
    ],
    TELEBOT: [
        { duration: '1month', days: 30, label: '1 Bulan', price: 'Rp 175.000', originalPrice: 'Rp 249.000', savingsText: 'Promo Launch + Bonus PRO', promoSlots: 50, period: '/ bulan' },
        { duration: 'lifetime', days: 0, label: 'Lifetime', price: 'Rp 375.000', originalPrice: null, savingsText: '100 Slot Saja + Bonus PRO', promoSlots: 100, period: '/ sekali bayar' },
    ],
    FIBO_KYOKO: [
        { duration: 'lifetime', days: 0, label: 'Sekali Bayar', price: 'Rp 169.000', originalPrice: 'Rp 499.000', savingsText: 'Hemat Rp 330.000 • Akses Selamanya', period: '/ sekali bayar' },
    ],
    ARRA_CRONOS: [
        { duration: 'lifetime', days: 0, label: 'Sekali Bayar', price: 'Rp 150.000', originalPrice: 'Rp 499.000', savingsText: 'Hemat Rp 349.000 · Diskon 70% + Bonus Indikator TradingView', period: '/ sekali bayar' },
    ],
    HERMES_MENTOR: [
        { duration: 'lifetime', days: 0, label: 'Sekali Bayar', price: 'Rp 49.000', originalPrice: 'Rp 299.000', savingsText: 'LAUNCH PROMO Hemat Rp 250.000 · Diskon 83%', promoSlots: 50, period: '/ sekali bayar' },
    ],
    EA_PICA_GOLD: [
        { duration: 'lifetime', days: 0, label: 'Sekali Bayar', price: 'Rp 90.000', originalPrice: 'Rp 499.000', savingsText: 'PROMO HARI INI Hemat Rp 409.000 • Diskon 82%', period: '/ sekali bayar' },
    ],
    MAKER_BUNDLE: [
        { duration: 'lifetime', days: 0, label: 'Harga 1: Early Bird (20 Slot Lifetime)', price: 'Rp 175.000', originalPrice: 'Rp 999.000', savingsText: 'Hemat Rp 824.000 • 20 Slot Perdana', promoSlots: 20, period: '/ sekali bayar (Lifetime)' },
        { duration: '1month', days: 30, label: 'Harga 2: Reguler (Setelah 20 Slot)', price: 'Rp 175.000', originalPrice: 'Rp 499.000', savingsText: 'Harga Reguler Setelah 20 Slot', period: '/ bulan' },
    ],
    INDICATOR_MAKER: [
        { duration: 'lifetime', days: 0, label: 'Harga 1: Early Bird (20 Slot Lifetime)', price: 'Rp 175.000', originalPrice: 'Rp 999.000', savingsText: 'Hemat Rp 824.000 • 20 Slot Perdana', promoSlots: 20, period: '/ sekali bayar (Lifetime)' },
        { duration: '1month', days: 30, label: 'Harga 2: Reguler (Setelah 20 Slot)', price: 'Rp 175.000', originalPrice: 'Rp 499.000', savingsText: 'Harga Reguler Setelah 20 Slot', period: '/ bulan' },
    ],
    EA_MAKER: [
        { duration: 'lifetime', days: 0, label: 'Harga 1: Early Bird (20 Slot Lifetime)', price: 'Rp 175.000', originalPrice: 'Rp 999.000', savingsText: 'Hemat Rp 824.000 • 20 Slot Perdana', promoSlots: 20, period: '/ sekali bayar (Lifetime)' },
        { duration: '1month', days: 30, label: 'Harga 2: Reguler (Setelah 20 Slot)', price: 'Rp 175.000', originalPrice: 'Rp 499.000', savingsText: 'Harga Reguler Setelah 20 Slot', period: '/ bulan' },
    ],
};

function PlanIcon({ planId }: { planId: string }) {
    switch (planId) {
        case 'ALL_BUNDLE_24H':
            return <CrownIcon size="lg" className="text-rose-600" />;
        case 'MAKER_BUNDLE':
            return (
                <div className="flex items-center -space-x-1">
                    <IndicatorMakerIcon size="md" />
                    <EaMakerIcon size="md" />
                </div>
            );
        case 'INDICATOR_MAKER':
            return <IndicatorMakerIcon size="lg" className="text-emerald-600" />;
        case 'EA_MAKER':
            return <EaMakerIcon size="lg" className="text-blue-600" />;
        case 'BASIC':
            return <SparklesIcon size="lg" className="text-slate-600" />;
        case 'PRO':
            return <BoltIcon size="lg" className="text-blue-600" />;
        case 'VVIP':
            return <CrownIcon size="lg" className="text-amber-500" />;
        case 'TELEBOT_MONTHLY':
            return <RobotIcon size="lg" className="text-emerald-600" />;
        case 'TELEBOT_LIFETIME':
            return <GemIcon size="lg" className="text-amber-500" />;
        case 'FIBO_KYOKO':
            return <TrendUpIcon size="lg" className="text-indigo-600" />;
        case 'ARRA_CRONOS':
            return <BoltIcon size="lg" className="text-cyan-400" />;
        case 'EA_PICA_GOLD':
            return <RobotIcon size="lg" className="text-amber-500" />;
        case 'HERMES_MENTOR':
            return <SparklesIcon size="lg" className="text-amber-500" />;
        default:
            return <SparklesIcon size="lg" className="text-blue-600" />;
    }
}

const PRICING_PLANS = [
    {
        id: 'ALL_BUNDLE_24H',
        name: 'All-Access Titanium Bundle (Promo 24 Jam → Lifetime)',
        description: 'Penawaran terbatas hanya 24 jam! Sekali bayar Rp 99.000 untuk akses LIFETIME SELAMANYA ke 10 produk & tools unggulan website ARRA 7 / PICA (tidak termasuk EA PICA Neural Gold & Crypto Hunter).',
        theme: 'slate',
        features: [
            { text: 'PICA Neural Lab & Analisa Market AI (Lifetime Unlimited)', included: true, highlight: true },
            { text: 'PICA Indicator Maker (100 Modul PineScript & MT5)', included: true, highlight: true },
            { text: 'PICA EA Maker MT5 (100 Modul + Backtest Engine)', included: true, highlight: true },
            { text: 'ARRA Cronos Forecast & ARRA GROK 6-Agent Terminal', included: true, highlight: true },
            { text: 'DOM ARRA & Whale Radar + Analisa Saham IDX', included: true, highlight: true },
            { text: 'Kursus Digital Fibo Kyoko (3 Video HD + MT5 + TV)', included: true, highlight: false },
            { text: 'HERMES AI Mentor 24/7, Trade Doctor & Bonus TELEBOT', included: true, highlight: false },
            { text: 'EA PICA Neural Gold & Crypto Hunter (Dijual Terpisah)', included: false, highlight: false },
        ],
        cta: 'Ambil Bundle Lifetime (Rp 99.000)',
        popular: true,
    },
    {
        id: 'BASIC',
        name: 'Basic',
        description: 'Untuk trader pemula yang ingin mencoba platform PICA AI.',
        theme: 'slate',
        features: [
            { text: '1x Analisa per Hari', included: true, highlight: true },
            { text: 'Hanya Pair XAUUSD', included: true, highlight: true },
            { text: 'Timeframe M5 dan M15', included: true, highlight: false },
            { text: 'Akses Gold Only', included: true, highlight: false },
            { text: 'DOM ARRA - Trial Terbatas', included: true, highlight: false },
            { text: 'PICA Neural Lab Demo Simulation', included: true, highlight: true },
            { text: 'Analisa Saham IDX', included: false, highlight: false },
            { text: 'Semua Timeframe (M1 - D1)', included: false, highlight: false },
        ],
        cta: 'Mulai Gratis',
        popular: false,
    },
    {
        id: 'PRO',
        name: 'Pro',
        description: 'Untuk trader aktif yang serius meningkatkan profit harian dengan AI.',
        theme: 'blue',
        features: [
            { text: '25x Analisa Forex per hari', included: true, highlight: false },
            { text: '25x Analisa Saham IDX per hari', included: true, highlight: false },
            { text: 'Semua Timeframe (M1 - D1)', included: true, highlight: false },
            { text: 'Akses Semua Pairs + Crypto', included: true, highlight: false },
            { text: 'DOM ARRA - UNLIMITED', included: true, highlight: true },
            { text: 'PICA Neural Lab (Akses Prediksi Gold)', included: true, highlight: true },
            { text: 'AI Neural Ensemble (90%+ Accuracy)', included: true, highlight: true },
            { text: 'Analisis Market Real-time', included: true, highlight: false },
        ],
        cta: 'Upgrade ke Pro',
        popular: true,
    },
    {
        id: 'VVIP',
        name: 'VVIP',
        description: 'Untuk trader profesional & institusi tanpa batas analisa kuantitatif.',
        theme: 'amber',
        features: [
            { text: 'UNLIMITED Analisa Forex', included: true, highlight: false },
            { text: 'UNLIMITED Analisa Saham IDX', included: true, highlight: false },
            { text: 'Semua Timeframe (M1 - D1)', included: true, highlight: false },
            { text: 'Akses Semua Pairs + Crypto + Indices', included: true, highlight: false },
            { text: 'DOM ARRA - UNLIMITED', included: true, highlight: true },
            { text: 'PICA Neural Lab UNLIMITED Real-time', included: true, highlight: true },
            { text: 'Multi-Timeframe Neural Confluence (M15-D1)', included: true, highlight: true },
            { text: 'Akses Penuh Seluruh Fitur Platform', included: true, highlight: true },
        ],
        cta: 'Daftar VVIP',
        popular: false,
    },
    {
        id: 'TELEBOT_MONTHLY',
        name: 'TELEBOT 1 Bulan',
        description: 'Private AI execution desk untuk trader yang ingin langsung signal Telegram premium PICA dengan live status, bonus akun PRO website 1 bulan, dan video Edukasi Sniper Entry.',
        theme: 'emerald',
        features: [
            { text: 'Akses TELEBOT khusus member approved 1 bulan', included: true, highlight: true },
            { text: 'Bonus akun PRO website 1 bulan', included: true, highlight: true },
            { text: 'Bonus video eksklusif: Edukasi Sniper Entry', included: true, highlight: true },
            { text: 'Menu Signal semua pair dan timeframe', included: true, highlight: false },
            { text: 'Menu Hasil + Live Status signal', included: true, highlight: false },
            { text: 'Format signal profesional: NOW / LIMIT / STOP', included: true, highlight: true },
            { text: 'Approval by username Telegram', included: true, highlight: false },
            { text: 'Fokus penuh ke signal, tanpa chat bebas', included: true, highlight: false },
        ],
        cta: 'Ambil TELEBOT 1 Bulan',
        popular: false,
    },
    {
        id: 'TELEBOT_LIFETIME',
        name: 'TELEBOT Lifetime',
        description: 'Promo eksklusif sekali bayar untuk 100 orang tercepat. Akses TELEBOT lifetime, bonus akun PRO website 1 bulan, dan bonus video Edukasi Sniper Entry.',
        theme: 'amber',
        features: [
            { text: 'Akses TELEBOT lifetime selamanya', included: true, highlight: true },
            { text: 'Bonus akun PRO website 1 bulan', included: true, highlight: true },
            { text: 'Bonus video eksklusif: Edukasi Sniper Entry', included: true, highlight: true },
            { text: 'Signal multi-market + live monitoring', included: true, highlight: false },
            { text: 'Menu Hasil untuk progress TP / SL', included: true, highlight: false },
            { text: 'Format signal profesional: NOW / LIMIT / STOP', included: true, highlight: true },
            { text: 'Hanya 100 slot lifetime, rebutan tercepat', included: true, highlight: true },
            { text: 'Approval by username Telegram', included: true, highlight: false },
        ],
        cta: 'Ambil TELEBOT Lifetime',
        popular: false,
    },
        {
        id: 'MAKER_BUNDLE',
        name: 'PICA Quant Builder Bundle (Indicator & EA Maker 2-in-1)',
        description: 'Paket komplit 2-in-1: PICA Indicator Maker (100 Formula TradingView & MT5) + PICA EA Maker MT5 (100 Modul + Backtest Engine). 1 Passkey membuka akses kedua tool selamanya!',
        theme: 'emerald',
        features: [
            { text: 'PICA Indicator Maker: 100 Modul Formula Institusi (PineScript v5 & MT5)', included: true, highlight: true },
            { text: 'PICA EA Maker: 100 Modul Robot MT5 + Backtest Winrate Simulator', included: true, highlight: true },
            { text: '1 Passkey Resmi Mengaktifkan KEDUA Generator Sekaligus', included: true, highlight: true },
            { text: 'Akses Early Bird 20 Orang Pertama: Sekali Bayar Rp 175.000 (Lifetime Selamanya)', included: true, highlight: true },
            { text: 'Setelah 20 Slot Terisi: Harga Kembali Normal Rp 175.000 / Bulan', included: true, highlight: false },
            { text: 'Formula SMC, Order Flow, Volatilitas, Killzone & Algoritma HFT/Scalping', included: true, highlight: true },
            { text: 'Zero-Repaint Guarantee & Multi-Pair Auto Normalizer', included: true, highlight: false },
            { text: 'Download File Bersih (.pine & .mq5) Siap Pasang di Chart & MetaTrader', included: true, highlight: false },
        ],
        cta: 'Ambil Paket 2-in-1 (Rp 175.000)',
        popular: true,
    },
    {
        id: 'EA_MAKER',
        name: 'PICA EA Maker (MetaTrader 5 Expert Advisor)',
        description: 'Rakit Robot Trading (EA) MT5 Anda sendiri dengan 100 modul institusi terverifikasi. Dilengkapi mesin Live Backtest Telemetry, proteksi spread ketat, dynamic ATR SL/TP, dan Trailing Stop otomatis.',
        theme: 'blue',
        features: [
            { text: '100 Modul Standar Institusi EA MT5 (SMC, Order Flow, Volatilitas)', included: true, highlight: true },
            { text: 'Mesin Live Backtest Simulator (Winrate, DD & Equity Growth)', included: true, highlight: true },
            { text: 'Multi-Pair Auto Normalizer (XAUUSD, EURUSD, GBPUSD, Crypto)', included: true, highlight: true },
            { text: 'Proteksi Risiko Bawaan (Auto Break-Even & Trailing Stop)', included: true, highlight: true },
            { text: 'Early Bird Eksklusif 20 Slot: Sekali Bayar Rp 175.000 Lifetime', included: true, highlight: true },
            { text: 'Setelah 20 Slot Habis: Harga Reguler Rp 175.000 / Bulan', included: true, highlight: false },
            { text: 'Export File Bersih (.mq5) Siap Compile 0 Error di MetaEditor MT5', included: true, highlight: false },
            { text: 'Terintegrasi Paket Bundle 2-in-1 dengan Indicator Maker', included: true, highlight: true },
        ],
        cta: 'Rakit EA MT5 (Rp 175.000)',
        popular: false,
    },
    {
        id: 'INDICATOR_MAKER',
        name: 'PICA Indicator Maker (TradingView & MT5)',
        description: 'Rakit indikator Buy/Sell kustom TradingView v5 (.pine) atau MT5 (.mq5) dengan 100 formula standar institusi dunia (SMC, Order Flow, Volatilitas, & Killzones). Zero-Repaint & Siap Pasang di Chart.',
        theme: 'emerald',
        features: [
            { text: '100 Modul Standar Institusi (SMC, Order Flow, Killzone)', included: true, highlight: true },
            { text: 'Pilih Single Output: Pine Script v5 ATAU MT5 (.mq5)', included: true, highlight: true },
            { text: 'Zero-Repaint Guarantee (Formula Barindex Fix & Candle Closed)', included: true, highlight: true },
            { text: 'Proteksi Anti-Abuse (Jeda 1 Jam & Max 5x Generate / Hari)', included: true, highlight: true },
            { text: 'Early Bird Eksklusif 20 Slot: Sekali Bayar Rp 175.000 Lifetime', included: true, highlight: true },
            { text: 'Setelah 20 Slot Habis: Harga Tetap Rp 175.000 / Bulan', included: true, highlight: false },
            { text: 'Formula Diagram Mockup Visual & Card Lengkap', included: true, highlight: false },
            { text: 'Export File Bersih Tanpa Error & Siap Pasang di Chart', included: true, highlight: false },
        ],
        cta: 'Rakit Indikator (Rp 175.000)',
        popular: false,
    },
{
        id: 'ARRA_CRONOS',
        name: 'ARRA Cronos & ARRA GROK Terminal',
        description: 'Paket komplit AI Quant Forecast Lilin Masa Depan + ARRA GROK 6-Agent Autonomous Terminal (Forex & Gold Futures) + BONUS Resmi Indikator TradingView Pine Script v6.',
        theme: 'cyan',
        features: [
            { text: 'ARRA GROK: 6-Agent Autonomous Terminal (Scanner, Sentry Guard, Sizer, Executor, Logger, Equity)', included: true, highlight: true },
            { text: 'Khusus Forex & Gold Futures (Tanpa Crypto & Tanpa Copytrade)', included: true, highlight: true },
            { text: 'ARRA Cronos AI Quant Engine Lilin Masa Depan & Corridor P10-P90', included: true, highlight: true },
            { text: 'BONUS Source Code Indikator TradingView Pine Script v6', included: true, highlight: true },
            { text: 'Multi-Timeframe Radar (15M, 1H, 4H, 1D)', included: true, highlight: false },
            { text: 'Akses Selamanya (Sekali Bayar Rp 150.000)', included: true, highlight: true },
        ],
        cta: 'Beli Akses ARRA Cronos (Rp 150.000)',
        popular: true,
    },
    {
        id: 'FIBO_KYOKO',
        name: 'Kursus Digital Fibo Kyoko',
        description: 'Paket lengkap 3 video masterclass Fibo Kyoko + File Indikator Auto MT5 (.ex5) + Script TradingView Pine Script v6.',
        theme: 'indigo',
        features: [
            { text: '3 Video Masterclass HD (Basic, Pola Trend, Tarik Garis)', included: true, highlight: true },
            { text: 'File Indikator FIBO KYOKO AUTO MT5 (.ex5)', included: true, highlight: true },
            { text: 'Script TradingView Pine Script v6 Full Akses', included: true, highlight: true },
            { text: 'Bonus Akses PRO PICA Platform (Analisa AI)', included: true, highlight: true },
            { text: 'Akses Selamanya (Sekali Bayar, Tanpa Iuran Bulanan)', included: true, highlight: true },
            { text: 'Panduan Instalasi Lengkap MT5 & TradingView', included: true, highlight: false },
        ],
        cta: 'Beli Kursus Sekarang (Rp 169.000)',
        popular: false,
    },
        {
        id: 'EA_PICA_GOLD',
        name: 'EA PICA Neural Gold M1 & M5',
        description: 'Expert Advisor MT5 berbasis Deep Learning ONNX untuk Gold (XAUUSD). Dual strategy: M1 Scalper agresif (75 trades/hari) & M5 Intraday Presisi (16 trades/hari) + Presets & Panduan.',
        theme: 'amber',
        features: [
            { text: 'File EA MT5 (.ex5) M1 Scalper & M5 Intraday', included: true, highlight: true },
            { text: 'Model AI ONNX Native (PICA_Neural_Gold_M1 & M5.onnx)', included: true, highlight: true },
            { text: '4 Preset File (.set) Siap Pakai (Aggressive & Safe)', included: true, highlight: true },
            { text: 'Halaman Download Terkunci & Key Unlocker Otomatis', included: true, highlight: true },
            { text: 'Panduan Setup MT5, ONNX Model & Algo Trading dari Nol', included: true, highlight: true },
            { text: 'Akses Selamanya (Promo Hari Ini Rp 90.000 Sekali Bayar)', included: true, highlight: true },
        ],
        cta: 'Beli Paket EA (Rp 90.000)',
        popular: true,
    },
    {
        id: 'HERMES_MENTOR',
        name: 'HERMES AI Mentor',
        description: 'AI Private Mentor Trading yang memahami gaya trading, modal, dan tujuanmu. Seperti punya mentor profesional 24/7.',
        theme: 'amber',
        features: [
            { text: 'Personal Trading Coach AI (Unlimited Chat)', included: true, highlight: true },
            { text: 'Deep Market Analysis (SMC, Order Block, FVG)', included: true, highlight: true },
            { text: 'Position Sizing Calculator Built-in', included: true, highlight: true },
            { text: 'Trading Psychology Coach', included: true, highlight: true },
            { text: 'Strategy Builder & Journal Reviewer', included: true, highlight: true },
            { text: 'Akses Lifetime (Sekali Bayar)', included: true, highlight: true },
        ],
        cta: 'Aktifkan HERMES (Rp 49.000)',
        popular: true,
    },
];

export default function PricingPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [isProcessing, setIsProcessing] = useState<string | null>(null);

    const [selectedDuration, setSelectedDuration] = useState<Record<string, string>>({
        PRO: '3months',
        VVIP: '3months',
        MAKER_BUNDLE: 'lifetime',
        INDICATOR_MAKER: 'lifetime',
        EA_MAKER: 'lifetime',
    });

    const [promoSlots, setPromoSlots] = useState<Record<string, Record<string, { used: number; remaining: number; max: number }>> | null>(null);
    const [promoTimeLeft, setPromoTimeLeft] = useState<{ hours: string; minutes: string; seconds: string }>({
        hours: '23',
        minutes: '59',
        seconds: '59',
    });

    useEffect(() => {
        const storageKey = 'pica_bundle_99k_promo_end_v1';
        let endTime = 0;
        try {
            const saved = localStorage.getItem(storageKey);
            const parsed = saved ? Number(saved) : 0;
            if (parsed > Date.now()) {
                endTime = parsed;
            } else {
                endTime = Date.now() + 24 * 60 * 60 * 1000;
                localStorage.setItem(storageKey, String(endTime));
            }
        } catch {
            endTime = Date.now() + 24 * 60 * 60 * 1000;
        }

        const updateTimer = () => {
            let diff = endTime - Date.now();
            if (diff <= 0) {
                endTime = Date.now() + 24 * 60 * 60 * 1000;
                try {
                    localStorage.setItem(storageKey, String(endTime));
                } catch {}
                diff = 24 * 60 * 60 * 1000;
            }
            const totalSec = Math.floor(diff / 1000);
            const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
            const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
            const s = String(totalSec % 60).padStart(2, '0');
            setPromoTimeLeft({ hours: h, minutes: m, seconds: s });
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        fetch('/api/pricing/slots')
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    setPromoSlots(data.slots);
                }
            })
            .catch(err => console.error('Failed to fetch promo slots', err));
    }, []);

    const handleSubscribe = async (planId: string, durationOverride?: string) => {
        if (planId === 'BASIC') {
            router.push('/analisa-market');
            return;
        }

        const catalogPlanId =
            planId === 'TELEBOT_MONTHLY' || planId === 'TELEBOT_LIFETIME'
                ? 'TELEBOT'
                : planId;
        const duration =
            durationOverride ||
            (planId === 'TELEBOT_MONTHLY'
                ? '1month'
                : selectedDuration[planId] || (
                    planId === 'ALL_BUNDLE_24H' || planId === 'TELEBOT_LIFETIME' || planId === 'FIBO_KYOKO' || planId === 'ALL_ACCESS' || planId === 'ARRA_CRONOS' || planId === 'HERMES_MENTOR' || planId === 'EA_PICA_GOLD' || planId === 'INDICATOR_MAKER' || planId === 'MAKER_BUNDLE' || planId === 'EA_MAKER'
                        ? 'lifetime'
                        : '1month'
                ));
        setIsProcessing(planId);
        const durationOption = DURATION_OPTIONS[catalogPlanId]?.find(d => d.duration === duration);
        const days = durationOption?.days ?? (duration === 'lifetime' ? 0 : 30);

        router.push(`/payment/transfer?plan=${catalogPlanId}&duration=${duration}&days=${days}`);
    };

    const getPlanPricing = (planId: string) => {
        if (planId === 'BASIC') {
            return { price: 'Gratis', originalPrice: null, period: '', badge: null };
        }

        const catalogPlanId =
            planId === 'TELEBOT_MONTHLY' || planId === 'TELEBOT_LIFETIME'
                ? 'TELEBOT'
                : planId;
        const duration =
            planId === 'TELEBOT_MONTHLY'
                ? '1month'
                : selectedDuration[planId] || (
                    planId === 'ALL_BUNDLE_24H' || planId === 'TELEBOT_LIFETIME' || planId === 'FIBO_KYOKO' || planId === 'ALL_ACCESS' || planId === 'ARRA_CRONOS' || planId === 'HERMES_MENTOR' || planId === 'EA_PICA_GOLD' || planId === 'INDICATOR_MAKER' || planId === 'MAKER_BUNDLE' || planId === 'EA_MAKER'
                        ? 'lifetime'
                        : '1month'
                );
        const option = DURATION_OPTIONS[catalogPlanId]?.find(d => d.duration === duration);

        if (!option) {
            return { price: 'Rp 99.000', originalPrice: 'Rp 149.000', period: '/ bulan', badge: null };
        }

        let badge = null;
        if (option.promoSlots && promoSlots) {
            const slotInfo = promoSlots[catalogPlanId]?.[duration];
            if (slotInfo) {
                if (slotInfo.remaining <= 0) {
                    badge = 'SLOT HABIS';
                }
            }
        }

        return {
            price: option.price,
            originalPrice: option.originalPrice,
            period: option.period || '',
            badge,
            savingsText: option.savingsText,
        };
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 pt-32 pb-20 font-sans">
            {/* Header / Hero */}
            <header className="text-center px-4 max-w-4xl mx-auto mb-14 md:mb-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 font-semibold text-sm mb-5 border border-blue-200">
                        <SparklesIcon size="sm" className="text-blue-600" />
                        PICA Neural Platform • Promo Spesial
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-5 leading-tight">
                        Pilih Paket Trading <br className="hidden md:block" /> Sesuai <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">Gaya Anda</span>
                    </h1>
                    <p className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
                        Mulai dari yang gratis hingga fitur tak terbatas untuk akun profesional. Tingkatkan Win Rate Anda dengan dukungan PICA Neural Lab &amp; Bi-LSTM Deep Learning.
                    </p>
                </motion.div>
            </header>

            {/* Pricing Section */}
            <section className="px-4 max-w-5xl mx-auto mb-24 flex flex-col gap-10">
                {/* Apple Card Titanium Inspired — All-Product Lifetime Bundle (24H Promo Window) */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="relative rounded-[34px] p-[1.5px] bg-gradient-to-b from-white via-[#D2D2D7] to-[#AEAEB2]/70 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.16)]"
                >
                    <div className="relative overflow-hidden rounded-[32.5px] bg-gradient-to-br from-[#FFFFFF] via-[#F5F5F7] to-[#E8E8ED] text-[#1D1D1F] p-6 sm:p-10 md:p-12">
                        {/* Subtle Apple Card Spectrum Refraction & Metallic Sheen */}
                        <div className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-gradient-to-tr from-rose-300/25 via-amber-200/25 to-sky-300/25 blur-3xl" />
                        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-gradient-to-tr from-emerald-200/20 via-cyan-200/20 to-indigo-200/20 blur-3xl" />
                        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.75)_0%,rgba(255,255,255,0)_42%,rgba(255,255,255,0.35)_100%)]" />

                        <div className="relative z-10">
                            {/* Top Titanium Header: Metallic Chip + Wordmark + 24H Promo Timer */}
                            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-7 border-b border-black/[0.07]">
                                <div className="flex items-center gap-3.5">
                                    {/* Minimalist Brushed Titanium Chip */}
                                    <div className="w-11 h-8 rounded-lg bg-gradient-to-br from-[#E5E5EA] via-[#D1D1D6] to-[#AEAEB2] border border-black/10 shadow-inner flex items-center justify-center relative overflow-hidden">
                                        <div className="w-full h-[1px] bg-black/15 absolute top-1/2 -translate-y-1/2" />
                                        <div className="h-full w-[1px] bg-black/15 absolute left-1/3" />
                                        <div className="h-full w-[1px] bg-black/15 absolute right-1/3" />
                                        <div className="w-3.5 h-3 rounded-[3px] border border-black/20 bg-white/40 z-10" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-semibold tracking-tight text-[#1D1D1F]">ARRA 7 Card</span>
                                            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] px-2 py-0.5 rounded-full bg-black/[0.06] text-[#424245]">
                                                Titanium All-Access
                                            </span>
                                        </div>
                                        <p className="text-xs text-[#6E6E73] mt-0.5">
                                            Penawaran 24 Jam • Akses Lifetime Selamanya
                                        </p>
                                    </div>
                                </div>

                                {/* Live 24-Hour Offer Window Pill */}
                                <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#1D1D1F] text-white shadow-sm">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    <span className="text-[11px] font-medium text-white/75 tracking-wide uppercase">
                                        Promo 24 Jam
                                    </span>
                                    <span className="font-mono text-xs font-semibold tracking-wider text-white">
                                        {promoTimeLeft.hours}:{promoTimeLeft.minutes}:{promoTimeLeft.seconds}
                                    </span>
                                </div>
                            </div>

                            {/* Hero Copy (SF Pro Apple Aesthetic) */}
                            <div className="max-w-3xl mb-8">
                                <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-[#1D1D1F] mb-3.5">
                                    Satu kartu. 10 produk unggulan.
                                    <span className="block text-[#6E6E73] font-medium">
                                        Rp 99.000 untuk akses Lifetime.
                                    </span>
                                </h2>
                                <p className="text-sm sm:text-base text-[#424245] leading-relaxed">
                                    Kesempatan bundling <strong>hanya 24 jam</strong>. Cukup sekali bayar <strong>Rp 99.000</strong>, Anda langsung memiliki 1 kunci lisensi untuk mengakses <strong>10 produk &amp; desk premium website selamanya (Lifetime)</strong> tanpa iuran bulanan <span className="text-[#6E6E73]">(tidak termasuk EA PICA Neural Gold &amp; Crypto Hunter)</span>.
                                </p>
                            </div>

                            {/* Apple Wallet-Style Bento Grid of Included Products */}
                            <div className="mb-8">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6E6E73] mb-3.5">
                                    Isi Paket Yang Langsung Aktif Selamanya (10 Produk &amp; Desk)
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                    {[
                                        { title: 'PICA Neural Lab', desc: 'Riset & evaluasi XAUUSD Bi-LSTM' },
                                        { title: 'Analisa Market & Saham IDX', desc: 'Forex, Gold, Crypto & Saham Unlimited' },
                                        { title: 'PICA Indicator Maker', desc: '100 Modul PineScript v5 & MT5' },
                                        { title: 'PICA EA Maker MT5', desc: '100 Modul Robot + Backtest Engine' },
                                        { title: 'ARRA Cronos Forecast', desc: 'Quant Forecast Engine Multi-Market' },
                                        { title: 'ARRA GROK Terminal', desc: '6-Agent Autonomous Desk' },
                                        { title: 'DOM ARRA & Whale Radar', desc: 'Order Flow & Volume Profile Heatmap' },
                                        { title: 'Kursus Digital Fibo Kyoko', desc: '3 Video HD + MT5 .ex5 + TV Script' },
                                        { title: 'HERMES AI Mentor 24/7', desc: 'Private Trading Coach & Sizing' },
                                        { title: 'Trade Doctor & Sentiment', desc: 'Audit Jurnal, Sniffer & Bonus TELEBOT' },
                                    ].map((item) => (
                                        <div
                                            key={item.title}
                                            className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white/75 backdrop-blur-md border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.025)]"
                                        >
                                            <span className="w-5 h-5 rounded-full bg-[#1D1D1F] text-white flex items-center justify-center shrink-0 mt-0.5">
                                                <CheckIcon size="xs" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-xs font-semibold text-[#1D1D1F] leading-snug">{item.title}</p>
                                                <p className="text-[11px] text-[#6E6E73] leading-snug mt-0.5">{item.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-[11px] text-[#6E6E73] mt-3">
                                    * Tidak termasuk: <strong>EA PICA Neural Gold</strong> &amp; <strong>Crypto Hunter</strong> (tersedia pada paket terpisah).
                                </p>
                            </div>

                            {/* Bottom Price & Apple-Style Action Bar */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-black/[0.07]">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                        <span className="text-sm text-[#86868B] line-through font-medium">Rp 1.999.000</span>
                                        <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-black/[0.07] text-[#1D1D1F]">
                                            Hemat 95% • Lifetime Selamanya
                                        </span>
                                    </div>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#1D1D1F]">
                                            Rp 99.000
                                        </span>
                                        <span className="text-sm font-medium text-[#6E6E73]">
                                            / sekali bayar (Lifetime)
                                        </span>
                                    </div>
                                    <p className="text-xs text-[#6E6E73] mt-1">
                                        Promo harga Rp 99.000 hanya berlaku 24 jam — akses aktif selamanya tanpa perpanjangan.
                                    </p>
                                </div>

                                <div className="w-full sm:w-auto flex flex-col items-stretch sm:items-end">
                                    <button
                                        onClick={() => handleSubscribe('ALL_BUNDLE_24H', 'lifetime')}
                                        disabled={isProcessing === 'ALL_BUNDLE_24H'}
                                        className="w-full sm:w-auto px-8 py-4 rounded-full font-semibold text-sm sm:text-base text-white bg-[#1D1D1F] hover:bg-black shadow-[0_10px_25px_-8px_rgba(0,0,0,0.35)] transition-all transform active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2.5"
                                    >
                                        <span>Ambil All Produk Lifetime — Rp 99.000</span>
                                        <span className="text-lg leading-none">&rarr;</span>
                                    </button>
                                    <p className="text-[11px] text-center sm:text-right text-[#6E6E73] mt-2.5">
                                        Transfer BCA <strong className="text-[#1D1D1F] font-semibold">1392698188</strong> a.n. Arland Pratama Muldiawan
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Spotlight Flash Sale 2 Hari Card (All-Access Lifetime) */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="relative overflow-hidden rounded-3xl p-1 bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 shadow-2xl"
                >
                    <div className="bg-white rounded-[22px] p-6 sm:p-10">
                        {/* Top Badge */}
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-white font-extrabold text-xs shadow-md uppercase tracking-wider">
                                <span className="animate-pulse">🔥</span>
                                <span>PENGUMUMAN RESMI: FLASH SALE DIPERPANJANG 2 HARI!</span>
                            </div>
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                                <span>⏰</span>
                                <span>Diperpanjang 48 Jam • Kuota Terbatas</span>
                            </div>
                        </div>

                        {/* Title & Description */}
                        <div className="mb-8">
                            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
                                1 Harga Lifetime untuk <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-600 via-rose-600 to-indigo-600">4 PRODUK INTI PLATFORM</span>
                            </h2>
                            <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
                                Dapatkan akses seumur hidup (Lifetime) ke seluruh 4 produk &amp; fitur unggulan di platform ARRA 7: PICA Neural Lab, Kursus Masterclass Fibo Kyoko, DOM ARRA, dan Analisis Market. Cukup 1 kali bayar, Anda bebas menggunakan seluruh ekosistem tanpa perlu membayar iuran langganan bulanan lagi!
                            </p>
                        </div>

                        {/* Grid Fitur Yang Didapat (4 Produk Inti) */}
                        <div className="mb-8 bg-slate-50/80 rounded-2xl p-5 sm:p-6 border border-slate-200/80">
                            <p className="text-xs font-extrabold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                <span>DAFTAR LENGKAP 4 PRODUK &amp; FITUR YANG DIDAPATKAN:</span>
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 font-bold text-sm">
                                        🧠
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900 text-xs sm:text-sm">1. PICA Neural Lab (Bi-LSTM + SMC)</p>
                                        <p className="text-[11px] text-slate-500">Prediksi XAUUSD real-time AI 3-Layer Bi-LSTM dipadukan dengan Smart Money Concepts (Order Block, Liquidity Sweeps, VWAP, FVG), target SL/TP terukur, &amp; akurasi tinggi di semua timeframe.</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 font-bold text-sm">
                                        🎓
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900 text-xs sm:text-sm">2. Kursus Masterclass Fibo Kyoko</p>
                                        <p className="text-[11px] text-slate-500">3 Video Masterclass HD komplit (Mindset &amp; Dasar, Anatomi Reversal, Praktik Live), File Indikator Auto FIBO KYOKO MT5 (.ex5), dan Script TradingView Pine Script v6 lengkap.</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 font-bold text-sm">
                                        📊
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900 text-xs sm:text-sm">3. DOM ARRA &amp; Whale Radar</p>
                                        <p className="text-[11px] text-slate-500">Depth of Market order book visualizer, Volume Profile, Spoofing Alert, dan pelacak likuiditas instan untuk mendeteksi jejak akumulasi whale serta big bank.</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 font-bold text-sm">
                                        📈
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900 text-xs sm:text-sm">4. Analisis Market Real-time</p>
                                        <p className="text-[11px] text-slate-500">Pemetaan struktur market kuantitatif Forex &amp; Saham, zona Supply &amp; Demand, Support/Resistance harian, dan ringkasan momentum teknikal multi-timeframe.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Pricing Box & CTA */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-2 border-t border-slate-100">
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-slate-400 line-through text-base font-semibold">Rp 1.499.000</span>
                                    <span className="text-xs font-extrabold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
                                        HEMAT Rp 1.374.000 (DISKON 90%)
                                    </span>
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">Rp 125.000</span>
                                    <span className="text-sm font-semibold text-slate-500">/ sekali bayar (Lifetime)</span>
                                </div>
                                <p className="text-xs text-amber-600 font-semibold mt-1">
                                    ⚡ Promo ditutup otomatis setelah 2 hari!
                                </p>
                            </div>

                            <div className="w-full sm:w-auto">
                                <button
                                    onClick={() => handleSubscribe('ALL_ACCESS', 'lifetime')}
                                    disabled={isProcessing === 'ALL_ACCESS'}
                                    className="w-full sm:w-auto px-8 py-4 rounded-2xl font-extrabold text-base text-white bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 hover:opacity-95 shadow-lg shadow-rose-500/25 transition-all transform active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                                >
                                    <span>Ambil Promo Semua Produk (Rp 125.000)</span>
                                    <span className="text-xl">&rarr;</span>
                                </button>
                                <p className="text-[11px] text-center text-slate-500 mt-2">
                                    Bank BCA: <strong>1392698188</strong> a.n. Arland Pratama Muldiawan
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {PRICING_PLANS.map((plan, index) => {
                    const pricing = getPlanPricing(plan.id);
                    const isReversed = index % 2 !== 0;

                    let leftBg = 'bg-slate-50/70';
                    let titleColor = 'text-slate-900';
                    let ctaStyle = 'bg-slate-900 hover:bg-slate-800 text-white';
                    let checkStyle = 'bg-slate-100 text-slate-600';

                    if (plan.theme === 'cyan') {
                        leftBg = 'bg-cyan-50/50';
                        titleColor = 'text-cyan-800';
                        ctaStyle = 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 text-white shadow-md shadow-cyan-500/20';
                        checkStyle = 'bg-cyan-100 text-cyan-800';
                    } else if (plan.theme === 'blue') {
                        leftBg = 'bg-blue-50/50';
                        titleColor = 'text-blue-700';
                        ctaStyle = 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20';
                        checkStyle = 'bg-blue-100 text-blue-700';
                    } else if (plan.theme === 'amber') {
                        leftBg = 'bg-amber-50/50';
                        titleColor = 'text-amber-800';
                        ctaStyle = 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-md shadow-amber-500/20';
                        checkStyle = 'bg-amber-100 text-amber-700';
                    } else if (plan.theme === 'emerald') {
                        leftBg = 'bg-emerald-50/50';
                        titleColor = 'text-emerald-800';
                        ctaStyle = 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20';
                        checkStyle = 'bg-emerald-100 text-emerald-700';
                    }

                    return (
                        <motion.div
                            key={plan.id}
                            id={plan.id === 'TELEBOT_MONTHLY' ? 'telebot-plan' : undefined}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            className={`bg-white rounded-3xl border ${plan.id === 'PRO' ? 'border-blue-400 ring-2 ring-blue-100 shadow-xl' : 'border-slate-200/90 shadow-sm'} overflow-hidden flex flex-col md:flex-row items-stretch ${isReversed ? 'md:flex-row-reverse' : ''}`}
                        >
                            {/* Left Pane (Details & Features) */}
                            <div className={`w-full md:w-3/5 p-8 md:p-12 ${leftBg} flex flex-col justify-center border-b md:border-b-0 ${isReversed ? 'md:border-l' : 'md:border-r'} border-slate-200`}>
                                <div className="flex flex-wrap items-center gap-3 mb-3">
                                    <div className="p-2.5 rounded-2xl bg-white shadow-xs border border-slate-200/80">
                                        <PlanIcon planId={plan.id} />
                                    </div>
                                    <h2 className={`text-2xl md:text-3xl font-extrabold ${titleColor}`}>
                                        {plan.name}
                                    </h2>
                                    {plan.popular && (
                                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-bold uppercase tracking-wider ml-auto">
                                            <StarSolidIcon size="xs" /> Paling Laris
                                        </div>
                                    )}
                                </div>

                                <p className="text-slate-600 leading-relaxed mb-6 text-sm max-w-lg">
                                    {plan.description}
                                </p>

                                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
                                    {plan.features.map((feature, i) => (
                                        <li key={i} className={`flex items-start gap-2.5 text-xs sm:text-sm leading-snug ${feature.included ? 'text-slate-700' : 'text-slate-400 opacity-60'}`}>
                                            {feature.included ? (
                                                <span className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${checkStyle}`}>
                                                    <CheckIcon size="xs" />
                                                </span>
                                            ) : (
                                                <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center bg-slate-100 text-slate-400">
                                                    <XIcon size="xs" />
                                                </span>
                                            )}
                                            <span className={`mt-0.5 ${feature.highlight ? 'font-bold text-slate-900' : ''}`}>
                                                {feature.text}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Right Pane (Pricing & CTA) */}
                            <div className="w-full md:w-2/5 p-8 md:p-12 text-center bg-white flex flex-col justify-center items-center">
                                {DURATION_OPTIONS[plan.id] && DURATION_OPTIONS[plan.id].length > 1 && (
                                    <div className="mb-6 w-full">
                                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">Pilih Durasi</label>
                                        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                                            {DURATION_OPTIONS[plan.id].map((option) => {
                                                const isSelected = selectedDuration[plan.id] === option.duration;
                                                const slotInfo = promoSlots?.[plan.id]?.[option.duration];
                                                const isSoldOut = !!(option.promoSlots && slotInfo && slotInfo.remaining <= 0);

                                                return (
                                                    <button
                                                        key={option.duration}
                                                        onClick={() => setSelectedDuration({ ...selectedDuration, [plan.id]: option.duration })}
                                                        disabled={isSoldOut}
                                                        className={`flex-1 py-1.5 px-1 text-[11px] font-semibold rounded-lg transition-colors cursor-pointer ${isSelected ? 'bg-white text-slate-900 shadow-xs border border-slate-200' : 'text-slate-600 hover:text-slate-900'} ${isSoldOut ? 'opacity-40 cursor-not-allowed' : ''}`}
                                                    >
                                                        {option.label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-col items-center justify-center mb-6">
                                    {pricing.badge && (
                                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${pricing.badge.includes('HABIS') ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                                            {pricing.badge}
                                        </span>
                                    )}

                                    {pricing.originalPrice && (
                                        <div className="flex flex-wrap items-center justify-center gap-2 mb-1.5">
                                            <span className="text-slate-400 line-through text-sm font-medium">{pricing.originalPrice}</span>
                                            {pricing.savingsText && (
                                                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                                    {pricing.savingsText}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    <div className="flex items-baseline justify-center gap-1">
                                        <span className="text-3xl xl:text-4xl font-black tracking-tight text-slate-900">{pricing.price}</span>
                                        {pricing.period && (
                                            <span className="text-slate-500 font-medium text-sm whitespace-nowrap">{pricing.period}</span>
                                        )}
                                    </div>

                                    {(plan.id === 'INDICATOR_MAKER' || plan.id === 'EA_MAKER' || plan.id === 'MAKER_BUNDLE') && (
                                        <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1.5 w-full">
                                            <div className="flex items-center justify-between">
                                                <span className="text-slate-600 font-bold">Harga 1 (20 Slot Perdana):</span>
                                                <span className="font-extrabold text-emerald-700 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-md font-mono text-[11px]">Rp 175.000 Lifetime</span>
                                            </div>
                                            <div className="flex items-center justify-between border-t border-slate-200/80 pt-1.5">
                                                <span className="text-slate-600 font-bold">Harga 2 (Setelah 20 Slot):</span>
                                                <span className="font-extrabold text-blue-700 bg-blue-100 border border-blue-300 px-2 py-0.5 rounded-md font-mono text-[11px]">Rp 175.000 / Bulan</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <button
                                    onClick={() => handleSubscribe(plan.id)}
                                    disabled={isProcessing === plan.id}
                                    className={`w-full py-3.5 rounded-xl font-bold text-base transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${ctaStyle} ${isProcessing === plan.id ? 'opacity-70 cursor-wait' : ''}`}
                                >
                                    {isProcessing === plan.id ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                                            Memproses...
                                        </>
                                    ) : (
                                        <>
                                            {plan.cta}
                                            <span className="ml-1 text-lg">→</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    );
                })}

                <p className="text-center text-slate-500 text-xs mt-2">
                    * Pembayaran melalui Transfer Bank BCA: 1392698188 a.n. Arland Pratama Muldiawan. Konfirmasi instan via Telegram @arra7trader.
                </p>
            </section>

            {/* Bottom Free Section */}
            <section className="px-4 text-center max-w-2xl mx-auto">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Ingin Mencoba Dulu?</h2>
                <p className="text-slate-600 mb-6 text-sm">
                    Anda selalu dapat mencoba akun Basic secara gratis untuk melakukan analisis harian XAUUSD dan simulasi PICA Neural Lab.
                </p>
                <Link href="/xauusd-neural-lab">
                    <button className="px-8 py-3 rounded-full border border-slate-300 text-slate-700 hover:border-slate-400 hover:bg-white font-bold text-sm transition-all shadow-xs cursor-pointer">
                        Mulai dengan Akun Gratis
                    </button>
                </Link>
            </section>
        </div>
    );
}
