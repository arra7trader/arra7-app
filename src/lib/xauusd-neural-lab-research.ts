import 'server-only';

export const XAUUSD_NEURAL_LAB_RESEARCH = {
    M5: {
        title: 'M5 · prediksi candle berikutnya',
        target: 'Arah close candle M5 berikutnya. Label UP / DOWN / FLAT memakai ambang spread saat ini dan berikutnya.',
        rows: 'FBS 352.012 candle · JustMarkets 354.431 candle',
        lstmEpoch: 84,
        transformerEpoch: 78,
        baseline: {
            label: 'Tebak kelas terbanyak di train: FLAT',
            fbsAccuracy: 13.81,
            justMarketsAccuracy: 9.49,
            fbsLogLoss: '1,252',
            justMarketsLogLoss: '1,277',
        },
        models: [
            { name: 'LSTM', validationAccuracy: 40.36, validationBalanced: 40.14, validationLogLoss: '1,0551', fbs: 44.53, justMarkets: 46.71, balancedFbs: 35.21, balancedJustMarkets: 34.77, logLossFbs: '0,9917', logLossJustMarkets: '0,9493' },
            { name: 'Transformer', validationAccuracy: 40.09, validationBalanced: 40.44, validationLogLoss: '1,0572', fbs: 44.49, justMarkets: 46.65, balancedFbs: null, balancedJustMarkets: null, logLossFbs: '0,9984', logLossJustMarkets: '0,9648' },
        ],
        selective: { fbs: 49.71, fbsCoverage: 19.66, fbsCount: '12.616', justMarkets: 50.04, justMarketsCoverage: 25.83, justMarketsCount: '16.685', horizon: '5 menit' },
        bestSelective: { fbs: 54.95, fbsCoverage: 3.78, justMarkets: 55.10, justMarketsCoverage: 4.50, horizon: '15 menit' },
    },
    M15: {
        title: 'M15 · prediksi candle berikutnya',
        target: 'Arah close candle M15 berikutnya. Candle M15 dibentuk dari tiga candle M5 lengkap.',
        rows: 'Bar M15 diagregasi dari tiga candle M5 lengkap; grup parsial dibuang.',
        lstmEpoch: 113,
        transformerEpoch: 109,
        baseline: {
            label: 'Tebak kelas terbanyak di train: UP',
            fbsAccuracy: 47.00,
            justMarketsAccuracy: 48.32,
            fbsLogLoss: '1,057',
            justMarketsLogLoss: '1,053',
        },
        models: [
            { name: 'LSTM', validationAccuracy: 43.79, validationBalanced: 35.96, validationLogLoss: '0,9967', fbs: 47.53, justMarkets: 48.76, balancedFbs: 34.14, balancedJustMarkets: 34.31, logLossFbs: '0,9090', logLossJustMarkets: '0,8738' },
            { name: 'Transformer', validationAccuracy: 44.19, validationBalanced: 36.16, validationLogLoss: '0,9986', fbs: 47.98, justMarkets: 49.21, balancedFbs: null, balancedJustMarkets: null, logLossFbs: '0,9223', logLossJustMarkets: '0,8922' },
        ],
        selective: { fbs: 49.48, fbsCoverage: 55.82, fbsCount: '9.444', justMarkets: 49.74, justMarketsCoverage: 65.62, justMarketsCount: '11.389', horizon: '15 menit' },
    },
    '24H': {
        title: 'Arah close tepat 24 jam ke depan',
        holdoutDates: 196,
        holdoutRows: 391,
        epoch7: { accuracy: 43.99, baselineAccuracy: 47.57, logLoss: '0,722', baselineLogLoss: '0,698', balancedAccuracy: 44.54 },
        epoch300: { accuracy: 46.04, baselineAccuracy: 47.57, logLoss: '2,231', baselineLogLoss: '0,698' },
        status: 'Nonaktif',
    },
} as const;

export type XauusdResearchTimeframe = keyof typeof XAUUSD_NEURAL_LAB_RESEARCH;
