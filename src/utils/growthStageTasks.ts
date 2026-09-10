import { FarmTask } from '../components/DashboardWidgets';

export interface GrowthStageItem {
  id: string;
  label: string;
  labelEn: string;
  minDays: number;
  nextMinDays: number;
}

export const STAGES_LIST: GrowthStageItem[] = [
  { id: 'seedling', label: 'ต้นกล้า', labelEn: 'Seedling', minDays: 0, nextMinDays: 14 },
  { id: 'vegetative', label: 'เจริญเติบโต', labelEn: 'Vegetative', minDays: 14, nextMinDays: 45 },
  { id: 'flowering', label: 'ออกดอก', labelEn: 'Flowering', minDays: 45, nextMinDays: 60 },
  { id: 'fruiting', label: 'ติดผล', labelEn: 'Fruiting', minDays: 60, nextMinDays: 90 }
];

export interface StageTransitionInfo {
  currentStage: GrowthStageItem;
  upcomingStage: GrowthStageItem | null;
  daysSincePlanting: number;
  daysUntilTransition: number;
  progressPercent: number;
  isTransitionSoon: boolean;
  isUrgentTransition: boolean;
}

export const calculateStageTransitionInfo = (currentStageId?: string, plantingDate?: string): StageTransitionInfo => {
  const now = new Date().getTime();
  const pDate = plantingDate ? new Date(plantingDate).getTime() : (now - 38 * 86400000);
  const daysSincePlanting = Math.max(0, Math.floor((now - pDate) / (1000 * 60 * 60 * 24)));

  let currIdx = STAGES_LIST.findIndex(s => s.id.toLowerCase() === (currentStageId || '').toLowerCase());
  if (currIdx < 0) {
    currIdx = daysSincePlanting >= 60 ? 3 : daysSincePlanting >= 45 ? 2 : daysSincePlanting >= 14 ? 1 : 0;
  }

  const currentStage = STAGES_LIST[currIdx];
  const upcomingStage = currIdx < STAGES_LIST.length - 1 ? STAGES_LIST[currIdx + 1] : null;

  const targetDays = upcomingStage ? upcomingStage.minDays : currentStage.nextMinDays;
  const daysUntilTransition = Math.max(0, targetDays - daysSincePlanting);
  const totalStageSpan = Math.max(1, targetDays - currentStage.minDays);
  const elapsedInStage = Math.max(0, daysSincePlanting - currentStage.minDays);
  const progressPercent = Math.min(100, Math.round((elapsedInStage / totalStageSpan) * 100));

  return {
    currentStage,
    upcomingStage,
    daysSincePlanting,
    daysUntilTransition,
    progressPercent,
    isTransitionSoon: daysUntilTransition <= 10,
    isUrgentTransition: daysUntilTransition <= 3
  };
};

export const isTaskRelatedToUpcomingTransition = (
  task: FarmTask, 
  currentStageId?: string, 
  upcomingStageId?: string | null
): boolean => {
  if (task.isStageTransitionTask) return true;
  
  const targetId = (task.targetStage || '').toLowerCase();
  const upcomingId = (upcomingStageId || (currentStageId === 'seedling' ? 'vegetative' : currentStageId === 'vegetative' ? 'flowering' : currentStageId === 'flowering' ? 'fruiting' : 'harvest')).toLowerCase();
  
  if (targetId && (targetId === upcomingId || targetId === (currentStageId || '').toLowerCase())) {
    return true;
  }

  const text = `${task.title} ${task.description}`.toLowerCase();
  
  if (upcomingId === 'vegetative') {
    if (/vegetative|เจริญเติบโต|แตกใบ|ลำต้น|ไนโตรเจน|ยูเรีย|46-0-0|สร้างใบ|เร่งใบ|nitrogen/i.test(text)) return true;
  } else if (upcomingId === 'flowering') {
    if (/flowering|ออกดอก|ตาดอก|ดอก|ฟอสฟอรัส|12-24-12|0-52-34|เร่งดอก|bloom|flower|phos/i.test(text)) return true;
  } else if (upcomingId === 'fruiting') {
    if (/fruiting|ติดผล|ขยายผล|ผลผลิต|โพแทสเซียม|0-0-60|13-0-46|fruit|potassium/i.test(text)) return true;
  } else if (upcomingId === 'harvest') {
    if (/harvest|เก็บเกี่ยว|สุก|ผลผลิต/i.test(text)) return true;
  }

  if (/transition|เปลี่ยนระยะ|เตรียมพร้อมระยะ|ก่อนเข้าสู่ระยะ/i.test(text)) return true;

  return false;
};

