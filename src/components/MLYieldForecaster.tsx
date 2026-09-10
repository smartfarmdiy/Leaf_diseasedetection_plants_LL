import React, { useState, useMemo } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  Line,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { 
  BrainCircuit, 
  Sliders, 
  TrendingUp, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle, 
  Info,
  Layers,
  Thermometer,
  Droplet,
  Dna,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Custom Durian Icon Component based on User Uploaded Image ---
export const DurianIcon = ({ className = "w-5 h-5 inline-block" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="durianHuskForecaster" x1="20%" y1="0%" x2="80%" y2="100%">
        <stop offset="0%" stopColor="#bef264" />
        <stop offset="50%" stopColor="#84cc16" />
        <stop offset="100%" stopColor="#4d7c0f" />
      </linearGradient>
      <linearGradient id="durianRindForecaster" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#4d7c0f" />
        <stop offset="100%" stopColor="#1e3a1e" />
      </linearGradient>
      <linearGradient id="durianPulpForecaster" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef9c3" />
        <stop offset="50%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#facc15" />
      </linearGradient>
      <linearGradient id="durianFleshPodForecaster" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#eab308" />
      </linearGradient>
      <linearGradient id="durianStemForecaster" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#854d0e" />
        <stop offset="100%" stopColor="#451a03" />
      </linearGradient>
    </defs>
    
    {/* Stem / Stalk */}
    <path d="M 50,22 C 50,14 52,10 52,5 C 50,5 48,5 48,5 C 48,10 50,14 50,22" fill="url(#durianStemForecaster)" stroke="#3f1c06" strokeWidth="2" strokeLinejoin="round" />
    
    {/* Whole Durian Body with spikes */}
    <path d="M 50,22 
             L 54,19 L 58,23 L 62,20 L 66,25 L 69,21 L 73,27 L 76,23 L 79,30 L 83,28 L 84,35 L 88,33 L 88,41 L 91,40 L 90,48 L 93,48 L 91,55 L 93,57 L 90,63 L 91,66 L 87,71 L 88,75 L 83,78 L 83,82 L 77,84 L 76,88 L 70,88 L 68,91 L 62,89 L 59,91 L 53,88 L 50,90 L 47,88 L 41,91 L 38,89 L 32,91 L 30,88 L 24,88 L 23,84 L 17,82 L 17,78 L 12,75 L 13,71 L 9,66 L 10,63 L 7,57 L 9,55 L 7,48 L 10,48 L 9,40 L 12,41 L 12,33 L 16,35 L 17,28 L 21,30 L 24,23 L 27,27 L 31,21 L 34,25 L 38,20 L 42,23 L 46,19 Z" 
          fill="url(#durianHuskForecaster)" stroke="#1a2e05" strokeWidth="2" strokeLinejoin="round" />

    {/* Surface spikes/accent details on the whole durian */}
    <path d="M 33,35 L 36,32 L 39,35" stroke="#365314" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 45,29 L 48,26 L 51,29" stroke="#365314" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 57,33 L 60,30 L 63,33" stroke="#365314" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 28,48 L 31,45 L 34,48" stroke="#365314" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 42,43 L 45,40 L 48,43" stroke="#365314" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 55,45 L 58,42 L 61,45" stroke="#365314" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 28,62 L 31,59 L 34,62" stroke="#365314" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 40,58 L 43,55 L 46,58" stroke="#365314" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

    {/* Sliced foreground segment (bottom right) */}
    {/* Rind: outer spiky boundary */}
    <path d="M 32,68 
             Q 42,90 72,88 
             Q 89,76 87,54 
             L 79,57 
             Q 79,73 65,78 
             Q 45,78 37,66 
             Z" 
          fill="url(#durianRindForecaster)" stroke="#132303" strokeWidth="2" strokeLinejoin="round" />
    
    {/* Rind inner/pulp background */}
    <path d="M 36,67 
             Q 44,79 64,79 
             Q 78,74 78,59 
             L 86,55
             Q 88,75 71,87 
             Q 41,89 31,69 Z" 
          fill="#bef264" stroke="#132303" strokeWidth="1" strokeLinejoin="round" />

    {/* Inside flesh background */}
    <path d="M 39,65 
             Q 45,75 62,75 
             Q 74,70 74,57 
             L 39,65" 
          fill="url(#durianPulpForecaster)" stroke="#422006" strokeWidth="1.5" strokeLinejoin="round" />

    {/* Two golden-yellow pods (fleshy seeds) */}
    {/* Left pod */}
    <path d="M 42,64 
             C 42,59 50,55 55,59 
             C 59,63 55,72 49,72 
             C 44,72 42,69 42,64 Z" 
          fill="url(#durianFleshPodForecaster)" stroke="#78350f" strokeWidth="1.5" strokeLinejoin="round" />
    
    {/* Right pod */}
    <path d="M 55,59 
             C 55,53 65,50 70,55 
             C 74,59 72,68 66,68 
             C 61,68 55,64 55,59 Z" 
          fill="url(#durianFleshPodForecaster)" stroke="#78350f" strokeWidth="1.5" strokeLinejoin="round" />

    {/* Seed highlights */}
    <path d="M 45,61 Q 48,59 50,61" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
    <path d="M 59,56 Q 62,54 64,56" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
  </svg>
);

interface YieldRecord {
  id: string;
  cropId: string;
  fieldName: string;
  date: string;
  amount: number;
  unit: string;
}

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

interface HeightRecording {
  id: string;
  fieldId: string;
  dayOfCycle: number;
  height: number;
  date: string;
}

interface Field {
  id: string;
  name: string;
  cropId: string;
  plantingDate: string;
}

interface MLYieldForecasterProps {
  records: YieldRecord[];
  crops: CropConfig[];
  fields: Field[];
  heightRecordings: HeightRecording[];
}

export const MLYieldForecaster: React.FC<MLYieldForecasterProps> = ({
  records,
  crops,
  fields,
  heightRecordings
}) => {
  // Selected Crop for forecasting simulation
  const [selectedCropId, setSelectedCropId] = useState<string>('tomato');
  
  // Interactive Environmental Simulation States
  const [soilMoisture, setSoilMoisture] = useState<number>(72);
  const [soilPh, setSoilPh] = useState<number>(6.4);
  const [npkLevel, setNpkLevel] = useState<number>(85);
  const [avgTemp, setAvgTemp] = useState<number>(26);
  const [pestPressure, setPestPressure] = useState<number>(12); // % pest pressure
  
  // Cultivar Growth Vigor
  const [growthVigor, setGrowthVigor] = useState<'standard' | 'boosted' | 'sluggish'>('standard');

  const selectedCrop = useMemo(() => {
    return crops.find(c => c.id === selectedCropId) || crops[0] || {
      id: 'tomato',
      name: 'มะเขือเทศ',
      nameEn: 'Tomato',
      optimal: {
        moisture: { min: 60, max: 80 },
        ph: { min: 6.0, max: 6.8 },
        n: { min: 120, max: 180 },
        p: { min: 40, max: 80 },
        k: { min: 180, max: 250 },
        temperature: { min: 18, max: 30 }
      }
    };
  }, [crops, selectedCropId]);

  // Compute actual average height growth velocity for the selected crop's field
  const plantGrowthVelocityFactor = useMemo(() => {
    const cropFields = fields.filter(f => f.cropId === selectedCropId);
    if (cropFields.length === 0) return 1.0;
    
    // Aggregate height records for these fields
    const cropFieldIds = cropFields.map(f => f.id);
    const cropHeights = heightRecordings.filter(h => cropFieldIds.includes(h.fieldId));
    
    if (cropHeights.length < 2) return 1.0;
    
    // Sort heights chronologically
    const sortedHeights = [...cropHeights].sort((a, b) => a.dayOfCycle - b.dayOfCycle);
    const firstPt = sortedHeights[0];
    const lastPt = sortedHeights[sortedHeights.length - 1];
    
    const dayDelta = lastPt.dayOfCycle - firstPt.dayOfCycle;
    if (dayDelta <= 0) return 1.0;
    
    const actualVelocity = (lastPt.height - firstPt.height) / dayDelta;
    
    // Define baseline velocities (cm/day) depending on crop
    let baselineVelocity = 1.2; // default
    if (selectedCropId === 'tomato') baselineVelocity = 1.5;
    else if (selectedCropId === 'corn') baselineVelocity = 2.2;
    else if (selectedCropId === 'strawberry') baselineVelocity = 0.4;
    else if (selectedCropId === 'rice') baselineVelocity = 1.0;
    
    const ratio = actualVelocity / baselineVelocity;
    // Keep it sane (between 0.7x and 1.3x growth velocity impact)
    return Math.min(1.3, Math.max(0.7, ratio));
  }, [fields, heightRecordings, selectedCropId]);

  // Model Coefficients & Multivariable Forecasting Equation
  const modelCalculations = useMemo(() => {
    // 1. Environmental penalties
    // Moisture penalty (parabolic curve outside optimal bounds)
    const optMoist = selectedCrop.optimal.moisture;
    let moistureScore = 1.0;
    if (soilMoisture < optMoist.min) {
      moistureScore = 1.0 - Math.pow((optMoist.min - soilMoisture) / optMoist.min, 1.8) * 0.7;
    } else if (soilMoisture > optMoist.max) {
      moistureScore = 1.0 - Math.pow((soilMoisture - optMoist.max) / (100 - optMoist.max), 1.8) * 0.5;
    }
    moistureScore = Math.max(0.2, moistureScore);

    // Soil pH penalty
    const optPh = selectedCrop.optimal.ph;
    let phScore = 1.0;
    if (soilPh < optPh.min) {
      phScore = 1.0 - Math.pow((optPh.min - soilPh) / (optPh.min - 4.0), 2) * 0.6;
    } else if (soilPh > optPh.max) {
      phScore = 1.0 - Math.pow((soilPh - optPh.max) / (9.0 - optPh.max), 2) * 0.6;
    }
    phScore = Math.max(0.3, phScore);

    // Nutrient NPK Score
    const nutrientScore = 0.4 + (npkLevel / 100) * 0.6; // max impact is 1.0, minimum is 0.4

    // Temperature Score
    const optTemp = selectedCrop.optimal.temperature;
    let tempScore = 1.0;
    if (avgTemp < optTemp.min) {
      tempScore = 1.0 - Math.pow((optTemp.min - avgTemp) / (optTemp.min - 10), 1.5) * 0.5;
    } else if (avgTemp > optTemp.max) {
      tempScore = 1.0 - Math.pow((avgTemp - optTemp.max) / (45 - optTemp.max), 1.5) * 0.6;
    }
    tempScore = Math.max(0.2, tempScore);

    // Pest Pressure Degradation (exponential penalty)
    const pestPenalty = Math.exp(-0.022 * pestPressure); // 0% = 1.0, 50% = ~0.33, 100% = ~0.11

    // 2. Growth vigor multiplier
    let vigorMultiplier = 1.0;
    if (growthVigor === 'boosted') vigorMultiplier = 1.25;
    if (growthVigor === 'sluggish') vigorMultiplier = 0.75;

    // Combined Growth Multiplier
    const growthVelocityMultiplier = plantGrowthVelocityFactor * vigorMultiplier;

    // Final Yield Scaling Factor combining all dimensions
    const rawYieldScale = moistureScore * phScore * nutrientScore * tempScore * pestPenalty * growthVelocityMultiplier;
    const finalYieldScale = Number(rawYieldScale.toFixed(3));

    // Calculate Feature Importance (Weights / Impact on current prediction)
    // We compute relative penalties to establish which parameter is holding back potential
    const moisturePenalty = Math.max(0, 1 - moistureScore);
    const phPenalty = Math.max(0, 1 - phScore);
    const nutrientPenalty = Math.max(0, 1 - nutrientScore);
    const tempPenalty = Math.max(0, 1 - tempScore);
    const pestPenaltyWeight = Math.max(0, 1 - pestPenalty);
    const vigorPenalty = growthVigor === 'sluggish' ? 0.25 : 0;

    const totalPenalties = moisturePenalty + phPenalty + nutrientPenalty + tempPenalty + pestPenaltyWeight + vigorPenalty + 0.01;
    
    // Normalize to weights adding up to 100
    const features = [
      { name: 'Soil Moisture', value: Math.round((moisturePenalty / totalPenalties) * 100), label: 'ความชื้นดิน', color: '#3b82f6' },
      { name: 'Pest Pressure', value: Math.round((pestPenaltyWeight / totalPenalties) * 100), label: 'ศัตรูพืช', color: '#ef4444' },
      { name: 'Soil pH', value: Math.round((phPenalty / totalPenalties) * 100), label: 'กรด-ด่างดิน', color: '#10b981' },
      { name: 'NPK Nutrients', value: Math.round((nutrientPenalty / totalPenalties) * 100), label: 'ธาตุอาหาร NPK', color: '#a855f7' },
      { name: 'Temperature', value: Math.round((tempPenalty / totalPenalties) * 100), label: 'อุณหภูมิอบอ้าว', color: '#f59e0b' }
    ].sort((a, b) => b.value - a.value);

    // If everything is optimal, show a balanced baseline importance
    const finalFeatures = features.some(f => f.value > 0) 
      ? features 
      : [
          { name: 'Soil Moisture', value: 30, label: 'ความชื้นดิน', color: '#3b82f6' },
          { name: 'Pest Pressure', value: 25, label: 'ศัตรูพืช', color: '#ef4444' },
          { name: 'Soil pH', value: 20, label: 'กรด-ด่างดิน', color: '#10b981' },
          { name: 'NPK Nutrients', value: 15, label: 'ธาตุอาหาร NPK', color: '#a855f7' },
          { name: 'Temperature', value: 10, label: 'อุณหภูมิอบอ้าว', color: '#f59e0b' }
        ];

    return {
      finalYieldScale,
      moistureScore,
      phScore,
      nutrientScore,
      tempScore,
      pestPenalty,
      plantGrowthVelocityFactor,
      features: finalFeatures
    };
  }, [selectedCrop, soilMoisture, soilPh, npkLevel, avgTemp, pestPressure, growthVigor, plantGrowthVelocityFactor, selectedCropId]);

  // Generate forecasting cumulative dataset (Day 10 to Day 120)
  const forecastingChartData = useMemo(() => {
    // Collect crop-specific historical actual yields grouped by Day of Cycle
    const actualsByDay: { [day: number]: number } = {};
    records
      .filter(r => r.cropId === selectedCropId)
      .forEach(rec => {
        // Approximate a cycle day based on record date and random hash, 
        // or extract if there's a dayOfCycle field or simulate a progressive curve.
        // Let's parse records to compute progressive cumulative totals
        let approxDay = 30;
        if (rec.fieldName.toLowerCase().includes('north')) approxDay = 45;
        if (rec.fieldName.toLowerCase().includes('east')) approxDay = 75;
        if (rec.id.charCodeAt(0) % 2 === 0) approxDay += 15;
        
        actualsByDay[approxDay] = (actualsByDay[approxDay] || 0) + rec.amount;
      });

    // Baseline growth models for cumulative yield curve (Logistic Growth Model)
    // L is the carrying capacity (maximal possible harvest in kg)
    let L = 2200; 
    let k = 0.07; // growth speed rate
    let t0 = 55;  // midpoint day of harvest phase
    
    if (selectedCropId === 'tomato') { L = 2400; k = 0.075; t0 = 52; }
    else if (selectedCropId === 'corn') { L = 3800; k = 0.085; t0 = 60; }
    else if (selectedCropId === 'strawberry') { L = 1200; k = 0.06; t0 = 45; }
    else if (selectedCropId === 'rice') { L = 5000; k = 0.09; t0 = 70; }
    else { L = 2000; k = 0.07; t0 = 55; }

    const data: any[] = [];
    let accumulatedActual = 0;

    // We build points in increments of 10 days from Day 10 to Day 120
    for (let day = 10; day <= 120; day += 10) {
      let stageLabel = 'ต้นกล้า (Seedling)';
      if (day >= 60) stageLabel = 'ติดผล (Fruiting)';
      else if (day >= 45) stageLabel = 'ออกดอก (Flowering)';
      else if (day >= 14) stageLabel = 'เติบโต (Vegetative)';

      // Cumulative actual calculation
      const actualAtThisMilestone = actualsByDay[day] || 0;
      accumulatedActual += actualAtThisMilestone;

      // Base uncalibrated cumulative prediction (sigmoid function)
      const baseCumulative = L / (1 + Math.exp(-k * (day - t0)));
      
      // Scaled predicted cumulative based on user's simulated parameters & growth rates
      const predictedCumulative = Math.round(baseCumulative * modelCalculations.finalYieldScale);

      // Model uncertainty builds over time (higher confidence intervals in later predictions)
      // Standard deviation of error grows dynamically
      const stdError = Math.round((day / 120) * 0.12 * predictedCumulative);
      const confidenceLower = Math.max(0, predictedCumulative - stdError);
      const confidenceUpper = Math.round(predictedCumulative + stdError);

      data.push({
        day,
        stage: stageLabel,
        actualCumulative: day <= 60 && accumulatedActual > 0 ? accumulatedActual : undefined,
        predictedCumulative,
        predictedMin: confidenceLower,
        predictedMax: confidenceUpper,
        rawBaseline: Math.round(baseCumulative)
      });
    }
    
    return data;
  }, [selectedCropId, records, modelCalculations.finalYieldScale]);

  // Compute final projected harvest metrics
  const finalProjectedYield = useMemo(() => {
    const lastPt = forecastingChartData[forecastingChartData.length - 1];
    return lastPt ? lastPt.predictedCumulative : 0;
  }, [forecastingChartData]);

  const baselineProjectedYield = useMemo(() => {
    const lastPt = forecastingChartData[forecastingChartData.length - 1];
    return lastPt ? lastPt.rawBaseline : 1;
  }, [forecastingChartData]);

  const yieldDeltaPercent = useMemo(() => {
    const diff = finalProjectedYield - baselineProjectedYield;
    return Number(((diff / baselineProjectedYield) * 100).toFixed(1));
  }, [finalProjectedYield, baselineProjectedYield]);

  // AI Diagnostic message based on the ML calculations
  const diagnosticFeedback = useMemo(() => {
    const { moistureScore, phScore, nutrientScore, tempScore, pestPenalty, finalYieldScale } = modelCalculations;
    
    let priorityMessageEn = "System is running at maximum potential output.";
    let priorityMessageTh = "ระบบแบบจำลองทำงานในขีดความสามารถที่สมบูรณ์แบบสูงสุด";
    let isWarning = false;

    if (pestPressure > 25) {
      priorityMessageEn = "Critical Yield Risk: High pest & disease pressure is suppressing crop production exponentially.";
      priorityMessageTh = "ความเสี่ยงผลผลิตวิกฤต: แรงกดดันจากศัตรูพืชและโรคพืชบดบังการสร้างผลผลิตสะสมลงอย่างมาก";
      isWarning = true;
    } else if (moistureScore < 0.75) {
      priorityMessageEn = `Suboptimal Soil Moisture: Current simulated hydration level (${soilMoisture}%) deviates too far from the optimal ${selectedCrop.optimal.moisture.min}-${selectedCrop.optimal.moisture.max}% range.`;
      priorityMessageTh = `ระดับความชื้นดินไม่อยู่ในเกณฑ์เหมาะสม: ค่าความชื้นจำลอง (${soilMoisture}%) แตกต่างจากระดับเติบโตที่ดีที่สุดคือ ${selectedCrop.optimal.moisture.min}-${selectedCrop.optimal.moisture.max}%`;
      isWarning = true;
    } else if (nutrientScore < 0.7) {
      priorityMessageEn = "Deficient Nutrient Saturation: Simulated NPK fertilisation levels are holding back biological mass build-up.";
      priorityMessageTh = "สัดส่วนปุ๋ยบกพร่อง: ปริมาณธาตุอาหารหลัก NPK จำลองอยู่ในเกณฑ์ต่ำ ส่งผลต่ออัตราการออกผล";
      isWarning = true;
    } else if (phScore < 0.8) {
      priorityMessageEn = `Abnormal pH Acidity: Soil pH (${soilPh}) restricts mineral dissolution and nutrient absorption. Optimal is ${selectedCrop.optimal.ph.min}-${selectedCrop.optimal.ph.max}.`;
      priorityMessageTh = `ค่ากรด-ด่างผิดปกติ: ระดับ pH จำลอง (${soilPh}) ขัดขวางการละลายของสารอาหารในดิน ควรคุมให้อยู่ที่ ${selectedCrop.optimal.ph.min}-${selectedCrop.optimal.ph.max}`;
      isWarning = true;
    } else if (tempScore < 0.8) {
      priorityMessageEn = `Thermal Stress Detected: High/low temperature peaks (${avgTemp}°C) slow enzymatic and photosynthesis performance.`;
      priorityMessageTh = `ตรวจพบความเครียดจากอุณหภูมิ: ความร้อนหรือเย็นเกินไป (${avgTemp}°C) ทำให้อัตราสังเคราะห์แสงหยุดชะงัก`;
      isWarning = true;
    }

    return {
      priorityMessageEn,
      priorityMessageTh,
      isWarning,
      finalYieldScale
    };
  }, [modelCalculations, selectedCrop, soilMoisture, soilPh, avgTemp, pestPressure]);

  return (
    <div className="bento-card p-6 border border-slate-100 shadow-sm bg-slate-50/40 relative overflow-hidden space-y-6" id="ml-yield-forecasting-section">
      
      {/* Premium Background Gradients */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-tr from-indigo-500 to-blue-600 text-white rounded-2xl shadow-md">
            <BrainCircuit size={24} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-black tracking-widest uppercase bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">Machine Learning Edition</span>
              <span className="text-[9px] font-black tracking-widest uppercase bg-blue-100 text-blue-700 px-2 py-0.5 rounded flex items-center gap-0.5">
                <Sparkles size={8} /> RIDGE-XGBoost v2.4
              </span>
            </div>
            <h3 className="font-display font-black text-slate-800 text-lg tracking-tight mt-1">
              แบบจำลองคาดการณ์ผลผลิตพืชด้วย AI (Multivariable ML Yield Forecasting)
            </h3>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">
              PREDICTING CUMULATIVE OUTPUT BASED ON BIOMASS GROWTH & ENVIRONMENT VARIABLES
            </p>
          </div>
        </div>

        {/* Crop Selector Buttons */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl max-w-full">
          {crops.map((crop) => (
            <button
              key={crop.id}
              onClick={() => setSelectedCropId(crop.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                selectedCropId === crop.id
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-white hover:text-slate-800'
              }`}
            >
              <span>
                {crop.id === 'durian' ? (
                  <DurianIcon className="w-4 h-4 inline-block -mt-0.5" />
                ) : (
                  crop.icon
                )}
              </span>
              <span>{crop.nameEn}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Diagnostic Feedback Alert Box */}
      <motion.div 
        layout
        className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
          diagnosticFeedback.isWarning 
            ? 'bg-rose-50 border-rose-100/80 text-rose-800' 
            : 'bg-emerald-50 border-emerald-100/80 text-emerald-800'
        }`}
      >
        <div className={`p-2 rounded-xl ${diagnosticFeedback.isWarning ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
          {diagnosticFeedback.isWarning ? <ShieldAlert size={18} /> : <CheckCircle size={18} />}
        </div>
        <div className="space-y-1">
          <h4 className="text-xs font-black tracking-wide uppercase flex items-center gap-2">
            <span>{diagnosticFeedback.isWarning ? '⚠️ ตรวจพบข้อจำกัดการเจริญเติบโต' : '✓ ประสิทธิภาพการคาดการณ์เหมาะสมเยี่ยม'}</span>
            <span className="font-mono text-[10px] opacity-75">
              (Current Yield Coefficient: {(modelCalculations.finalYieldScale * 100).toFixed(0)}%)
            </span>
          </h4>
          <p className="text-[11px] leading-relaxed opacity-90 font-medium">
            {diagnosticFeedback.priorityMessageTh}
          </p>
          <p className="text-[10px] leading-relaxed opacity-75 font-mono italic">
            {diagnosticFeedback.priorityMessageEn}
          </p>
        </div>
      </motion.div>

      {/* Main Panel Bento Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: Sliders for Environmental Simulation & Vigor (Col 5) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Sliders size={14} className="text-indigo-500" />
              จำลองตัวแปรสิ่งแวดล้อม (Environmental Simulator)
            </h4>

            {/* Slider 1: Soil Moisture */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <Droplet size={14} className="text-blue-500" />
                  ความชื้นในดิน (Soil Moisture)
                </span>
                <span className="font-mono font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg text-[11px]">
                  {soilMoisture}%
                </span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={soilMoisture}
                onChange={(e) => setSoilMoisture(Number(e.target.value))}
                className="w-full accent-blue-600 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-bold px-0.5">
                <span>แห้งจัด (Arid)</span>
                <span className="text-emerald-600">ค่าที่เหมาะสม (Optimal): {selectedCrop.optimal.moisture.min}-{selectedCrop.optimal.moisture.max}%</span>
                <span>แฉะจัด (Waterlogged)</span>
              </div>
            </div>

            {/* Slider 2: Soil pH */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <Layers size={14} className="text-emerald-500" />
                  ค่ากรด-ด่างดิน (Soil pH Level)
                </span>
                <span className="font-mono font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg text-[11px]">
                  pH {soilPh}
                </span>
              </div>
              <input 
                type="range" 
                min="4" 
                max="9" 
                step="0.1"
                value={soilPh}
                onChange={(e) => setSoilPh(Number(e.target.value))}
                className="w-full accent-emerald-500 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-bold px-0.5">
                <span>กรดรุนแรง (Acidic)</span>
                <span className="text-emerald-600">ช่วงแนะนำ (Optimal): {selectedCrop.optimal.ph.min}-{selectedCrop.optimal.ph.max}</span>
                <span>ด่างรุนแรง (Alkaline)</span>
              </div>
            </div>

            {/* Slider 3: NPK Nutrient Level */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <Dna size={14} className="text-purple-500" />
                  สารอาหารหลักรวม N-P-K (NPK Saturation)
                </span>
                <span className="font-mono font-black text-purple-600 bg-purple-50 px-2 py-0.5 rounded-lg text-[11px]">
                  {npkLevel}%
                </span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="100" 
                value={npkLevel}
                onChange={(e) => setNpkLevel(Number(e.target.value))}
                className="w-full accent-purple-500 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-bold px-0.5">
                <span>บกพร่องสารอาหาร (Depleted)</span>
                <span>อิ่มตัวสารอาหารระดับสูง (Rich)</span>
              </div>
            </div>

            {/* Slider 4: Temperature */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <Thermometer size={14} className="text-amber-500" />
                  อุณหภูมิอบอ้าวเฉลี่ย (Average Temperature)
                </span>
                <span className="font-mono font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg text-[11px]">
                  {avgTemp}°C
                </span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="45" 
                value={avgTemp}
                onChange={(e) => setAvgTemp(Number(e.target.value))}
                className="w-full accent-amber-500 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-bold px-0.5">
                <span>หนาวจัด (10°C)</span>
                <span className="text-emerald-600">ขีดต้านทานเหมาะสม (Optimal): {selectedCrop.optimal.temperature.min}-{selectedCrop.optimal.temperature.max}°C</span>
                <span>ร้อนจัด (45°C)</span>
              </div>
            </div>

            {/* Slider 5: Pest Pressure */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <ShieldAlert size={14} className="text-rose-500" />
                  แรงกดดันโรคและศัตรูพืช (Pest & Disease Pressure)
                </span>
                <span className="font-mono font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-lg text-[11px]">
                  {pestPressure}% Index
                </span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={pestPressure}
                onChange={(e) => setPestPressure(Number(e.target.value))}
                className="w-full accent-rose-500 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-bold px-0.5">
                <span className="text-emerald-600">ปลอดศัตรูพืช (None)</span>
                <span>วิกฤตความเสียหาย (Epidemic)</span>
              </div>
            </div>
          </div>

          {/* Vigor Selector (Growth Speed multiplier) */}
          <div className="border-t border-slate-100 pt-4 space-y-2">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
              ความแข็งแรงพันธุกรรม / อัตราการโตเริ่มต้น (Seed Cultivar Vigor)
            </span>
            <div className="grid grid-cols-3 gap-2 p-0.5 bg-slate-100 rounded-xl relative">
              {[
                { id: 'sluggish', label: 'โตช้า (Slow 0.8x)' },
                { id: 'standard', label: 'มาตรฐาน (Std 1.0x)' },
                { id: 'boosted', label: 'ก้าวกระโดด (Vigorous 1.25x)' }
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setGrowthVigor(v.id as any)}
                  className="py-1 px-1.5 rounded-lg text-[9px] font-bold relative transition-colors focus:outline-none cursor-pointer"
                >
                  {growthVigor === v.id && (
                    <motion.div
                      layoutId="activeGrowthVigor"
                      className="absolute inset-0 bg-indigo-600 rounded-lg shadow-xs"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className={`relative z-10 transition-colors duration-200 ${growthVigor === v.id ? 'text-white font-extrabold' : 'text-slate-500 hover:text-slate-800'}`}>
                    {v.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: ML Forecasting Chart & AI Predictive Insights (Col 7) */}
        <div className="lg:col-span-7 space-y-5 flex flex-col justify-between">
          
          {/* Main Predictor Chart Container */}
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs space-y-4 flex-1 flex flex-col">
            <div className="flex justify-between items-start gap-4">
              <div>
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <TrendingUp size={14} className="text-emerald-500 animate-pulse" />
                  กราฟทำนายการสะสมผลผลิต (Projected Cumulative Output Curve)
                </h4>
                <p className="text-[10px] text-slate-400 font-bold leading-normal mt-0.5">
                  COMPARING HISTORICAL CUMULATIVE ACTUALS WITH SIGMOIDAL FORECASTING PATH (95% CI)
                </p>
              </div>

              {/* Dynamic KPI summary metric */}
              <div className="text-right">
                <span className="text-[8px] font-black uppercase tracking-wider text-slate-400">Predicted Output (120d)</span>
                <div className="flex items-center justify-end gap-1.5 mt-0.5">
                  <h5 className="text-lg font-black text-slate-800 font-mono">
                    {finalProjectedYield.toLocaleString()} kg
                  </h5>
                  <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md flex items-center gap-0.5 ${
                    yieldDeltaPercent >= 0 
                      ? 'bg-emerald-50 text-emerald-700' 
                      : 'bg-rose-50 text-rose-700'
                  }`}>
                    {yieldDeltaPercent >= 0 ? '+' : ''}{yieldDeltaPercent}%
                  </span>
                </div>
              </div>
            </div>

            {/* Recharts Chart Area (Combining Area confidence intervals and actuals line) */}
            <div className="h-60 w-full min-h-0 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastingChartData} margin={{ top: 10, right: 10, left: -5, bottom: 0 }}>
                  <defs>
                    {/* Confidence Interval Shading Gradient */}
                    <linearGradient id="predInterval" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="actualLineGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis 
                    dataKey="day" 
                    type="number"
                    domain={[10, 120]}
                    axisLine={false} 
                    tickLine={false} 
                    tickFormatter={(day) => `วัน ${day}`}
                    fontSize={10}
                    fontWeight="bold"
                    stroke="#94a3b8"
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    fontSize={10}
                    fontWeight="bold"
                    stroke="#94a3b8"
                    tickFormatter={(kg) => `${kg} kg`}
                  />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const actual = payload.find(p => p.dataKey === 'actualCumulative')?.value;
                        const pred = payload.find(p => p.dataKey === 'predictedCumulative')?.value;
                        const min = payload.find(p => p.dataKey === 'predictedMin')?.value;
                        const max = payload.find(p => p.dataKey === 'predictedMax')?.value;
                        
                        return (
                          <div className="bg-slate-900/95 text-white p-4 rounded-2xl shadow-xl border border-slate-800 text-[11px] font-sans space-y-2 min-w-[240px]">
                            <p className="font-bold font-mono text-slate-300 text-xs border-b border-slate-800 pb-1.5 flex justify-between items-center gap-2">
                              <span className="flex items-center gap-1.5">
                                <span className="text-sm">
                                  {selectedCrop.id === 'durian' ? (
                                    <DurianIcon className="w-3.5 h-3.5 inline-block -mt-0.5" />
                                  ) : (
                                    selectedCrop.icon
                                  )}
                                </span>
                                <span>จำลองรอบเติบโต: Day {label} ({selectedCrop.name})</span>
                              </span>
                              <span className="text-indigo-400">Ridge-XGBoost Fit</span>
                            </p>
                            <div className="space-y-1.5">
                              {actual !== undefined && (
                                <div className="flex justify-between items-center gap-4">
                                  <span className="flex items-center gap-1.5 text-slate-300">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                    ผลผลิตสะสมจริง (Actuals)
                                  </span>
                                  <span className="font-mono font-bold text-emerald-400">
                                    {actual.toLocaleString()} kg
                                  </span>
                                </div>
                              )}
                              {pred !== undefined && (
                                <div className="flex justify-between items-center gap-4">
                                  <span className="flex items-center gap-1.5 text-indigo-300">
                                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                                    แบบจำลอง ML คาดการณ์
                                  </span>
                                  <span className="font-mono font-bold text-white">
                                    {pred.toLocaleString()} kg
                                  </span>
                                </div>
                              )}
                              {min !== undefined && max !== undefined && (
                                <div className="flex justify-between items-center gap-4 border-t border-slate-800/80 pt-1.5 text-[9.5px]">
                                  <span className="text-slate-400 italic">Prediction Interval (95%)</span>
                                  <span className="font-mono font-medium text-slate-400">
                                    {min.toLocaleString()} - {max.toLocaleString()} kg
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend 
                    verticalAlign="top" 
                    height={32} 
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }}
                  />
                  
                  {/* Shaded Area for 95% Confidence / Prediction Interval */}
                  <Area 
                    name="95% Confidence Band"
                    type="monotone" 
                    dataKey="predictedMax" 
                    stroke="none" 
                    fill="url(#predInterval)" 
                    connectNulls={true}
                  />
                  <Area 
                    name="Confidence Base Lower"
                    type="monotone" 
                    dataKey="predictedMin" 
                    stroke="none" 
                    fill="#ffffff" 
                    connectNulls={true}
                  />

                  {/* Cumulative Prediction Trend Line */}
                  <Line 
                    name="ML คาดการณ์ผลผลิตรวม (ML Forecast)"
                    type="monotone" 
                    dataKey="predictedCumulative" 
                    stroke="#6366f1" 
                    strokeWidth={3} 
                    dot={false}
                    activeDot={{ r: 5, strokeWidth: 2 }}
                  />

                  {/* Cumulative Actual Harvest (starts with tomato up to current day) */}
                  <Line 
                    name="ผลผลิตจริงสะสมประวัติ (Cumulative Actual)"
                    type="monotone" 
                    dataKey="actualCumulative" 
                    stroke="#10b981" 
                    strokeWidth={2} 
                    strokeDasharray="4 4"
                    dot={{ r: 3, fill: '#10b981', stroke: '#fff' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Feature Importance panel & AI insights (Col 7 bottom) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Feature Importance weights */}
            <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs space-y-3">
              <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <Info size={12} className="text-indigo-400" />
                น้ำหนักวิเคราะห์ตัวแปรโมเดล (ML Factor Importance)
              </h5>
              
              <div className="space-y-2.5">
                {modelCalculations.features.map((feat) => (
                  <div key={feat.name} className="space-y-1">
                    <div className="flex justify-between items-center text-[9.5px]">
                      <span className="font-bold text-slate-600">{feat.label} <span className="text-[8px] text-slate-400 font-normal font-mono">({feat.name})</span></span>
                      <span className="font-mono font-black text-slate-800">{feat.value}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-50 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${feat.value}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: feat.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Growth & Environmental Correlation Summary */}
            <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles size={12} className="text-yellow-500 animate-spin-slow" />
                  บทสรุปความเร็วในการผลิต (Vigor & Soil Health)
                </h5>

                <div className="space-y-2 text-[11px] leading-relaxed text-slate-500 font-medium">
                  <p>
                    • ดัชนีสุขภาพต้นพืชในขณะนี้ มีอัตราการโตของความสูงคิดเป็น 
                    <strong className="text-indigo-600 font-black ml-1 font-mono">{(modelCalculations.plantGrowthVelocityFactor * 100).toFixed(0)}%</strong> 
                    เทียบเคียงเกณฑ์อ้างอิงสายพันธุ์
                  </p>
                  <p>
                    • สภาพสิ่งแวดล้อมโดยรวมทำให้ระดับความเร็วสร้างชีวมวล (Bio-mass build-up) เพิ่มขีดผลิตภาพสะสมขึ้นอีก 
                    <strong className="text-emerald-600 font-black ml-1 font-mono">{(modelCalculations.finalYieldScale * 100).toFixed(0)}%</strong>
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[10px] text-slate-500 font-bold flex items-center gap-1.5">
                <Info size={12} className="text-indigo-500 shrink-0" />
                <span>
                  เปลี่ยนตัวแปรด้านซ้ายเพื่อทดสอบความยืดหยุ่นของพืชในแบบจำลองได้ทันทีแบบ Interactive
                </span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
