import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Play, 
  Navigation, 
  Droplets, 
  Zap, 
  Bug, 
  Info, 
  Terminal, 
  Activity, 
  CheckCircle2, 
  AlertCircle,
  Battery,
  Gauge,
  Sliders,
  Sparkles,
  RefreshCw,
  Award,
  Layers
} from 'lucide-react';

interface ManagementZone {
  id: string;
  name: string;
  type: 'high-yield' | 'low-yield' | 'stress' | 'experimental';
  color: string;
  notes: string;
  area: { x: number; y: number; width: number; height: number };
  soilStatus: 'optimal' | 'suboptimal' | 'critical';
  healthScore: number;
  lastTreatment: string;
  pestFrequency?: number;
}

interface DroneMitigationModalProps {
  isOpen: boolean;
  onClose: () => void;
  zones: ManagementZone[];
  onMitigateZones: (zoneIds: string[]) => void;
  showToast?: (message: string, type?: 'success' | 'info' | 'warning' | 'error', title?: string) => void;
}

export default function DroneMitigationModal({
  isOpen,
  onClose,
  zones,
  onMitigateZones,
  showToast
}: DroneMitigationModalProps) {
  // Select zones with some pests by default
  const [selectedZoneIds, setSelectedZoneIds] = useState<string[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationState, setSimulationState] = useState<'idle' | 'takeoff' | 'flying' | 'spraying' | 'return' | 'completed'>('idle');
  const [currentZoneIndex, setCurrentZoneIndex] = useState<number>(-1);
  const [simulationProgress, setSimulationProgress] = useState(0);
  
  // Custom flight settings
  const [sprayIntensity, setSprayIntensity] = useState<'eco' | 'standard' | 'intensive'>('standard');
  const [formulaType, setFormulaType] = useState<string>('neem_broad');
  const [flightAltitude, setFlightAltitude] = useState<number>(3.5); // meters
  const [flightSpeed, setFlightSpeed] = useState<number>(8.0); // meters per second
  const [nozzleType, setNozzleType] = useState<string>('electrostatic');
  
  // Terminal Logs
  const [logs, setLogs] = useState<string[]>([]);
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Initialize selected zones with pests on mount / open
  useEffect(() => {
    if (isOpen) {
      const pestZones = zones.filter(z => (z.pestFrequency || 0) > 0).map(z => z.id);
      if (pestZones.length > 0) {
        setSelectedZoneIds(pestZones);
      } else if (zones.length > 0) {
        // Fallback to select first zone if none have pests
        setSelectedZoneIds([zones[0].id]);
      }
      setLogs(['[SYSTEM] Autonomous drone mitigation module initialized.', '[SYSTEM] Ready to calculate optimal flight trajectory.']);
      setIsSimulating(false);
      setSimulationState('idle');
      setCurrentZoneIndex(-1);
      setSimulationProgress(0);
    }
  }, [isOpen, zones]);

  // Auto scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Configuration factors
  const getSprayMultiplier = () => {
    switch (sprayIntensity) {
      case 'eco': return 0.02; // Liters per sq. meter
      case 'standard': return 0.05;
      case 'intensive': return 0.09;
    }
  };

  const getFormulaName = () => {
    switch (formulaType) {
      case 'neem_broad': return 'Eco-Neem broad-spectrum extract';
      case 'lacewing': return 'Chrysobiol™ lacewing larvae suspension';
      case 'fungal': return 'Beauveria bassiana organic fungal spores';
      case 'wood_vinegar': return 'Pyroligneous acid (Pyroligneous wood vinegar)';
    }
  };

  // Conversions: 1 pixel in width/height ~= 0.4 meters in the real crop field (500px * 0.4m = 200m field length)
  const pxToM = 0.4;
  const calculateRealArea = (area: { width: number; height: number }) => {
    const realW = area.width * pxToM;
    const realH = area.height * pxToM;
    return Math.round(realW * realH); // sq. meters
  };

  // Resource Calculations
  const selectedZonesData = zones.filter(z => selectedZoneIds.includes(z.id));
  const totalArea = selectedZonesData.reduce((sum, z) => sum + calculateRealArea(z.area), 0);
  
  const sprayMultiplier = getSprayMultiplier();
  const estimatedSprayVolume = Number((totalArea * sprayMultiplier).toFixed(1)); // Liters
  
  // Real drone speed vs area coverage rate
  // Flight time: Takeoff (15s) + transit to zones (approx 10s per zone) + treatment duration (1s per 30 sq.m at standard speed) + Return (15s)
  const flightTimeSeconds = 30 + (selectedZoneIds.length * 15) + (totalArea / (flightSpeed * 2.5));
  const estimatedFlightTimeMinutes = Number((flightTimeSeconds / 60).toFixed(1));
  
  // Battery discharge: 1.2% capacity per minute + 0.05% per liter of spray discharged
  const estimatedBatteryUsage = Math.min(100, Math.round(estimatedFlightTimeMinutes * 1.5 + estimatedSprayVolume * 0.4));
  const requiresBatterySwap = estimatedBatteryUsage > 85;

  const handleZoneToggle = (id: string) => {
    if (isSimulating) return;
    setSelectedZoneIds(prev => 
      prev.includes(id) 
        ? prev.filter(zid => zid !== id) 
        : [...prev, id]
    );
  };

  // Simulation loop trigger
  const addLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs(prev => [...prev, `[${timestamp}] ${msg}`]);
  };

  const startDroneMission = () => {
    if (selectedZoneIds.length === 0) {
      showToast?.('กรุณาเลือกอย่างน้อย 1 โซนที่จะดำเนินภารกิจ', 'warning', 'No Zones Selected');
      return;
    }
    
    setIsSimulating(true);
    setSimulationState('takeoff');
    setSimulationProgress(5);
    setLogs([]);
    
    addLog(`🛫 INITIATING AUTONOMOUS PEST-CONTROL MISSION.`);
    addLog(`⚙️ Selected Formula: ${getFormulaName()}`);
    addLog(`⚙️ Sprayer Intensity: ${sprayIntensity.toUpperCase()} (${sprayMultiplier} L/m²)`);
    addLog(`⚙️ Flight Constraints: Altitude ${flightAltitude}m | Speed ${flightSpeed} m/s | Nozzle: ${nozzleType.toUpperCase()}`);
    addLog(`📊 Target Coverage: ${totalArea.toLocaleString()} m² across ${selectedZoneIds.length} management zones.`);
    addLog(`💧 Total Liquid Payload Loaded: ${estimatedSprayVolume} Liters.`);
    addLog(`🔋 Mission Battery Diagnostics: OK (${estimatedBatteryUsage}% capacity required).`);
    addLog(`📡 Calibrating RTK GPS guidance arrays...`);

    // Takeoff delay
    setTimeout(() => {
      setSimulationState('flying');
      setSimulationProgress(15);
      setCurrentZoneIndex(0);
      addLog(`🛸 RTK Calibration complete. Safety boundaries scanned.`);
      addLog(`⚡ Drone thrusters active. Takeoff successful. Climbing to ${flightAltitude} meters...`);
      addLog(`🧭 Transitioning to Cruise mode. Heading towards '${selectedZonesData[0]?.name}'...`);
    }, 2500);
  };

  // Run the sequence when flight state shifts
  useEffect(() => {
    if (!isSimulating || currentZoneIndex < 0 || currentZoneIndex >= selectedZonesData.length) return;

    const currentZone = selectedZonesData[currentZoneIndex];
    
    // Flying Transit to Zone Phase
    const flyTimer = setTimeout(() => {
      setSimulationState('spraying');
      const progressDelta = 15 + Math.round((currentZoneIndex / selectedZonesData.length) * 70);
      setSimulationProgress(progressDelta);
      
      const zoneArea = calculateRealArea(currentZone.area);
      const sprayVol = (zoneArea * sprayMultiplier).toFixed(1);
      
      addLog(`🎯 Drone arrived over '${currentZone.name}' (Coordinates: X:${Math.round(currentZone.area.x)}, Y:${Math.round(currentZone.area.y)}).`);
      addLog(`💦 Triggering electrostatic atomizers. Spraying ${sprayVol} Liters of organic bio-agent...`);
      
      // Spraying Phase duration depends on size
      setTimeout(() => {
        addLog(`✅ Area treatment finished for '${currentZone.name}'. Target localized pests neutralized.`);
        
        if (currentZoneIndex + 1 < selectedZonesData.length) {
          // Go to next zone
          const nextZone = selectedZonesData[currentZoneIndex + 1];
          addLog(`🧭 Mapping path to next waypoint: '${nextZone.name}'...`);
          setCurrentZoneIndex(prev => prev + 1);
          setSimulationState('flying');
        } else {
          // Mission finishing, return to base
          setSimulationState('return');
          setSimulationProgress(90);
          addLog(`🔄 All target zones successfully sprayed. Recalculating RTK return trajectory to Home Base...`);
          addLog(`🛸 Flying back. Current battery level: ${100 - estimatedBatteryUsage}%.`);
          
          setTimeout(() => {
            setSimulationState('completed');
            setSimulationProgress(100);
            setIsSimulating(false);
            addLog(`🛬 Touchdown confirmed. Shutting down rotor propulsion.`);
            addLog(`🏆 MISSION COMPLETED ACCORDING TO PROTOCOLS.`);
            addLog(`📝 Total Area Spray Sanitized: ${totalArea.toLocaleString()} m²`);
            addLog(`📝 Total Chemical Bio-Agent Expended: ${estimatedSprayVolume} L`);
            addLog(`📝 Flight Duration: ${estimatedFlightTimeMinutes} mins`);
            
            // Execute mitigation state update in the main app
            onMitigateZones(selectedZoneIds);
            
            showToast?.(
              `🛸 โดรนฉีดพ่นสารชีวภาพกำจัดศัตรูพืชเสร็จสิ้น ภารกิจสำเร็จในพื้นที่ ${totalArea.toLocaleString()} ตร.ม.!`,
              'success',
              'Drone Mission Successful'
            );
          }, 2500);
        }
      }, 3000); // 3 seconds spraying animation per zone
    }, 2000); // 2 seconds flying transit animation per zone

    return () => {
      clearTimeout(flyTimer);
    };
  }, [isSimulating, currentZoneIndex, simulationState]);

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-[200] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', stiffness: 350, damping: 25 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden text-slate-100 shadow-2xl relative"
      >
        {/* Colorful High-tech Top Header Strip */}
        <div className="h-1.5 bg-gradient-to-r from-blue-500 via-sky-400 via-emerald-400 to-teal-500" />

        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 shadow-inner">
              <Navigation className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-black text-white text-base tracking-tight uppercase">
                  Automated Drone Mitigation Flight
                </h3>
                <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded-full">
                  Autonomous VM
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Configure, calculate payload, and launch simulated precision chemical treatment across zones.
              </p>
            </div>
          </div>
          <button 
            disabled={isSimulating}
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body Container (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Grid Layout: Config/Calculations on Left, Simulation Playback on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT COLUMN: CONFIGURATION AND RE-CALCULATING RESOURCE COST */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Card 1: Zone Selector Checkboxes */}
              <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-4.5 space-y-3">
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-sky-400" />
                    <span className="text-xs font-black uppercase tracking-wider text-white">
                      เลือกโซนเป้าหมาย (Select Treatment Zones)
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-400">
                    {selectedZoneIds.length} / {zones.length} Selected
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {zones.map((zone) => {
                    const isSelected = selectedZoneIds.includes(zone.id);
                    const realArea = calculateRealArea(zone.area);
                    const pestLvl = zone.pestFrequency || 0;
                    
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        disabled={isSimulating}
                        onClick={() => handleZoneToggle(zone.id)}
                        className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all relative overflow-hidden group/btn ${
                          isSelected 
                            ? 'bg-blue-950/20 border-blue-500/80 shadow-md shadow-blue-950/50' 
                            : 'bg-slate-900/40 border-slate-800 hover:bg-slate-800/40 hover:border-slate-700'
                        } disabled:opacity-60`}
                      >
                        {/* Selector Indicator */}
                        <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          isSelected ? 'bg-blue-500 border-blue-400 text-white' : 'border-slate-700 bg-slate-950'
                        }`}>
                          {isSelected && <span className="text-[10px] font-black">✓</span>}
                        </div>

                        {/* Zone Meta */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 justify-between">
                            <span className="text-xs font-bold text-white truncate">{zone.name}</span>
                            <span 
                              className="w-2.5 h-2.5 rounded-full" 
                              style={{ backgroundColor: zone.color }} 
                            />
                          </div>
                          
                          <div className="flex items-center justify-between text-[9px] text-slate-400 mt-1">
                            <span>Area: <strong className="text-slate-200">{realArea} m²</strong></span>
                            <span className="flex items-center gap-0.5">
                              <Bug size={9} className="text-rose-400" />
                              Pests: <strong className={pestLvl >= 5 ? 'text-rose-400 font-bold' : 'text-slate-300'}>{pestLvl} pts</strong>
                            </span>
                          </div>
                        </div>

                        {/* Severe Glow effect inside selector card */}
                        {pestLvl >= 6 && (
                          <div className="absolute right-0 top-0 bottom-0 w-1 bg-red-500" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {zones.length === 0 && (
                  <p className="text-xs text-slate-500 text-center py-4">
                    ไม่พบโซนการจัดการใดๆ ในฟิลด์ที่ใช้งานอยู่ กรุณาสร้างโซนก่อนใช้งานโดรน
                  </p>
                )}
              </div>

              {/* Card 2: Drone Flight Settings */}
              <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 pb-2.5 border-b border-slate-800/80">
                  <Sliders className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-black uppercase tracking-wider text-white">
                    พารามิเตอร์การบินและหัวฉีด (Flight & Spray Configuration)
                  </span>
                </div>

                {/* Form Elements */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Spray Volume Intensity */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                      <span>Spray Intensity (ความเข้มข้นสาร)</span>
                      <span className="text-emerald-400 font-mono text-[9px]">Multiplier: {getSprayMultiplier()} L/m²</span>
                    </label>
                    <div className="grid grid-cols-3 gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
                      {[
                        { id: 'eco', label: 'Eco / Low' },
                        { id: 'standard', label: 'Standard' },
                        { id: 'intensive', label: 'Intense' }
                      ].map(opt => (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={isSimulating}
                          onClick={() => setSprayIntensity(opt.id as any)}
                          className={`py-1.5 rounded-lg text-[10px] font-bold transition-all text-center ${
                            sprayIntensity === opt.id 
                              ? 'bg-emerald-500 text-slate-950 font-black shadow-xs' 
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bio-chemical Formula Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Bio-Chemical Spray Formula (สูตรสารชีวภัณฑ์)
                    </label>
                    <select
                      disabled={isSimulating}
                      value={formulaType}
                      onChange={(e) => setFormulaType(e.target.value)}
                      className="w-full text-xs font-bold py-1.5 pl-3 pr-8 bg-slate-900 border border-slate-800 rounded-xl focus:ring-blue-500 text-white cursor-pointer"
                    >
                      <option value="neem_broad">🌳 Neem Extract Broad-spectrum (กำจัดเพลี้ยและไรแดง)</option>
                      <option value="lacewing">🦟 Chrysobiol™ Lacewing Release (กำจัดหนอนและเพลี้ยอ่อน)</option>
                      <option value="fungal">🦠 Organic Beauveria Bassiana (ทำลายสปอร์เชื้อรา/แมลงหวี่)</option>
                      <option value="wood_vinegar">🪵 Wood Vinegar Smoke Acid (ไล่แมลง/ป้องกันไข่ฟักตัว)</option>
                    </select>
                  </div>

                  {/* Flight Speed Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                      <span className="uppercase tracking-wider">Flight Speed (ความเร็วการบิน)</span>
                      <span className="text-white bg-slate-800 px-2 py-0.5 rounded font-mono font-bold">{flightSpeed} m/s</span>
                    </div>
                    <input 
                      type="range"
                      min="4.0"
                      max="14.0"
                      step="0.5"
                      disabled={isSimulating}
                      value={flightSpeed}
                      onChange={(e) => setFlightSpeed(parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <div className="flex justify-between text-[8px] text-slate-500">
                      <span>4m/s (Max Penetration)</span>
                      <span>14m/s (Max Battery Eco)</span>
                    </div>
                  </div>

                  {/* Flight Altitude Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                      <span className="uppercase tracking-wider">Flight Altitude (ความสูงเหนือยอดไม้)</span>
                      <span className="text-white bg-slate-800 px-2 py-0.5 rounded font-mono font-bold">{flightAltitude}m</span>
                    </div>
                    <input 
                      type="range"
                      min="1.5"
                      max="6.0"
                      step="0.5"
                      disabled={isSimulating}
                      value={flightAltitude}
                      onChange={(e) => setFlightAltitude(parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <div className="flex justify-between text-[8px] text-slate-500">
                      <span>1.5m (Precision Canopy)</span>
                      <span>6.0m (Wide Mist Fogging)</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: RESOURCE COST ESTIMATES & SIMULATOR TELEMETRY */}
            <div className="lg:col-span-5 flex flex-col space-y-6">
              
              {/* Dashboard 1: Resources & Telemetry Breakdown */}
              <div className="bg-slate-950 p-5 border border-slate-800 rounded-3xl space-y-4 shadow-xl">
                <span className="text-[9px] font-black text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-md uppercase tracking-wider">
                  Real-time Calculations (คำนวณทรัพยากรเสร็จสิ้น)
                </span>
                
                <div className="grid grid-cols-2 gap-3.5">
                  
                  {/* Estimated Spray Volume */}
                  <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5 text-sky-400" /> Bio-Spray Cost
                    </span>
                    <div className="mt-2.5">
                      <span className="font-mono text-xl font-black text-white">{estimatedSprayVolume}</span>
                      <span className="text-slate-400 text-xs font-bold ml-1.5">Liters</span>
                    </div>
                    <p className="text-[8px] text-slate-500 mt-1">
                      Based on {totalArea.toLocaleString()} m² selected area.
                    </p>
                  </div>

                  {/* Estimated Flight Duration */}
                  <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                      <Gauge className="w-3.5 h-3.5 text-emerald-400" /> Est. Flight Time
                    </span>
                    <div className="mt-2.5">
                      <span className="font-mono text-xl font-black text-white">{estimatedFlightTimeMinutes}</span>
                      <span className="text-slate-400 text-xs font-bold ml-1.5">minutes</span>
                    </div>
                    <p className="text-[8px] text-slate-500 mt-1">
                      Alt: {flightAltitude}m @ speed {flightSpeed}m/s.
                    </p>
                  </div>

                  {/* Battery Capacity */}
                  <div className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800 flex flex-col justify-between col-span-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Battery className={`w-3.5 h-3.5 ${requiresBatterySwap ? 'text-amber-400' : 'text-sky-400'}`} /> 
                        Battery Payload Requirement
                      </span>
                      <span className={`text-[10px] font-mono font-bold ${requiresBatterySwap ? 'text-amber-400' : 'text-sky-400'}`}>
                        {estimatedBatteryUsage}% capacity
                      </span>
                    </div>
                    
                    <div className="h-1.5 w-full bg-slate-850 rounded-full mt-3 overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-500 ${
                          requiresBatterySwap ? 'bg-amber-500' : 'bg-sky-400'
                        }`}
                        style={{ width: `${estimatedBatteryUsage}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center mt-2">
                      <span className="text-[8.5px] text-slate-500">
                        {requiresBatterySwap 
                          ? '⚠️ Swapping recommended during route transit.' 
                          : '🔋 Safe single-charge mission clearance locked.'}
                      </span>
                      <span className="text-[8.5px] text-slate-400 font-bold uppercase">
                        {selectedZoneIds.length} waypoint targets
                      </span>
                    </div>
                  </div>

                </div>

                {/* Big Flight Trigger Button */}
                <button
                  type="button"
                  disabled={isSimulating || selectedZoneIds.length === 0}
                  onClick={startDroneMission}
                  className={`w-full py-4.5 rounded-2xl font-black text-xs tracking-widest uppercase transition-all flex items-center justify-center gap-2.5 ${
                    isSimulating 
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50' 
                      : selectedZoneIds.length === 0
                        ? 'bg-slate-800 text-slate-500 border border-slate-700/30 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-500 hover:from-blue-600 to-sky-500 hover:to-sky-600 text-slate-950 font-black shadow-lg shadow-blue-500/10 active:scale-98'
                  }`}
                >
                  {isSimulating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-blue-400" />
                      <span>Drone is airborne...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 text-slate-950 fill-current" />
                      <span>Launch Autonomous Spray Flight</span>
                    </>
                  )}
                </button>
              </div>

              {/* Terminal Logs Module */}
              <div className="bg-slate-950 border border-slate-850 rounded-3xl p-4.5 flex-1 flex flex-col justify-between min-h-[220px]">
                <div className="flex justify-between items-center pb-2 border-b border-slate-900/60 mb-2">
                  <div className="flex items-center gap-2 text-slate-400 font-mono text-[9px] font-black uppercase">
                    <Terminal className="w-3.5 h-3.5 text-blue-500" /> Terminal Guidance Telemetry
                  </div>
                  {isSimulating && (
                    <span className="flex items-center gap-1 text-[8px] font-bold text-rose-500 bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 rounded">
                      <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping" />
                      LIVE
                    </span>
                  )}
                </div>

                {/* Terminal Lines scroll wrapper */}
                <div 
                  ref={logContainerRef}
                  className="flex-1 font-mono text-[9px] text-slate-300 leading-normal overflow-y-auto space-y-1.5 max-h-[160px] pr-2.5 scrollbar-thin"
                >
                  {logs.map((log, index) => {
                    const isSystem = log.includes('[SYSTEM]');
                    const isCompleted = log.includes('COMPLETED') || log.includes('Touchdown') || log.includes('neutralized');
                    const isSpreading = log.includes('Spraying') || log.includes('arrived');
                    
                    let textColor = 'text-slate-300';
                    if (isSystem) textColor = 'text-sky-400';
                    else if (isCompleted) textColor = 'text-emerald-400 font-bold';
                    else if (isSpreading) textColor = 'text-amber-400';

                    return (
                      <div key={index} className={`break-words ${textColor}`}>
                        {log}
                      </div>
                    );
                  })}
                </div>

                {/* Simulated Telemetry Metrics bottom bar */}
                <div className="mt-3.5 pt-3.5 border-t border-slate-900 flex items-center justify-between text-[9px] text-slate-500 font-mono">
                  <span>GPS Guidance: RTK Locked</span>
                  <span>VM Status: {simulationState.toUpperCase()}</span>
                </div>
              </div>

            </div>

          </div>

          {/* ACTIVE SIMULATION PLAYBACK MINI-SCREEN (Only displays when simulating or completed) */}
          <AnimatePresence>
            {(isSimulating || simulationState === 'completed') && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-slate-950 border border-slate-850 rounded-3xl p-5 space-y-4 overflow-hidden shadow-xl"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-rose-500 animate-pulse" />
                    <span className="text-xs font-black uppercase tracking-wider text-white">
                      แผนจำลองเส้นทางพิกัด (Live Mission Coordinate Map)
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-sky-400">
                    Mission Progress: {simulationProgress}%
                  </span>
                </div>

                {/* Coordinate Field representation */}
                <div className="relative w-full h-[180px] bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden flex items-center justify-center">
                  {/* Gridbackdrop */}
                  <div 
                    className="absolute inset-0 opacity-15" 
                    style={{
                      backgroundImage: `
                        linear-gradient(to right, rgba(255, 255, 255, 0.15) 1px, transparent 1px),
                        linear-gradient(to bottom, rgba(255, 255, 255, 0.15) 1px, transparent 1px)
                      `,
                      backgroundSize: '20px 20px'
                    }} 
                  />

                  {/* Flight Status Banner overlay */}
                  <div className="absolute top-3 left-3 bg-slate-950/80 border border-slate-800/80 rounded-xl px-3 py-1.5 text-[9px] font-mono z-10 space-y-0.5">
                    <span className="text-slate-400 block uppercase font-bold tracking-wider">Flight telemetry</span>
                    <span className="text-white block">
                      {simulationState === 'takeoff' && '🛫 Thrusters Calibrated • Lift-off Initiated'}
                      {simulationState === 'flying' && `🛸 Transit toward zone index [${currentZoneIndex + 1}/${selectedZonesData.length}]`}
                      {simulationState === 'spraying' && `💦 Charging active nozzles over '${selectedZonesData[currentZoneIndex]?.name}'`}
                      {simulationState === 'return' && '🔄 Treated zones: COMPLETE • Flying home...'}
                      {simulationState === 'completed' && '🛬 Autonomous Landing COMPLETE • Propellers locked'}
                    </span>
                  </div>

                  {/* Render simulated zone areas */}
                  <div className="relative w-[360px] h-[140px] border border-slate-800 bg-slate-950/40 rounded-xl flex items-center justify-center">
                    {zones.map((zone) => {
                      const isTarget = selectedZoneIds.includes(zone.id);
                      const isCurrent = isSimulating && currentZoneIndex >= 0 && selectedZonesData[currentZoneIndex]?.id === zone.id;
                      const isSprayed = isSimulating && selectedZonesData.slice(0, currentZoneIndex).some(z => z.id === zone.id);
                      
                      // Normalize the coordinates slightly to fit 360x140 boundary box
                      const scaleX = 360 / 500;
                      const scaleY = 140 / 350;
                      
                      const leftX = zone.area.x * scaleX;
                      const topY = zone.area.y * scaleY;
                      const widthW = zone.area.width * scaleX;
                      const heightH = zone.area.height * scaleY;

                      return (
                        <div
                          key={zone.id}
                          className={`absolute rounded-md border text-[8px] font-mono p-1 flex flex-col justify-between transition-all duration-500 ${
                            isCurrent 
                              ? 'border-amber-400 bg-amber-500/10 shadow-lg shadow-amber-500/5 ring-1 ring-amber-500 animate-pulse' 
                              : isSprayed || (simulationState === 'completed' && isTarget)
                                ? 'border-emerald-500 bg-emerald-500/5'
                                : isTarget 
                                  ? 'border-blue-500/50 bg-blue-500/5' 
                                  : 'border-slate-800 bg-slate-950/40 opacity-20'
                          }`}
                          style={{
                            left: leftX,
                            top: topY,
                            width: widthW,
                            height: heightH,
                          }}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-white tracking-tight leading-none truncate max-w-[80%]">{zone.name}</span>
                            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: zone.color }} />
                          </div>

                          {/* Treatment pulse effect inside zone */}
                          {isCurrent && (
                            <motion.div 
                              animate={{ opacity: [0.1, 0.4, 0.1], scale: [0.95, 1.05, 0.95] }}
                              transition={{ repeat: Infinity, duration: 1.2 }}
                              className="absolute inset-0 bg-blue-500/20 rounded-md" 
                            />
                          )}

                          <span className="text-[7px] text-slate-400 text-right leading-none">
                            {isCurrent ? '⚡ Spraying' : isSprayed || (simulationState === 'completed' && isTarget) ? '✓ Neutralized' : isTarget ? 'Pending' : 'Standby'}
                          </span>
                        </div>
                      );
                    })}

                    {/* Animated Drone indicator */}
                    {isSimulating && (() => {
                      // Determine current coordinates
                      let droneX = 180;
                      let droneY = 70;
                      
                      const scaleX = 360 / 500;
                      const scaleY = 140 / 350;

                      if (simulationState === 'takeoff') {
                        droneX = 20;
                        droneY = 120;
                      } else if (simulationState === 'return') {
                        droneX = 20;
                        droneY = 120;
                      } else if (currentZoneIndex >= 0 && currentZoneIndex < selectedZonesData.length) {
                        const targetZone = selectedZonesData[currentZoneIndex];
                        // Center of the zone
                        droneX = (targetZone.area.x + targetZone.area.width / 2) * scaleX;
                        droneY = (targetZone.area.y + targetZone.area.height / 2) * scaleY;
                      }

                      return (
                        <motion.div
                          animate={{
                            left: droneX - 12,
                            top: droneY - 12,
                            y: [0, -4, 0]
                          }}
                          transition={{
                            left: { type: 'spring', stiffness: 80, damping: 15 },
                            top: { type: 'spring', stiffness: 80, damping: 15 },
                            y: { repeat: Infinity, duration: 1.5, ease: 'easeInOut' }
                          }}
                          className="absolute w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-slate-950 shadow-2xl z-20 border-2 border-white pointer-events-none"
                        >
                          <Navigation className="w-3.5 h-3.5 rotate-45 text-white fill-current animate-pulse" />
                          
                          {/* Spray mist particle effects */}
                          {simulationState === 'spraying' && (
                            <motion.div
                              animate={{ scale: [1, 2.8, 1], opacity: [0.6, 0, 0.6] }}
                              transition={{ repeat: Infinity, duration: 0.8 }}
                              className="absolute w-8 h-8 rounded-full bg-blue-400/30 -z-10"
                            />
                          )}
                        </motion.div>
                      );
                    })()}
                  </div>
                </div>

                {/* Final celebration details after simulation ends */}
                {simulationState === 'completed' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-2xl flex items-center gap-4 animate-fade-in"
                  >
                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0 shadow-lg">
                      <Award className="w-6 h-6 animate-bounce" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase text-emerald-400 flex items-center gap-1">
                        Precision Drone Flight Complete <Sparkles className="w-3.5 h-3.5" />
                      </h4>
                      <p className="text-[11px] text-slate-300 leading-normal mt-1">
                        Pest hotspots effectively treated using <strong className="text-white">{estimatedSprayVolume} L</strong> of bio-spray organic formula. 
                        Localized application saved an estimated <strong className="text-emerald-400">38% chemical expenditure</strong> compared to general broadcast methods!
                      </p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </motion.div>
    </div>
  );
}
