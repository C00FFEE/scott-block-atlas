import type { AtlasStore } from '../types/atlas';
import { getLocalDateKey } from '../engine/storage';

export interface CampLevelDef {
  level: number;
  name: string;
  minEnergy: number;
  icon: string;
  badgeColor: string;
  imageUrl: string;
  accentGradient: string;
  description: string;
}

/**
 * 10 级方块营地建造进化表（按 1,500–2,000+ 词全周期拉宽梯度设计；
 * 满级后每新增 1,000 建设能量自动点亮 1 颗「王国奇观星徽」，永不封顶）
 */
export const CAMP_LEVELS: CampLevelDef[] = [
  {
    level: 1,
    name: '草地小帐篷',
    minEnergy: 0,
    icon: '⛺',
    badgeColor: '#58b947',
    imageUrl: './images/camp/lv1.jpg',
    accentGradient: 'from-[#1a3345] via-[#1f4238] to-[#132133]',
    description: '在星空草地上搭起第一顶冒险帐篷',
  },
  {
    level: 2,
    name: '橡木小木屋',
    minEnergy: 150,
    icon: '🪵',
    badgeColor: '#a87143',
    imageUrl: './images/camp/lv2.jpg',
    accentGradient: 'from-[#3b291a] via-[#2b2434] to-[#141f30]',
    description: '伐木筑墙，拥有了温暖的木屋营地',
  },
  {
    level: 3,
    name: '农场与动物园',
    minEnergy: 450,
    icon: '🌾',
    badgeColor: '#7be05e',
    imageUrl: './images/camp/lv3.jpg',
    accentGradient: 'from-[#224228] via-[#2b3b24] to-[#152233]',
    description: '小麦丰收，小狼和小羊都搬来营地了',
  },
  {
    level: 4,
    name: '红石机关工坊',
    minEnergy: 900,
    icon: '🔴',
    badgeColor: '#ef5350',
    imageUrl: './images/camp/lv4.jpg',
    accentGradient: 'from-[#4d1a24] via-[#2c1f3a] to-[#131d2e]',
    description: '点亮红石灯与自动门，工坊运转起来啦',
  },
  {
    level: 5,
    name: '石砖城堡营地',
    minEnergy: 1500,
    icon: '🏰',
    badgeColor: '#90a4ae',
    imageUrl: './images/camp/lv5.jpg',
    accentGradient: 'from-[#29364a] via-[#202d42] to-[#131c2b]',
    description: '坚固的石砖城墙守护着你的炫卡宝库',
  },
  {
    level: 6,
    name: '钻石生态基地',
    minEnergy: 2400,
    icon: '💎',
    badgeColor: '#4ce0d2',
    imageUrl: './images/camp/lv6.jpg',
    accentGradient: 'from-[#144754] via-[#1c3252] to-[#101c2e]',
    description: '闪耀钻石光辉的生态探索主基地',
  },
  {
    level: 7,
    name: '下界传送要塞',
    minEnergy: 3600,
    icon: '🌀',
    badgeColor: '#a864e8',
    imageUrl: './images/camp/lv7.jpg',
    accentGradient: 'from-[#3f1c5c] via-[#2a1945] to-[#14172b]',
    description: '紫晶传送门打通了全新的冒险维度',
  },
  {
    level: 8,
    name: '末地星空塔',
    minEnergy: 5500,
    icon: '🗼',
    badgeColor: '#7e57c2',
    imageUrl: './images/camp/lv8.jpg',
    accentGradient: 'from-[#2e2059] via-[#1f1d45] to-[#0f1626]',
    description: '高耸入星空的观察塔照亮更远的词海',
  },
  {
    level: 9,
    name: '悬浮天空之城',
    minEnergy: 8200,
    icon: '☁️',
    badgeColor: '#38bdf8',
    imageUrl: './images/camp/lv9.jpg',
    accentGradient: 'from-[#18446b] via-[#1f345c] to-[#111d30]',
    description: '悬浮在云海之上的梦幻方块浮岛',
  },
  {
    level: 10,
    name: '传奇方块王国',
    minEnergy: 12000,
    icon: '👑',
    badgeColor: '#f6c43c',
    imageUrl: './images/camp/lv10.jpg',
    accentGradient: 'from-[#543a16] via-[#31263d] to-[#131b2b]',
    description: '至高荣耀！每再积 1,000 能量点亮 1 颗王国奇观星徽',
  },
];

export const WONDER_STAR_STEP = 1000;
export const DAILY_BONFIRE_TARGET = 10;

export interface CampProgressInfo {
  energy: number;
  current: CampLevelDef;
  next: CampLevelDef | null;
  progressPct: number;
  energyIntoTier: number;
  tierSpan: number;
  wonderStars: number;
  nextStarRemain: number;
}

export function getCampProgress(rawEnergy = 0): CampProgressInfo {
  const energy = Math.max(0, Math.floor(rawEnergy));
  let currentIndex = 0;

  for (let i = CAMP_LEVELS.length - 1; i >= 0; i--) {
    if (energy >= CAMP_LEVELS[i].minEnergy) {
      currentIndex = i;
      break;
    }
  }

  const current = CAMP_LEVELS[currentIndex];
  const next = currentIndex < CAMP_LEVELS.length - 1 ? CAMP_LEVELS[currentIndex + 1] : null;

  if (next) {
    const tierSpan = next.minEnergy - current.minEnergy;
    const energyIntoTier = energy - current.minEnergy;
    const progressPct = Math.min(100, Math.max(0, (energyIntoTier / tierSpan) * 100));
    return {
      energy,
      current,
      next,
      progressPct,
      energyIntoTier,
      tierSpan,
      wonderStars: 0,
      nextStarRemain: 0,
    };
  }

  // Lv.10 满级后的无限奇观星徽延伸
  const overflow = Math.max(0, energy - current.minEnergy);
  const wonderStars = Math.floor(overflow / WONDER_STAR_STEP);
  const intoStar = overflow % WONDER_STAR_STEP;
  return {
    energy,
    current,
    next: null,
    progressPct: (intoStar / WONDER_STAR_STEP) * 100,
    energyIntoTier: intoStar,
    tierSpan: WONDER_STAR_STEP,
    wonderStars,
    nextStarRemain: WONDER_STAR_STEP - intoStar,
  };
}

export interface BonfireStatus {
  totalExploredDays: number;
  todayEnergy: number;
  isLitToday: boolean;
  progressPct: number;
}

export function getBonfireStatus(store: AtlasStore): BonfireStatus {
  const today = getLocalDateKey();
  const exploredDates = store.exploredDates ?? [];
  const todayEnergy =
    store.dailyEnergy && store.dailyEnergy.date === today ? store.dailyEnergy.energy : 0;
  const isLitToday = exploredDates.includes(today) || todayEnergy >= DAILY_BONFIRE_TARGET;

  return {
    totalExploredDays: exploredDates.length,
    todayEnergy,
    isLitToday,
    progressPct: Math.min(100, (todayEnergy / DAILY_BONFIRE_TARGET) * 100),
  };
}
