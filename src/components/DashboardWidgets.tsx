import React, { useState, useEffect } from 'react';
import { triggerTaskConfetti } from '../utils/confetti';
import { 
  calculateStageTransitionInfo, 
  isTaskRelatedToUpcomingTransition, 
  getRecommendedTransitionTasks 
} from '../utils/growthStageTasks';
import { 
  Droplets, 
  FlaskConical, 
  Thermometer, 
  Sprout, 
  ClipboardList, 
  Camera, 
  TrendingUp, 
  WandSparkles, 
  ShieldAlert, 
  Check, 
  CheckCircle,
  AlertCircle,
  Zap,
  Sparkles,
  ArrowRight,
  Plus,
  Clock,
  Filter,
  Bug,
  X
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  LineChart, 
  Line, 
  ReferenceLine 
} from 'recharts';
import { motion } from 'motion/react';

// Helper to filter tasks by pest period month
export function isTaskInPestPeriod(task: FarmTask, periodMonth: string): boolean {
  if (task.category !== 'pest-control') return false;
  if (!periodMonth) return true;

  const monthShorts = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const targetMonthIndex = monthShorts.findIndex(m => m.toLowerCase() === periodMonth.toLowerCase());
  
  if (targetMonthIndex !== -1 && task.dueDate) {
    const taskDate = new Date(task.dueDate);
    if (!isNaN(taskDate.getTime()) && taskDate.getMonth() === targetMonthIndex) {
      return true;
    }
  }

  // Also check if task title or description explicitly matches the month
  const taskText = `${task.title} ${task.description || ''}`.toLowerCase();
  const monthLower = periodMonth.toLowerCase();
  if (taskText.includes(monthLower)) return true;

  // Include general pest control tasks as well
  return true;
}

// Types
export interface SoilData {
  moisture: number;
  ph: number;
  temperature: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  lastUpdated?: string;
}

export interface CropConfig {
  id: string;
  name: string;
  nameEn: string;
  optimal: {
    ph: { min: number; max: number };
    n: { min: number; max: number };
    p: { min: number; max: number };
    k: { min: number; max: number };
  };
}

export interface FarmTask {
  id: string;
  title: string;
  category: 'irrigation' | 'fertilization' | 'pest-control' | 'harvest' | 'maintenance' | 'other';
  completed: boolean;
  description: string;
  dueDate: string;
  priority?: 'low' | 'medium' | 'high';
  fieldId?: string;
  zoneId?: string;
  targetStage?: string;
  isStageTransitionTask?: boolean;
}

