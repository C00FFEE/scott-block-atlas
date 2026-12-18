import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CampView } from './components/CampView';
import { GameView } from './components/GameView';
import { HomeView } from './components/HomeView';
import { ParentDashboard } from './components/ParentDashboard';
import { ParentGateModal } from './components/ParentGateModal';
import { TopBar } from './components/TopBar';
import { DAILY_BONFIRE_TARGET } from './data/campLevels';
import { WORD_BANK } from './data/packs';
import {
  applyResolution,
  buildOptions,
  createInitialSession,
  pickNextWord,
  type GameSessionState,
} from './engine/adaptive';
import { applyBlueCardChargeSuccess, getPendingBlueCards } from './engine/review';
import {
  createDefaultStore,
  getAllUnlockedCards,
  getLocalDateKey,
  loadStore,
  saveStore,
} from './engine/storage';
import type { AtlasStore, Channel, GameMode, WordEntry } from './types/atlas';
import { playTone, unlockWebAudio } from './utils/soundEffects';
import { initSpeechVoices, speakText, speakWord, stopSpeech } from './utils/speech';

type ActiveView = 'home' | 'game' | 'camp' | 'parent';

const DAY_MS = 24 * 60 * 60 * 1000;

export function App() {
  const [store, setStore] = useState<AtlasStore>(() => loadStore());
  const [view, setView] = useState<ActiveView>('home');
  const [session, setSession] = useState<GameSessionState | null>(null);
  const [lastMode, setLastMode] = useState<GameMode>('listening');
  const [campFromEnd, setCampFromEnd] = useState(false);

  const [isScanning, setIsScanning] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [nudgeWordId, setNudgeWordId] = useState<string | null>(null);
  const [feedbackLine, setFeedbackLine] = useState('');
  const [lastOutcome, setLastOutcome] = useState<
    'mastered' | 'assisted' | 'scanned' | 'charged' | 'diamond' | null
  >(null);
  const [upgradedFromScan, setUpgradedFromScan] = useState(false);
  const [chargeOutcomeNote, setChargeOutcomeNote] = useState('');
  const [chargeCardMeta, setChargeCardMeta] = useState<{
    channels: Channel[];
    stage: number;
    sameDayWarmup?: boolean;
  } | null>(null);
  const [isReviewCard, setIsReviewCard] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [bonfireNoticeOpen, setBonfireNoticeOpen] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const speakTimerRef = useRef<number | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const nudgeTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const updateStore = useCallback((updater: (prev: AtlasStore) => AtlasStore) => {
    setStore((prev) => {
      const next = updater(prev);
      saveStore(next);
      return next;
    });
  }, []);

  const clearGameTimers = useCallback(() => {
    if (speakTimerRef.current) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (scanTimerRef.current) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (nudgeTimerRef.current) {
      window.clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    initSpeechVoices();
    return () => {
      clearGameTimers();
      stopSpeech();
    };
  }, [clearGameTimers]);

  const triggerSpeak = useCallback(
    (word: WordEntry, slow = false) => {
      unlockWebAudio();
      speakWord(word, {
        slow,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onUnsupported: () => showToast('当前浏览器不支持语音朗读'),
      });
    },
    [showToast],
  );

  const triggerSpeakText = useCallback(
    (text: string, slow = false) => {
      unlockWebAudio();
      speakText(text, {
        slow,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onUnsupported: () => showToast('当前浏览器不支持语音朗读'),
      });
    },
    [showToast],
  );

  const prepareCardOnSession = useCallback(
    (baseSession: GameSessionState, currentStore: AtlasStore): GameSessionState => {
      const { word, consumedBoost, isReview } = pickNextWord(baseSession, currentStore);
      const options = buildOptions(word);

      setIsScanning(false);
      setWrongIds([]);
      setNudgeWordId(null);
      setFeedbackLine('');
      setLastOutcome(null);
      setUpgradedFromScan(false);
      setChargeOutcomeNote('');
      setIsReviewCard(isReview);

      if (baseSession.mode === 'charge') {
        const channelsToCheck: Channel[] = ['listening', 'reading', 'context'];
        const scannedChannels: Channel[] = [];
        let maxStage = 0;
        for (const ch of channelsToCheck) {
          const rec = currentStore.records[ch]?.[word.id];
          if (!rec) continue;
          if (rec.status === 'scanned') scannedChannels.push(ch);
          if ((rec.reviewStage ?? 0) > maxStage) maxStage = rec.reviewStage ?? 0;
        }
        setChargeCardMeta({
          channels: scannedChannels,
          stage: Math.min(2, maxStage),
          sameDayWarmup: false,
        });
      } else {
        setChargeCardMeta(null);
      }

      if (baseSession.mode === 'listening' || baseSession.mode === 'charge') {
        if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
        speakTimerRef.current = window.setTimeout(() => {
          triggerSpeak(word, false);
        }, 180);
      }

      return {
        ...baseSession,
        confidenceBoostNext: consumedBoost ? false : baseSession.confidenceBoostNext,
        reviewCount: isReview ? baseSession.reviewCount + 1 : baseSession.reviewCount,
        usedIds: [...baseSession.usedIds, word.id],
        currentWord: word,
        currentOptions: options,
        hadWrongAttempt: false,
        resolved: false,
      };
    },
    [triggerSpeak],
  );

  const handleStartMode = useCallback(
    (mode: GameMode) => {
      unlockWebAudio();
      clearGameTimers();
      stopSpeech();

      if (mode === 'charge' && getPendingBlueCards(store).length === 0) {
        showToast('太棒了！暂时没有待充能的探索蓝卡啦');
        return;
      }

      setLastMode(mode);
      const fresh = createInitialSession(mode, store.sessionLen, store);
      const ready = prepareCardOnSession(fresh, store);
      setSession(ready);
      setCampFromEnd(false);
      setView('game');
    },
    [clearGameTimers, prepareCardOnSession, showToast, store],
  );

  const applyDailyProgressAndBonfire = useCallback(
    (prev: AtlasStore, campDelta: number, dailyDelta: number, forceLight = false) => {
      const today = getLocalDateKey();
      const prevDaily =
        prev.dailyEnergy && prev.dailyEnergy.date === today
          ? prev.dailyEnergy
          : { date: today, energy: 0, litNotified: false };
      const nextDailyEnergy = prevDaily.energy + dailyDelta;
      const shouldLightNow = forceLight || nextDailyEnergy >= DAILY_BONFIRE_TARGET;

      const prevDates = prev.exploredDates ?? [];
      const nextDates =
        shouldLightNow && !prevDates.includes(today) ? [...prevDates, today] : prevDates;

      const triggerGentleNotice = shouldLightNow && !prevDaily.litNotified;
      if (triggerGentleNotice) {
        window.setTimeout(() => setBonfireNoticeOpen(true), 220);
      }

      return {
        campEnergy: (prev.campEnergy ?? 0) + campDelta,
        exploredDates: nextDates,
        dailyEnergy: {
          date: today,
          energy: nextDailyEnergy,
          litNotified: prevDaily.litNotified || shouldLightNow,
        },
      };
    },
    [],
  );

  const resolveCurrentCard = useCallback(
    (outcome: 'mastered' | 'assisted' | 'scanned') => {
      if (!session || !session.currentWord || session.resolved) return;
      const word = session.currentWord;
      const isMastered = outcome === 'mastered';
      const now = Date.now();
      const today = getLocalDateKey(now);

      // 1. 蓝卡能量充能站分支
      if (session.mode === 'charge') {
        if (isMastered) {
          const chargeRes = applyBlueCardChargeSuccess(store.records, word.id, now);
          const campDelta = chargeRes.evolvedToDiamond ? 20 : 8;
          const resultStatus = chargeRes.evolvedToDiamond ? 'diamond' : 'scanned';
          const note = chargeRes.evolvedToDiamond
            ? '💎 能量满格！已进化为最高阶「钻石炫卡」！'
            : chargeRes.advancedStage
              ? `⚡ 蓝卡充能 ${chargeRes.newStage}/2 · 再跨天巩固 1 次进化 💎 钻石卡`
              : '⚡ 今日热身充能完成 · 明天再来即可进阶';

          playTone('summon', store.muted);
          const nextSession = applyResolution(session, word, true, resultStatus, true);
          setSession(nextSession);
          setLastOutcome(chargeRes.evolvedToDiamond ? 'diamond' : 'charged');
          setChargeOutcomeNote(note);
          setChargeCardMeta((prev) => ({
            channels: prev?.channels ?? [],
            stage: Math.min(2, chargeRes.newStage),
            sameDayWarmup: chargeRes.sameDayWarmup,
          }));
          setFeedbackLine('');

          updateStore((prev) => ({
            ...prev,
            records: chargeRes.nextRecords,
            ...applyDailyProgressAndBonfire(prev, campDelta, 1, false),
          }));
        } else {
          // 充能站内点错或扫描：温和温故，不扣阶段
          const nextSession = applyResolution(session, word, false, 'scanned', false);
          setSession(nextSession);
          setLastOutcome('scanned');
          setChargeOutcomeNote('🔍 已重新温习记忆，不扣充能阶段，下次再来挑战！');
          setFeedbackLine('');

          updateStore((prev) => ({
            ...prev,
            ...applyDailyProgressAndBonfire(prev, 4, 1, false),
          }));
        }

        if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
        speakTimerRef.current = window.setTimeout(() => {
          triggerSpeak(word, false);
        }, 160);
        return;
      }

      // 2. 常规三频道（listening / reading / context）
      const ch = session.mode as Channel;
      const prevMap = ch === 'context' ? (store.records.context ?? {}) : store.records[ch];
      const existing = prevMap[word.id];
      const hasDiamondAnywhere =
        store.records.listening[word.id]?.status === 'diamond' ||
        store.records.reading[word.id]?.status === 'diamond' ||
        store.records.context?.[word.id]?.status === 'diamond';

      const isUpgraded = Boolean(isMastered && existing && existing.status === 'scanned');
      const finalStatus = hasDiamondAnywhere
        ? 'diamond'
        : isMastered
          ? 'mastered'
          : existing?.status === 'mastered'
            ? 'mastered'
            : 'scanned';

      if (isMastered) {
        playTone('summon', store.muted);
      }

      const nextSession = applyResolution(session, word, isMastered, finalStatus, isUpgraded);
      setSession(nextSession);
      setLastOutcome(finalStatus === 'diamond' ? 'diamond' : outcome);
      setUpgradedFromScan(isUpgraded);
      setChargeOutcomeNote('');
      setFeedbackLine('');

      updateStore((prev) => {
        const curMap =
          ch === 'context' ? (prev.records.context ?? {}) : prev.records[ch];
        const prevRec = curMap[word.id];
        // 新卡解锁（无论独立召唤金卡还是扫描蓝卡，建设能量完全公平相等）
        const alreadyUnlockedAnyChannel = Boolean(
          prev.records.listening[word.id] ||
            prev.records.reading[word.id] ||
            prev.records.context?.[word.id],
        );
        const campDelta = alreadyUnlockedAnyChannel ? 6 : 10;

        const nextRec = {
          status: finalStatus,
          firstMastered: prevRec ? prevRec.firstMastered : isMastered,
          attempts: (prevRec?.attempts ?? 0) + 1,
          ts: now,
          reviewStage:
            finalStatus === 'diamond'
              ? 2
              : (prevRec?.reviewStage ?? 0),
          nextReviewAt:
            finalStatus === 'scanned'
              ? prevRec?.nextReviewAt ?? now + DAY_MS
              : prevRec?.nextReviewAt,
          lastReviewedDay: prevRec?.lastReviewedDay ?? today,
        };

        return {
          ...prev,
          records: {
            ...prev.records,
            [ch]: {
              ...curMap,
              [word.id]: nextRec,
            },
          },
          ...applyDailyProgressAndBonfire(prev, campDelta, 1, false),
        };
      });

      if (ch === 'reading' || ch === 'context' || outcome === 'scanned') {
        if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
        speakTimerRef.current = window.setTimeout(() => {
          triggerSpeak(word, false);
        }, 160);
      }
    },
    [applyDailyProgressAndBonfire, session, store.muted, store.records, triggerSpeak, updateStore],
  );

  const handleSelectOption = useCallback(
    (opt: WordEntry) => {
      if (!session || !session.currentWord || session.resolved || isScanning) return;
      unlockWebAudio();

      if (opt.id === session.currentWord.id) {
        const outcome = session.hadWrongAttempt ? 'assisted' : 'mastered';
        resolveCurrentCard(outcome);
      } else {
        playTone('nudge', store.muted);
        setWrongIds((prev) => (prev.includes(opt.id) ? prev : [...prev, opt.id]));
        setNudgeWordId(opt.id);
        if (nudgeTimerRef.current) window.clearTimeout(nudgeTimerRef.current);
        nudgeTimerRef.current = window.setTimeout(() => setNudgeWordId(null), 380);
        setSession((prev) => (prev ? { ...prev, hadWrongAttempt: true } : prev));
        setFeedbackLine('能量有点偏，再试一次，或者点下方「图鉴扫描仪」直接解锁吧！');
      }
    },
    [isScanning, resolveCurrentCard, session, store.muted],
  );

  const handleTriggerScanner = useCallback(() => {
    if (!session || session.resolved || isScanning) return;
    unlockWebAudio();
    setIsScanning(true);
    playTone('scan', store.muted);
    if (scanTimerRef.current) window.clearTimeout(scanTimerRef.current);
    scanTimerRef.current = window.setTimeout(() => {
      setIsScanning(false);
      resolveCurrentCard('scanned');
    }, 520);
  }, [isScanning, resolveCurrentCard, session, store.muted]);

  const handleNextCard = useCallback(() => {
    if (!session) return;
    clearGameTimers();
    stopSpeech();

    const advancedIndex = session.index + 1;
    if (advancedIndex >= session.total) {
      updateStore((prev) => ({
        ...prev,
        sessionsCompleted: (prev.sessionsCompleted || 0) + 1,
        ...applyDailyProgressAndBonfire(prev, 15, 0, true),
      }));
      setSession({ ...session, index: advancedIndex });
      setCampFromEnd(true);
      setView('camp');
      return;
    }

    const advancedSession: GameSessionState = {
      ...session,
      index: advancedIndex,
    };
    const nextReady = prepareCardOnSession(advancedSession, store);
    setSession(nextReady);
  }, [applyDailyProgressAndBonfire, clearGameTimers, prepareCardOnSession, session, store, updateStore]);

  const handleExitGame = useCallback(() => {
    clearGameTimers();
    stopSpeech();
    setIsScanning(false);
    setIsSpeaking(false);
    setView('home');
  }, [clearGameTimers]);

  const unlockedCards = useMemo(() => getAllUnlockedCards(store), [store]);
  const diamondCount = useMemo(
    () => unlockedCards.filter((c) => c.status === 'diamond').length,
    [unlockedCards],
  );
  const masteredCount = useMemo(
    () => unlockedCards.filter((c) => c.status === 'mastered').length,
    [unlockedCards],
  );
  const scannedCount = useMemo(
    () => unlockedCards.filter((c) => c.status === 'scanned').length,
    [unlockedCards],
  );
  const pendingBlueCards = useMemo(() => getPendingBlueCards(store), [store]);
  const dueChargeCount = useMemo(
    () => pendingBlueCards.filter((c) => c.isDue).length,
    [pendingBlueCards],
  );

  return (
    <div className="safe-shell mx-auto w-full max-w-4xl">
      <TopBar
        muted={store.muted}
        onToggleMute={() => {
          unlockWebAudio();
          updateStore((prev) => ({ ...prev, muted: !prev.muted }));
        }}
        onOpenCamp={() => {
          clearGameTimers();
          stopSpeech();
          setCampFromEnd(false);
          setView('camp');
        }}
        onOpenParentGate={() => setGateOpen(true)}
      />

      {/* 今日营地篝火温柔点亮提示 */}
      {bonfireNoticeOpen && (
        <div className="pixel-panel mb-4 flex items-center justify-between gap-3 border-[#ffd14d] bg-gradient-to-r from-[#4b3215] via-[#3a2815] to-[#282235] px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔥</span>
            <p className="m-0 text-xs font-bold leading-relaxed text-[#fff2c2] sm:text-sm">
              今天的营地篝火已经燃起来啦！想继续探索或者休息一会儿都很棒~
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBonfireNoticeOpen(false)}
            className="pixel-btn pixel-btn-gold shrink-0 px-3 py-1.5 text-xs"
          >
            知道啦
          </button>
        </div>
      )}

      {view === 'home' && (
        <HomeView
          store={store}
          totalCards={unlockedCards.length}
          diamondCards={diamondCount}
          masteredCards={masteredCount}
          scannedCards={scannedCount}
          totalBankCount={WORD_BANK.length}
          pendingChargeCount={pendingBlueCards.length}
          dueChargeCount={dueChargeCount}
          onStartMode={handleStartMode}
          onOpenCamp={() => {
            setCampFromEnd(false);
            setView('camp');
          }}
        />
      )}

      {view === 'game' && session && (
        <GameView
          session={session}
          isScanning={isScanning}
          isSpeaking={isSpeaking}
          isReviewCard={isReviewCard}
          upgradedFromScan={upgradedFromScan}
          chargeOutcomeNote={chargeOutcomeNote}
          chargeCardMeta={chargeCardMeta}
          wrongIds={wrongIds}
          nudgeWordId={nudgeWordId}
          feedbackLine={feedbackLine}
          lastOutcome={lastOutcome}
          onExitGame={handleExitGame}
          onReplayAudio={(slow) => {
            if (session.currentWord) triggerSpeak(session.currentWord, slow);
          }}
          onReplayExample={(text) => triggerSpeakText(text, false)}
          onSelectOption={handleSelectOption}
          onTriggerScanner={handleTriggerScanner}
          onNextCard={handleNextCard}
        />
      )}

      {view === 'camp' && (
        <CampView
          cards={unlockedCards}
          fromSessionEnd={campFromEnd}
          sessionUnlockedCount={session?.sessionUnlocked.length ?? 0}
          onBackHome={() => {
            stopSpeech();
            setView('home');
          }}
          onPlayAgain={() => handleStartMode(lastMode)}
          onSpeakWord={(w) => triggerSpeak(w, false)}
          onSpeakExample={(text) => triggerSpeakText(text, false)}
          onFlipSound={() => playTone('flip', store.muted)}
        />
      )}

      {view === 'parent' && (
        <ParentDashboard
          store={store}
          onClose={() => setView('home')}
          onChangeSessionLen={(len) => {
            updateStore((prev) => ({ ...prev, sessionLen: len }));
            showToast(`已设为每局 ${len} 张卡`);
          }}
          onImportStore={(imported) => {
            updateStore(() => imported);
          }}
          onResetAll={() => {
            updateStore((prev) => ({
              ...createDefaultStore(),
              muted: prev.muted,
              sessionLen: prev.sessionLen,
            }));
            showToast('记录已清空');
          }}
          onSpeakWord={(w) => triggerSpeak(w, false)}
          onToast={showToast}
        />
      )}

      <ParentGateModal
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onVerified={() => {
          setGateOpen(false);
          clearGameTimers();
          stopSpeech();
          setView('parent');
        }}
      />

      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border-2 border-[#4ce0d2] bg-[#0e1522]/95 px-5 py-2 text-xs font-extrabold text-white shadow-[0_8px_24px_rgba(0,0,0,0.55)] sm:text-sm">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default App;
