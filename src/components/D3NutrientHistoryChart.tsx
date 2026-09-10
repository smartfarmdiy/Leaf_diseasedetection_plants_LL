import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import { 
  FlaskConical, 
  HelpCircle, 
  Sparkles, 
  Settings, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  Calendar
} from 'lucide-react';

interface CropConfig {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  optimal: {
    moisture: { min: number; max: number };
    ph: { min: number; max: number };
    n: { min: number; max: number };
    p: { min: number; max: number };
    k: { min: number; max: number };
    temperature: { min: number; max: number };
  };
}

interface D3NutrientHistoryChartProps {
  cropConfig: CropConfig;
  fieldId: string;
  showToast?: (message: string, type?: 'success' | 'info' | 'warning' | 'error', title?: string) => void;
}

interface HistoricalNPK {
  date: Date;
  dateStr: string;
  n: number;
  p: number;
  k: number;
}

export default function D3NutrientHistoryChart({
  cropConfig,
  fieldId,
  showToast
}: D3NutrientHistoryChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  
  const [timeframe, setTimeframe] = useState<7 | 15 | 30>(30);
  const [dimensions, setDimensions] = useState({ width: 600, height: 350 });
  const [hoveredData, setHoveredData] = useState<HistoricalNPK | null>(null);
  const [selectedNutrient, setSelectedNutrient] = useState<'all' | 'n' | 'p' | 'k'>('all');
  const [curveType, setCurveType] = useState<'monotone' | 'linear' | 'step'>('monotone');

  // 1. Generate 30 days of highly realistic historical soil nutrient data
  const rawHistoryData = useMemo(() => {
    const data: HistoricalNPK[] = [];
    const today = new Date();
    
    const optN = cropConfig.optimal.n;
    const optP = cropConfig.optimal.p;
    const optK = cropConfig.optimal.k;

    // Use fieldId as a seed to vary data slightly between different fields
    const seed = fieldId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const nFactor = 1 + (seed % 10 - 5) * 0.02;
    const pFactor = 1 + (seed % 8 - 4) * 0.03;
    const kFactor = 1 + (seed % 12 - 6) * 0.025;

    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toLocaleDateString('th-TH', { month: 'short', day: 'numeric' });
      
      // Base trend lines with minor cyclical fluctuations and gradual depletion/rebound
      const nBase = (optN.min + (optN.max - optN.min) * 0.6) * nFactor;
      const pBase = (optP.min + (optP.max - optP.min) * 0.55) * pFactor;
      const kBase = (optK.min + (optK.max - optK.min) * 0.7) * kFactor;

      // Simulate a depletion curve over 30 days, with a light organic swing
      const nVal = nBase - (29 - i) * 0.8 + Math.sin(i * 0.4) * 5;
      const pVal = pBase - (29 - i) * 0.15 + Math.cos(i * 0.5) * 1.5;
      const kVal = kBase - (29 - i) * 0.6 + Math.sin(i * 0.3) * 6;

      data.push({
        date,
        dateStr,
        n: Math.round(Math.max(5, nVal)),
        p: Math.round(Math.max(3, pVal)),
        k: Math.round(Math.max(5, kVal))
      });
    }
    return data;
  }, [cropConfig, fieldId]);

  // Filter based on selected timeframe
  const historyData = useMemo(() => {
    return rawHistoryData.slice(rawHistoryData.length - timeframe);
  }, [rawHistoryData, timeframe]);

  // 2. Setup ResizeObserver to update width and height dynamically
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width } = entries[0].contentRect;
      // Maintain proper responsive aspect ratios
      const calculatedHeight = width < 500 ? 280 : 360;
      setDimensions({
        width: Math.max(width, 280),
        height: calculatedHeight
      });
    });

    resizeObserver.observe(containerRef.current);
    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // 3. Render the D3 chart when data, dimensions, or configuration changes
  useEffect(() => {
    if (!svgRef.current || historyData.length === 0) return;

    // Clear previous elements
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { width, height } = dimensions;
    const margin = { top: 30, right: 35, bottom: 45, left: 45 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Create container group
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Define Scales
    const xScale = d3.scaleTime()
      .domain(d3.extent(historyData, (d: HistoricalNPK) => d.date) as [Date, Date])
      .range([0, chartWidth]);

    const allValues = historyData.flatMap(d => [d.n, d.p, d.k]);
    const maxVal = allValues.length > 0 ? Math.max(...allValues) : 100;
    const yMax = maxVal * 1.15;
    const yScale = d3.scaleLinear()
      .domain([0, yMax])
      .range([chartHeight, 0])
      .nice();

    // Define Line Generator Curve Types
    let chosenCurve = d3.curveMonotoneX;
    if (curveType === 'linear') {
      chosenCurve = d3.curveLinear;
    } else if (curveType === 'step') {
      chosenCurve = d3.curveStepAfter;
    }

    // Gridlines helper
    const makeYGridlines = () => d3.axisLeft(yScale).ticks(6);

    // Draw gridlines
    g.append('g')
      .attr('class', 'grid stroke-slate-100 opacity-60')
      .attr('stroke-dasharray', '3,3')
      .call(makeYGridlines()
        .tickSize(-chartWidth)
        .tickFormat(() => '')
      );

    // Custom Styled Axes
    const xAxis = d3.axisBottom(xScale)
      .ticks(timeframe === 7 ? d3.timeDay.every(1) : timeframe === 15 ? d3.timeDay.every(2) : d3.timeDay.every(4))
      .tickFormat((d) => d3.timeFormat('%d %b')(d as Date));

    const yAxis = d3.axisLeft(yScale)
      .ticks(6)
      .tickFormat(d => `${d}`);

    // Append X Axis
    g.append('g')
      .attr('transform', `translate(0, ${chartHeight})`)
      .call(xAxis)
      .attr('font-family', 'Inter, system-ui, sans-serif')
      .attr('font-size', '10px')
      .attr('font-weight', '500')
      .attr('color', '#64748b')
      .selectAll('.tick text')
      .attr('transform', 'rotate(-10)')
      .attr('text-anchor', 'end')
      .attr('dx', '-0.2em')
      .attr('dy', '0.6em');

    // Append Y Axis
    g.append('g')
      .call(yAxis)
      .attr('font-family', 'Inter, system-ui, sans-serif')
      .attr('font-size', '10px')
      .attr('font-weight', '500')
      .attr('color', '#64748b');

    // Remove axis outline lines for clean modern look
    g.selectAll('.domain').remove();
    g.selectAll('.tick line').attr('stroke', '#e2e8f0');

    // Threshold guidelines / shaded zones helper
    const drawThresholdZone = (nutrientKey: 'n' | 'p' | 'k', strokeColor: string, label: string) => {
      const opt = cropConfig.optimal[nutrientKey];
      const minVal = opt.min;
      const maxVal = opt.max;

      // Draw horizontal dashed line for minimal requirement
      g.append('line')
        .attr('x1', 0)
        .attr('y1', yScale(minVal))
        .attr('x2', chartWidth)
        .attr('y2', yScale(minVal))
        .attr('stroke', strokeColor)
        .attr('stroke-width', 1.2)
        .attr('stroke-dasharray', '5,5')
        .attr('opacity', 0.45);

      // Label
      g.append('text')
        .attr('x', chartWidth - 5)
        .attr('y', yScale(minVal) - 4)
        .attr('text-anchor', 'end')
        .attr('fill', strokeColor)
        .attr('font-size', '8px')
        .attr('font-weight', '700')
        .attr('opacity', 0.7)
        .text(`${label} Min: ${minVal}`);
    };

    // Draw thresholds only when specific or all are chosen
    if (selectedNutrient === 'n' || selectedNutrient === 'all') {
      drawThresholdZone('n', '#3b82f6', 'N');
    }
    if (selectedNutrient === 'p' || selectedNutrient === 'all') {
      drawThresholdZone('p', '#eab308', 'P');
    }
    if (selectedNutrient === 'k' || selectedNutrient === 'all') {
      drawThresholdZone('k', '#d946ef', 'K');
    }

    // Line definitions
    const lineN = d3.line<HistoricalNPK>()
      .x(d => xScale(d.date))
      .y(d => yScale(d.n))
      .curve(chosenCurve);

    const lineP = d3.line<HistoricalNPK>()
      .x(d => xScale(d.date))
      .y(d => yScale(d.p))
      .curve(chosenCurve);

    const lineK = d3.line<HistoricalNPK>()
      .x(d => xScale(d.date))
      .y(d => yScale(d.k))
      .curve(chosenCurve);

    // Draw lines with custom glow and gradients
    const drawNutrientPath = (
      lineGenerator: d3.Line<HistoricalNPK>,
      color: string,
      id: string,
      active: boolean
    ) => {
      if (!active) return;

      // Main line path
      g.append('path')
        .datum(historyData)
        .attr('fill', 'none')
        .attr('stroke', color)
        .attr('stroke-width', 3)
        .attr('stroke-linecap', 'round')
        .attr('stroke-linejoin', 'round')
        .attr('d', lineGenerator)
        .attr('class', 'transition-all duration-300')
        .attr('filter', `drop-shadow(0px 3px 6px ${color}20)`);

      // Hover dots / normal dots for small intervals
      if (timeframe <= 15) {
        g.selectAll(`.dot-${id}`)
          .data(historyData)
          .enter()
          .append('circle')
          .attr('cx', d => xScale((d as HistoricalNPK).date))
          .attr('cy', d => {
            const dp = d as HistoricalNPK;
            if (id === 'n') return yScale(dp.n);
            if (id === 'p') return yScale(dp.p);
            return yScale(dp.k);
          })
          .attr('r', 4)
          .attr('fill', '#ffffff')
          .attr('stroke', color)
          .attr('stroke-width', 2);
      }
    };

    drawNutrientPath(lineN, '#3b82f6', 'n', selectedNutrient === 'all' || selectedNutrient === 'n');
    drawNutrientPath(lineP, '#eab308', 'p', selectedNutrient === 'all' || selectedNutrient === 'p');
    drawNutrientPath(lineK, '#d946ef', 'k', selectedNutrient === 'all' || selectedNutrient === 'k');

    // 4. Interactive Vertical Guide Overlay
    const verticalGuide = g.append('line')
      .attr('y1', 0)
      .attr('y2', chartHeight)
      .attr('stroke', '#64748b')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3')
      .style('opacity', 0);

    const hoverNTarget = g.append('circle').attr('r', 6).attr('fill', '#3b82f6').attr('stroke', '#ffffff').attr('stroke-width', 2).style('opacity', 0);
    const hoverPTarget = g.append('circle').attr('r', 6).attr('fill', '#eab308').attr('stroke', '#ffffff').attr('stroke-width', 2).style('opacity', 0);
    const hoverKTarget = g.append('circle').attr('r', 6).attr('fill', '#d946ef').attr('stroke', '#ffffff').attr('stroke-width', 2).style('opacity', 0);

    // Capture hover coordinate using D3's bisect mechanism
    const bisectDate = d3.bisector<HistoricalNPK, Date>(d => d.date).left;

    // Invisible rect to capture mouse movements
    g.append('rect')
      .attr('width', chartWidth)
      .attr('height', chartHeight)
      .attr('fill', 'transparent')
      .on('mousemove', (event) => {
        const [mouseX] = d3.pointer(event);
        const mouseDate = xScale.invert(mouseX);
        const index = bisectDate(historyData, mouseDate, 1);
        const d0 = historyData[index - 1];
        const d1 = historyData[index];
        if (!d0) return;
        const d = !d1 || (mouseDate.getTime() - d0.date.getTime() < d1.date.getTime() - mouseDate.getTime()) ? d0 : d1;

        setHoveredData(d);

        // Position indicators
        const cx = xScale(d.date);
        verticalGuide.attr('x1', cx).attr('x2', cx).style('opacity', 1);

        if (selectedNutrient === 'all' || selectedNutrient === 'n') {
          hoverNTarget.attr('cx', cx).attr('cy', yScale(d.n)).style('opacity', 1);
        } else {
          hoverNTarget.style('opacity', 0);
        }

        if (selectedNutrient === 'all' || selectedNutrient === 'p') {
          hoverPTarget.attr('cx', cx).attr('cy', yScale(d.p)).style('opacity', 1);
        } else {
          hoverPTarget.style('opacity', 0);
        }

        if (selectedNutrient === 'all' || selectedNutrient === 'k') {
          hoverKTarget.attr('cx', cx).attr('cy', yScale(d.k)).style('opacity', 1);
        } else {
          hoverKTarget.style('opacity', 0);
        }
      })
      .on('mouseleave', () => {
        setHoveredData(null);
        verticalGuide.style('opacity', 0);
        hoverNTarget.style('opacity', 0);
        hoverPTarget.style('opacity', 0);
        hoverKTarget.style('opacity', 0);
      });

  }, [historyData, dimensions, selectedNutrient, curveType, cropConfig]);

  // Statistics calculation
  const trendAnalysis = useMemo(() => {
    if (historyData.length === 0) return null;
    const start = historyData[0];
    const end = historyData[historyData.length - 1];
    
    const changeN = end.n - start.n;
    const changeP = end.p - start.p;
    const changeK = end.k - start.k;

    const rateN = Number((changeN / timeframe).toFixed(2));
    const rateP = Number((changeP / timeframe).toFixed(2));
    const rateK = Number((changeK / timeframe).toFixed(2));

    return {
      n: { val: end.n, change: changeN, rate: rateN, text: changeN < 0 ? 'ลดลง' : 'เพิ่มขึ้น' },
      p: { val: end.p, change: changeP, rate: rateP, text: changeP < 0 ? 'ลดลง' : 'เพิ่มขึ้น' },
      k: { val: end.k, change: changeK, rate: rateK, text: changeK < 0 ? 'ลดลง' : 'เพิ่มขึ้น' }
    };
  }, [historyData, timeframe]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-white shadow-xl space-y-6 relative overflow-hidden">
      
      {/* Dynamic Background subtle elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-fuchsia-600/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5 relative z-10">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 shadow-inner">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="font-sans font-black text-white text-lg tracking-tight">
                D3 Soil NPK Historical Profiler
              </h3>
              <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase px-2 py-0.5 rounded-md border border-emerald-500/20 flex items-center gap-1 font-mono">
                <Sparkles size={10} /> D3-RENDERED
              </span>
            </div>
            <p className="text-xs text-slate-400">
              วิเคราะห์ความอุดมสมบูรณ์ ไนโตรเจน (N), ฟอสฟอรัส (P), และโพแทสเซียม (K) ด้วย D3 Engine ชั้นสูง
            </p>
          </div>
        </div>

        {/* Filters Panel */}
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
          {/* Curve switcher */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800/80">
            {(['monotone', 'linear', 'step'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurveType(c)}
                className={`px-2.5 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${
                  curveType === c 
                    ? 'bg-indigo-600 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Timeframe selector */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800/80">
            {([7, 15, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => {
                  setTimeframe(days);
                  showToast?.(`ปรับมุมมองประวัติสารอาหารหลักเป็นช่วง ${days} วันย้อนหลัง`, 'info', 'D3 Profile Timeframe');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  timeframe === days 
                    ? 'bg-indigo-600 text-white shadow-sm font-black' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {days}D
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Selector pills for individual N, P, K focus */}
      <div className="flex flex-wrap items-center gap-2 relative z-10">
        <button
          type="button"
          onClick={() => setSelectedNutrient('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
            selectedNutrient === 'all'
              ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-md shadow-indigo-500/10'
              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-950'
          }`}
        >
          📈 ALL (รวมแร่ธาตุหลัก)
        </button>
        <button
          type="button"
          onClick={() => setSelectedNutrient('n')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-all flex items-center gap-1.5 ${
            selectedNutrient === 'n'
              ? 'bg-blue-600/20 border-blue-500 text-blue-300 shadow-md shadow-blue-500/10'
              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-950'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
          N (ไนโตรเจน)
        </button>
        <button
          type="button"
          onClick={() => setSelectedNutrient('p')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-all flex items-center gap-1.5 ${
            selectedNutrient === 'p'
              ? 'bg-amber-600/20 border-amber-500 text-amber-300 shadow-md shadow-amber-500/10'
              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-950'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          P (ฟอสฟอรัส)
        </button>
        <button
          type="button"
          onClick={() => setSelectedNutrient('k')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-all flex items-center gap-1.5 ${
            selectedNutrient === 'k'
              ? 'bg-fuchsia-600/20 border-fuchsia-500 text-fuchsia-300 shadow-md shadow-fuchsia-500/10'
              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-950'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-500" />
          K (โพแทสเซียม)
        </button>
      </div>

      {/* Main D3 Canvas Area with custom CSS grid */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-stretch relative z-10">
        
        {/* SVG Graph container */}
        <div className="xl:col-span-3 space-y-2">
          <div 
            ref={containerRef} 
            className="w-full bg-slate-950/80 rounded-2xl p-4 border border-slate-800/60 relative select-none"
          >
            {/* Interactive Float Tooltip */}
            {hoveredData && (
              <div className="absolute top-4 left-4 bg-slate-900/95 border border-indigo-500/30 p-3 rounded-xl shadow-2xl backdrop-blur-md pointer-events-none transition-all duration-100 z-30">
                <div className="flex items-center gap-2 mb-1.5 text-[10px] font-mono text-slate-400 border-b border-slate-800 pb-1">
                  <Calendar size={10} />
                  <span>{hoveredData.dateStr}</span>
                </div>
                <div className="space-y-1 text-xs">
                  {(selectedNutrient === 'all' || selectedNutrient === 'n') && (
                    <div className="flex justify-between items-center gap-4">
                      <span className="flex items-center gap-1 font-semibold text-blue-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        N:
                      </span>
                      <span className="font-mono font-bold text-white">{hoveredData.n} mg/kg</span>
                    </div>
                  )}
                  {(selectedNutrient === 'all' || selectedNutrient === 'p') && (
                    <div className="flex justify-between items-center gap-4">
                      <span className="flex items-center gap-1 font-semibold text-amber-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        P:
                      </span>
                      <span className="font-mono font-bold text-white">{hoveredData.p} mg/kg</span>
                    </div>
                  )}
                  {(selectedNutrient === 'all' || selectedNutrient === 'k') && (
                    <div className="flex justify-between items-center gap-4">
                      <span className="flex items-center gap-1 font-semibold text-fuchsia-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-500" />
                        K:
                      </span>
                      <span className="font-mono font-bold text-white">{hoveredData.k} mg/kg</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Custom SVG canvas */}
            <svg 
              ref={svgRef} 
              width="100%" 
              height={dimensions.height}
              className="overflow-visible"
            />
          </div>
        </div>

        {/* Rate Analysis Insight Panel (Right Side) */}
        {trendAnalysis && (
          <div className="bg-slate-950/60 border border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between space-y-4">
            <div className="space-y-3.5">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                <FlaskConical size={14} className="text-indigo-400" />
                D3 Trend Analytics
              </h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                การเสื่อมของสารอาหารตามความต้องการของ <strong>{cropConfig.name}</strong> ตลอดช่วงเวลา <strong>{timeframe} วัน</strong> ย้อนหลัง:
              </p>

              <div className="space-y-3 pt-1">
                {/* Nitrogen Info */}
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/60 space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-blue-400">Nitrogen (N)</span>
                    <span className="font-mono font-bold text-slate-200">{trendAnalysis.n.val} mg/kg</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400">อัตราเฉลี่ยรายวัน:</span>
                    <span className={`font-mono font-black ${trendAnalysis.n.rate < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {trendAnalysis.n.rate > 0 ? '+' : ''}{trendAnalysis.n.rate} /วัน
                    </span>
                  </div>
                </div>

                {/* Phosphorus Info */}
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/60 space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-amber-400">Phosphorus (P)</span>
                    <span className="font-mono font-bold text-slate-200">{trendAnalysis.p.val} mg/kg</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400">อัตราเฉลี่ยรายวัน:</span>
                    <span className={`font-mono font-black ${trendAnalysis.p.rate < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {trendAnalysis.p.rate > 0 ? '+' : ''}{trendAnalysis.p.rate} /วัน
                    </span>
                  </div>
                </div>

                {/* Potassium Info */}
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/60 space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-fuchsia-400">Potassium (K)</span>
                    <span className="font-mono font-bold text-slate-200">{trendAnalysis.k.val} mg/kg</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400">อัตราเฉลี่ยรายวัน:</span>
                    <span className={`font-mono font-black ${trendAnalysis.k.rate < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {trendAnalysis.k.rate > 0 ? '+' : ''}{trendAnalysis.k.rate} /วัน
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-[10px] text-slate-500 leading-normal pt-2 border-t border-slate-900 italic flex items-start gap-1">
              <span>⚠️</span>
              <span>คำแนะนำ: หากค่าลดฮวบเร็วกว่าเกณฑ์ 0.5 mg/วัน ควรเปิดระบบปุ๋ยอัจฉริยะ (Fertigation Booster) ทันที</span>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