export const getRecommendedTransitionTasks = (upcomingStageId: string = 'flowering'): Omit<FarmTask, 'id' | 'completed'>[] => {
  const todayStr = new Date().toISOString().split('T')[0];
  const inTwoDays = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];
  const inFourDays = new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0];

  if (upcomingStageId === 'flowering') {
    return [
      {
        title: 'ใส่ปุ๋ย NPK 12-24-12 สะสมอาหารเร่งตาดอก',
        description: 'เพิ่มธาตุฟอสฟอรัสสูงเพื่อกระตุ้นการสร้างตาดอกสม่ำเสมอก่อนเข้าสู่ระยะ Flowering',
        dueDate: todayStr,
        priority: 'high',
        category: 'fertilization',
        targetStage: 'flowering',
        isStageTransitionTask: true
      },
      {
        title: 'ตรวจเฝ้าระวังเพลี้ยไฟและแมลงศัตรูพืชช่วงก่อนช่อดอกบาน',
        description: 'สำรวจใต้ใบและยอดอ่อนเพื่อป้องกันการทำลายช่อดอกล่วงหน้า',
        dueDate: inTwoDays,
        priority: 'high',
        category: 'pest-control',
        targetStage: 'flowering',
        isStageTransitionTask: true
      },
      {
        title: 'ปรับระดับการให้น้ำล่วงหน้าเตรียมเข้าสู่ระยะออกดอก',
        description: 'ควบคุมความชื้นดินให้อยู่ในช่วง 60-70% ไม่ให้น้ำขังแฉะกระทบตาดอก',
        dueDate: inFourDays,
        priority: 'medium',
        category: 'irrigation',
        targetStage: 'flowering',
        isStageTransitionTask: true
      }
    ];
  } else if (upcomingStageId === 'fruiting') {
    return [
      {
        title: 'ใส่ปุ๋ยโพแทสเซียมสูง 0-0-60 เร่งการขยายขนาดผล',
        description: 'เตรียมธาตุอาหารเพิ่มแป้งและน้ำตาลให้ผลผลิตสมบูรณ์ก่อนระยะ Fruiting',
        dueDate: todayStr,
        priority: 'high',
        category: 'fertilization',
        targetStage: 'fruiting',
        isStageTransitionTask: true
      },
      {
        title: 'ตัดแต่งกิ่งแขนงและใบล่างเพื่อเพิ่มการถ่ายเทอากาศ',
        description: 'ลดความอับชื้นป้องกันโรคเชื้อราและช่วยให้แสงแดดส่องถึงผลผลิต',
        dueDate: inTwoDays,
        priority: 'medium',
        category: 'maintenance',
        targetStage: 'fruiting',
        isStageTransitionTask: true
      }
    ];
  } else if (upcomingStageId === 'vegetative') {
    return [
      {
        title: 'ใส่ปุ๋ยยูเรีย 46-0-0 เร่งการเจริญเติบโตของลำต้นและใบ',
        description: 'เสริมสร้างไนโตรเจนกระตุ้นการสังเคราะห์แสงในช่วงเริ่มต้น Vegetative',
        dueDate: todayStr,
        priority: 'high',
        category: 'fertilization',
        targetStage: 'vegetative',
        isStageTransitionTask: true
      },
      {
        title: 'ตรวจวัดความชื้นดินและปรับความเข้มแสงแดดแปลงกล้า',
        description: 'รักษาสมดุลน้ำในดินให้อยู่ระดับ 65-75% รองรับการขยายราก',
        dueDate: inTwoDays,
        priority: 'medium',
        category: 'irrigation',
        targetStage: 'vegetative',
        isStageTransitionTask: true
      }
    ];
  } else {
    return [
      {
        title: 'เตรียมอุปกรณ์และโกดังจัดเก็บผลผลิตสำหรับระยะเก็บเกี่ยว',
        description: 'ตรวจเช็คความพร้อมของตระกร้า เครื่องชั่ง และวัดความชื้นก่อน Harvest',
        dueDate: todayStr,
        priority: 'high',
        category: 'harvest',
        targetStage: 'harvest',
        isStageTransitionTask: true
      }
    ];
  }
};
