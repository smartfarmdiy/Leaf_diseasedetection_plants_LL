import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  ReferenceLine
} from 'recharts';
import { 
  TrendingDown, 
  FlaskConical, 
  Leaf, 
  RefreshCw, 
  AlertTriangle, 
  Zap, 
  TrendingUp, 
  Sparkles,
  Info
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

interface NutrientDepletionChartProps {
  cropConfig: CropConfig;
  fieldId: string;
  showToast?: (message: string, type?: 'success' | 'info' | 'warning' | 'error', title?: string) => void;
}

interface HistoryItem {
  day: number;
  dateStr: string;
  n: number;
  p: number;
  k: number;
}

export default function NutrientDepletionChart({
  cropConfig,
  fieldId,
  showToast
}: NutrientDepletionChartProps) {
  const [timeframe, setTimeframe] = useState<7 | 15 | 30>(30);
  const [historyData, setHistoryData] = useState<HistoryItem[]>([]);
  const [fertilizerSimulated, setFertilizerSimulated] = useState(false);
  const [activeNutrient, setActiveNutrient] = useState<'all' | 'n' | 'p' | 'k'>('all');

  // Generate 30 days of realistic NPK soil depletion data customized for the crop
  const generateDepletionData = (withBooster = false) => {
    const data: HistoryItem[] = [];
    const today = new Date();
    
    // Baseline optimal values based on crop
    const baseN = cropConfig.optimal.n.max * 0.95;
    const baseP = cropConfig.optimal.p.max * 0.95;
    const baseK = cropConfig.optimal.k.max * 0.95;

    // Depletion rates per day based on crop characteristics
    // E.g. Corn consumes Nitrogen rapidly; Tomatoes consume Potassium heavily
    let rateN = 1.2;
    let rateP = 0.3;
    let rateK = 1.0;

    if (cropConfig.id === 'corn') {
      rateN = 2.4; // Corn uses a lot of N
      rateK = 1.2;
    } else if (cropConfig.id === 'tomato') {
      rateK = 2.8; // Tomatoes use a lot of K
      rateN = 1.6;
    } else if (cropConfig.id === 'strawberry') {
      rateN = 0.8;
      rateP = 0.45;
      rateK = 1.4;
    }

    // Generate backward from today (30 days)
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toLocaleDateString('th-TH', { month: 'short', day: 'numeric' });
      
      // Calculate day-based values showing depletion over 30 days
      // If booster was simulated, add a fertilizer injection peak around day 15
      let nVal = baseN - (29 - i) * rateN + Math.sin(i * 0.5) * 4;
      let pVal = baseP - (29 - i) * rateP + Math.cos(i * 0.4) * 1.5;
      let kVal = baseK - (29 - i) * rateK + Math.sin(i * 0.3) * 5;

      if (withBooster && i >= 15) {
        // Booster applied on Day 15 (index 15) - create a spike then secondary depletion
        const daysSinceBooster = i - 15;
        nVal = (baseN * 1.2) - daysSinceBooster * (rateN * 1.1) + Math.sin(i * 0.5) * 4;
        pVal = (baseP * 1.1) - daysSinceBooster * (rateP * 1.1) + Math.cos(i * 0.4) * 1.5;
        kVal = (baseK * 1.2) - daysSinceBooster * (rateK * 1.1) + Math.sin(i * 0.3) * 5;
      }

      data.push({
        day: 30 - i,
        dateStr,
        n: Math.round(Math.max(10, nVal)),
        p: Math.round(Math.max(5, pVal)),
        k: Math.round(Math.max(10, kVal))
      });
    }

    return data;
  };

  // Generate initial data on mount or when crop/field changes
  useEffect(() => {
    setHistoryData(generateDepletionData(fertilizerSimulated));
  }, [cropConfig.id, fieldId]);

  // Handle simulated fertilizer feeding
  const handleSimulateFertilizer = () => {
    setFertilizerSimulated(true);
    const newData = generateDepletionData(true);
    setHistoryData(newData);
    showToast?.(
      `🧪 เพิ่มปุ๋ยบำรุง NPK เรียบร้อย! ตรวจพบค่าสารอาหารพุ่งขึ้นสู่ระดับอุดมสมบูรณ์ และเริ่มสังเกตอัตราการดูดซึมใหม่`,
      'success',
      'NPK Fertilization Simulated'
    );
  };

  const handleResetSimulation = () => {
    setFertilizerSimulated(false);
    const originalData = generateDepletionData(false);
    setHistoryData(originalData);
    showToast?.(
      `🔄 รีเซ็ตค่าสารอาหารในดินและอัตราการเสื่อมถอยกลับสู่เกณฑ์ปกติตามประวัติเดิม 30 วัน`,
      'info',
      'Data Reset'
    );
  };

  // Filtered data based on timeframe state
  const displayedData = useMemo(() => {
    if (timeframe === 30) return historyData;
    return historyData.slice(historyData.length - timeframe);
  }, [historyData, timeframe]);

  // Calculate detailed depletion statistics for N, P, K
  const stats = useMemo(() => {
    if (historyData.length === 0) return null;
    
    const initial = historyData[0];
    const final = historyData[historyData.length - 1];
    
    const diffN = final.n - initial.n;
    const diffP = final.p - initial.p;
    const diffK = final.k - initial.k;
    
    const percentN = Number(((diffN / initial.n) * 100).toFixed(1));
    const percentP = Number(((diffP / initial.p) * 100).toFixed(1));
    const percentK = Number(((diffK / initial.k) * 100).toFixed(1));

    const dailyN = Number((diffN / 30).toFixed(2));
    const dailyP = Number((diffP / 30).toFixed(2));
    const dailyK = Number((diffK / 30).toFixed(2));

    // Calculate critical status based on optimal crop minimums
    const statusN = final.n < cropConfig.optimal.n.min ? 'critical' : final.n < cropConfig.optimal.n.min * 1.25 ? 'warning' : 'optimal';
    const statusP = final.p < cropConfig.optimal.p.min ? 'critical' : final.p < cropConfig.optimal.p.min * 1.25 ? 'warning' : 'optimal';
    const statusK = final.k < cropConfig.optimal.k.min ? 'critical' : final.k < cropConfig.optimal.k.min * 1.25 ? 'warning' : 'optimal';

    return {
      n: { diff: diffN, percent: percentN, daily: dailyN, current: final.n, status: statusN, label: 'Nitrogen (N)' },
      p: { diff: diffP, percent: percentP, daily: dailyP, current: final.p, status: statusP, label: 'Phosphorus (P)' },
      k: { diff: diffK, percent: percentK, daily: dailyK, current: final.k, status: statusK, label: 'Potassium (K)' }
    };
  }, [historyData, cropConfig]);

  // Custom tooltips
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-2xl text-slate-100 font-sans text-xs space-y-2">
          <div className="font-bold text-slate-400 border-b border-slate-800 pb-1.5 flex justify-between items-center gap-4">
            <span>📅 {payload[0].payload.dateStr}</span>
            <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">Day {payload[0].payload.day}</span>
          </div>
          <div className="space-y-1">
            {payload.map((item: any) => {
              const name = item.name === 'n' ? 'Nitrogen (N)' : item.name === 'p' ? 'Phosphorus (P)' : 'Potassium (K)';
              const color = item.color;
              const minVal = item.name === 'n' ? cropConfig.optimal.n.min : item.name === 'p' ? cropConfig.optimal.p.min : cropConfig.optimal.k.min;
              const maxVal = item.name === 'n' ? cropConfig.optimal.n.max : item.name === 'p' ? cropConfig.optimal.p.max : cropConfig.optimal.k.max;
              const isBelow = item.value < minVal;
              return (
                <div key={item.name} className="flex justify-between items-center gap-6 py-0.5">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                    {name}
                  </span>
                  <span className="font-mono font-bold flex items-center gap-1">
                    {item.value} mg/kg
                    {isBelow && (
                      <span className="text-[9px] bg-rose-500/20 text-rose-400 px-1 py-0.2 rounded font-sans uppercase">Low</span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-[9px] text-slate-500 pt-1 border-t border-slate-800 italic">
            * เกณฑ์เหมาะสมของ {cropConfig.name}: N({cropConfig.optimal.n.min}-{cropConfig.optimal.n.max}), P({cropConfig.optimal.p.min}-{cropConfig.optimal.p.max}), K({cropConfig.optimal.k.min}-{cropConfig.optimal.k.max})
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6 shadow-sm">
      
      {/* Header and Filter bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0 shadow-xs">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-sans font-bold text-slate-900 text-lg leading-tight">
                30-Day N-P-K Nutrient Depletion Rate
              </h3>
              <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1 border border-indigo-100">
                <Leaf size={10} /> {cropConfig.icon} {cropConfig.nameEn} Uptake Mode
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              วิเคราะห์อัตราการเสื่อมถอยและการดูดซึมแร่ธาตุหลักของพืชในช่วงเวลา 30 วัน เพื่อบริหารแผนการให้ปุ๋ยแม่นยำ
            </p>
          </div>
        </div>

        {/* Timeframe Toggles */}
        <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl self-start md:self-center border border-slate-200/50">
          {([7, 15, 30] as const).map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setTimeframe(days)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                timeframe === days 
                  ? 'bg-white text-indigo-700 shadow-sm font-black' 
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Last {days} Days
            </button>
          ))}
        </div>
      </div>

      {/* Main Stats Cards Grid */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Card: Nitrogen */}
          <div 
            onClick={() => setActiveNutrient(activeNutrient === 'n' ? 'all' : 'n')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
              activeNutrient === 'n'
                ? 'bg-blue-50/50 border-blue-200 shadow-md ring-1 ring-blue-300'
                : 'bg-slate-50/40 border-slate-100 hover:border-slate-200 hover:bg-slate-50/80'
            }`}
          >
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-black text-blue-600 bg-blue-100/60 px-2 py-0.5 rounded uppercase">
                  Nitrogen (N)
                </span>
                <div className="pt-2 flex items-baseline gap-1.5">
                  <span className="text-2xl font-mono font-black text-slate-900">{stats.n.current}</span>
                  <span className="text-xs text-slate-400 font-bold">mg/kg</span>
                </div>
              </div>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase flex items-center gap-1 ${
                stats.n.status === 'critical' 
                  ? 'bg-rose-50 text-rose-600 border border-rose-200/50 animate-pulse'
                  : stats.n.status === 'warning'
                    ? 'bg-amber-50 text-amber-600 border border-amber-200/50'
                    : 'bg-emerald-50 text-emerald-600 border border-emerald-200/50'
              }`}>
                {stats.n.status === 'critical' ? '🔴 Critical' : stats.n.status === 'warning' ? '🟡 Depleted' : '🟢 Optimal'}
              </span>
            </div>

            {/* Depletion breakdown */}
            <div className="mt-4 pt-3.5 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1 font-medium">
                <TrendingDown size={14} className="text-rose-500" /> Total Rate:
              </span>
              <span className="font-mono font-black text-rose-600 flex items-center gap-0.5">
                {stats.n.percent}% ({stats.n.daily} /day)
              </span>
            </div>

            {/* Interactive hint */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Info size={11} className="text-slate-400" />
            </div>
          </div>

          {/* Card: Phosphorus */}
          <div 
            onClick={() => setActiveNutrient(activeNutrient === 'p' ? 'all' : 'p')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
              activeNutrient === 'p'
                ? 'bg-amber-50/50 border-amber-200 shadow-md ring-1 ring-amber-300'
                : 'bg-slate-50/40 border-slate-100 hover:border-slate-200 hover:bg-slate-50/80'
            }`}
          >
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-black text-amber-600 bg-amber-100/60 px-2 py-0.5 rounded uppercase">
                  Phosphorus (P)
                </span>
                <div className="pt-2 flex items-baseline gap-1.5">
                  <span className="text-2xl font-mono font-black text-slate-900">{stats.p.current}</span>
                  <span className="text-xs text-slate-400 font-bold">mg/kg</span>
                </div>
              </div>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase flex items-center gap-1 ${
                stats.p.status === 'critical' 
                  ? 'bg-rose-50 text-rose-600 border border-rose-200/50 animate-pulse'
                  : stats.p.status === 'warning'
                    ? 'bg-amber-50 text-amber-600 border border-amber-200/50'
                    : 'bg-emerald-50 text-emerald-600 border border-emerald-200/50'
              }`}>
                {stats.p.status === 'critical' ? '🔴 Critical' : stats.p.status === 'warning' ? '🟡 Depleted' : '🟢 Optimal'}
              </span>
            </div>

            {/* Depletion breakdown */}
            <div className="mt-4 pt-3.5 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1 font-medium">
                <TrendingDown size={14} className="text-rose-500" /> Total Rate:
              </span>
              <span className="font-mono font-black text-rose-600 flex items-center gap-0.5">
                {stats.p.percent}% ({stats.p.daily} /day)
              </span>
            </div>

            {/* Interactive hint */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Info size={11} className="text-slate-400" />
            </div>
          </div>

          {/* Card: Potassium */}
          <div 
            onClick={() => setActiveNutrient(activeNutrient === 'k' ? 'all' : 'k')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
              activeNutrient === 'k'
                ? 'bg-fuchsia-50/50 border-fuchsia-200 shadow-md ring-1 ring-fuchsia-300'
                : 'bg-slate-50/40 border-slate-100 hover:border-slate-200 hover:bg-slate-50/80'
            }`}
          >
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-black text-fuchsia-600 bg-fuchsia-100/60 px-2 py-0.5 rounded uppercase">
                  Potassium (K)
                </span>
                <div className="pt-2 flex items-baseline gap-1.5">
                  <span className="text-2xl font-mono font-black text-slate-900">{stats.k.current}</span>
                  <span className="text-xs text-slate-400 font-bold">mg/kg</span>
                </div>
              </div>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase flex items-center gap-1 ${
                stats.k.status === 'critical' 
                  ? 'bg-rose-50 text-rose-600 border border-rose-200/50 animate-pulse'
                  : stats.k.status === 'warning'
                    ? 'bg-amber-50 text-amber-600 border border-amber-200/50'
                    : 'bg-emerald-50 text-emerald-600 border border-emerald-200/50'
              }`}>
                {stats.k.status === 'critical' ? '🔴 Critical' : stats.k.status === 'warning' ? '🟡 Depleted' : '🟢 Optimal'}
              </span>
            </div>

            {/* Depletion breakdown */}
            <div className="mt-4 pt-3.5 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1 font-medium">
                <TrendingDown size={14} className="text-rose-500" /> Total Rate:
              </span>
              <span className="font-mono font-black text-rose-600 flex items-center gap-0.5">
                {stats.k.percent}% ({stats.k.daily} /day)
              </span>
            </div>

            {/* Interactive hint */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Info size={11} className="text-slate-400" />
            </div>
          </div>

        </div>
      )}

      {/* Main Chart Section */}
      <div className="h-72 w-full bg-slate-50/60 border border-slate-100 rounded-2xl p-4 min-h-0 min-w-0 relative">
        <div className="absolute top-2.5 right-4 z-10 flex items-center gap-2">
          {activeNutrient !== 'all' && (
            <button
              type="button"
              onClick={() => setActiveNutrient('all')}
              className="text-[9px] bg-indigo-100 text-indigo-700 hover:bg-indigo-200 font-black px-2 py-1 rounded transition-all uppercase"
            >
              Show All Lines
            </button>
          )}
          <span className="text-[9px] font-mono font-bold text-slate-400">
            Y-axis: concentration (mg/kg)
          </span>
        </div>

        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <LineChart data={displayedData} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
            <defs>
              <linearGradient id="colorN" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorP" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#eab308" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#eab308" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorK" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#d946ef" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#d946ef" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="dateStr" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 9, fill: '#64748b', fontWeight: 600 }} 
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 9, fill: '#64748b', fontWeight: 600 }}
              domain={['auto', 'auto']}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Optimal reference thresholds based on selected crop config */}
            {activeNutrient === 'n' && (
              <ReferenceLine 
                y={cropConfig.optimal.n.min} 
                stroke="#3b82f6" 
                strokeDasharray="3 3" 
                label={{ value: `Optimal N Min (${cropConfig.optimal.n.min})`, fill: '#3b82f6', fontSize: 8, position: 'top' }} 
              />
            )}
            {activeNutrient === 'p' && (
              <ReferenceLine 
                y={cropConfig.optimal.p.min} 
                stroke="#eab308" 
                strokeDasharray="3 3" 
                label={{ value: `Optimal P Min (${cropConfig.optimal.p.min})`, fill: '#eab308', fontSize: 8, position: 'top' }} 
              />
            )}
            {activeNutrient === 'k' && (
              <ReferenceLine 
                y={cropConfig.optimal.k.min} 
                stroke="#d946ef" 
                strokeDasharray="3 3" 
                label={{ value: `Optimal K Min (${cropConfig.optimal.k.min})`, fill: '#d946ef', fontSize: 8, position: 'top' }} 
              />
            )}

            {(activeNutrient === 'all' || activeNutrient === 'n') && (
              <Line 
                type="monotone" 
                dataKey="n" 
                stroke="#3b82f6" 
                strokeWidth={activeNutrient === 'n' ? 4 : 2.5} 
                dot={timeframe <= 15}
                activeDot={{ r: 6 }} 
                name="n"
              />
            )}

            {(activeNutrient === 'all' || activeNutrient === 'p') && (
              <Line 
                type="monotone" 
                dataKey="p" 
                stroke="#eab308" 
                strokeWidth={activeNutrient === 'p' ? 4 : 2.5} 
                dot={timeframe <= 15}
                activeDot={{ r: 6 }} 
                name="p"
              />
            )}

            {(activeNutrient === 'all' || activeNutrient === 'k') && (
              <Line 
                type="monotone" 
                dataKey="k" 
                stroke="#d946ef" 
                strokeWidth={activeNutrient === 'k' ? 4 : 2.5} 
                dot={timeframe <= 15}
                activeDot={{ r: 6 }} 
                name="k"
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Simulator Controls & Insights Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
        <div className="flex items-start gap-2.5 max-w-xl">
          <Sparkles className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-slate-800 block">
              💡 แผนวิเคราะห์ความมั่นคงทางสารอาหารหลัก (Nutrient Security Insight)
            </span>
            <p className="text-[11px] text-slate-500 leading-normal">
              จากอัตราการดูดซับสารอาหารของ <strong>{cropConfig.name} ({cropConfig.nameEn})</strong> ข้างต้น ตรวจพบแนวโน้มที่ฟอสฟอรัสจะลดลงอย่างเสถียร 
              แต่ไนโตรเจนและโพแทสเซียมใกล้เข้าสู่ระดับขาดแคลน ควรบริหารจัดการสารปรับปรุงดินและน้ำสม่ำเสมอ
            </p>
          </div>
        </div>

        {/* Simulation Actions */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {fertilizerSimulated ? (
            <button
              type="button"
              onClick={handleResetSimulation}
              className="px-3.5 py-2 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
            >
              <RefreshCw size={13} />
              <span>Reset Values</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSimulateFertilizer}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-1.5 hover:scale-102"
            >
              <Zap size={13} className="fill-current" />
              <span>Simulate Fertilizer Booster</span>
            </button>
          )}
        </div>
      </div>

    </div>
  );
}
