import React, { useState, useMemo, useRef } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  Filter, 
  ChevronDown, 
  Check, 
  Bug, 
  Info, 
  AlertCircle, 
  WandSparkles,
  Layers,
  Sparkles,
  Calendar,
  ClipboardList,
  X,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { useResponsiveChart } from '../utils/useResponsiveChart';

export interface ManagementZone {
  id: string;
  name: string;
  color: string;
  pestFrequency?: number;
  [key: string]: any;
}

export interface SeasonalAlert {
  id: string;
  zoneName: string;
  zoneColor: string;
  pestType: 'aphid' | 'mite' | 'whitefly';
  pestLabel: string;
  pestEmoji: string;
  riskLevel: 'critical' | 'high' | 'medium';
  value: number;
  month: string;
  message: string;
  action: string;
}

export interface SelectedPestPeriod {
  month: string;
  label?: string;
  pestTotal?: number;
}

export interface SeasonalPestTrendsChartProps {
  managementZones: ManagementZone[];
  hiddenTrendZoneIds: string[];
  setHiddenTrendZoneIds: React.Dispatch<React.SetStateAction<string[]>>;
  visiblePestSpecies: { aphid: boolean; mite: boolean; whitefly: boolean };
  setVisiblePestSpecies: React.Dispatch<React.SetStateAction<{ aphid: boolean; mite: boolean; whitefly: boolean }>>;
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error', title?: string) => void;
  dynamicSeasonalAlerts?: SeasonalAlert[];
  selectedPestPeriod?: SelectedPestPeriod | null;
  onSelectPestPeriod?: (period: SelectedPestPeriod) => void;
  onClearPestPeriod?: () => void;
  onNavigateToFarmOperations?: () => void;
}