// 1. Environmental Sensors Widget
export const EnvironmentalSensorsWidget: React.FC<{
  soilData: SoilData;
  sensorError: string | null;
  nextSoilRetryIn: number | null;
  refreshSoilData: () => void;
  selectedCrop: CropConfig;
  isCompactMode?: boolean;
  managementZones?: any[];
  zoneSoilAverages?: Record<string, any>;
}> = ({ 
  soilData, 
  sensorError, 
  nextSoilRetryIn, 
  refreshSoilData, 
  selectedCrop,
  isCompactMode = false,
  managementZones = [],
  zoneSoilAverages = {}
}) => {
  if (isCompactMode) {
    return (
      <div className="bg-white rounded-3xl p-4 border border-slate-100/80 shadow-md shadow-slate-100/40 space-y-3 h-full flex flex-col justify-between transition-all duration-300">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-50 mb-2.5">
            <div>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Environmental Sensors & Zones</h3>
              <h4 className="text-sm font-bold text-slate-800">เซนเซอร์และโซนการจัดการแบบย่อ</h4>
            </div>
            <button 
              onClick={refreshSoilData}
              className={`px-2 py-1 text-[9px] font-bold rounded-lg border transition-colors flex items-center gap-1 ${
                sensorError 
                  ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200' 
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${sensorError ? 'bg-rose-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`}></span>
              {sensorError ? `Offline` : `Live`}
            </button>
          </div>

          {/* Combined Grid of Sensors and Management Zones */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Left Column: Compact Sensors & NPK */}
            <div className="space-y-3">
              <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest block mb-1">Soil Sensors</span>
              <div className="grid grid-cols-3 gap-2">
                {/* Moisture */}
                <div className="p-2 bg-blue-50/40 rounded-xl border border-blue-100/30 flex flex-col justify-between h-[72px]">
                  <span className="text-[10px] font-bold text-blue-900 truncate">Moisture</span>
                  <div>
                    <span className="text-sm font-black text-blue-950 font-mono">{soilData.moisture}%</span>
                    <div className="w-full bg-blue-100/60 h-1 rounded-full overflow-hidden mt-0.5">
                      <div className="bg-blue-500 h-full rounded-full transition-all duration-1000" style={{ width: `${soilData.moisture}%` }} />
                    </div>
                  </div>
                </div>

                {/* pH */}
                <div className="p-2 bg-purple-50/40 rounded-xl border border-purple-100/30 flex flex-col justify-between h-[72px]">
                  <span className="text-[10px] font-bold text-purple-900 truncate">Soil pH</span>
                  <div>
                    <span className="text-sm font-black text-purple-950 font-mono">{soilData.ph.toFixed(1)}</span>
                    <span className="text-[8px] text-purple-700/80 font-bold block truncate">
                      {soilData.ph >= selectedCrop.optimal.ph.min && soilData.ph <= selectedCrop.optimal.ph.max ? 'Optimal' : 'Off'}
                    </span>
                  </div>
                </div>

                {/* Temp */}
                <div className="p-2 bg-orange-50/40 rounded-xl border border-orange-100/30 flex flex-col justify-between h-[72px]">
                  <span className="text-[10px] font-bold text-orange-900 truncate">Temp</span>
                  <div>
                    <span className="text-sm font-black text-orange-950 font-mono">{soilData.temperature.toFixed(1)}°C</span>
                    <span className="text-[8px] text-orange-700/80 font-bold block">Optimal</span>
                  </div>
                </div>
              </div>

              {/* NPK Summary strip */}
              <div className="bg-slate-50/50 p-2 rounded-xl border border-slate-100">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1.5">NPK Macronutrients</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {/* N */}
                  <div className="flex items-center justify-between bg-white px-1.5 py-1 rounded-md border border-slate-100">
                    <span className="text-[9px] font-bold text-slate-500">N: {soilData.nitrogen}</span>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      soilData.nitrogen < selectedCrop.optimal.n.min ? 'bg-rose-500' :
                      soilData.nitrogen > selectedCrop.optimal.n.max ? 'bg-amber-500' :
                      'bg-emerald-500'
                    }`} />
                  </div>
                  {/* P */}
                  <div className="flex items-center justify-between bg-white px-1.5 py-1 rounded-md border border-slate-100">
                    <span className="text-[9px] font-bold text-slate-500">P: {soilData.phosphorus}</span>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      soilData.phosphorus < selectedCrop.optimal.p.min ? 'bg-rose-500' :
                      soilData.phosphorus > selectedCrop.optimal.p.max ? 'bg-amber-500' :
                      'bg-emerald-500'
                    }`} />
                  </div>
                  {/* K */}
                  <div className="flex items-center justify-between bg-white px-1.5 py-1 rounded-md border border-slate-100">
                    <span className="text-[9px] font-bold text-slate-500">K: {soilData.potassium}</span>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      soilData.potassium < selectedCrop.optimal.k.min ? 'bg-rose-500' :
                      soilData.potassium > selectedCrop.optimal.k.max ? 'bg-amber-500' :
                      'bg-emerald-500'
                    }`} />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Management Zones Overview */}
            <div className="space-y-2 border-t md:border-t-0 md:border-l border-slate-100 md:pl-4 pt-2 md:pt-0">
              <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest block mb-1">Management Zones Status</span>
              {managementZones.length === 0 ? (
                <div className="flex items-center justify-center h-[110px] text-[10px] text-slate-400 bg-slate-50/50 rounded-xl border border-dashed">
                  ไม่มีข้อมูลโซนในแปลงนี้
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[125px] overflow-y-auto pr-0.5">
                  {managementZones.map(z => {
                    const metrics = zoneSoilAverages[z.id] || { avgMoisture: 40, avgPH: 6.2, moistureStatus: 'optimal', phStatus: 'optimal', overallScore: 85 };
                    
                    return (
                      <div key={z.id} className="flex items-center justify-between p-1.5 bg-slate-50 hover:bg-indigo-50/30 rounded-lg border border-slate-100 transition-colors">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0 border border-white" style={{ backgroundColor: z.color || '#cbd5e1' }} />
                          <div className="truncate">
                            <p className="text-[10.5px] font-bold text-slate-700 leading-tight truncate">{z.name}</p>
                            <p className="text-[8px] text-slate-400 capitalize">{z.type || 'Experimental'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right">
                            <span className="text-[10px] font-mono font-bold text-slate-600 block leading-none">{metrics.avgMoisture}% RH</span>
                            <span className="text-[8px] text-slate-400 block mt-0.5 font-mono">pH {metrics.avgPH.toFixed(1)}</span>
                          </div>
                          <div className={`px-1.5 py-0.5 rounded text-[9px] font-black leading-none ${
                            metrics.overallScore >= 80 ? 'bg-emerald-100 text-emerald-800' :
                            metrics.overallScore >= 60 ? 'bg-amber-100 text-amber-800' :
                            'bg-rose-100 text-rose-800'
                          }`}>
                            {metrics.overallScore}%
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100/80 shadow-md shadow-slate-100/40 space-y-6 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-4 border-b border-slate-50 mb-4">
          <div>
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Environmental Sensors (เซนเซอร์สภาพแวดล้อม)</h3>
            <h4 className="text-base font-bold text-slate-800 mt-1">สถานะดินและสารอาหารปัจจุบัน</h4>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={refreshSoilData}
              className={`px-3 py-1.5 text-[10px] font-bold rounded-xl border transition-colors flex items-center gap-1.5 ${
                sensorError 
                  ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200' 
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
              }`}
              title="Refresh sensors data"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${sensorError ? 'bg-rose-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`}></span>
              {sensorError ? `Offline • Retry in ${nextSoilRetryIn ?? 0}s` : `Live ${soilData.lastUpdated || ''}`}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {/* Soil Moisture */}
          <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/40 flex flex-col justify-between h-[120px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-900 uppercase tracking-wider">Moisture</span>
              <Droplets className="text-blue-500" size={18} />
            </div>
            <div>
              <div className="text-2xl font-black text-blue-950 font-mono">{soilData.moisture}%</div>
              <div className="w-full bg-blue-100/60 h-1.5 rounded-full mt-2 overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full transition-all duration-1000" style={{ width: `${soilData.moisture}%` }} />
              </div>
            </div>
          </div>

          {/* Soil pH */}
          <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-100/40 flex flex-col justify-between h-[120px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">Soil pH</span>
              <FlaskConical className="text-purple-500" size={18} />
            </div>
            <div>
              <div className="text-2xl font-black text-purple-950 font-mono">{soilData.ph.toFixed(1)}</div>
              <p className="text-[10px] text-purple-700/80 font-bold mt-1.5 truncate">
                Status: {soilData.ph >= selectedCrop.optimal.ph.min && soilData.ph <= selectedCrop.optimal.ph.max ? 'Optimal (ปกติ)' : 'Slightly Off'}
              </p>
            </div>
          </div>

          {/* Temperature */}
          <div className="p-4 bg-orange-50/50 rounded-2xl border border-orange-100/40 flex flex-col justify-between h-[120px]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-orange-900 uppercase tracking-wider">Soil Temp</span>
              <Thermometer className="text-orange-500" size={18} />
            </div>
            <div>
              <div className="text-2xl font-black text-orange-950 font-mono">{soilData.temperature.toFixed(1)}°C</div>
              <p className="text-[10px] text-orange-700/80 font-bold mt-1.5">Status: Optimal (ปกติ)</p>
            </div>
          </div>
        </div>
      </div>

      {/* NPK Status Section */}
      <div className="pt-4 border-t border-slate-50">
        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Nutrient Levels (NPK Macronutrients)</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Nitrogen */}
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Nitrogen (N)</span>
              <div className="text-sm font-bold text-slate-800 font-mono">{soilData.nitrogen} <span className="text-[9px] text-slate-400">mg/kg</span></div>
            </div>
            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
              soilData.nitrogen < selectedCrop.optimal.n.min ? 'bg-rose-50 text-rose-600 border border-rose-100' :
              soilData.nitrogen > selectedCrop.optimal.n.max ? 'bg-amber-50 text-amber-600 border border-amber-100' :
              'bg-emerald-50 text-emerald-600 border border-emerald-100'
            }`}>
              {soilData.nitrogen < selectedCrop.optimal.n.min ? 'Low' : soilData.nitrogen > selectedCrop.optimal.n.max ? 'High' : 'Optimal'}
            </span>
          </div>

          {/* Phosphorus */}
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Phosphorus (P)</span>
              <div className="text-sm font-bold text-slate-800 font-mono">{soilData.phosphorus} <span className="text-[9px] text-slate-400">mg/kg</span></div>
            </div>
            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
              soilData.phosphorus < selectedCrop.optimal.p.min ? 'bg-rose-50 text-rose-600 border border-rose-100' :
              soilData.phosphorus > selectedCrop.optimal.p.max ? 'bg-amber-50 text-amber-600 border border-amber-100' :
              'bg-emerald-50 text-emerald-600 border border-emerald-100'
            }`}>
              {soilData.phosphorus < selectedCrop.optimal.p.min ? 'Low' : soilData.phosphorus > selectedCrop.optimal.p.max ? 'High' : 'Optimal'}
            </span>
          </div>

          {/* Potassium */}
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase">Potassium (K)</span>
              <div className="text-sm font-bold text-slate-800 font-mono">{soilData.potassium} <span className="text-[9px] text-slate-400">mg/kg</span></div>
            </div>
            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
              soilData.potassium < selectedCrop.optimal.k.min ? 'bg-rose-50 text-rose-600 border border-rose-100' :
              soilData.potassium > selectedCrop.optimal.k.max ? 'bg-amber-50 text-amber-600 border border-amber-100' :
              'bg-emerald-50 text-emerald-600 border border-emerald-100'
            }`}>
              {soilData.potassium < selectedCrop.optimal.k.min ? 'Low' : soilData.potassium > selectedCrop.optimal.k.max ? 'High' : 'Optimal'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// 2. Crop Details & Progress Widget
export const CropProgressWidget: React.FC<{
  selectedCrop: CropConfig;
  plantingDate: string;
  daysSincePlanting: number;
  currentStage: string;
  STAGE_DETAILS: { id: string; label: string; icon: React.ComponentType<any> }[];
  isCompactMode?: boolean;
}> = ({ selectedCrop, plantingDate, daysSincePlanting, currentStage, STAGE_DETAILS, isCompactMode = false }) => {
  return (
    <div className={`bg-white rounded-3xl border border-slate-100/80 shadow-md shadow-slate-100/40 flex flex-col justify-between h-full transition-all duration-300 ${isCompactMode ? 'p-4 space-y-3' : 'p-6'}`}>
      <div>
        <div className={`flex items-center justify-between border-b border-slate-50 ${isCompactMode ? 'pb-2 mb-2.5' : 'pb-4 mb-4'}`}>
          <div>
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Crop Progress (ความคืบหน้า)</h3>
            <h4 className={`${isCompactMode ? 'text-sm' : 'text-base'} font-bold text-slate-800 mt-1`}>พืชและระยะการเพาะปลูก</h4>
          </div>
          <div className={`bg-emerald-50 text-emerald-600 rounded-xl ${isCompactMode ? 'p-1.5' : 'p-2'}`}>
            <Sprout size={isCompactMode ? 14 : 18} />
          </div>
        </div>

        <div className={`space-y-2 text-xs ${isCompactMode ? 'text-[11px]' : 'text-xs'}`}>
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-400 uppercase">Crop Variety:</span>
            <span className="font-bold text-slate-800">{selectedCrop.name}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-400 uppercase">Planting Date:</span>
            <span className="font-bold text-slate-800">{plantingDate}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-400 uppercase">Growing Duration:</span>
            <span className="font-bold text-slate-800">{daysSincePlanting} วัน</span>
          </div>
        </div>
      </div>

      <div className={`border-t border-slate-50 ${isCompactMode ? 'pt-3 mt-3' : 'pt-6 mt-6'}`}>
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">Current Growth Phase</h4>
        <div className="grid grid-cols-4 gap-1 relative">
          <div className="absolute top-4 left-[12.5%] right-[12.5%] h-0.5 bg-slate-100 -z-0"></div>
          
          {STAGE_DETAILS.map((stage) => {
            const isCurrent = currentStage === stage.id;
            const isActiveOrPast = STAGE_DETAILS.findIndex(s => s.id === currentStage) >= STAGE_DETAILS.findIndex(s => s.id === stage.id);
            const StageIcon = stage.icon;

            return (
              <div key={stage.id} className="flex flex-col items-center gap-1 z-10 relative">
                <div className={`rounded-full flex items-center justify-center transition-all ${
                  isCompactMode ? 'w-6 h-6' : 'w-8 h-8'
                } ${
                  isCurrent ? 'bg-emerald-600 text-white ring-2 ring-emerald-100 shadow-md' :
                  isActiveOrPast ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-50 text-slate-300'
                }`}>
                  <StageIcon size={isCompactMode ? 11 : 14} />
                </div>
                <span className={`text-[9px] font-bold text-center leading-tight truncate w-full ${isCurrent ? 'text-emerald-700 font-bold' : 'text-slate-400'}`}>
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// 3. Operation Analytics Widget
export interface CategoryStat {
  category: string;
  count: number;
  completed: number;
  color: string;
  label: string;
  labelTh: string;
}

export const OperationAnalyticsWidget: React.FC<{
  dashboardCategoryStats: CategoryStat[];
  dashboardChartType: 'pie' | 'bar';
  setDashboardChartType: (type: 'pie' | 'bar') => void;
  isCompactMode?: boolean;
}> = ({ dashboardCategoryStats, dashboardChartType, setDashboardChartType, isCompactMode = false }) => {
  return (
    <div className={`bg-white rounded-3xl border border-slate-100/80 shadow-md shadow-slate-100/40 h-full flex flex-col justify-between transition-all duration-300 ${isCompactMode ? 'p-4 space-y-3' : 'p-6'}`}>
      <div>
        <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-50 ${isCompactMode ? 'pb-2 mb-3' : 'pb-4 mb-6'}`}>
          <div>
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Operation Analytics (วิเคราะห์กิจกรรม)</h3>
            <h4 className={`${isCompactMode ? 'text-sm' : 'text-base'} font-bold text-slate-800 mt-1`}>สัดส่วนกิจกรรมดูแลรักษาสวน</h4>
          </div>
          
          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100 shadow-inner">
            <button
              onClick={() => setDashboardChartType('pie')}
              className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-wider transition-all ${
                dashboardChartType === 'pie'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Pie
            </button>
            <button
              onClick={() => setDashboardChartType('bar')}
              className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-wider transition-all ${
                dashboardChartType === 'bar'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Bar
            </button>
          </div>
        </div>

        {dashboardCategoryStats.length === 0 ? (
          <div className={`${isCompactMode ? 'h-[130px]' : 'h-[220px]'} flex flex-col items-center justify-center text-center p-4 bg-slate-50 rounded-2xl border border-slate-100/50`}>
            <ClipboardList className="text-slate-300 mb-1" size={isCompactMode ? 24 : 32} />
            <p className="text-[10px] font-bold text-slate-500">ยังไม่มีประวัติกิจกรรมหรือรายการงานสำหรับการวิเคราะห์</p>
          </div>
        ) : (
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 items-center`}>
            <div className={`md:col-span-2 ${isCompactMode ? 'h-[130px]' : 'h-[220px]'}`}>
              <ResponsiveContainer width="100%" height="100%">
                {dashboardChartType === 'pie' ? (
                  <PieChart>
                    <Pie
                      data={dashboardCategoryStats}
                      cx="50%"
                      cy="50%"
                      innerRadius={isCompactMode ? 35 : 60}
                      outerRadius={isCompactMode ? 50 : 80}
                      paddingAngle={4}
                      dataKey="count"
                    >
                      {dashboardCategoryStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.06)' }}
                      formatter={(value, name, props: any) => [`${value} รายการ`, props.payload.labelTh]}
                    />
                  </PieChart>
                ) : (
                  <BarChart data={dashboardCategoryStats} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="labelTh" tickLine={false} axisLine={false} tick={{ fontSize: 8, fill: '#64748b', fontWeight: 600 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 8, fill: '#64748b' }} allowDecimals={false} />
                    <Tooltip 
                      cursor={{ fill: 'rgba(241, 245, 249, 0.4)' }}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.06)' }}
                      formatter={(value) => [`${value} รายการ`, 'จำนวนงาน']}
                    />
                    <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                      {dashboardCategoryStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>

            <div className={`space-y-1.5 overflow-y-auto pr-1 ${isCompactMode ? 'max-h-[130px] grid grid-cols-2 md:grid-cols-1 gap-1' : 'max-h-[220px]'}`}>
              {dashboardCategoryStats.map((stat) => (
                <div key={stat.category} className="flex items-center justify-between p-1.5 bg-slate-50/50 rounded-xl border border-slate-100/60">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: stat.color }} />
                    <span className="text-[9px] font-bold text-slate-600 truncate">{stat.labelTh}</span>
                  </div>
                  <span className="text-[9px] font-black text-slate-800 font-mono shrink-0 ml-1">
                    {stat.completed}/{stat.count} เสร็จ
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// 4. Leaf Diagnostics Widget
export const LeafDiagnosticsWidget: React.FC<{
  gallery: any[];
  setActiveTab: (tab: 'dashboard' | 'analysis' | 'soil' | 'tasks' | 'yield' | 'ai' | 'management') => void;
  isCompactMode?: boolean;
}> = ({ gallery, setActiveTab, isCompactMode = false }) => {
  return (
    <div className={`bg-white rounded-3xl border border-slate-100/80 shadow-md shadow-slate-100/40 flex flex-col justify-between h-full transition-all duration-300 ${isCompactMode ? 'p-4 space-y-3' : 'p-6'}`}>
      <div>
        <div className={`flex items-center justify-between border-b border-slate-50 ${isCompactMode ? 'pb-2 mb-2.5' : 'pb-4 mb-4'}`}>
          <div>
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Latest AI Leaf Scan (ผลวินิจฉัย)</h3>
            <h4 className={`${isCompactMode ? 'text-sm' : 'text-base'} font-bold text-slate-800 mt-1`}>วิเคราะห์ใบพืชล่าสุด</h4>
          </div>
          <div className={`bg-rose-50 text-rose-600 rounded-xl ${isCompactMode ? 'p-1.5' : 'p-2'}`}>
            <Camera size={isCompactMode ? 14 : 18} />
          </div>
        </div>

        {gallery.length === 0 ? (
          <div className={`flex flex-col items-center justify-center text-center p-4 bg-slate-50 rounded-2xl border border-slate-100/50 ${isCompactMode ? 'h-[110px]' : 'h-[150px]'}`}>
            <Camera className="text-slate-300 mb-1" size={isCompactMode ? 18 : 24} />
            <p className="text-[10px] font-bold text-slate-500">ยังไม่มีการสแกนโรคพืชในแปลงนี้</p>
            <button
              onClick={() => setActiveTab('analysis')}
              className="mt-2 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[8px] font-black uppercase tracking-widest rounded-lg shadow-sm transition-all"
            >
              Scan Leaf Now
            </button>
          </div>
        ) : (() => {
          const latestScan = gallery[0];
          return (
            <div className={isCompactMode ? 'space-y-2' : 'space-y-4'}>
              <div className="flex items-center gap-3">
                <img 
                  src={latestScan.imageSrc} 
                  alt="Latest leaf scan" 
                  className={`object-cover rounded-xl border border-slate-100/50 shrink-0 ${isCompactMode ? 'w-11 h-11' : 'w-14 h-14'}`}
                  referrerPolicy="no-referrer"
                />
                <div className="overflow-hidden">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${latestScan.dominantType === 'Healthy' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                    <span className="text-xs font-bold text-slate-800 truncate block">
                      {latestScan.dominantType === 'Healthy' ? 'ใบปกติแข็งแรงดี' : `พบอาการขาดธาตุ ${latestScan.dominantType}`}
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-400 mt-0.5 font-medium">{latestScan.date} • {latestScan.stage}</p>
                  <div className="mt-0.5 text-[10px] font-black text-emerald-600">คะแนนสุขภาพ: {latestScan.healthScore}%</div>
                </div>
              </div>
              <p className={`text-[10px] text-slate-500 leading-relaxed bg-slate-50 rounded-xl border border-slate-100 truncate-2-lines italic ${isCompactMode ? 'p-2' : 'p-2.5'}`}>
                "{latestScan.notes}"
              </p>
            </div>
          );
        })()}
      </div>

      <button
        onClick={() => setActiveTab('analysis')}
        className={`w-full bg-slate-900 text-white hover:bg-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-md transition-all flex items-center justify-center gap-2 ${isCompactMode ? 'mt-2.5 py-2' : 'mt-4 py-2.5'}`}
      >
        <Camera size={12} />
        <span>AI Leaf Diagnostic Hub</span>
      </button>
    </div>
  );
};

// 5. Crop Height Analytics Widget
export const CropHeightAnalyticsWidget: React.FC<{
  activeField: { id: string; name: string; cropId: string; plantingDate: string };
  CROP_CONFIGS: any[];
  daysSinceActivePlanting: number;
  newHeightDayInput: string;
  newHeightInput: string;
  setNewHeightDayInput: (v: string) => void;
  setNewHeightInput: (v: string) => void;
  handleAddHeightRecording: (heightVal: number, dayVal: number, fieldId: string, fieldName: string) => void;
  growthVigorStatus: 'normal' | 'vigorous' | 'stunted';
  growthComparisonMessage: string;
  heightChartData: any[];
  activeGrowthStages: any[];
  latestActualRecord: any;
  getLogisticHeight: (cropId: string, day: number) => number;
  isCompactMode?: boolean;
}> = ({
  activeField,
  CROP_CONFIGS,
  daysSinceActivePlanting,
  newHeightDayInput,
  newHeightInput,
  setNewHeightDayInput,
  setNewHeightInput,
  handleAddHeightRecording,
  growthVigorStatus,
  growthComparisonMessage,
  heightChartData,
  activeGrowthStages,
  latestActualRecord,
  getLogisticHeight,
  isCompactMode = false
}) => {
  return (
    <div id="crop-height-analytics-card" className={`bg-white rounded-3xl border border-slate-100/80 shadow-md shadow-slate-100/40 h-full transition-all duration-300 ${isCompactMode ? 'p-4 space-y-3' : 'p-6'}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-50 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp size={16} />
            </span>
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Crop Height Analytics (วิเคราะห์ส่วนสูง)</h3>
          </div>
          <h4 className="text-base font-bold text-slate-800 mt-1">การเติบโตและความสูงพืชสะสมรายวัน</h4>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            ความสูงทำนาย (Projected)
          </span>
          <span className="flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            ความสูงวัดจริง (Actual)
          </span>
        </div>
      </div>

      {latestActualRecord && (() => {
        const projectedAtDay = getLogisticHeight(activeField.cropId, latestActualRecord.dayOfCycle);
        const deviationPercent = ((latestActualRecord.height - projectedAtDay) / projectedAtDay) * 100;
        if (Math.abs(deviationPercent) > 15) {
          return (
            <div className="p-4 bg-rose-50/80 border border-rose-100 rounded-2xl flex items-start gap-3 shadow-sm mb-6 animate-pulse">
              <ShieldAlert size={18} className="text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-rose-900 text-xs">
                <h5 className="font-black uppercase tracking-wider text-rose-800">
                  แจ้งเตือนส่วนสูงเบี่ยงเบนวิกฤต (Critical Height Deviation Alert)
                </h5>
                <p className="leading-relaxed">
                  ส่วนสูงวัดจริงของ {CROP_CONFIGS.find(c => c.id === activeField.cropId)?.name || 'พืช'} ใน {activeField.name} คือ{' '}
                  <span className="font-extrabold">{latestActualRecord.height} ซม.</span> ซึ่งเบี่ยงเบนสะสม{' '}
                  <span className="font-extrabold text-rose-700">{(deviationPercent >= 0 ? '+' : '')}{deviationPercent.toFixed(1)}%</span>{' '}
                  จากเป้าหมายทำนาย ({projectedAtDay} ซม.) ในวันที่ {latestActualRecord.dayOfCycle}{' '}
                  (เกณฑ์วิกฤตที่เฝ้าระวังคือ 15%)
                </p>
                <div className="font-medium text-rose-700/80 border-t border-rose-200/50 pt-1.5 mt-1.5 space-y-0.5">
                  <span className="font-bold block">🚨 คำแนะนำการจัดการเชิงแก้ไข (Corrective Recommendations):</span>
                  {deviationPercent < 0 ? (
                    <span>• สภาวะพืชแคระแกร็น: แนะนำให้เสริมปุ๋ยไนโตรเจน (N), พรวนดินเพื่อลดการบีบอัดตัวของระบบราก หรือตรวจสอบแสงแดดในแต่ละวัน</span>
                  ) : (
                    <span>• สภาวะพืชเจริญเติบโตรวดเร็วเกินไป: แนะนำให้เตรียมค้ำพยุงต้นหลีกเลี่ยงการหักโค่น, เล็มกิ่ง และเน้นใส่ปุ๋ยสูตรฟอสฟอรัส-โพแทสเซียมเพื่อสร้างความมั่นคง</span>
                  )}
                </div>
              </div>
            </div>
          );
        }
        return null;
      })()}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-4 flex flex-col justify-between">
          <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">บันทึกความสูงประจำวัน</h5>
            <div className="space-y-2">
              <div>
                <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider block mb-1">อายุพืชเป็นวัน (Day of Cycle)</label>
                <input 
                  type="number"
                  min="1"
                  max="100"
                  placeholder={`Day ${daysSinceActivePlanting}`}
                  value={newHeightDayInput}
                  onChange={(e) => setNewHeightDayInput(e.target.value)}
                  className="w-full text-xs font-bold font-mono text-slate-800 bg-white border border-slate-200 rounded-xl px-3 py-2 outline-none focus:border-emerald-500 transition-all"
                />
              </div>
              <div>
                <label className="text-[8px] font-black text-slate-400 uppercase tracking-wider block mb-1">ความสูงจริง (cm)</label>
                <div className="relative">
                  <input 
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="เช่น 35.5"
                    value={newHeightInput}
                    onChange={(e) => setNewHeightInput(e.target.value)}
                    className="w-full text-xs font-bold font-mono text-slate-800 bg-white border border-slate-200 rounded-xl pl-3 pr-8 py-2 outline-none focus:border-emerald-500 transition-all"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">ซม.</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const dayVal = newHeightDayInput ? parseInt(newHeightDayInput) : daysSinceActivePlanting;
                  const heightVal = parseFloat(newHeightInput);
                  handleAddHeightRecording(heightVal, dayVal, activeField.id, activeField.name);
                }}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[9.5px] font-black uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5"
              >
                <Check size={11} />
                <span>บันทึกความสูงพืช</span>
              </button>
            </div>
          </div>

          <div className={`p-4 rounded-2xl border text-xs leading-relaxed ${
            growthVigorStatus === 'vigorous' 
              ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800'
              : growthVigorStatus === 'stunted'
              ? 'bg-rose-50/50 border-rose-100 text-rose-800'
              : 'bg-blue-50/50 border-blue-100 text-blue-800'
          }`}>
            <div className="flex items-center gap-1.5 font-bold mb-1.5">
              <WandSparkles size={12} className={growthVigorStatus === 'vigorous' ? 'text-emerald-600' : growthVigorStatus === 'stunted' ? 'text-rose-600' : 'text-blue-600'} />
              <span>AI Agronomy Insights</span>
            </div>
            <p className="text-[10px] font-medium leading-relaxed">{growthComparisonMessage}</p>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className={`w-full relative ${isCompactMode ? 'h-[160px]' : 'h-[260px]'}`}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={heightChartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="day" 
                  stroke="#94a3b8" 
                  fontSize={10}
                  fontWeight={600}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(tick) => `Day ${tick}`}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={10}
                  fontWeight={600}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(tick) => `${tick} cm`}
                />
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const day = payload[0].payload.day;
                      const proj = payload[0].payload.projected;
                      const act = payload[1]?.payload.actual ?? payload[0].payload.actual;
                      return (
                        <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl shadow-lg text-white space-y-1.5 text-left text-xs">
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">วันทึ่ปลูกสะสม: วันที่ {day}</div>
                          <div className="flex items-center gap-1.5 font-bold">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>ทำนายความสูง: {proj} ซม.</span>
                          </div>
                          {act !== null && act !== undefined && (
                            <div className="flex items-center gap-1.5 font-bold">
                              <span className="w-2 h-2 rounded-full bg-blue-400" />
                              <span>ส่วนสูงวัดจริง: {act} ซม.</span>
                            </div>
                          )}
                          {act !== null && act !== undefined && (
                            <div className="text-[9px] font-semibold text-slate-300 border-t border-slate-800 pt-1">
                              ค่าเบี่ยงเบน: {act - proj >= 0 ? '+' : ''}{(act - proj).toFixed(1)} ซม. 
                              ({((act - proj)/proj * 100).toFixed(1)}%)
                            </div>
                          )}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line 
                  name="Projected Height"
                  type="monotone" 
                  dataKey="projected" 
                  stroke="#10b981" 
                  strokeWidth={2} 
                  strokeDasharray="5 5"
                  dot={false}
                  activeDot={{ r: 4 }}
                />
                <Line 
                  name="Actual Height"
                  type="monotone" 
                  dataKey="actual" 
                  stroke="#3b82f6" 
                  strokeWidth={3} 
                  connectNulls
                  dot={{ stroke: '#3b82f6', strokeWidth: 2, r: 4, fill: '#fff' }}
                  activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }}
                />
                {activeGrowthStages.map(stage => (
                  stage.minDays > 0 && (
                    <ReferenceLine 
                      key={`ref-day-${stage.id}`}
                      x={stage.minDays} 
                      stroke="#f97316" 
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      label={{ 
                        value: `${stage.label} (D${stage.minDays})`, 
                        position: 'top', 
                        fill: '#f97316', 
                        fontSize: 9,
                        fontWeight: 'bold'
                      }} 
                    />
                  )
                ))}
                {activeGrowthStages.map(stage => (
                  stage.targetHeight > 0 && (
                    <ReferenceLine 
                      key={`ref-height-${stage.id}`}
                      y={stage.targetHeight} 
                      stroke="#3b82f6" 
                      strokeWidth={1.5}
                      strokeDasharray="4 4" 
                      label={{ 
                        value: `Target ${stage.label}: ${stage.targetHeight} cm`, 
                        position: 'insideRight', 
                        fill: '#3b82f6', 
                        fontSize: 9,
                        fontWeight: 'bold'
                      }} 
                    />
                  )
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

// 6. Actionable Task Checklist Widget with Growth Stage Transition Highlight & Pest Period Filter
export const TaskChecklistWidget: React.FC<{
  tasks: FarmTask[];
  setTasks: React.Dispatch<React.SetStateAction<FarmTask[]>>;
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error', title?: string) => void;
  isCompactMode?: boolean;
  currentStage?: string;
  plantingDate?: string;
  pestPeriodFilter?: { month: string; label?: string } | null;
  onClearPestPeriodFilter?: () => void;
}> = ({
  tasks,
  setTasks,
  showToast,
  isCompactMode = false,
  currentStage,
  plantingDate,
  pestPeriodFilter = null,
  onClearPestPeriodFilter
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'transition' | 'pest'>('all');

  // Automatically switch to pest filter mode when pestPeriodFilter changes
  useEffect(() => {
    if (pestPeriodFilter) {
      setFilterMode('pest');
    }
  }, [pestPeriodFilter?.month]);

  const transitionInfo = calculateStageTransitionInfo(currentStage, plantingDate);
  const pendingTasks = tasks.filter(t => !t.completed);

  const transitionPendingTasks = pendingTasks.filter(t => 
    isTaskRelatedToUpcomingTransition(t, currentStage, transitionInfo.upcomingStage?.id)
  );

  const pestPendingTasks = pendingTasks.filter(t => 
    pestPeriodFilter ? isTaskInPestPeriod(t, pestPeriodFilter.month) : t.category === 'pest-control'
  );

  const displayedTasks = filterMode === 'transition' 
    ? transitionPendingTasks 
    : filterMode === 'pest' 
      ? pestPendingTasks 
      : pendingTasks;

  const handleAutoRecommend = () => {
    const upcomingId = transitionInfo.upcomingStage?.id || 'flowering';
    const recs = getRecommendedTransitionTasks(upcomingId);
    
    // Check if any recommendation is already in tasks
    const newTasksToAdd = recs.filter(rec => !tasks.some(t => t.title.toLowerCase() === rec.title.toLowerCase()));

    if (newTasksToAdd.length === 0) {
      showToast('มีงานเตรียมพร้อมเปลี่ยนระยะพืชนี้ในระบบแล้ว!', 'info', 'ข้อมูลครบถ้วน');
      return;
    }

    const createdTasks: FarmTask[] = newTasksToAdd.map(rec => ({
      ...rec,
      id: 'task_' + Math.random().toString(36).substring(2, 9),
      completed: false
    }));

    setTasks(prev => [...createdTasks, ...prev]);
    triggerTaskConfetti();
    showToast(`เพิ่ม ${createdTasks.length} งานเตรียมเปลี่ยนระยะพืชสำเร็จ! 🎉`, 'success', `ระยะ ${transitionInfo.upcomingStage?.label || 'ถัดไป'}`);
  };

  const handleAddPestTaskForPeriod = () => {
    const periodName = pestPeriodFilter ? pestPeriodFilter.month : 'ปัจจุบัน';
    const newTask: FarmTask = {
      id: 'task_pest_' + Math.random().toString(36).substring(2, 9),
      title: `ตรวจดักจับและพ่นสารชีวภัณฑ์คุมศัตรูพืช (${periodName})`,
      description: `งานป้องกันกำจัดเพลี้ย ไรแดง และแมลงหวี่ขาว ประจำช่วงเวลา ${periodName} ตามดัชนีแนวโน้มศัตรูพืช`,
      category: 'pest-control',
      priority: 'high',
      dueDate: new Date().toISOString().split('T')[0],
      completed: false
    };

    setTasks(prev => [newTask, ...prev]);
    triggerTaskConfetti();
    showToast(`เพิ่มงานกำจัดศัตรูพืชสำหรับช่วง ${periodName} เรียบร้อย! 🐛`, 'success', 'สร้างงานสำเร็จ');
  };

  return (
    <div className={`bg-white rounded-3xl border border-slate-100/80 shadow-md shadow-slate-100/40 h-full flex flex-col transition-all duration-300 ${isCompactMode ? 'p-4 space-y-3' : 'p-6 space-y-4'}`}>
      
      {/* Header Bar */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-50 ${isCompactMode ? 'pb-2' : 'pb-3'}`}>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Farm Operations Checklist</h3>
            {transitionPendingTasks.length > 0 && (
              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200/80 px-2 py-0.5 rounded-full text-[9px] font-extrabold animate-pulse">
                <Zap size={10} className="fill-amber-500 text-amber-500" />
                {transitionPendingTasks.length} งานเตรียมเปลี่ยนระยะ
              </span>
            )}
            {pestPeriodFilter && (
              <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 border border-rose-200/80 px-2 py-0.5 rounded-full text-[9px] font-extrabold animate-bounce">
                <Bug size={10} className="text-rose-500" />
                กรองช่วง {pestPeriodFilter.month}
              </span>
            )}
          </div>
          <h4 className={`${isCompactMode ? 'text-sm' : 'text-base'} font-bold text-slate-800 mt-0.5`}>ตารางงานที่ต้องเร่งดำเนินการ</h4>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl self-start sm:self-auto flex-wrap">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
              filterMode === 'all' 
                ? 'bg-white text-slate-800 shadow-xs' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            ทั้งหมด ({pendingTasks.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('transition')}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 ${
              filterMode === 'transition' 
                ? 'bg-amber-500 text-white shadow-xs' 
                : 'text-amber-700 hover:bg-amber-50'
            }`}
          >
            <Sparkles size={11} />
            เตรียมเปลี่ยนระยะ ({transitionPendingTasks.length})
          </button>
          {(pestPeriodFilter || pestPendingTasks.length > 0) && (
            <button
              type="button"
              onClick={() => setFilterMode('pest')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 ${
                filterMode === 'pest' 
                  ? 'bg-rose-500 text-white shadow-xs' 
                  : 'text-rose-700 hover:bg-rose-50'
              }`}
            >
              <Bug size={11} />
              ศัตรูพืช {pestPeriodFilter ? `(${pestPeriodFilter.month})` : ''} ({pestPendingTasks.length})
            </button>
          )}
        </div>
      </div>

      {/* Active Pest Period Filter Banner if active */}
      {pestPeriodFilter && (
        <div className="bg-rose-900/90 text-white p-3 rounded-2xl border border-rose-700 shadow-sm flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-rose-500/30 text-rose-200 rounded-lg">
              <Bug size={14} />
            </div>
            <div>
              <p className="text-[9px] uppercase tracking-wider font-extrabold text-rose-300">
                Pest Trend Data Point Filter
              </p>
              <p className="text-xs font-bold text-white">
                กำลังแสดงงานหมวดศัตรูพืชประจำเดือน <span className="text-amber-300 underline">{pestPeriodFilter.month}</span>
              </p>
            </div>
          </div>
          {onClearPestPeriodFilter && (
            <button
              type="button"
              onClick={onClearPestPeriodFilter}
              className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white rounded-lg text-[9.5px] font-bold transition-colors flex items-center gap-1"
            >
              <X size={11} />
              <span>ล้างตัวกรอง</span>
            </button>
          )}
        </div>
      )}

      {/* Growth Stage Transition Focus Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 shadow-sm relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[9px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-md flex items-center gap-1">
                <Sprout size={11} />
                Stage Focus
              </span>
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <span>ระยะปัจจุบัน: <strong className="text-white">{transitionInfo.currentStage.label}</strong> ({transitionInfo.currentStage.labelEn})</span>
                {transitionInfo.upcomingStage && (
                  <>
                    <ArrowRight size={12} className="text-emerald-400" />
                    <span>ระยะถัดไป: <strong className="text-amber-300">{transitionInfo.upcomingStage.label}</strong> ({transitionInfo.upcomingStage.labelEn})</span>
                  </>
                )}
              </span>
            </div>

            <p className="text-[10px] text-slate-300 flex items-center gap-2">
              <Clock size={11} className="text-amber-400 shrink-0" />
              <span>
                อีก <strong className="text-amber-300 font-mono font-bold text-xs">{transitionInfo.daysUntilTransition} วัน</strong> จะเข้าสู่ระยะ{transitionInfo.upcomingStage?.label || 'ถัดไป'} (วันที่ {transitionInfo.upcomingStage?.minDays || transitionInfo.currentStage.nextMinDays} ของรอบปลูก)
              </span>
            </p>
          </div>

          {/* Quick Auto-Recommend Button */}
          <button
            type="button"
            onClick={handleAutoRecommend}
            className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-600 hover:to-emerald-600 text-white font-extrabold text-[10px] rounded-xl shadow-sm transition-all duration-200 flex items-center gap-1.5 shrink-0 hover:scale-105"
          >
            <Plus size={12} />
            <Sparkles size={12} />
            <span>แนะนำงานเปลี่ยนระยะ</span>
          </button>
        </div>

        {/* Stage Progress Bar */}
        <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center gap-2">
          <span className="text-[9px] text-slate-400 font-mono shrink-0">ความก้าวหน้าช่วงระยะ: {transitionInfo.progressPercent}%</span>
          <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-500" 
              style={{ width: `${transitionInfo.progressPercent}%` }} 
            />
          </div>
        </div>
      </div>

      {/* Task List Grid */}
      {displayedTasks.length === 0 ? (
        <div className={`flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-2xl border border-slate-100/50 ${isCompactMode ? 'py-6' : 'py-8'}`}>
          {filterMode === 'pest' ? (
            <>
              <Bug className="text-rose-400 mb-2 animate-bounce" size={isCompactMode ? 22 : 28} />
              <p className="text-xs font-bold text-slate-700">
                {pestPeriodFilter 
                  ? `ไม่มีงานกำจัดศัตรูพืชค้างสำหรับช่วงเดือน ${pestPeriodFilter.month}`
                  : 'ไม่มีงานกำจัดศัตรูพืชค้างในระบบขณะนี้'}
              </p>
              <button
                type="button"
                onClick={handleAddPestTaskForPeriod}
                className="mt-3 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold rounded-xl transition-all shadow-xs flex items-center gap-1"
              >
                <Plus size={12} />
                <span>เพิ่มงานจัดการศัตรูพืช ({pestPeriodFilter ? pestPeriodFilter.month : 'ใหม่'})</span>
              </button>
            </>
          ) : filterMode === 'transition' ? (
            <>
              <CheckCircle className="text-emerald-500 mb-2 animate-bounce" size={isCompactMode ? 22 : 28} />
              <p className="text-xs font-bold text-slate-700">
                ไม่มีงานค้างสำหรับช่วงเปลี่ยนระยะพืชขณะนี้
              </p>
              <button
                type="button"
                onClick={handleAutoRecommend}
                className="mt-3 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-xl transition-all shadow-xs flex items-center gap-1"
              >
                <Plus size={12} />
                เพิ่มงานแนะนำสำหรับระยะ {transitionInfo.upcomingStage?.label || 'ถัดไป'}
              </button>
            </>
          ) : (
            <>
              <CheckCircle className="text-emerald-500 mb-2 animate-bounce" size={isCompactMode ? 22 : 28} />
              <p className="text-xs font-bold text-slate-700">
                เยี่ยมมาก! ไม่มีงานค้างในฟาร์มของคุณสำหรับแปลงนี้
              </p>
            </>
          )}
        </div>
      ) : (
        <div className={`grid grid-cols-1 md:grid-cols-2 ${isCompactMode ? 'gap-2' : 'gap-3.5'}`}>
          {displayedTasks.slice(0, filterMode === 'transition' ? 6 : 4).map((task) => {
            const isTransitionTask = isTaskRelatedToUpcomingTransition(task, currentStage, transitionInfo.upcomingStage?.id);

            const categoryColors: Record<FarmTask['category'], { bg: string; text: string; label: string }> = {
              irrigation: { bg: 'bg-blue-50 border-blue-100', text: 'text-blue-700', label: 'Irrigation' },
              fertilization: { bg: 'bg-amber-50 border-amber-100', text: 'text-amber-700', label: 'Fertilize' },
              'pest-control': { bg: 'bg-rose-50 border-rose-100', text: 'text-rose-700', label: 'Pest Control' },
              harvest: { bg: 'bg-emerald-50 border-emerald-100', text: 'text-emerald-700', label: 'Harvest' },
              maintenance: { bg: 'bg-purple-50 border-purple-100', text: 'text-purple-700', label: 'Maintenance' },
              other: { bg: 'bg-slate-50 border-slate-100', text: 'text-slate-700', label: 'Other' }
            };
            const color = categoryColors[task.category] || categoryColors.other;
            
            return (
              <div 
                key={task.id} 
                className={`flex items-start gap-2.5 rounded-2xl transition-all relative ${
                  isCompactMode ? 'p-2.5' : 'p-3.5'
                } ${
                  isTransitionTask 
                    ? 'bg-gradient-to-br from-amber-50/70 via-white to-emerald-50/40 border-2 border-amber-400/80 shadow-md ring-1 ring-amber-400/30' 
                    : 'bg-white border border-slate-100 hover:shadow-md'
                }`}
              >
                {isTransitionTask && (
                  <span className="absolute -top-2 right-3 bg-amber-500 text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1 tracking-wider z-10">
                    <Zap size={9} className="fill-white" />
                    Stage Transition Task
                  </span>
                )}

                <input 
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => {
                    const isCompleting = !task.completed;
                    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t));
                    if (isCompleting) {
                      triggerTaskConfetti();
                      showToast(`ทำภารกิจ "${task.title}" สำเร็จแล้ว! 🎉`, 'success', 'อัปเดตสถานะงานเรียบร้อย');
                    }
                  }}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 mt-0.5 accent-emerald-600 cursor-pointer shrink-0"
                />

                <div className="flex-1 overflow-hidden">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="font-bold text-xs text-slate-900 truncate">{task.title}</h4>
                    <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border ${color.bg} ${color.text}`}>
                      {color.label}
                    </span>
                  </div>

                  <p className="text-[10px] text-slate-600 truncate mt-0.5">{task.description}</p>
                  
                  <div className="flex items-center justify-between mt-1 pt-1 border-t border-slate-100/60 text-[9px]">
                    <span className="text-slate-400 font-mono">Due: {task.dueDate}</span>
                    {task.targetStage && (
                      <span className="text-emerald-700 bg-emerald-50 font-extrabold px-1.5 py-0.2 rounded border border-emerald-100">
                        🌱 Target: {task.targetStage}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
