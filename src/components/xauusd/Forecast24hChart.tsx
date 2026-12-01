'use client';

import { useEffect, useRef } from 'react';
import {
    CandlestickSeries,
    ColorType,
    createChart,
    LineSeries,
    type IChartApi,
    type ISeriesApi,
    type Time,
    type UTCTimestamp,
} from 'lightweight-charts';

export interface Forecast24hCandle {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
}

export interface Forecast24hPoint {
    time: number;
    median: number;
    lower25: number;
    upper75: number;
    lower10: number;
    upper90: number;
}

interface Forecast24hChartProps {
    candles: Forecast24hCandle[];
    points: Forecast24hPoint[];
    currentPrice: number;
}

function asChartTime(seconds: number): UTCTimestamp {
    return Math.floor(seconds) as UTCTimestamp;
}

export default function Forecast24hChart({ candles, points, currentPrice }: Forecast24hChartProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
    const medianSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
    const innerBandRefs = useRef<{ lower: ISeriesApi<'Line'> | null; upper: ISeriesApi<'Line'> | null }>({ lower: null, upper: null });
    const outerBandRefs = useRef<{ lower: ISeriesApi<'Line'> | null; upper: ISeriesApi<'Line'> | null }>({ lower: null, upper: null });

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const chart = createChart(container, {
            width: container.clientWidth,
            height: 390,
            layout: {
                background: { type: ColorType.Solid, color: '#09111f' },
                textColor: '#94a3b8',
                fontFamily: 'ui-sans-serif, system-ui, -apple-system, sans-serif',
            },
            grid: {
                vertLines: { color: 'rgba(51, 65, 85, 0.28)' },
                horzLines: { color: 'rgba(51, 65, 85, 0.38)' },
            },
            rightPriceScale: { borderColor: 'rgba(100, 116, 139, 0.3)' },
            timeScale: {
                borderColor: 'rgba(100, 116, 139, 0.3)',
                timeVisible: true,
                secondsVisible: false,
                rightOffset: 2,
                barSpacing: 9,
                minBarSpacing: 3,
                tickMarkFormatter: (time: Time) => typeof time === 'number'
                    ? new Date(time * 1000).toLocaleTimeString('id-ID', {
                        timeZone: 'Asia/Jakarta',
                        hour: '2-digit',
                        minute: '2-digit',
                    })
                    : '',
            },
            crosshair: {
                vertLine: { color: 'rgba(34, 211, 238, 0.3)', labelBackgroundColor: '#164e63' },
                horzLine: { color: 'rgba(34, 211, 238, 0.3)', labelBackgroundColor: '#164e63' },
            },
            localization: {
                priceFormatter: (price: number) => `$${price.toFixed(2)}`,
            },
        });

        candleSeriesRef.current = chart.addSeries(CandlestickSeries, {
            upColor: '#34d399',
            downColor: '#fb7185',
            borderUpColor: '#34d399',
            borderDownColor: '#fb7185',
            wickUpColor: '#34d399',
            wickDownColor: '#fb7185',
        });
        medianSeriesRef.current = chart.addSeries(LineSeries, {
            color: '#22d3ee',
            lineWidth: 3,
            pointMarkersVisible: true,
            pointMarkersRadius: 2,
            crosshairMarkerVisible: true,
            lastValueVisible: true,
            priceLineVisible: false,
        });
        innerBandRefs.current = {
            lower: chart.addSeries(LineSeries, {
                color: 'rgba(56, 189, 248, 0.68)', lineWidth: 1, lineStyle: 2,
                crosshairMarkerVisible: false, lastValueVisible: false, priceLineVisible: false,
            }),
            upper: chart.addSeries(LineSeries, {
                color: 'rgba(56, 189, 248, 0.68)', lineWidth: 1, lineStyle: 2,
                crosshairMarkerVisible: false, lastValueVisible: false, priceLineVisible: false,
            }),
        };
        outerBandRefs.current = {
            lower: chart.addSeries(LineSeries, {
                color: 'rgba(148, 163, 184, 0.52)', lineWidth: 1, lineStyle: 3,
                crosshairMarkerVisible: false, lastValueVisible: false, priceLineVisible: false,
            }),
            upper: chart.addSeries(LineSeries, {
                color: 'rgba(148, 163, 184, 0.52)', lineWidth: 1, lineStyle: 3,
                crosshairMarkerVisible: false, lastValueVisible: false, priceLineVisible: false,
            }),
        };

        chartRef.current = chart;
        const resizeObserver = new ResizeObserver((entries) => {
            const width = entries[0]?.contentRect.width;
            if (width) chart.applyOptions({ width });
        });
        resizeObserver.observe(container);

        return () => {
            resizeObserver.disconnect();
            chart.remove();
            chartRef.current = null;
            candleSeriesRef.current = null;
            medianSeriesRef.current = null;
            innerBandRefs.current = { lower: null, upper: null };
            outerBandRefs.current = { lower: null, upper: null };
        };
    }, []);

    useEffect(() => {
        const chart = chartRef.current;
        const candleSeries = candleSeriesRef.current;
        const medianSeries = medianSeriesRef.current;
        if (!chart || !candleSeries || !medianSeries) return;

        const visibleCandles = candles
            .filter((candle) => [candle.time, candle.open, candle.high, candle.low, candle.close].every(Number.isFinite))
            .sort((left, right) => left.time - right.time)
            .filter((candle, index, sorted) => index === 0 || candle.time > sorted[index - 1].time)
            .slice(-30);
        candleSeries.setData(visibleCandles.map((candle) => ({
            time: asChartTime(candle.time),
            open: candle.open,
            high: candle.high,
            low: candle.low,
            close: candle.close,
        })));

        const validPoints = points
            .filter((point) => [point.time, point.median, point.lower25, point.upper75, point.lower10, point.upper90].every(Number.isFinite))
            .sort((left, right) => left.time - right.time)
            .filter((point, index, sorted) => index === 0 || point.time > sorted[index - 1].time);
        const anchoredPoints = validPoints.map((point, index) => index === 0 && Number.isFinite(currentPrice) && currentPrice > 0
            ? { ...point, median: currentPrice, lower25: currentPrice, upper75: currentPrice, lower10: currentPrice, upper90: currentPrice }
            : point);
        const lineData = anchoredPoints.map((point) => ({ time: asChartTime(point.time), value: point.median }));
        medianSeries.setData(lineData);
        innerBandRefs.current.lower?.setData(anchoredPoints.map((point) => ({ time: asChartTime(point.time), value: point.lower25 })));
        innerBandRefs.current.upper?.setData(anchoredPoints.map((point) => ({ time: asChartTime(point.time), value: point.upper75 })));
        outerBandRefs.current.lower?.setData(anchoredPoints.map((point) => ({ time: asChartTime(point.time), value: point.lower10 })));
        outerBandRefs.current.upper?.setData(anchoredPoints.map((point) => ({ time: asChartTime(point.time), value: point.upper90 })));
        chart.timeScale().fitContent();
    }, [candles, points, currentPrice]);

    return <div ref={containerRef} className="h-[320px] w-full sm:h-[390px]" aria-label="Chart XAUUSD dengan candle aktual dan jalur skenario Monte Carlo 24 jam" />;
}
