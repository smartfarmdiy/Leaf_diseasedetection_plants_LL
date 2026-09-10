import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Camera, 
  Scan, 
  CheckCircle, 
  AlertCircle, 
  Printer, 
  RefreshCw,
  Flame,
  Sprout,
  Eye,
  ArrowRight
} from 'lucide-react';
import jsQR from 'jsqr';

interface Field {
  id: string;
  name: string;
  cropId: string;
}

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  fields: Field[];
  activeFieldId: string;
  onSelectField: (id: string) => void;
  showToast: (message: string, type: 'success' | 'info' | 'warning' | 'error', title?: string) => void;
}

export default function QRScannerModal({
  isOpen,
  onClose,
  fields,
  activeFieldId,
  onSelectField,
  showToast
}: QRScannerModalProps) {
  const [activeTab, setActiveTab] = useState<'camera' | 'simulator'>('camera');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraPermissionGranted, setCameraPermissionGranted] = useState<boolean | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationProgress, setSimulationProgress] = useState(0);
  const [simulatedFieldId, setSimulatedFieldId] = useState<string | null>(null);
  const [detectedField, setDetectedField] = useState<Field | null>(null);
  const [isScanningActive, setIsScanningActive] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Restart camera when tab changes or modal opens
  useEffect(() => {
    if (!isOpen) return;

    if (activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab]);

  const startCamera = async () => {
    setCameraError(null);
    setCameraPermissionGranted(null);
    setDetectedField(null);
    setIsScanningActive(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      
      streamRef.current = stream;
      setCameraPermissionGranted(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        videoRef.current.play().catch(e => {
          console.error("Video play failed:", e);
        });
        
        // Start decoding frames
        animationFrameRef.current = requestAnimationFrame(tick);
      }
    } catch (err: any) {
      console.error("Camera source access failed:", err);
      setCameraPermissionGranted(false);
      setCameraError(
        err.name === 'NotAllowedError' 
          ? "ไม่สามารถใช้งานกล้องได้เนื่องจากถูกปฏิเสธสิทธิ์ (Camera permission denied)" 
          : "ตรวจไม่พบอุปกรณ์กล้อง หรือระบบรักษาความปลอดภัยของเบราว์เซอร์ไม่อนุญาตให้เปิดกล้อง (Camera not found or blocked)"
      );
    }
  };

  const stopCamera = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const tick = () => {
    if (!videoRef.current || !canvasRef.current || !isScanningActive) {
      animationFrameRef.current = requestAnimationFrame(tick);
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        // Draw video frame to hidden canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        // Use jsQR to decode QR code
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "dontInvert",
        });

        if (code && code.data) {
          handleQRData(code.data);
        }
      }
    }
    
    animationFrameRef.current = requestAnimationFrame(tick);
  };

  const handleQRData = (data: string) => {
    // Parse the data. Support raw ID, field:ID, or URL structure
    let cleanId = data.trim();
    if (cleanId.includes('/field/')) {
      const parts = cleanId.split('/field/');
      cleanId = parts[parts.length - 1];
    } else if (cleanId.toLowerCase().startsWith('field:')) {
      cleanId = cleanId.substring(6);
    }

    // Match field ID
    const matchedField = fields.find(f => f.id === cleanId || f.name.toLowerCase() === cleanId.toLowerCase());
    
    if (matchedField) {
      setIsScanningActive(false);
      setDetectedField(matchedField);
      
      // Stop stream immediately on match
      stopCamera();

      // Trigger automatic selection
      setTimeout(() => {
        onSelectField(matchedField.id);
        showToast(
          `สแกนป้ายสำเร็จ! สลับบริบทไปยังแปลง "${matchedField.name}" แล้ว`,
          'success',
          'QR Code Matched'
        );
        onClose();
      }, 1500);
    }
  };

  const handleSimulatedScan = (field: Field) => {
    if (isSimulating) return;
    setIsSimulating(true);
    setSimulatedFieldId(field.id);
    setSimulationProgress(0);

    const interval = setInterval(() => {
      setSimulationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsSimulating(false);
            setSimulatedFieldId(null);
            onSelectField(field.id);
            showToast(
              `จำลองการสแกนสำเร็จ! สลับบริบทไปยังแปลง "${field.name}" เรียบร้อย`,
              'success',
              'QR Scanner Simulated'
            );
            onClose();
          }, 300);
          return 100;
        }
        return prev + 10;
      });
    }, 120);
  };

  const triggerPrint = (field: Field) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${field.id}`;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Label: ${field.name}</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Arial, sans-serif;
              text-align: center;
              padding: 40px;
              color: #1e293b;
            }
            .label-card {
              border: 3px solid #10b981;
              border-radius: 20px;
              padding: 40px;
              max-width: 400px;
              margin: 0 auto;
              background: #fff;
              box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);
            }
            .title {
              font-size: 28px;
              font-weight: 800;
              margin-bottom: 5px;
              color: #065f46;
            }
            .subtitle {
              font-size: 14px;
              color: #64748b;
              margin-bottom: 25px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .qr-image {
              width: 250px;
              height: 250px;
              border: 8px solid #f1f5f9;
              border-radius: 12px;
              margin-bottom: 25px;
            }
            .field-id {
              font-family: monospace;
              background: #f1f5f9;
              padding: 6px 12px;
              border-radius: 6px;
              font-size: 14px;
              color: #475569;
              display: inline-block;
            }
            .footer {
              margin-top: 30px;
              font-size: 12px;
              color: #94a3b8;
            }
          </style>
        </head>
        <body onload="window.print()">
          <div class="label-card">
            <div class="title">${field.name}</div>
            <div class="subtitle">Smart Farm Field Context QR Label</div>
            <img class="qr-image" src="${qrUrl}" alt="${field.name} QR Label" />
            <br />
            <div class="field-id">ID: ${field.id}</div>
            <div class="footer">Scan to automatically switch active field context</div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/80 backdrop-blur-md"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden border border-slate-200/80 relative z-10 flex flex-col h-[650px]"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/30">
              <Scan className="text-emerald-400 animate-pulse" size={20} />
            </div>
            <div>
              <h3 className="text-base font-black uppercase tracking-wider font-sans">
                Field Context QR Scanner
              </h3>
              <p className="text-[10px] text-slate-400 font-medium font-sans uppercase">
                สแกนป้ายเพื่อระบุพิกัดแปลงเพาะปลูกในฟิลด์
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-all border border-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-100 bg-slate-50 p-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('camera')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-300 border ${
              activeTab === 'camera'
                ? 'bg-emerald-600 border-emerald-500 text-white shadow-md shadow-emerald-200'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Camera size={14} />
            <span>Camera Scanner (สแกนกล้อง)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-300 border ${
              activeTab === 'simulator'
                ? 'bg-emerald-600 border-emerald-500 text-white shadow-md shadow-emerald-200'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <RefreshCw size={14} className={isSimulating ? 'animate-spin' : ''} />
            <span>Simulator & Labels (จำลอง)</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col">
          {activeTab === 'camera' ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-5">
              {/* Scan viewport */}
              <div className="relative w-full aspect-video max-w-sm rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl flex items-center justify-center">
                
                {/* Simulated Success overlay */}
                {detectedField ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-emerald-900/95 z-20 flex flex-col items-center justify-center p-4 text-center text-white"
                  >
                    <motion.div 
                      initial={{ scale: 0.5, rotate: -45 }}
                      animate={{ scale: 1, rotate: 0 }}
                      className="bg-white text-emerald-600 p-4 rounded-full shadow-lg mb-3"
                    >
                      <CheckCircle size={36} />
                    </motion.div>
                    <h4 className="text-lg font-black font-sans">สแกนป้ายสลับพิกัดสำเร็จ</h4>
                    <p className="text-xs text-emerald-200 mt-1 uppercase font-bold tracking-wider">
                      แปลง: {detectedField.name} (ID: {detectedField.id})
                    </p>
                    <div className="text-[10px] text-emerald-300 mt-4 animate-pulse uppercase tracking-widest font-mono">
                      Switching environment context...
                    </div>
                  </motion.div>
                ) : cameraError ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-slate-400">
                    <AlertCircle className="text-rose-500 mb-3" size={32} />
                    <p className="text-xs font-semibold leading-relaxed text-rose-200">{cameraError}</p>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="mt-4 px-4 py-2 bg-slate-800 text-white border border-slate-700 text-[10px] font-bold rounded-xl flex items-center gap-1.5 hover:bg-slate-700 transition-all uppercase tracking-wider"
                    >
                      <RefreshCw size={12} />
                      <span>ลองใหม่อีกครั้ง</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Live Video Feed */}
                    <video 
                      ref={videoRef}
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Hidden Canvas used for capturing frames */}
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Camera scan viewfinder boundaries */}
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <div className="w-[180px] h-[180px] border-2 border-emerald-400 rounded-2xl relative shadow-[0_0_0_100vw_rgba(15,23,42,0.65)]">
                        {/* Corners */}
                        <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-emerald-500 rounded-tl-lg" />
                        <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-emerald-500 rounded-tr-lg" />
                        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-emerald-500 rounded-bl-lg" />
                        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-emerald-500 rounded-br-lg" />
                        
                        {/* Red Scanning Laser Line */}
                        <motion.div 
                          animate={{ 
                            top: ['5%', '95%', '5%'],
                          }}
                          transition={{ 
                            duration: 2.5,
                            repeat: Infinity,
                            ease: 'easeInOut'
                          }}
                          className="absolute left-0 right-0 h-0.5 bg-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] z-10"
                        />
                      </div>
                    </div>

                    <p className="absolute bottom-3 left-0 right-0 text-center text-[10px] font-bold text-slate-400 bg-slate-900/80 mx-10 py-1.5 rounded-lg border border-slate-800/40 uppercase tracking-widest pointer-events-none">
                      ส่องกล้องไปที่ป้าย QR ของแปลงเพาะปลูก
                    </p>
                  </>
                )}
              </div>

              {/* Tips and Instructions */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-slate-500 text-[10.5px] leading-relaxed font-medium text-left w-full max-w-sm space-y-2">
                <p className="font-bold text-slate-700 flex items-center gap-1">
                  <Sprout size={12} className="text-emerald-500" />
                  <span>คำแนะนำการตรวจวัดพิกัดฟิลด์:</span>
                </p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>ระบบจะตรวจพิกัดและสลับแดชบอร์ด, ค่าความชื้น, สภาพสารอาหาร และแผนที่โดรนของแปลงให้อัตโนมัติ</li>
                  <li>หากอุปกรณ์ไม่รองรับการทำงานของกล้องหรือสิทธิ์การเปิดไม่พร้อม สามารถใช้แท็บ <strong>"Simulator"</strong> เพื่อจำลองการทำงานและปริ้นป้ายได้ฟรี</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="flex-1 space-y-5 flex flex-col">
              <div className="text-left bg-emerald-50 border border-emerald-100 p-3.5 rounded-2xl text-[10.5px] text-emerald-800 leading-relaxed font-semibold">
                🛡️ <strong>โปรแกรมจำลอง QR:</strong> การสแกนในห้องปฏิบัติการหรือ Iframe ไม่สะดวกต่อการใช้กล้องจริง? เลือกแปลงด้านล่างเพื่อทำการพิมพ์ป้ายหรือจำลองการสแกนผ่านระบบปัญญาประดิษฐ์เพื่อทดสอบเวิร์กโฟลว์ในแปลงได้ทันที
              </div>

              {/* Active Fields Labels Grid */}
              <div className="grid grid-cols-2 gap-4 flex-1 overflow-y-auto pr-1 pb-4">
                {fields.map(field => {
                  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${field.id}`;
                  const isCurrentSim = isSimulating && simulatedFieldId === field.id;
                  const isActive = activeFieldId === field.id;

                  return (
                    <div 
                      key={field.id}
                      className={`p-4 rounded-2xl border bg-white flex flex-col items-center justify-between text-center relative transition-all duration-300 ${
                        isActive 
                          ? 'border-emerald-500 ring-2 ring-emerald-500/20' 
                          : 'border-slate-100 hover:border-slate-200 shadow-sm'
                      }`}
                    >
                      {/* Active tag */}
                      {isActive && (
                        <span className="absolute top-2 right-2 bg-emerald-600 text-white font-black text-[7px] uppercase tracking-wider px-1.5 py-0.5 rounded-md">
                          Active
                        </span>
                      )}

                      <div className="space-y-1 mb-2">
                        <h5 className="font-extrabold text-xs text-slate-800 leading-tight truncate max-w-[150px]">
                          {field.name}
                        </h5>
                        <p className="font-mono text-[8px] text-slate-400 uppercase font-black">
                          ID: {field.id}
                        </p>
                      </div>

                      {/* Displaying label image */}
                      <div className="relative group w-24 h-24 bg-slate-50 rounded-xl p-1.5 border border-slate-100 flex items-center justify-center mb-3">
                        <img 
                          src={qrUrl}
                          alt={`${field.name} QR`} 
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            // Fallback if network is blocked/offline
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                        {/* Fallback pattern */}
                        <div className="absolute inset-1 bg-slate-900 rounded-lg flex flex-col items-center justify-center text-emerald-400 font-mono text-[7px] p-1 pointer-events-none select-none border border-emerald-500/10" style={{ display: 'none' }}>
                          <Scan size={14} className="mb-1 text-emerald-400 animate-pulse" />
                          <span>MOCK_QR</span>
                          <span>{field.id}</span>
                        </div>
                      </div>

                      {/* Controls */}
                      <div className="w-full space-y-1.5">
                        <button
                          type="button"
                          onClick={() => handleSimulatedScan(field)}
                          disabled={isSimulating}
                          className={`w-full py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all duration-300 border flex items-center justify-center gap-1 ${
                            isCurrentSim
                              ? 'bg-amber-500 text-white border-amber-400'
                              : isSimulating
                                ? 'bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {isCurrentSim ? (
                            <div className="flex items-center gap-1">
                              <RefreshCw size={10} className="animate-spin" />
                              <span>Scanning {simulationProgress}%</span>
                            </div>
                          ) : (
                            <>
                              <Eye size={10} />
                              <span>Simulate Scan</span>
                            </>
                          )}
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => triggerPrint(field)}
                          className="w-full py-1.5 rounded-lg text-[9px] font-extrabold uppercase tracking-wider bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 transition-all flex items-center justify-center gap-1"
                        >
                          <Printer size={10} />
                          <span>Print Label</span>
                        </button>
                      </div>

                      {/* Animation Progress bar */}
                      {isCurrentSim && (
                        <div className="absolute inset-x-0 bottom-0 h-1 bg-slate-100 rounded-b-2xl overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${simulationProgress}%` }}
                            className="h-full bg-amber-500"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
