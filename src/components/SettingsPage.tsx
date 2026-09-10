import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  Key,
  Sparkles,
  ShieldCheck,
  Check,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  ExternalLink,
  Cpu,
  Globe,
  Bell,
  Trash2,
  HelpCircle,
  Sprout,
  Bot,
  Zap,
  SlidersHorizontal,
  Copy,
  MapPin,
  Building2,
  Lock,
  Layers,
  Info,
  CheckCheck
} from 'lucide-react';
import {
  UserProfile,
  GeminiSettings,
  loadStoredUserProfile,
  saveStoredUserProfile,
  loadStoredGeminiSettings,
  saveStoredGeminiSettings,
  DEFAULT_USER_PROFILE,
  DEFAULT_GEMINI_SETTINGS
} from '../types/settings';

interface SettingsPageProps {
  onProfileChange?: (profile: UserProfile) => void;
  onGeminiSettingsChange?: (settings: GeminiSettings) => void;
  showToast?: (message: string, type?: 'success' | 'info' | 'warning' | 'error', title?: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  onProfileChange,
  onGeminiSettingsChange,
  showToast
}) => {
  // Navigation sub-tab inside settings
  const [activeSection, setActiveSection] = useState<'gemini' | 'profile' | 'preferences'>('gemini');

  // Form states
  const [profile, setProfile] = useState<UserProfile>(loadStoredUserProfile);
  const [gemini, setGemini] = useState<GeminiSettings>(loadStoredGeminiSettings);

  // Gemini API key state
  const [showApiKey, setShowApiKey] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    success: boolean;
    latencyMs?: number;
    message: string;
    model?: string;
  } | null>(null);

  // System key availability state from backend
  const [systemKeyInfo, setSystemKeyInfo] = useState<{
    hasSystemKey: boolean;
    maskedSystemKey: string | null;
  } | null>(null);

  // Copied feedback
  const [isCopied, setIsCopied] = useState(false);

  // Fetch system key status on mount
  useEffect(() => {
    fetch('/api/gemini/key-status')
      .then(res => res.json())
      .then(data => setSystemKeyInfo(data))
      .catch(() => setSystemKeyInfo({ hasSystemKey: false, maskedSystemKey: null }));
  }, []);

  // Save User Profile
  const handleSaveProfile = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    saveStoredUserProfile(profile);
    if (onProfileChange) onProfileChange(profile);
    if (showToast) {
      showToast('บันทึกข้อมูลโปรไฟล์ผู้ใช้เรียบร้อยแล้ว', 'success', 'Profile Updated');
    }
  };

  // Save Gemini Settings
  const handleSaveGemini = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    saveStoredGeminiSettings(gemini);
    if (onGeminiSettingsChange) onGeminiSettingsChange(gemini);
    if (showToast) {
      showToast('บันทึกการตั้งค่า Gemini AI เรียบร้อยแล้ว', 'success', 'Gemini AI Saved');
    }
  };

  // Test & Verify Gemini API Key
  const handleTestApiKey = async () => {
    setIsVerifying(true);
    setVerificationResult(null);

    try {
      const response = await fetch('/api/gemini/verify-key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(gemini.customApiKey.trim() ? { 'x-gemini-api-key': gemini.customApiKey.trim() } : {})
        },
        body: JSON.stringify({
          customApiKey: gemini.customApiKey.trim() || undefined,
          preferredModel: gemini.preferredModel
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const result = {
          success: true,
          latencyMs: data.latencyMs,
          message: data.message || 'เชื่อมต่อ Gemini API สำเร็จพร้อมใช้งาน',
          model: data.model || gemini.preferredModel
        };
        setVerificationResult(result);
        
        const updatedSettings: GeminiSettings = {
          ...gemini,
          lastTestedAt: new Date().toLocaleTimeString(),
          lastTestStatus: 'success',
          lastTestLatencyMs: data.latencyMs,
          lastTestError: undefined
        };
        setGemini(updatedSettings);
        saveStoredGeminiSettings(updatedSettings);
        if (onGeminiSettingsChange) onGeminiSettingsChange(updatedSettings);

        if (showToast) {
          showToast(`เชื่อมต่อสำเร็จ (${data.latencyMs}ms) ด้วย ${data.model}`, 'success', 'Gemini Verified');
        }
      } else {
        const errorMsg = data.error || data.details || 'ไม่สามารถเชื่อมต่อกับ Gemini API ได้';
        setVerificationResult({
          success: false,
          message: errorMsg
        });

        const updatedSettings: GeminiSettings = {
          ...gemini,
          lastTestedAt: new Date().toLocaleTimeString(),
          lastTestStatus: 'error',
          lastTestError: errorMsg
        };
        setGemini(updatedSettings);
        saveStoredGeminiSettings(updatedSettings);

        if (showToast) {
          showToast(errorMsg, 'error', 'Verification Failed');
        }
      }
    } catch (err: any) {
      const errorMsg = err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อเครือข่าย';
      setVerificationResult({
        success: false,
        message: errorMsg
      });
      if (showToast) {
        showToast(errorMsg, 'error', 'Connection Error');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  // Clear Custom API Key
  const handleClearCustomKey = () => {
    const updated: GeminiSettings = {
      ...gemini,
      customApiKey: '',
      lastTestStatus: 'untested',
      lastTestLatencyMs: undefined,
      lastTestError: undefined
    };
    setGemini(updated);
    saveStoredGeminiSettings(updated);
    setVerificationResult(null);
    if (onGeminiSettingsChange) onGeminiSettingsChange(updated);
    if (showToast) {
      showToast('ล้างคีย์ส่วนตัวแล้ว ระบบจะใช้งาน API Key เริ่มต้นของระบบ', 'info', 'Key Reverted');
    }
  };

  // Copy template key or info
  const handleCopyLink = () => {
    navigator.clipboard.writeText('https://aistudio.google.com/app/apikey');
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
    if (showToast) {
      showToast('คัดลอกลิงก์ Google AI Studio แล้ว', 'info', 'Link Copied');
    }
  };

  // Toggle crop specialization
  const toggleCrop = (crop: string) => {
    setProfile(prev => {
      const exists = prev.cropFocus.includes(crop);
      const nextCrops = exists
        ? prev.cropFocus.filter(c => c !== crop)
        : [...prev.cropFocus, crop];
      return { ...prev, cropFocus: nextCrops };
    });
  };

  const avatarPresets = [
    { id: 'farmer', icon: User, label: 'Farmer', bg: '#10b981' },
    { id: 'sprout', icon: Sprout, label: 'Agronomist', bg: '#059669' },
    { id: 'drone', icon: Zap, label: 'Drone Pilot', bg: '#0284c7' },
    { id: 'lab', icon: Bot, label: 'AI Researcher', bg: '#7c3aed' },
    { id: 'leaf', icon: ShieldCheck, label: 'Plant Inspector', bg: '#d97706' },
  ];

  const availableCrops = [
    'Tomato', 'Corn (Maize)', 'Rice', 'Strawberry', 'Sugarcane', 
    'Cassava', 'Durian', 'Chili Pepper', 'Lettuce / Salad', 'Watermelon'
  ];

  return (
    <motion.div
      key="settings-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.25 }}
      className="p-4 sm:p-6 lg:p-10 max-w-6xl mx-auto space-y-8"
    >
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-200">
              <Bot size={24} />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Settings & Credentials
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                จัดการโปรไฟล์เกษตรกรอัจฉริยะ และตั้งค่าการเชื่อมต่อ Google Gemini API
              </p>
            </div>
          </div>
        </div>

        {/* Action button to quickly jump / save */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 bg-slate-100 rounded-full border border-slate-200 text-xs font-semibold text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI Ready • v2.0</span>
          </div>
        </div>
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100/80 rounded-2xl border border-slate-200/80 max-w-md">
        <button
          onClick={() => setActiveSection('gemini')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeSection === 'gemini'
              ? 'bg-white text-emerald-700 shadow-sm border border-slate-200/60'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles size={16} className={activeSection === 'gemini' ? 'text-emerald-600' : 'text-slate-400'} />
          <span>Gemini AI Setup</span>
        </button>

        <button
          onClick={() => setActiveSection('profile')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeSection === 'profile'
              ? 'bg-white text-emerald-700 shadow-sm border border-slate-200/60'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <User size={16} className={activeSection === 'profile' ? 'text-emerald-600' : 'text-slate-400'} />
          <span>User Profile</span>
        </button>

        <button
          onClick={() => setActiveSection('preferences')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeSection === 'preferences'
              ? 'bg-white text-emerald-700 shadow-sm border border-slate-200/60'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <SlidersHorizontal size={16} className={activeSection === 'preferences' ? 'text-emerald-600' : 'text-slate-400'} />
          <span>Preferences</span>
        </button>
      </div>

      {/* SECTION 1: GEMINI AI API INPUT & CONFIGURATION */}
      {activeSection === 'gemini' && (
        <div className="space-y-8">
          {/* Status Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-indigo-50 border border-emerald-200/70 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-md mt-0.5">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Google Gemini AI Engine
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed max-w-2xl">
                  ระบบใช้งานโมเดล Gemini อัจฉริยะในการวิเคราะห์โรคพืชจากภาพถ่ายใบ (Multimodal Leaf Diagnostics), 
                  แนะนำสูตรปุ๋ยและสารอาหารตามสภาวะเคมีดิน, และตอบคำถามการจัดการแปลงแบบเรียลไทม์
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start md:self-center">
              {gemini.customApiKey.trim() ? (
                <div className="px-3 py-1.5 bg-indigo-600 text-white rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm">
                  <Key size={13} />
                  <span>Custom User Key</span>
                </div>
              ) : systemKeyInfo?.hasSystemKey ? (
                <div className="px-3 py-1.5 bg-emerald-600 text-white rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm">
                  <ShieldCheck size={13} />
                  <span>System Default Key Active</span>
                </div>
              ) : (
                <div className="px-3 py-1.5 bg-amber-500 text-white rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm">
                  <AlertCircle size={13} />
                  <span>Input Key Required</span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Cols: Main Key Input & Controls */}
            <div className="lg:col-span-2 space-y-6">
              {/* Card 1: API Key Input Box */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                      <Key size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Gemini API Key</h4>
                      <p className="text-xs text-slate-500">กรอก Google Gemini API Key ส่วนตัวของคุณ</p>
                    </div>
                  </div>

                  {gemini.customApiKey.trim() && (
                    <button
                      type="button"
                      onClick={handleClearCustomKey}
                      className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 p-1 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={13} />
                      <span>ล้างคีย์กำหนดเอง</span>
                    </button>
                  )}
                </div>

                {/* The Input Field */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    API Key Token
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3.5 text-slate-400 pointer-events-none">
                      <Lock size={16} />
                    </div>
                    <input
                      id="gemini-api-key-input"
                      type={showApiKey ? 'text' : 'password'}
                      value={gemini.customApiKey}
                      onChange={(e) => setGemini({ ...gemini, customApiKey: e.target.value })}
                      placeholder={
                        systemKeyInfo?.hasSystemKey
                          ? `ค่าเริ่มต้นของระบบพร้อมใช้งาน (${systemKeyInfo.maskedSystemKey || 'AIzaSy...'}`
                          : 'วางรหัส API Key ที่ขึ้นต้นด้วย AIzaSy...'
                      }
                      className="w-full pl-10 pr-24 py-3 bg-slate-50 hover:bg-slate-50/80 focus:bg-white border border-slate-200 focus:border-emerald-500 focus:ring-3 focus:ring-emerald-500/15 rounded-xl text-sm font-mono text-slate-800 placeholder:text-slate-400 transition-all outline-hidden"
                    />

                    <div className="absolute right-2.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setShowApiKey(!showApiKey)}
                        className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors"
                        title={showApiKey ? 'ซ่อน API Key' : 'แสดง API Key'}
                      >
                        {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    * คีย์ของคุณจะถูกจัดเก็บในเครื่องของคุณอย่างปลอดภัย และจะถูกใช้แทนค่าเริ่มต้นของระบบสำหรับการประมวลผลทั้งหมด
                  </p>
                </div>

                {/* Test Connection Button & Verification Status */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleTestApiKey}
                    disabled={isVerifying}
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-emerald-200 transition-all disabled:opacity-50"
                  >
                    <RefreshCw size={15} className={isVerifying ? 'animate-spin' : ''} />
                    <span>{isVerifying ? 'กำลังทดสอบเชื่อมต่อ...' : 'ทดสอบการเชื่อมต่อ (Test Connection)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveGemini}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-sm transition-all"
                  >
                    <Save size={15} />
                    <span>บันทึกการตั้งค่า (Save Settings)</span>
                  </button>
                </div>

                {/* Live Verification Feedback Box */}
                {verificationResult && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-xl border flex items-start gap-3 ${
                      verificationResult.success
                        ? 'bg-emerald-50/90 border-emerald-300 text-emerald-900'
                        : 'bg-rose-50/90 border-rose-300 text-rose-900'
                    }`}
                  >
                    {verificationResult.success ? (
                      <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle size={18} className="text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 text-xs">
                      <div className="font-bold flex items-center gap-2">
                        <span>{verificationResult.success ? 'ตรวจสอบสำเร็จ (Verified Successfully)' : 'การตรวจสอบล้มเหลว (Verification Failed)'}</span>
                        {verificationResult.latencyMs && (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-mono text-[10px]">
                            {verificationResult.latencyMs} ms
                          </span>
                        )}
                        {verificationResult.model && (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-mono text-[10px]">
                            {verificationResult.model}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-slate-700 leading-relaxed">{verificationResult.message}</p>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Card 2: AI Model Selection */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                    <Cpu size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Gemini Model Selection</h4>
                    <p className="text-xs text-slate-500">เลือกโมเดล AI ที่ต้องการใช้สำหรับระบบวิเคราะห์</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'gemini-3.8-flash',
                      name: 'Gemini 3.8 Flash',
                      badge: 'แนะนำ (Recommended)',
                      desc: 'ความเร็วสูงสุด แม่นยำ เหมาะกับการสแกนโรคใบพืชและผู้ช่วย AI แบบเรียลไทม์',
                      badgeColor: 'bg-emerald-100 text-emerald-800'
                    },
                    {
                      id: 'gemini-3.1-pro-preview',
                      name: 'Gemini 3.1 Pro',
                      badge: 'การให้เหตุผลเชิงลึก',
                      desc: 'การวิเคราะห์เชิงลึก วางแผนการรักษาโรคระบาดที่ซับซ้อนและการวิเคราะห์ธาตุอาหารดิน',
                      badgeColor: 'bg-indigo-100 text-indigo-800'
                    },
                    {
                      id: 'gemini-3.1-flash-lite',
                      name: 'Gemini 3.1 Flash Lite',
                      badge: 'ประหยัดแบนด์วิธ',
                      desc: 'ประมวลผลเร็ว ตอบสนองไว เหมาะกับเซนเซอร์ IoT และการสรุปข้อมูลด่วน',
                      badgeColor: 'bg-slate-100 text-slate-700'
                    }
                  ].map(m => (
                    <div
                      key={m.id}
                      onClick={() => setGemini({ ...gemini, preferredModel: m.id as any })}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        gemini.preferredModel === m.id
                          ? 'border-emerald-600 bg-emerald-50/20 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-xs text-slate-900">{m.name}</span>
                        <input
                          type="radio"
                          name="gemini-model"
                          checked={gemini.preferredModel === m.id}
                          onChange={() => setGemini({ ...gemini, preferredModel: m.id as any })}
                          className="accent-emerald-600"
                        />
                      </div>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold ${m.badgeColor} mb-2`}>
                        {m.badge}
                      </span>
                      <p className="text-[11px] text-slate-500 leading-normal">{m.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 3: AI Persona & Agronomist Style */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                    <Bot size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Agronomist AI Persona & Output Style</h4>
                    <p className="text-xs text-slate-500">ปรับแต่งลักษณะและภาษาการให้คำตอบของที่ปรึกษา AI</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      บุคลิกการให้คำแนะนำ (Persona Style)
                    </label>
                    <select
                      value={gemini.personaStyle}
                      onChange={(e) => setGemini({ ...gemini, personaStyle: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:border-emerald-500 outline-hidden"
                    >
                      <option value="expert">นักปฐพีวิทยาและโรคพืชระดับสูง (Detailed & Scientific)</option>
                      <option value="practical">เกษตรกรปฏิบัติการจริง เข้าใจง่าย (Practical & Direct)</option>
                      <option value="organic">เกษตรอินทรีย์ ปลอดสารพิษ (Organic & Bio-Control)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      ภาษาการตอบกลับ (Response Language)
                    </label>
                    <select
                      value={gemini.responseLanguage}
                      onChange={(e) => setGemini({ ...gemini, responseLanguage: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:border-emerald-500 outline-hidden"
                    >
                      <option value="th">ภาษาไทย (Thai Standard)</option>
                      <option value="en">English (International)</option>
                      <option value="auto">สองภาษา / อัตโนมัติ (Bilingual / Auto)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 1 Col: Quick Guide & Resource Panel */}
            <div className="space-y-6">
              {/* How to get API Key card */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
                    <HelpCircle size={18} />
                  </div>
                  <h4 className="text-sm font-bold">วิธีขอรับ Gemini API Key ฟรี</h4>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  คุณสามารถสร้าง API Key ใช้งานได้ฟรีโดยตรงจาก Google AI Studio ภายใน 1 นาที:
                </p>

                <ol className="text-xs text-slate-300 space-y-2.5 pl-4 list-decimal marker:text-emerald-400 marker:font-bold">
                  <li>เปิดเว็บไซต์ <strong>Google AI Studio</strong></li>
                  <li>เข้าสู่ระบบด้วยบัญชี Google Account</li>
                  <li>คลิกปุ่ม <strong>"Get API key"</strong> ด้านซ้ายบน</li>
                  <li>กด <strong>"Create API key"</strong> ในโปรเจกต์ใหม่</li>
                  <li>คัดลอกรหัสแล้วนำมาวางในช่องด้านซ้าย</li>
                </ol>

                <div className="pt-2 flex flex-col gap-2">
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 active:scale-98 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-950/40"
                  >
                    <span>เปิด Google AI Studio</span>
                    <ExternalLink size={13} />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="w-full py-2 px-4 bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {isCopied ? <CheckCheck size={13} className="text-emerald-400" /> : <Copy size={13} />}
                    <span>{isCopied ? 'คัดลอกลิงก์แล้ว' : 'คัดลอกลิงก์ URL'}</span>
                  </button>
                </div>
              </div>

              {/* Live Status Overview Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  System Diagnostics
                </h5>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Selected Model</span>
                    <span className="font-mono font-bold text-slate-800">{gemini.preferredModel}</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Key Status</span>
                    <span className="font-semibold text-emerald-600">
                      {gemini.customApiKey.trim() ? 'User Key Configured' : 'System Default Key'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Last Test Status</span>
                    <span className={`font-semibold ${
                      gemini.lastTestStatus === 'success' 
                        ? 'text-emerald-600' 
                        : gemini.lastTestStatus === 'error' 
                        ? 'text-rose-600' 
                        : 'text-slate-400'
                    }`}>
                      {gemini.lastTestStatus === 'success' ? 'Connected (Green)' : gemini.lastTestStatus === 'error' ? 'Error' : 'Not Tested'}
                    </span>
                  </div>
                  {gemini.lastTestedAt && (
                    <div className="flex items-center justify-between py-1.5">
                      <span className="text-slate-500">Last Checked</span>
                      <span className="font-mono text-slate-600">{gemini.lastTestedAt}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: USER PROFILE SETTINGS */}
      {activeSection === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Avatar & Quick Identity Preview */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs text-center space-y-4">
                <div className="relative inline-block">
                  <div
                    className="w-24 h-24 rounded-3xl mx-auto flex items-center justify-center text-white shadow-xl shadow-emerald-200/50 transform hover:rotate-3 transition-transform"
                    style={{ backgroundColor: profile.avatarBg }}
                  >
                    {profile.avatarIcon === 'farmer' && <User size={44} />}
                    {profile.avatarIcon === 'sprout' && <Sprout size={44} />}
                    {profile.avatarIcon === 'drone' && <Zap size={44} />}
                    {profile.avatarIcon === 'lab' && <Bot size={44} />}
                    {profile.avatarIcon === 'leaf' && <ShieldCheck size={44} />}
                  </div>
                  <div className="absolute -bottom-1 -right-1 p-1.5 bg-emerald-500 text-white rounded-full ring-4 ring-white shadow-sm">
                    <Check size={12} />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">{profile.name || 'Smart Farmer'}</h3>
                  <p className="text-xs text-emerald-600 font-semibold">{profile.role || 'Farm Manager'}</p>
                  <p className="text-xs text-slate-400 mt-1">{profile.farmName}</p>
                </div>

                {/* Avatar Icon Selector */}
                <div className="pt-3 border-t border-slate-100">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">
                    Choose Avatar Icon
                  </label>
                  <div className="flex items-center justify-center gap-2">
                    {avatarPresets.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setProfile({ ...profile, avatarIcon: a.id as any, avatarBg: a.bg })}
                        className={`p-2.5 rounded-xl transition-all ${
                          profile.avatarIcon === a.id
                            ? 'bg-slate-900 text-white scale-110 shadow-md'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                        title={a.label}
                      >
                        <a.icon size={18} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Avatar Accent Color */}
                <div className="pt-3">
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Avatar Theme Color
                  </label>
                  <div className="flex items-center justify-center gap-2">
                    {['#10b981', '#059669', '#0284c7', '#3b82f6', '#7c3aed', '#f59e0b', '#ef4444'].map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setProfile({ ...profile, avatarBg: color })}
                        className={`w-6 h-6 rounded-full transition-transform ${
                          profile.avatarBg === color ? 'scale-125 ring-2 ring-slate-900 ring-offset-2' : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right 2 Columns: Editable Profile Form */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                    <User size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Personal & Farm Information</h4>
                    <p className="text-xs text-slate-500">ข้อมูลส่วนตัวและรายละเอียดแปลงการเกษตรของคุณ</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      ชื่อ-นามสกุล หรือ นามแฝง (Full Name)
                    </label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      placeholder="Smart Farmer"
                      className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-emerald-500 rounded-xl text-xs sm:text-sm font-medium text-slate-800 outline-hidden transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      อีเมล (Email Address)
                    </label>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      placeholder="jatuphonplo@gmail.com"
                      className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-emerald-500 rounded-xl text-xs sm:text-sm font-medium text-slate-800 outline-hidden transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      ชื่อฟาร์ม / แปลงเกษตร (Farm / Enterprise Name)
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3 text-slate-400">
                        <Building2 size={15} />
                      </div>
                      <input
                        type="text"
                        value={profile.farmName}
                        onChange={(e) => setProfile({ ...profile, farmName: e.target.value })}
                        placeholder="Green Horizon Farm"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-emerald-500 rounded-xl text-xs sm:text-sm font-medium text-slate-800 outline-hidden transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      บทบาท / หน้าที่ (Role)
                    </label>
                    <input
                      type="text"
                      value={profile.role}
                      onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                      placeholder="Farm Manager & Agronomist"
                      className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-emerald-500 rounded-xl text-xs sm:text-sm font-medium text-slate-800 outline-hidden transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      ที่ตั้งแปลง / จังหวัด (Location)
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3 text-slate-400">
                        <MapPin size={15} />
                      </div>
                      <input
                        type="text"
                        value={profile.location}
                        onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                        placeholder="Nakhon Ratchasima, Thailand"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-emerald-500 rounded-xl text-xs sm:text-sm font-medium text-slate-800 outline-hidden transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      ขนาดพื้นที่รวม (ขนาดไร่ / Farm Area)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max="5000"
                        value={profile.farmAreaRai}
                        onChange={(e) => setProfile({ ...profile, farmAreaRai: parseInt(e.target.value) || 1 })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 focus:bg-white border border-slate-200 focus:border-emerald-500 rounded-xl text-xs sm:text-sm font-medium text-slate-800 outline-hidden transition-all"
                      />
                      <span className="text-xs font-bold text-slate-500 whitespace-nowrap">ไร่ (Rai)</span>
                    </div>
                  </div>
                </div>

                {/* Crop Focus Selector */}
                <div className="pt-2">
                  <label className="block text-xs font-bold text-slate-600 mb-2">
                    พืชเศรษฐกิจหลักที่เพาะปลูก (Crop Specialization)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableCrops.map(crop => {
                      const selected = profile.cropFocus.includes(crop);
                      return (
                        <button
                          key={crop}
                          type="button"
                          onClick={() => toggleCrop(crop)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                            selected
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                          }`}
                        >
                          {selected && <Check size={12} />}
                          <span>{crop}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Save Profile Button */}
                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-emerald-200 transition-all active:scale-98"
                  >
                    <Save size={16} />
                    <span>บันทึกข้อมูลโปรไฟล์ (Save Profile)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* SECTION 3: SYSTEM PREFERENCES & NOTIFICATIONS */}
      {activeSection === 'preferences' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                <Globe size={18} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Regional & System Preferences</h4>
                <p className="text-xs text-slate-500">กำหนดหน่วยวัด ภาษา และการแจ้งเตือนของระบบฟาร์มอัจฉริยะ</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">
                  ภาษาของอินเทอร์เฟซ (Interface Language)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'th', label: 'ภาษาไทย (Thai)', sub: 'Default' },
                    { id: 'en', label: 'English (US)', sub: 'Global' }
                  ].map(l => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setProfile({ ...profile, preferredLanguage: l.id as any })}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        profile.preferredLanguage === l.id
                          ? 'border-emerald-600 bg-emerald-50/30 text-emerald-900 font-bold'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-bold">{l.label}</div>
                      <div className="text-[10px] text-slate-400">{l.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">
                  ระบบหน่วยวัด (Measurement Units)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'metric', label: 'เมตริก (Metric)', sub: '°C, ม., ไร่, กก.' },
                    { id: 'imperial', label: 'อิมพีเรียล (Imperial)', sub: '°F, ft, acres, lbs' }
                  ].map(u => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setProfile({ ...profile, measurementUnit: u.id as any })}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        profile.measurementUnit === u.id
                          ? 'border-emerald-600 bg-emerald-50/30 text-emerald-900 font-bold'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-bold">{u.label}</div>
                      <div className="text-[10px] text-slate-400">{u.sub}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Notification Toggles */}
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 mb-3">
                <Bell size={16} className="text-slate-500" />
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  การแจ้งเตือนอัจฉริยะ (Smart Alerts)
                </h5>
              </div>

              <div className="space-y-3">
                {[
                  {
                    key: 'diseaseAlerts',
                    label: 'การเตือนการระบาดของโรคและแมลงศัตรูพืช',
                    desc: 'แจ้งเตือนเมื่อ AI ตรวจพบความเสี่ยงสูงในโซนที่จัดการ'
                  },
                  {
                    key: 'irrigationReminders',
                    label: 'การแจ้งเตือนรอบการรดน้ำและการให้ปุ๋ย',
                    desc: 'ส่งการแจ้งเตือนตามความชื้นดินและรอบคำนวณอัตโนมัติ'
                  },
                  {
                    key: 'weatherWarnings',
                    label: 'เตือนภัยสภาพอากาศแปรปรวนและพายุฝน',
                    desc: 'ซิงค์ข้อมูลเรดาร์อากาศและพยากรณ์ล่วงหน้า 7 วัน'
                  },
                  {
                    key: 'droneTasks',
                    label: 'สถานะภารกิจโดรนสำรวจและพ่นสารชีวภาพ',
                    desc: 'แจ้งเตือนเมื่อโดรนบินปฏิบัติการหรือแบตเตอรี่ต่ำ'
                  }
                ].map(item => {
                  const active = (profile.notificationPreferences as any)[item.key];
                  return (
                    <div
                      key={item.key}
                      onClick={() => {
                        setProfile({
                          ...profile,
                          notificationPreferences: {
                            ...profile.notificationPreferences,
                            [item.key]: !active
                          }
                        });
                      }}
                      className="p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200 flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <div>
                        <div className="text-xs font-bold text-slate-900">{item.label}</div>
                        <div className="text-[11px] text-slate-500">{item.desc}</div>
                      </div>
                      <div className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                        active ? 'bg-emerald-600 justify-end' : 'bg-slate-300 justify-start'
                      }`}>
                        <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={handleSaveProfile}
                className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-emerald-200 transition-all active:scale-98"
              >
                <Save size={16} />
                <span>บันทึกการตั้งค่า (Save Preferences)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};