export const SeasonalPestTrendsChart: React.FC<SeasonalPestTrendsChartProps> = ({
  managementZones,
  hiddenTrendZoneIds,
  setHiddenTrendZoneIds,
  visiblePestSpecies,
  setVisiblePestSpecies,
  showToast,
  dynamicSeasonalAlerts = [],
  selectedPestPeriod = null,
  onSelectPestPeriod,
  onClearPestPeriod,
  onNavigateToFarmOperations
}) => {
  const [trendZoneDropdownOpen, setTrendZoneDropdownOpen] = useState(false);
  const chartWrapperRef = useRef<HTMLDivElement | null>(null);

  // Custom Responsive Hook: monitors container width and dynamically adjusts tick interval & legend layout at < 400px
  const { containerRef, config } = useResponsiveChart(chartWrapperRef, 400);

  // Compute 6-month historical & seasonal pest trend data
  const pestTrendData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((month, index) => {
      const dataPoint: Record<string, any> = { month };
      managementZones.forEach((zone) => {
        const baseFreq = zone.pestFrequency !== undefined ? zone.pestFrequency : 3;
        // Summer peak factors (higher in summer Mar-May, lower in Jan)
        const seasonalFactors = [0.4, 0.6, 1.3, 1.6, 1.1, 0.7];
        const baseVal = baseFreq * seasonalFactors[index] + Math.sin(index + zone.name.charCodeAt(0)) * 0.7;

        const aphidContrib = baseVal * 0.4;
        const miteContrib = baseVal * 0.35;
        const whiteflyContrib = baseVal * 0.25;

        let val = 0;
        if (visiblePestSpecies.aphid) val += aphidContrib;
        if (visiblePestSpecies.mite) val += miteContrib;
        if (visiblePestSpecies.whitefly) val += whiteflyContrib;

        dataPoint[zone.name] = Math.max(0, Math.round(val));
      });
      return dataPoint;
    });
  }, [managementZones, visiblePestSpecies]);

  // Compute active visible zones for filtering and rendering
  const activeZones = useMemo(() => {
    return managementZones.filter((zone) => !hiddenTrendZoneIds.includes(zone.id));
  }, [managementZones, hiddenTrendZoneIds]);

  const hasAnySpeciesSelected = visiblePestSpecies.aphid || visiblePestSpecies.mite || visiblePestSpecies.whitefly;
  const isAllZonesHidden = managementZones.length > 0 && activeZones.length === 0;

  // Handle clicking on a chart data point or period selector to filter Farm Operations
  const handleDataPointClick = (month: string, dataPoint?: any) => {
    if (!month) return;
    const monthLabels: Record<string, string> = {
      Jan: 'ม.ค. (January)',
      Feb: 'ก.พ. (February)',
      Mar: 'มี.ค. (March)',
      Apr: 'เม.ย. (April)',
      May: 'พ.ค. (May)',
      Jun: 'มิ.ย. (June)'
    };
    const label = monthLabels[month] || month;

    if (onSelectPestPeriod) {
      onSelectPestPeriod({ month, label });
    }

    showToast(
      `กรอง Farm Operations: แสดงเฉพาะงานจัดการศัตรูพืชสำหรับช่วงเดือน ${month} (${label}) เรียบร้อย! 🐛`,
      'info',
      'Pest Filter Applied'
    );
  };

  return (
    <motion.div
      id="seasonal-pest-trends-chart"
      ref={containerRef}
      layout
      transition={{ layout: { duration: 0.35, ease: 'easeInOut' } }}
      className="lg:col-span-3 bg-white border border-slate-100 shadow-sm rounded-[32px] p-4 sm:p-6 space-y-5 sm:space-y-6"
    >
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-widest">
              Seasonal Analysis (การวิเคราะห์รายฤดูกาล)
            </span>
            {config.isCompact && (
              <span className="text-[9px] font-bold text-sky-600 bg-sky-50 border border-sky-100 px-2 py-0.5 rounded-full flex items-center gap-1 animate-fade-in">
                <Layers size={10} />
                <span>Responsive View (&lt;400px)</span>
              </span>
            )}
          </div>
          <h3 className="font-display font-bold text-slate-800 text-base sm:text-lg mt-2 tracking-tight flex items-center gap-2">
            <TrendingUp size={20} className="text-emerald-500 animate-pulse shrink-0" />
            <span>แนวโน้มการสะสมและระบาดของศัตรูพืชย้อนหลัง 6 เดือน (6-Month Pest Trends)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            วิเคราะห์ความหนาแน่นเชิงพื้นที่ร่วมกับสถิติย้อนหลังของแต่ละโซนการจัดการ (Management Zones)
          </p>
        </div>

        {/* Action Controls & Real-time Indicator */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Multiselect Dropdown for Zones */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setTrendZoneDropdownOpen(!trendZoneDropdownOpen)}
              className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 font-bold px-3 py-2 rounded-2xl border border-slate-200 shadow-xs transition-colors"
            >
              <Filter size={13} className="text-slate-400" />
              <span>
                โซนการจัดการ ({activeZones.length}/{managementZones.length})
              </span>
              <ChevronDown
                size={13}
                className={`text-slate-400 transition-transform duration-200 ${
                  trendZoneDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {trendZoneDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setTrendZoneDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-100 rounded-2xl shadow-xl p-3 z-40 space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      เลือกโซนแสดงผล
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setHiddenTrendZoneIds([])}
                        className="text-[9px] font-bold text-emerald-600 hover:underline"
                      >
                        แสดงทั้งหมด
                      </button>
                      <span className="text-slate-200 text-[9px]">|</span>
                      <button
                        type="button"
                        onClick={() => setHiddenTrendZoneIds(managementZones.map((z) => z.id))}
                        className="text-[9px] font-bold text-slate-400 hover:underline"
                      >
                        ซ่อนทั้งหมด
                      </button>
                    </div>
                  </div>

                  <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                    {managementZones.map((zone) => {
                      const isSelected = !hiddenTrendZoneIds.includes(zone.id);
                      return (
                        <button
                          key={zone.id}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setHiddenTrendZoneIds((prev) => [...prev, zone.id]);
                            } else {
                              setHiddenTrendZoneIds((prev) => prev.filter((id) => id !== zone.id));
                            }
                          }}
                          className="w-full flex items-center justify-between p-2 rounded-xl text-[11px] font-medium text-slate-700 hover:bg-slate-50 transition-colors text-left"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: zone.color }}
                            />
                            <span className="font-bold truncate max-w-[120px]">{zone.name}</span>
                          </div>
                          <div
                            className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                              isSelected
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : 'border-slate-200 bg-white'
                            }`}
                          >
                            {isSelected && <Check size={10} strokeWidth={3} />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-2xl border border-slate-100">
            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping shrink-0" />
            <span className="text-[10px] text-slate-500 font-bold whitespace-nowrap">
              อัปเดตแบบเรียลไทม์
            </span>
          </div>
        </div>
      </div>

      {/* Species Toggle Pills */}
      {managementZones.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/75 p-3.5 sm:p-4 rounded-[24px] border border-slate-100/80">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <Bug size={14} className="text-emerald-500" />
              สายพันธุ์ศัตรูพืช (Toggle Pest Species):
            </span>
            <div className="flex flex-wrap gap-3 sm:gap-4 items-center">
              <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] font-bold text-slate-700 hover:text-emerald-600 transition-colors">
                <input
                  type="checkbox"
                  checked={visiblePestSpecies.aphid}
                  onChange={(e) =>
                    setVisiblePestSpecies((prev) => ({ ...prev, aphid: e.target.checked }))
                  }
                  className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-400 border-slate-300 accent-emerald-500 cursor-pointer"
                />
                <span>
                  🦗 เพลี้ยอ่อน (Aphids) <span className="text-[9px] text-slate-400 font-medium font-mono">(40%)</span>
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] font-bold text-slate-700 hover:text-emerald-600 transition-colors">
                <input
                  type="checkbox"
                  checked={visiblePestSpecies.mite}
                  onChange={(e) =>
                    setVisiblePestSpecies((prev) => ({ ...prev, mite: e.target.checked }))
                  }
                  className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-400 border-slate-300 accent-emerald-500 cursor-pointer"
                />
                <span>
                  🕷️ ไรแดง (Mites) <span className="text-[9px] text-slate-400 font-medium font-mono">(35%)</span>
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] font-bold text-slate-700 hover:text-emerald-600 transition-colors">
                <input
                  type="checkbox"
                  checked={visiblePestSpecies.whitefly}
                  onChange={(e) =>
                    setVisiblePestSpecies((prev) => ({ ...prev, whitefly: e.target.checked }))
                  }
                  className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-400 border-slate-300 accent-emerald-500 cursor-pointer"
                />
                <span>
                  🦟 แมลงหวี่ขาว (Whiteflies) <span className="text-[9px] text-slate-400 font-medium font-mono">(25%)</span>
                </span>
              </label>
            </div>
          </div>

          {!hasAnySpeciesSelected && (
            <span className="text-[10px] font-black text-rose-500 animate-pulse bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-100">
              ⚠️ กรุณาเลือกสายพันธุ์อย่างน้อย 1 ชนิดเพื่อดูข้อมูลกราฟ
            </span>
          )}
        </div>
      )}

      {/* Interactive Time Period Filter Notification Banner */}
      <AnimatePresence>
        {selectedPestPeriod && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-4 rounded-2xl border border-emerald-500/40 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative overflow-hidden"
          >
            <div className="flex items-center gap-3 relative z-10">
              <div className="p-2.5 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-500/30 shrink-0">
                <Bug size={18} className="animate-pulse text-emerald-400" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black uppercase tracking-wider bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full">
                    ตัวกรอง Farm Operations ทำงานอยู่
                  </span>
                  <span className="text-[10px] text-slate-300 font-mono">Pest Management Only</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
                  <span>กรองงานเฉพาะหมวดกำจัดศัตรูพืชช่วง:</span>
                  <strong className="text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-500/40">
                    {selectedPestPeriod.month} ({selectedPestPeriod.label || selectedPestPeriod.month})
                  </strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto relative z-10">
              {onNavigateToFarmOperations && (
                <button
                  type="button"
                  onClick={onNavigateToFarmOperations}
                  className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-black rounded-xl transition-all shadow-sm flex items-center gap-1.5 hover:scale-105"
                >
                  <ClipboardList size={13} />
                  <span>ดูใน Farm Operations</span>
                </button>
              )}
              {onClearPestPeriod && (
                <button
                  type="button"
                  onClick={onClearPestPeriod}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[10px] font-bold rounded-xl transition-all border border-slate-700 flex items-center gap-1"
                >
                  <X size={12} />
                  <span>ล้างตัวกรอง (Clear)</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chart Area or Empty State */}
      {managementZones.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center space-y-3 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <Bug className="text-slate-300" size={32} />
          <p className="text-xs font-bold text-slate-400 uppercase">
            ไม่มีข้อมูลโซนการจัดการสำหรับแสดงกราฟแนวโน้ม
          </p>
          <p className="text-[10px] text-slate-400 max-w-xs leading-relaxed">
            วาดหรือสร้างโซนการจัดการของคุณในเครื่องมือ "Management Zones" ด้านขวา เพื่อดูดัชนีวิเคราะห์ทางสถิติย้อนหลัง
          </p>
        </div>
      ) : isAllZonesHidden ? (
        <div className="flex flex-col items-center justify-center py-14 text-center space-y-3 bg-slate-50/50 rounded-[32px] border border-dashed border-slate-200">
          <Filter className="text-slate-300 animate-bounce" size={28} />
          <p className="text-xs font-extrabold text-slate-500 uppercase">กรุณาเลือกโซนการจัดการ</p>
          <p className="text-[10px] text-slate-400 max-w-xs leading-relaxed">
            คุณได้ซ่อนทุกโซนการจัดการอยู่ กรุณาเปิดการแสดงผลอย่างน้อยหนึ่งโซนเพื่อดูรายละเอียดกราฟ
          </p>
          <button
            type="button"
            onClick={() => setHiddenTrendZoneIds([])}
            className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black tracking-wider uppercase transition-all shadow-md shadow-emerald-100 mt-2"
          >
            แสดงโซนทั้งหมด (Show All)
          </button>
        </div>
      ) : !hasAnySpeciesSelected ? (
        <div className="flex flex-col items-center justify-center py-14 text-center space-y-3 bg-slate-50/50 rounded-[32px] border border-dashed border-slate-200">
          <Bug className="text-slate-300 animate-bounce" size={28} />
          <p className="text-xs font-extrabold text-slate-500 uppercase">กรุณาเลือกสายพันธุ์ศัตรูพืช</p>
          <p className="text-[10px] text-slate-400 max-w-xs leading-relaxed">
            คุณได้ปิดการแสดงผลของสายพันธุ์ศัตรูพืชทั้งหมด กรุณาเปิดอย่างน้อยหนึ่งสายพันธุ์เพื่อประมวลผลแนวโน้มการสะสม
          </p>
          <button
            type="button"
            onClick={() => setVisiblePestSpecies({ aphid: true, mite: true, whitefly: true })}
            className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-black tracking-wider uppercase transition-all shadow-md shadow-emerald-100 mt-2"
          >
            เปิดทุกสายพันธุ์ (Select All Species)
          </button>
        </div>
      ) : (
        <>
          {/* Quick Click Time Period Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 pb-2 border-b border-slate-100/80">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Calendar size={12} className="text-emerald-500" />
                คลิกเลือกช่วงเวลาเพื่อกรองงาน Farm Operations:
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((m) => {
                  const isSelected = selectedPestPeriod?.month === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleDataPointClick(m)}
                      className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                        isSelected
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200 scale-105 ring-2 ring-emerald-300'
                          : 'bg-slate-100/90 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
                      }`}
                    >
                      <span>{m}</span>
                      {isSelected && <CheckCircle2 size={10} className="fill-white text-emerald-600" />}
                    </button>
                  );
                })}
              </div>
            </div>
            {selectedPestPeriod && onClearPestPeriod && (
              <button
                type="button"
                onClick={onClearPestPeriod}
                className="text-[9px] font-bold text-rose-500 hover:text-rose-700 transition-colors flex items-center gap-1"
              >
                <X size={10} />
                <span>รีเซ็ตตัวกรองช่วงเวลา</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-center">
            {/* Recharts Chart with Framer Motion layout animation & responsive hook values */}
            <motion.div
              layout
              transition={{ layout: { duration: 0.4, ease: 'easeInOut' } }}
              className="xl:col-span-3 h-72 w-full min-h-0 min-w-0 relative"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={pestTrendData}
                  margin={config.chartMargin}
                  onClick={(e: any) => {
                    if (e && e.activeLabel) {
                      handleDataPointClick(String(e.activeLabel), e.activePayload);
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    interval={config.tickInterval}
                    tick={{
                      fontSize: config.tickFontSize,
                      fill: '#64748b',
                      fontWeight: 600,
                    }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: config.tickFontSize,
                      fill: '#64748b',
                      fontWeight: 600,
                    }}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-slate-900/95 text-white p-3.5 sm:p-4 rounded-2xl shadow-xl border border-slate-800 text-[11px] font-sans space-y-2 min-w-[200px] cursor-pointer">
                            <div className="font-bold font-mono text-slate-300 text-xs border-b border-slate-800 pb-1.5 flex justify-between items-center">
                              <span>{label} 2026</span>
                              <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded text-[10px]">Pest Index</span>
                            </div>
                            <div className="space-y-1.5">
                              {payload.map((p, idx) => (
                                <div key={idx} className="flex justify-between items-center gap-4">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className="w-2 h-2 rounded-full inline-block"
                                      style={{ backgroundColor: p.stroke }}
                                    />
                                    <span className="text-slate-300 max-w-[130px] truncate">
                                      {p.name}
                                    </span>
                                  </div>
                                  <span className="font-mono font-bold text-white text-right">
                                    {p.value} จุด
                                  </span>
                                </div>
                              ))}
                            </div>
                            <div className="mt-2.5 pt-2 border-t border-slate-800 text-[9.5px] text-emerald-300 font-bold flex items-center justify-between bg-emerald-500/10 px-2 py-1 rounded-lg">
                              <span>👆 คลิกเพื่อกรอง Farm Operations</span>
                              <span className="text-emerald-400">Pest Tasks</span>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend
                    layout={config.legendLayout}
                    align={config.legendAlign}
                    verticalAlign={config.legendVerticalAlign}
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={config.legendWrapperStyle}
                  />
                  {activeZones.map((zone) => (
                    <Line
                      key={zone.id}
                      type="monotone"
                      dataKey={zone.name}
                      stroke={zone.color}
                      strokeWidth={2.5}
                      dot={{
                        r: config.isCompact ? 3.5 : 4.5,
                        strokeWidth: 2,
                        fill: '#fff',
                        cursor: 'pointer',
                        onClick: (_: any, dotPayload: any) => {
                          const month = dotPayload?.payload?.month;
                          if (month) handleDataPointClick(month, dotPayload.payload);
                        }
                      }}
                      activeDot={{
                        r: 6.5,
                        stroke: '#fff',
                        strokeWidth: 2.5,
                        cursor: 'pointer',
                        onClick: (_: any, eventPayload: any) => {
                          const month = eventPayload?.payload?.month;
                          if (month) handleDataPointClick(month, eventPayload.payload);
                        }
                      }}
                      isAnimationActive={true}
                      animationDuration={500}
                      animationEasing="ease-in-out"
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Seasonal Insight Sidebar Card */}
            <motion.div
              layout
              transition={{ layout: { duration: 0.35, ease: 'easeInOut' } }}
              className="xl:col-span-1 bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-100 h-full flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Info size={12} className="text-blue-500" /> AI Insights & Observations
                </h4>
                <div className="space-y-2.5">
                  <div className="p-2.5 bg-white rounded-xl border border-slate-100 shadow-2xs">
                    <p className="text-[9.5px] font-black text-slate-700">
                      ☀️ มีนาคม - พฤษภาคม (ช่วงหน้าร้อน):
                    </p>
                    <p className="text-[8.5px] text-slate-500 leading-relaxed mt-0.5">
                      เป็นฤดูฝนแล้ง อุณหภูมิสูงและมีความชื้นสัมพัทธ์ต่ำ ทำให้เพลี้ยไฟและไรแดงระบาดสูงขึ้นเฉลี่ย 150% ในโซนที่ขาดน้ำ
                    </p>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-slate-100 shadow-2xs">
                    <p className="text-[9.5px] font-black text-slate-700">
                      🌧️ มิถุนายน (เริ่มต้นฤดูฝน):
                    </p>
                    <p className="text-[8.5px] text-slate-500 leading-relaxed mt-0.5">
                      มีโอกาสเกิดการระบาดของโรคราน้ำค้างและหนอนเจาะสมอฝักใต้ความชื้นดินที่ชุ่มชื้นสูง แนะนำระบบระบายน้ำที่ดี
                    </p>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-200/60">
                <p className="text-[9px] text-slate-400 leading-relaxed">
                  *กราฟข้างต้นคำนวณและประมวลผลจากข้อมูลการสำรวจรายเดือนด้วยกล้อง Multispectral ของโดรน และประสานเข้ากับโมเดลคาดการณ์สภาพอากาศท้องถิ่น
                </p>
              </div>
            </motion.div>
          </div>

          {/* Dynamic Threat Alerts Section */}
          {managementZones.length > 0 && hasAnySpeciesSelected && (
            <motion.div
              layout
              transition={{ layout: { duration: 0.35, ease: 'easeInOut' } }}
              className="mt-6 pt-6 border-t border-slate-100/90 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-rose-50 rounded-xl text-rose-500 shrink-0">
                    <AlertCircle size={16} className="animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      การแจ้งเตือนความเสี่ยงสะสมรายฤดูกาล (Seasonal Threat Alerts)
                      <span className="bg-rose-500 text-white text-[9px] font-mono font-black px-2 py-0.5 rounded-full">
                        {dynamicSeasonalAlerts.length} Warnings
                      </span>
                    </h4>
                    <p className="text-[9.5px] text-slate-400">
                      วิเคราะห์ความเสี่ยงสะสมสูงสุดในช่วงหน้าร้อน ร่วมกับดัชนีระบาดของแต่ละสายพันธุ์ที่เลือก
                    </p>
                  </div>
                </div>

                {dynamicSeasonalAlerts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      showToast(
                        '🌾 เริ่มดำเนินการควบคุมทางชีวภาพและปรับระบบพ่นหมอกความชื้นในทุกโซนที่มีความเสี่ยงแล้ว!',
                        'success',
                        'Mitigation Deployed'
                      );
                    }}
                    className="px-3 py-1.5 bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-extrabold text-[10px] tracking-wider uppercase rounded-xl transition-all shadow-md shadow-rose-100 flex items-center gap-1.5 shrink-0"
                  >
                    <WandSparkles size={11} className="animate-pulse" />
                    จัดการความเสี่ยงทั้งหมด (Mitigate All)
                  </button>
                )}
              </div>

              {dynamicSeasonalAlerts.length === 0 ? (
                <div className="bg-emerald-50/40 border border-emerald-100/60 rounded-2xl p-4 flex items-center gap-3.5">
                  <div className="w-7 h-7 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 font-bold text-xs shrink-0">
                    ✓
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-700">
                      ระบบทำงานปกติ (All Systems Clear)
                    </p>
                    <p className="text-[9.5px] text-slate-500 leading-relaxed">
                      ไม่พบสภาวะความหนาแน่นวิกฤตของศัตรูพืชที่เลือกในขณะนี้ สภาพแวดล้อมยังคงอยู่ในเกณฑ์ปลอดภัย
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <AnimatePresence>
                    {dynamicSeasonalAlerts.map((alert) => {
                      const isCritical = alert.riskLevel === 'critical';
                      const isHigh = alert.riskLevel === 'high';

                      const cardBg = isCritical
                        ? 'bg-rose-50/40 border-rose-100/80 hover:bg-rose-50/60'
                        : isHigh
                          ? 'bg-amber-50/30 border-amber-100/80 hover:bg-amber-50/50'
                          : 'bg-slate-50/50 border-slate-100 hover:bg-slate-50/80';

                      const badgeColor = isCritical
                        ? 'bg-rose-500 text-white shadow-sm shadow-rose-100'
                        : isHigh
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-500 text-white';

                      return (
                        <motion.div
                          key={alert.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.25 }}
                          className={`border rounded-2xl p-4 flex flex-col justify-between space-y-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs ${cardBg}`}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-white"
                                  style={{ backgroundColor: alert.zoneColor }}
                                />
                                <span className="text-[11px] font-black text-slate-700 truncate max-w-[120px]">
                                  {alert.zoneName}
                                </span>
                              </div>
                              <span
                                className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${badgeColor}`}
                              >
                                {alert.pestEmoji} {alert.riskLevel}
                              </span>
                            </div>

                            <div>
                              <h5 className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                                <span>ชนิดศัตรูพืช:</span>
                                <span className="text-emerald-700">{alert.pestLabel}</span>
                              </h5>
                              <p className="text-[9.5px] text-slate-500 leading-relaxed mt-1">
                                {alert.message}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-2 pt-2.5 border-t border-slate-100/80">
                            <div className="space-y-1">
                              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                                มาตรการควบคุมชีวภาพ (Recommended Protocol):
                              </p>
                              <p className="text-[9px] text-slate-600 bg-white/70 p-2 rounded-xl border border-slate-100/50 leading-relaxed">
                                {alert.action}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                showToast(
                                  `🚀 สั่งการปล่อยโดรนเพื่อกระจายชีวภัณฑ์กำจัด ${alert.pestLabel} ในพื้นที่ ${alert.zoneName} สำเร็จ!`,
                                  'success',
                                  'Protocol Initiated'
                                );
                              }}
                              className={`w-full py-1.5 text-center font-black text-[9px] tracking-wider uppercase rounded-xl transition-all active:scale-95 flex items-center justify-center gap-1.5 ${
                                isCritical
                                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                                  : isHigh
                                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                                    : 'bg-slate-700 hover:bg-slate-800 text-white'
                              }`}
                            >
                              <span>สั่งฉีดชีวภัณฑ์เฉพาะจุด</span>
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  );
};

export default SeasonalPestTrendsChart;
