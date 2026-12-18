export type AssessmentChannel = 'listening' | 'reading';

export type Channel = AssessmentChannel | 'context';

export type GameMode = Channel | 'charge';

export type WordCategory = 'core' | 'interest';

export type WordTopic = 'animal' | 'mc' | 'action' | 'nature' | 'daily' | 'music' | 'mecha' | string;

export type WordLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface WordEntry {
  id: string;
  word: string;
  zh: string;
  icon: string;
  level: WordLevel;
  category: WordCategory;
  topic: WordTopic;
  pack: string;
  /** 可选自定义像素图路径，例如 /images/cards/wolf.png，不填时使用内置像素图标或 icon */
  imageUrl?: string;
  /** 可选自定义音频路径，例如 /audio/wolf.mp3，默认自动探测 ./audio/{id}.mp3 */
  audioUrl?: string;
  /** 可选例句、中文翻译或音标扩展字段 */
  phonetic?: string;
  example?: string;
  exampleZh?: string;
  exampleZhBlank?: string;
}

export interface WordPack {
  id: string;
  name: string;
  description: string;
  version: string;
  words: WordEntry[];
}

export type CardMasteryStatus = 'mastered' | 'scanned' | 'diamond';

export interface WordRecord {
  status: CardMasteryStatus;
  firstMastered: boolean;
  attempts: number;
  ts: number;
  /** V3 间隔复习阶段：0 = 待首次跨天充能，1 = 已巩固1次，>=2 = 进化为钻石炫卡 */
  reviewStage?: number;
  /** V3 下次推荐充能时间戳（ms） */
  nextReviewAt?: number;
  /** V3 上次在充能站独立巩固的本地日期 YYYY-MM-DD */
  lastReviewedDay?: string;
}

export interface DailyEnergyState {
  date: string;
  energy: number;
  litNotified?: boolean;
}

export interface AtlasStore {
  muted: boolean;
  sessionLen: 15 | 25 | 30;
  records: {
    listening: Record<string, WordRecord>;
    reading: Record<string, WordRecord>;
    context?: Record<string, WordRecord>;
  };
  sessionsCompleted: number;
  /** V3 营地建设总能量（永不封顶） */
  campEnergy?: number;
  /** V3 累计探险日期列表（只增不减，无连签/断签惩罚） */
  exploredDates?: string[];
  /** V3 今日篝火能量进度 */
  dailyEnergy?: DailyEnergyState;
}

export interface TierStat {
  tested: number;
  ok: number;
  rate: number | null;
}

export interface TopicStat {
  tested: number;
  ok: number;
  rate: number;
}

export interface ChannelStats {
  totalTested: number;
  estTotal: number;
  low: number;
  high: number;
  confLabel: string;
  tiers: Record<WordLevel, TierStat>;
  core: TopicStat;
  interest: TopicStat;
  topics: Record<string, TopicStat>;
  masteredWords: WordEntry[];
  missedWords: WordEntry[];
}

export interface UnlockedCard {
  word: WordEntry;
  status: CardMasteryStatus;
  ts: number;
  reviewStage: number;
}
