import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
  AlertTriangle,
  ArrowRight,
  Home,
} from 'lucide-react';
import {
  CUSTOMERS,
  DRINKS,
  FILLINGS,
  RECIPES,
  SAUCES,
  getShiftConfig,
  normalizeSetMatch,
} from '../data/recipes';
import {
  CookingSlotItem,
  CustomerOrder,
  DishBase,
  DrinkId,
  FeedbackToast,
  FillingId,
  GameMode,
  GameScreenState,
  PlatedDish,
  PlayerProgress,
  SauceId,
  TrayState,
} from '../types/game';
import { soundEngine } from '../utils/sound';
import {
  CustomerAvatar,
  DishBaseVisual,
  DrinkCupIcon,
  SauceCupIcon,
} from './FoodIllustrations';

interface KitchenGameProps {
  mode: GameMode;
  screenState: GameScreenState;
  setScreenState: React.Dispatch<React.SetStateAction<GameScreenState>>;
  progress: PlayerProgress;
  onUpdateProgress: (updater: (prev: PlayerProgress) => PlayerProgress) => void;
  onOpenRecipes: () => void;
  recipeModalOpen: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onReturnToMenu: () => void;
  currentDay: number;
  setCurrentDay: React.Dispatch<React.SetStateAction<number>>;
}

const MAX_BUDARE_SLOTS = 3;
const MAX_CALDERO_SLOTS = 3;
const MAX_HOLDING_SLOTS = 2;

function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export const KitchenGame: React.FC<KitchenGameProps> = ({
  mode,
  screenState,
  setScreenState,
  progress,
  onUpdateProgress,
  onOpenRecipes,
  recipeModalOpen,
  muted,
  onToggleMute,
  onReturnToMenu,
  currentDay,
  setCurrentDay,
}) => {
  const shift = useMemo(() => getShiftConfig(currentDay), [currentDay]);
  const effectiveMenuDay = mode === 'ENDLESS' ? 3 : currentDay;

  // Core shift stats
  const [money, setMoney] = useState(0);
  const [totalRunMoney, setTotalRunMoney] = useState(0);
  const [timeLeftSec, setTimeLeftSec] = useState(shift.durationSec);
  const [elapsedEndlessSec, setElapsedEndlessSec] = useState(0);
  const [streak, setStreak] = useState(0);
  const [dishesServedThisShift, setDishesServedThisShift] = useState(0);
  const [perfectCooksThisShift, setPerfectCooksThisShift] = useState(0);
  const [wasteCostThisShift, setWasteCostThisShift] = useState(0);
  const [lives, setLives] = useState(3); // Used in ENDLESS mode

  // Orders & selection
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [focusedOrderId, setFocusedOrderId] = useState<string | null>(null);

  // Kitchen stations
  const [budareSlots, setBudareSlots] = useState<CookingSlotItem[]>([]);
  const [calderoSlots, setCalderoSlots] = useState<CookingSlotItem[]>([]);
  const [empanadaPreFillings, setEmpanadaPreFillings] = useState<FillingId[]>(['queso_blanco']);
  const [holdingRack, setHoldingRack] = useState<PlatedDish[]>([]);
  const [tray, setTray] = useState<TrayState>({
    dish: null,
    sauces: [],
    drink: null,
  });

  // Ephemeral UI feedback
  const [toast, setToast] = useState<FeedbackToast | null>(null);
  const spawnCooldownRef = useRef<number>(1.2);
  const pingedSlotsRef = useRef<Set<string>>(new Set());
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (title: string, detail: string, tone: FeedbackToast['tone']) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: uid('toast'), title, detail, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2800);
    },
    []
  );

  const createCustomerOrder = useCallback(
    (existingOrders: CustomerOrder[], dayContext: number): CustomerOrder => {
      const unlockedRecipes = RECIPES.filter((r) => r.unlockedDay <= dayContext);
      const recentIds = new Set(existingOrders.map((o) => o.recipe.id));
      const pool = unlockedRecipes.filter((r) => !recentIds.has(r.id));
      const recipePool = pool.length > 0 ? pool : unlockedRecipes;
      const recipe = recipePool[Math.floor(Math.random() * recipePool.length)];

      const usedCustomerIds = new Set(existingOrders.map((o) => o.profile.id));
      const availCustomers = CUSTOMERS.filter((c) => !usedCustomerIds.has(c.id));
      const custPool = availCustomers.length > 0 ? availCustomers : CUSTOMERS;
      const profile = custPool[Math.floor(Math.random() * custPool.length)];

      const greeting =
        profile.greetings[Math.floor(Math.random() * profile.greetings.length)];

      const sauceIds: SauceId[] = ['guasacaca', 'ajo', 'picante'];
      const drinkIds: DrinkId[] = ['papelon', 'chicha', 'malta'];

      const sauceChance = dayContext === 1 ? 0.35 : 0.6;
      const drinkChance = dayContext === 1 ? 0.35 : 0.55;

      const wantedSauce =
        Math.random() < sauceChance
          ? sauceIds[Math.floor(Math.random() * sauceIds.length)]
          : null;

      const availDrinks = dayContext === 1 ? (['papelon', 'malta'] as DrinkId[]) : drinkIds;
      const wantedDrink =
        Math.random() < drinkChance
          ? availDrinks[Math.floor(Math.random() * availDrinks.length)]
          : null;

      const patienceBase =
        mode === 'ENDLESS'
          ? Math.max(28, 44 - Math.floor(elapsedEndlessSec / 45) * 2)
          : shift.patienceSec;

      return {
        uid: uid('ord'),
        profile,
        recipe,
        wantedSauce,
        wantedDrink,
        greeting,
        maxPatienceSec: patienceBase,
        remainingPatienceSec: patienceBase,
        rewardBonus: wantedDrink ? 4 : 0,
      };
    },
    [elapsedEndlessSec, mode, shift.patienceSec]
  );

  const resetShiftBoard = useCallback(
    (dayNum: number, resetTotalRun: boolean) => {
      const cfg = getShiftConfig(dayNum);
      setMoney(0);
      if (resetTotalRun) {
        setTotalRunMoney(0);
      }
      setTimeLeftSec(cfg.durationSec);
      setElapsedEndlessSec(0);
      setStreak(0);
      setDishesServedThisShift(0);
      setPerfectCooksThisShift(0);
      setWasteCostThisShift(0);
      setLives(3);
      setBudareSlots([]);
      setCalderoSlots([]);
      setHoldingRack([]);
      setTray({ dish: null, sauces: [], drink: null });
      setEmpanadaPreFillings(['queso_blanco']);
      pingedSlotsRef.current.clear();

      const menuDay = mode === 'ENDLESS' ? 3 : dayNum;
      const firstOrder = createCustomerOrder([], menuDay);
      setOrders([firstOrder]);
      setFocusedOrderId(firstOrder.uid);
      spawnCooldownRef.current = 4.5;
    },
    [createCustomerOrder, mode]
  );

  // Initialize first order on mount
  useEffect(() => {
    if (orders.length === 0 && screenState === 'PLAYING') {
      resetShiftBoard(currentDay, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard Escape handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !recipeModalOpen) {
        if (screenState === 'PLAYING') {
          setScreenState('PAUSED');
        } else if (screenState === 'PAUSED') {
          setScreenState('PLAYING');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [recipeModalOpen, screenState, setScreenState]);

  // Main 100ms Simulation Loop
  useEffect(() => {
    if (screenState !== 'PLAYING' || recipeModalOpen) return;

    const tickMs = 100;
    const interval = window.setInterval(() => {
      const dtSec = tickMs / 1000;

      // 1. Update Budare cooking progress
      setBudareSlots((prev) =>
        prev.map((slot) => {
          const step = (100 / slot.cookDurationMs) * tickMs;
          const nextProg = Math.min(115, slot.progress + step);
          if (nextProg >= 65 && slot.progress < 65 && !pingedSlotsRef.current.has(slot.uid)) {
            pingedSlotsRef.current.add(slot.uid);
            soundEngine.playReadyDing();
          }
          return { ...slot, progress: nextProg };
        })
      );

      // 2. Update Caldero cooking progress
      setCalderoSlots((prev) =>
        prev.map((slot) => {
          const step = (100 / slot.cookDurationMs) * tickMs;
          const nextProg = Math.min(115, slot.progress + step);
          if (nextProg >= 65 && slot.progress < 65 && !pingedSlotsRef.current.has(slot.uid)) {
            pingedSlotsRef.current.add(slot.uid);
            soundEngine.playReadyDing();
          }
          return { ...slot, progress: nextProg };
        })
      );

      // 3. Update Customer Patience
      let expiredCount = 0;
      setOrders((prev) => {
        const updated: CustomerOrder[] = [];
        for (const ord of prev) {
          const nextPat = ord.remainingPatienceSec - dtSec;
          if (nextPat <= 0) {
            expiredCount += 1;
          } else {
            updated.push({ ...ord, remainingPatienceSec: nextPat });
          }
        }
        return updated;
      });

      if (expiredCount > 0) {
        soundEngine.playErrorBuzz();
        setStreak(0);
        showToast(
          'Cliente se marchó',
          'Se acabó la paciencia esperando su pedido.',
          'error'
        );
        if (mode === 'ENDLESS') {
          setLives((prevLives) => {
            const nextLives = Math.max(0, prevLives - expiredCount);
            if (nextLives === 0) {
              setScreenState('GAME_OVER');
            }
            return nextLives;
          });
        }
      }

      // 4. Spawn new orders
      spawnCooldownRef.current -= dtSec;
      if (spawnCooldownRef.current <= 0) {
        const maxOrders = mode === 'ENDLESS' ? 4 : shift.maxConcurrentOrders;
        const intervalSec =
          mode === 'ENDLESS'
            ? Math.max(5.5, 8.5 - Math.floor(elapsedEndlessSec / 50) * 0.5)
            : shift.spawnIntervalSec;

        setOrders((prev) => {
          if (prev.length >= maxOrders) return prev;
          const newOrd = createCustomerOrder(prev, effectiveMenuDay);
          setFocusedOrderId((currFocus) => currFocus ?? newOrd.uid);
          return [...prev, newOrd];
        });
        spawnCooldownRef.current = intervalSec;
      }

      // 5. Shift clock or Endless clock
      if (mode === 'CAMPAIGN') {
        setTimeLeftSec((prev) => {
          const next = prev - dtSec;
          if (next <= 0) {
            setScreenState('ROUND_SUMMARY');
            return 0;
          }
          return next;
        });
      } else {
        setElapsedEndlessSec((prev) => prev + dtSec);
      }
    }, tickMs);

    return () => window.clearInterval(interval);
  }, [
    createCustomerOrder,
    effectiveMenuDay,
    elapsedEndlessSec,
    mode,
    recipeModalOpen,
    screenState,
    setScreenState,
    shift.maxConcurrentOrders,
    shift.spawnIntervalSec,
    showToast,
  ]);

  // Keep focusedOrderId synced if focused order leaves
  useEffect(() => {
    if (orders.length > 0 && !orders.some((o) => o.uid === focusedOrderId)) {
      setFocusedOrderId(orders[0].uid);
    } else if (orders.length === 0) {
      setFocusedOrderId(null);
    }
  }, [focusedOrderId, orders]);

  // Persist records whenever money/dishes change
  useEffect(() => {
    onUpdateProgress((prev) => ({
      highScore:
        mode === 'CAMPAIGN'
          ? Math.max(prev.highScore, totalRunMoney)
          : prev.highScore,
      endlessBestScore:
        mode === 'ENDLESS'
          ? Math.max(prev.endlessBestScore, money)
          : prev.endlessBestScore,
      bestDay:
        mode === 'CAMPAIGN' ? Math.max(prev.bestDay, currentDay) : prev.bestDay,
      totalDishesServed: prev.totalDishesServed,
      totalPerfectCooks: prev.totalPerfectCooks,
    }));
  }, [currentDay, mode, money, onUpdateProgress, totalRunMoney]);

  // Station Actions
  const handleStartBaseOnBudare = (base: 'arepa' | 'cachapa') => {
    if (budareSlots.length >= MAX_BUDARE_SLOTS) {
      soundEngine.playErrorBuzz();
      showToast('Budare lleno', 'Saca una pieza del budare antes de poner otra.', 'warning');
      return;
    }
    soundEngine.playSizzle();
    const newItem: CookingSlotItem = {
      uid: uid('bud'),
      base,
      station: 'budare',
      preFillings: [],
      progress: 0,
      cookDurationMs: base === 'arepa' ? 7600 : 8200,
    };
    setBudareSlots((prev) => [...prev, newItem]);
  };

  const handleStartTequenos = () => {
    if (calderoSlots.length >= MAX_CALDERO_SLOTS) {
      soundEngine.playErrorBuzz();
      showToast('Caldero lleno', 'Libera un espacio en el aceite primero.', 'warning');
      return;
    }
    soundEngine.playSizzle();
    const newItem: CookingSlotItem = {
      uid: uid('cal'),
      base: 'tequenos',
      station: 'caldero',
      preFillings: [],
      progress: 0,
      cookDurationMs: 6800,
    };
    setCalderoSlots((prev) => [...prev, newItem]);
  };

  const toggleEmpanadaPreFilling = (fid: FillingId) => {
    soundEngine.playClick();
    setEmpanadaPreFillings((prev) => {
      if (prev.includes(fid)) {
        return prev.filter((id) => id !== fid);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), fid];
      }
      return [...prev, fid];
    });
  };

  const handleFryEmpanada = () => {
    if (empanadaPreFillings.length === 0) {
      soundEngine.playErrorBuzz();
      showToast(
        'Empanada sin relleno',
        'Elige al menos un relleno antes de doblarla.',
        'warning'
      );
      return;
    }
    if (calderoSlots.length >= MAX_CALDERO_SLOTS) {
      soundEngine.playErrorBuzz();
      showToast('Caldero lleno', 'Saca una empanada o tequeño antes de freír otra.', 'warning');
      return;
    }
    soundEngine.playSizzle();
    const newItem: CookingSlotItem = {
      uid: uid('emp'),
      base: 'empanada',
      station: 'caldero',
      preFillings: [...empanadaPreFillings],
      progress: 0,
      cookDurationMs: 7400,
    };
    setCalderoSlots((prev) => [...prev, newItem]);
  };

  const handlePullFromHeat = (slot: CookingSlotItem) => {
    const removeFromStation = () => {
      if (slot.station === 'budare') {
        setBudareSlots((prev) => prev.filter((s) => s.uid !== slot.uid));
      } else {
        setCalderoSlots((prev) => prev.filter((s) => s.uid !== slot.uid));
      }
    };

    if (slot.progress >= 100) {
      // Burnt
      soundEngine.playErrorBuzz();
      removeFromStation();
      setWasteCostThisShift((prev) => prev + 3);
      setMoney((prev) => Math.max(0, prev - 3));
      showToast('¡Se quemó!', 'Descartada del fuego (-$3 de merma).', 'error');
      return;
    }

    if (slot.progress < 65) {
      soundEngine.playErrorBuzz();
      showToast(
        'Todavía le falta fuego',
        'Espera a que la barra entre en la zona dorada.',
        'warning'
      );
      return;
    }

    const quality: PlatedDish['quality'] =
      slot.progress <= 92 ? 'PERFECT' : 'GOOD';

    const cookedDish: PlatedDish = {
      uid: uid('dish'),
      base: slot.base,
      fillings: [...slot.preFillings],
      quality,
    };

    if (tray.dish === null) {
      soundEngine.playClick();
      removeFromStation();
      setTray((prev) => ({ ...prev, dish: cookedDish }));
      if (quality === 'PERFECT') {
        showToast('¡Punto Criollo!', 'Cocción perfecta (+$4 de propina al servir).', 'success');
      }
    } else if (holdingRack.length < MAX_HOLDING_SLOTS) {
      soundEngine.playClick();
      removeFromStation();
      setHoldingRack((prev) => [...prev, cookedDish]);
      showToast('Pasó al mesón tibio', 'Bandeja ocupada; guardada para después.', 'success');
    } else {
      soundEngine.playErrorBuzz();
      showToast(
        'Bandeja y mesón llenos',
        'Sirve o limpia la bandeja actual para retirar esta pieza.',
        'warning'
      );
    }
  };

  const handleMoveHeldToTray = (held: PlatedDish) => {
    if (tray.dish !== null) {
      soundEngine.playErrorBuzz();
      showToast('Bandeja ocupada', 'Sirve o descarta el plato actual primero.', 'warning');
      return;
    }
    soundEngine.playClick();
    setHoldingRack((prev) => prev.filter((item) => item.uid !== held.uid));
    setTray((prev) => ({ ...prev, dish: held }));
  };

  const handleToggleTrayFilling = (fid: FillingId) => {
    if (!tray.dish) {
      soundEngine.playErrorBuzz();
      showToast('Sin base en bandeja', 'Primero retira una arepa o cachapa del budare.', 'warning');
      return;
    }
    if (tray.dish.base === 'empanada' || tray.dish.base === 'tequenos') {
      soundEngine.playErrorBuzz();
      showToast(
        'Ya está cerrada',
        'Las empanadas se rellenan antes de freír y los tequeños van listos.',
        'warning'
      );
      return;
    }
    const def = FILLINGS[fid];
    if (!def.forBases.includes(tray.dish.base)) {
      soundEngine.playErrorBuzz();
      showToast(
        'Combinación inválida',
        `${def.name} no se usa en esta preparación.`,
        'warning'
      );
      return;
    }

    soundEngine.playClick();
    setTray((prev) => {
      if (!prev.dish) return prev;
      const exists = prev.dish.fillings.includes(fid);
      const nextFillings = exists
        ? prev.dish.fillings.filter((id) => id !== fid)
        : [...prev.dish.fillings, fid];
      return {
        ...prev,
        dish: { ...prev.dish, fillings: nextFillings },
      };
    });
  };

  const handleToggleSauce = (sauceId: SauceId) => {
    soundEngine.playClick();
    setTray((prev) => {
      const exists = prev.sauces.includes(sauceId);
      return {
        ...prev,
        sauces: exists ? [] : [sauceId],
      };
    });
  };

  const handleToggleDrink = (drinkId: DrinkId) => {
    soundEngine.playPour();
    setTray((prev) => ({
      ...prev,
      drink: prev.drink === drinkId ? null : drinkId,
    }));
  };

  const handleClearTray = () => {
    if (!tray.dish && tray.sauces.length === 0 && !tray.drink) return;
    soundEngine.playClick();
    if (tray.dish) {
      setWasteCostThisShift((prev) => prev + 2);
      setMoney((prev) => Math.max(0, prev - 2));
    }
    setTray({ dish: null, sauces: [], drink: null });
    showToast('Bandeja limpia', 'Lista para armar el siguiente pedido.', 'warning');
  };

  const handleServeOrder = (order: CustomerOrder) => {
    if (!tray.dish) {
      soundEngine.playErrorBuzz();
      showToast('Bandeja vacía', 'Prepara el plato pedido antes de entregar.', 'warning');
      return;
    }

    if (tray.dish.base !== order.recipe.base) {
      soundEngine.playErrorBuzz();
      setStreak(0);
      showToast(
        'Plato distinto',
        `${order.profile.name} pidió ${order.recipe.name}.`,
        'error'
      );
      return;
    }

    if (!normalizeSetMatch(tray.dish.fillings, order.recipe.requiredFillings)) {
      soundEngine.playErrorBuzz();
      setStreak(0);
      const missing = order.recipe.requiredFillings.filter(
        (f) => !tray.dish?.fillings.includes(f)
      );
      const extra = tray.dish.fillings.filter(
        (f) => !order.recipe.requiredFillings.includes(f)
      );
      const hint =
        missing.length > 0
          ? `Falta: ${missing.map((f) => FILLINGS[f].shortName).join(', ')}`
          : `Sobra: ${extra.map((f) => FILLINGS[f].shortName).join(', ')}`;
      showToast('Relleno incompleto', hint, 'error');
      return;
    }

    const expectedSauces: SauceId[] = order.wantedSauce ? [order.wantedSauce] : [];
    if (!normalizeSetMatch(tray.sauces, expectedSauces)) {
      soundEngine.playErrorBuzz();
      setStreak(0);
      const hint = order.wantedSauce
        ? `Falta agregar ${SAUCES[order.wantedSauce].name}`
        : 'Este cliente pidió sin salsa';
      showToast('Revisa la salsa', hint, 'error');
      return;
    }

    if (tray.drink !== order.wantedDrink) {
      soundEngine.playErrorBuzz();
      setStreak(0);
      const hint = order.wantedDrink
        ? `Falta servir ${DRINKS[order.wantedDrink].name}`
        : 'Este cliente no pidió bebida';
      showToast('Revisa la bebida', hint, 'error');
      return;
    }

    // Success!
    const nextStreak = streak + 1;
    const perfectTip = tray.dish.quality === 'PERFECT' ? 4 : 0;
    const streakTip = nextStreak >= 2 ? Math.min(8, nextStreak * 2) : 0;
    const earned = order.recipe.price + order.rewardBonus + perfectTip + streakTip;

    soundEngine.playServeCash();
    setOrders((prev) => prev.filter((o) => o.uid !== order.uid));
    setTray({ dish: null, sauces: [], drink: null });
    setStreak(nextStreak);
    setMoney((prev) => prev + earned);
    setTotalRunMoney((prev) => prev + earned);
    setDishesServedThisShift((prev) => prev + 1);
    if (tray.dish.quality === 'PERFECT') {
      setPerfectCooksThisShift((prev) => prev + 1);
    }

    onUpdateProgress((prev) => ({
      ...prev,
      totalDishesServed: prev.totalDishesServed + 1,
      totalPerfectCooks:
        prev.totalPerfectCooks + (tray.dish?.quality === 'PERFECT' ? 1 : 0),
    }));

    showToast(
      `¡Pedido entregado! +$${earned}`,
      `${order.profile.name} quedó feliz${perfectTip > 0 ? ' · Cocción perfecta' : ''}${streakTip > 0 ? ` · Racha x${nextStreak}` : ''}`,
      'success'
    );
  };

  const focusedOrder = useMemo(
    () => orders.find((o) => o.uid === focusedOrderId) ?? orders[0] ?? null,
    [focusedOrderId, orders]
  );

  const handleNextDay = () => {
    const nextDay = currentDay + 1;
    setCurrentDay(nextDay);
    resetShiftBoard(nextDay, false);
    setScreenState('PLAYING');
  };

  const handleRetryDay = () => {
    resetShiftBoard(currentDay, false);
    setScreenState('PLAYING');
  };

  const handleRestartFullRun = () => {
    setCurrentDay(1);
    resetShiftBoard(1, true);
    setScreenState('PLAYING');
  };

  const renderSlotStatus = (progress: number) => {
    if (progress >= 100) {
      return {
        label: 'Quemada · Descartar',
        barColor: 'bg-red-600',
        textColor: 'text-red-300',
      };
    }
    if (progress >= 92) {
      return {
        label: '¡Sácala ya!',
        barColor: 'bg-orange-500',
        textColor: 'text-orange-300',
      };
    }
    if (progress >= 65) {
      return {
        label: '¡Punto Criollo!',
        barColor: 'bg-emerald-500',
        textColor: 'text-emerald-300',
      };
    }
    return {
      label: 'Cociendo...',
      barColor: 'bg-amber-400',
      textColor: 'text-amber-200',
    };
  };

  const targetReached = money >= shift.targetMoney;

  return (
    <div className="min-h-screen bg-[#1A110C] text-[#FAF4EC] flex flex-col">
      {/* Compact Single-Row HUD */}
      <header className="w-full border-b border-amber-200/12 bg-[#140D09] px-4 sm:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onReturnToMenu}
            className="font-display text-lg font-extrabold tracking-tight text-[#FAF4EC] hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            El Kiosko D&apos; Arepas
          </button>

          {/* Clean unboxed tabular HUD telemetry */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-[#C7B39E]">
                {mode === 'CAMPAIGN' ? `Jornada ${currentDay}` : 'Modo Libre'}
              </span>
              <span aria-hidden="true" className="text-[#78614B]">·</span>
              <span className="font-mono-num font-bold text-[#FAF4EC]">
                {mode === 'CAMPAIGN'
                  ? formatClock(timeLeftSec)
                  : formatClock(elapsedEndlessSec)}
              </span>
            </div>

            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-[#C7B39E]">Caja</span>
              <span className="font-mono-num font-bold text-amber-400">
                ${money}
              </span>
              {mode === 'CAMPAIGN' && (
                <span className="font-mono-num text-xs text-[#A89480]">
                  / ${shift.targetMoney}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-[#C7B39E]">Racha</span>
              <span className="font-mono-num font-bold text-emerald-400">
                x{streak}
              </span>
            </div>

            {mode === 'ENDLESS' && (
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="text-[#C7B39E]">Turnos restantes</span>
                <span className="font-mono-num font-bold text-orange-300">
                  {lives}/3
                </span>
              </div>
            )}
          </div>

          {/* Action Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenRecipes}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#2A1C15] hover:bg-[#38251C] border border-amber-200/12 text-xs font-semibold text-[#FAF4EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Recetario</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="p-2 rounded-lg bg-[#2A1C15] hover:bg-[#38251C] border border-amber-200/12 text-[#FAF4EC] transition-colors cursor-pointer"
              aria-label={muted ? 'Activar sonido' : 'Silenciar'}
              title={muted ? 'Activar sonido' : 'Silenciar'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() =>
                setScreenState(screenState === 'PLAYING' ? 'PAUSED' : 'PLAYING')
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#1C120D] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Pause className="w-4 h-4" />
              <span>Pausar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Play Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4 flex flex-col gap-4">
        {/* Feedback Banner Slot (Fixed height region so layout never shifts) */}
        <div className="min-h-[44px] flex items-center justify-between gap-4">
          <div className="text-xs sm:text-sm text-[#D6C5B3]">
            {mode === 'CAMPAIGN' ? (
              <span>
                {shift.title} — Meta: ${shift.targetMoney}
              </span>
            ) : (
              <span>
                Servicio continuo — Todo el menú criollo habilitado
              </span>
            )}
          </div>

          {toast && (
            <div
              role="status"
              className={`animate-ticket-pop px-4 py-2 rounded-lg border text-xs sm:text-sm font-medium flex items-center gap-2 ${
                toast.tone === 'success'
                  ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-100'
                  : toast.tone === 'warning'
                    ? 'bg-amber-950/90 border-amber-500/40 text-amber-100'
                    : 'bg-red-950/90 border-red-500/40 text-red-100'
              }`}
            >
              <span className="font-bold">{toast.title}</span>
              <span aria-hidden="true">·</span>
              <span>{toast.detail}</span>
            </div>
          )}
        </div>

        {/* ZONE 1: La Barra de Clientes (Customer Tickets Rail) */}
        <section aria-label="Pedidos de clientes">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {orders.map((order) => {
              const isFocused = focusedOrder?.uid === order.uid;
              const pct = Math.max(
                0,
                Math.min(100, (order.remainingPatienceSec / order.maxPatienceSec) * 100)
              );
              const patienceState =
                pct > 50
                  ? { label: 'Paciente', bar: 'bg-emerald-500', text: 'text-emerald-700' }
                  : pct > 24
                    ? { label: 'Apurado', bar: 'bg-amber-500', text: 'text-amber-700' }
                    : { label: '¡Se va!', bar: 'bg-red-600', text: 'text-red-700' };

              // Live tray matching cues
              const dishBaseMatch = tray.dish?.base === order.recipe.base;
              const sauceMatch = order.wantedSauce
                ? tray.sauces.includes(order.wantedSauce)
                : false;
              const drinkMatch = order.wantedDrink
                ? tray.drink === order.wantedDrink
                : false;

              return (
                <div
                  key={order.uid}
                  onClick={() => setFocusedOrderId(order.uid)}
                  className={`animate-ticket-pop rounded-xl p-3.5 transition-all cursor-pointer flex flex-col justify-between bg-[#FBF7F0] text-[#1C120D] border-2 ${
                    isFocused
                      ? 'border-amber-500 shadow-lg'
                      : 'border-transparent opacity-95 hover:opacity-100'
                  }`}
                >
                  <div>
                    {/* Customer Row */}
                    <div className="flex items-start gap-3">
                      <CustomerAvatar profile={order.profile} sizeClass="w-11 h-11" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-bold text-sm text-[#1C120D] truncate">
                            {order.profile.name}
                          </span>
                          <span className="font-mono-num text-xs font-bold text-amber-700 shrink-0">
                            ${order.recipe.price + order.rewardBonus}
                          </span>
                        </div>
                        <p className="text-xs text-[#574233] line-clamp-1">
                          {order.greeting}
                        </p>
                      </div>
                    </div>

                    {/* Patience Progress with Explicit Text State */}
                    <div className="mt-2.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                        <span className={patienceState.text}>
                          {patienceState.label}
                        </span>
                        <span className="font-mono-num text-[#574233]">
                          {Math.ceil(order.remainingPatienceSec)}s
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#E6DDD0] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-100 ${patienceState.bar}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Order Checklist */}
                    <div className="mt-3 pt-2.5 border-t border-[#E6DDD0] space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-sm text-[#1C120D]">
                          {order.recipe.name}
                        </span>
                        {dishBaseMatch && (
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                      </div>

                      {order.recipe.requiredFillings.length > 0 && (
                        <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-[#4A372A]">
                          {order.recipe.requiredFillings.map((fid) => {
                            const hasIt =
                              dishBaseMatch && tray.dish?.fillings.includes(fid);
                            return (
                              <span
                                key={fid}
                                className={`inline-flex items-center gap-1 ${
                                  hasIt ? 'text-emerald-700 font-semibold line-through' : ''
                                }`}
                              >
                                <span
                                  className="w-2 h-2 rounded-full inline-block shrink-0"
                                  style={{ backgroundColor: FILLINGS[fid].color }}
                                />
                                <span>{FILLINGS[fid].shortName}</span>
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {(order.wantedSauce || order.wantedDrink) && (
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#4A372A]">
                          {order.wantedSauce && (
                            <span
                              className={`inline-flex items-center gap-1 ${
                                sauceMatch ? 'text-emerald-700 font-semibold' : ''
                              }`}
                            >
                              <SauceCupIcon sauceId={order.wantedSauce} className="w-4 h-4" />
                              <span>{SAUCES[order.wantedSauce].shortName}</span>
                            </span>
                          )}
                          {order.wantedDrink && (
                            <span
                              className={`inline-flex items-center gap-1 ${
                                drinkMatch ? 'text-emerald-700 font-semibold' : ''
                              }`}
                            >
                              <DrinkCupIcon drinkId={order.wantedDrink} className="w-4 h-4" />
                              <span>{DRINKS[order.wantedDrink].shortName}</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFocusedOrderId(order.uid);
                      handleServeOrder(order);
                    }}
                    className={`mt-3 w-full py-2 px-3 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      tray.dish
                        ? 'bg-amber-500 hover:bg-amber-400 text-[#1C120D]'
                        : 'bg-[#EDE4D8] text-[#574233] hover:bg-[#E2D6C5]'
                    }`}
                  >
                    Entregar a {order.profile.name}
                  </button>
                </div>
              );
            })}

            {orders.length === 0 && (
              <div className="col-span-full rounded-xl bg-[#271912] border border-amber-200/10 p-6 text-center text-sm text-[#C7B39E]">
                Esperando al próximo cliente en la barra...
              </div>
            )}
          </div>
        </section>

        {/* ZONE 2: The 3-Column Street Food Kitchen */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 items-start">
          {/* COLUMN 1: Estación de Masa y Empanadas */}
          <div className="lg:col-span-3 rounded-2xl bg-[#251812] border border-amber-200/12 p-4 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#FAF4EC]">
                1. Masa y Preparación
              </h2>
              <p className="text-xs text-[#B5A08B] mt-0.5">
                Manda bases al fuego o arma tus empanadas
              </p>
            </div>

            {/* Direct Budare & Tequeños Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => handleStartBaseOnBudare('arepa')}
                className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-[#312018] hover:bg-[#3E281E] border border-amber-200/15 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <DishBaseVisual base="arepa" cookProgress={10} size="sm" />
                  <div>
                    <div className="text-sm font-bold text-[#FAF4EC]">
                      Masa de Arepa
                    </div>
                    <div className="text-xs text-amber-300/90">
                      Al Budare ({budareSlots.length}/{MAX_BUDARE_SLOTS})
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />
              </button>

              {effectiveMenuDay >= 2 && (
                <>
                  <button
                    type="button"
                    onClick={() => handleStartBaseOnBudare('cachapa')}
                    className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-[#312018] hover:bg-[#3E281E] border border-amber-200/15 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <DishBaseVisual base="cachapa" cookProgress={10} size="sm" />
                      <div>
                        <div className="text-sm font-bold text-[#FAF4EC]">
                          Mezcla de Cachapa
                        </div>
                        <div className="text-xs text-amber-300/90">
                          Al Budare ({budareSlots.length}/{MAX_BUDARE_SLOTS})
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={handleStartTequenos}
                    className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-[#312018] hover:bg-[#3E281E] border border-amber-200/15 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <DishBaseVisual base="tequenos" cookProgress={10} size="sm" />
                      <div>
                        <div className="text-sm font-bold text-[#FAF4EC]">
                          Tequeños (x4)
                        </div>
                        <div className="text-xs text-orange-300/90">
                          Al Caldero ({calderoSlots.length}/{MAX_CALDERO_SLOTS})
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-orange-400 shrink-0" />
                  </button>
                </>
              )}
            </div>

            {/* Mesón de Empanadas (Stuff before frying!) */}
            <div className="pt-3 border-t border-amber-200/10">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="text-sm font-bold text-[#FAF4EC]">
                  Mesón de Empanadas
                </h3>
                <span className="text-[11px] text-[#C7B39E]">
                  Rellenar antes de freír
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#1D120D] border border-amber-200/10 flex flex-col items-center gap-3">
                <div className="flex items-center gap-3 w-full">
                  <DishBaseVisual
                    base="empanada"
                    fillings={empanadaPreFillings}
                    cookProgress={10}
                    size="sm"
                  />
                  <div className="text-xs text-[#D6C5B3] flex-1">
                    {empanadaPreFillings.length > 0
                      ? empanadaPreFillings
                          .map((fid) => FILLINGS[fid].shortName)
                          .join(' + ')
                      : 'Sin relleno seleccionado'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 w-full">
                  {(
                    [
                      'queso_blanco',
                      'carne_mechada',
                      'caraotas',
                      'tajadas',
                    ] as FillingId[]
                  ).map((fid) => {
                    const selected = empanadaPreFillings.includes(fid);
                    const locked =
                      (fid === 'carne_mechada' && effectiveMenuDay < 2) ||
                      ((fid === 'caraotas' || fid === 'tajadas') && effectiveMenuDay < 3);
                    return (
                      <button
                        key={fid}
                        type="button"
                        disabled={locked}
                        onClick={() => toggleEmpanadaPreFilling(fid)}
                        className={`px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors text-left truncate cursor-pointer ${
                          locked
                            ? 'bg-[#170E0A] border-white/5 text-[#6D5947] cursor-not-allowed'
                            : selected
                              ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                              : 'bg-[#2A1C15] border-amber-200/10 text-[#D6C5B3] hover:text-white'
                        }`}
                      >
                        {FILLINGS[fid].shortName}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleFryEmpanada}
                  className="w-full py-2.5 px-4 rounded-lg bg-orange-500 hover:bg-orange-400 text-[#1C120D] font-bold text-xs transition-colors whitespace-nowrap cursor-pointer"
                >
                  Doblar y Freír en Caldero ({calderoSlots.length}/{MAX_CALDERO_SLOTS})
                </button>
              </div>
            </div>
          </div>

          {/* COLUMN 2: Zona de Fuego (El Budare & El Caldero + Mesón de Espera) */}
          <div className="lg:col-span-5 space-y-4">
            {/* EL BUDARE */}
            <div className="rounded-2xl bg-[#251812] border border-amber-200/12 p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <h2 className="font-display text-base font-bold text-[#FAF4EC]">
                    2. El Budare (Plancha)
                  </h2>
                </div>
                <span className="text-xs text-[#B5A08B]">
                  Clic para sacar en la zona verde
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {Array.from({ length: MAX_BUDARE_SLOTS }).map((_, idx) => {
                  const slot = budareSlots[idx];
                  if (!slot) {
                    return (
                      <div
                        key={`bud_empty_${idx}`}
                        className="h-36 rounded-xl bg-[#19110D] border border-dashed border-amber-200/12 flex flex-col items-center justify-center text-center p-2"
                      >
                        <span className="text-xs text-[#8A735D]">
                          Hornilla libre
                        </span>
                      </div>
                    );
                  }

                  const st = renderSlotStatus(slot.progress);
                  const isReady = slot.progress >= 65 && slot.progress < 100;
                  const isBurnt = slot.progress >= 100;

                  return (
                    <button
                      key={slot.uid}
                      type="button"
                      onClick={() => handlePullFromHeat(slot)}
                      className={`h-36 rounded-xl p-2.5 border flex flex-col items-center justify-between transition-transform active:scale-95 cursor-pointer relative overflow-hidden ${
                        isBurnt
                          ? 'bg-red-950/50 border-red-500/60'
                          : isReady
                            ? 'bg-[#362319] border-emerald-400/70'
                            : 'bg-[#2E1E16] border-amber-200/15'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#FAF4EC]">
                        {slot.base === 'arepa' ? 'Arepa' : 'Cachapa'}
                      </div>

                      <div className="relative">
                        <DishBaseVisual
                          base={slot.base}
                          cookProgress={slot.progress}
                          size="md"
                        />
                        {!isBurnt && (
                          <span
                            aria-hidden="true"
                            className="animate-sizzle absolute -top-1 right-1 text-[10px] text-amber-300 font-bold"
                          >
                            ~
                          </span>
                        )}
                      </div>

                      <div className="w-full space-y-1">
                        <div className={`text-[11px] font-bold truncate ${st.textColor}`}>
                          {st.label}
                        </div>
                        <div className="relative h-2 w-full rounded-full bg-[#170E0A] overflow-hidden">
                          {/* Golden target zone indicator 65% - 92% */}
                          <div
                            className="absolute top-0 bottom-0 bg-emerald-500/25"
                            style={{ left: '65%', width: '27%' }}
                          />
                          <div
                            className={`h-full transition-all duration-100 ${st.barColor}`}
                            style={{ width: `${Math.min(100, slot.progress)}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* EL CALDERO */}
            <div className="rounded-2xl bg-[#251812] border border-amber-200/12 p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <h2 className="font-display text-base font-bold text-[#FAF4EC]">
                    El Caldero (Fritura)
                  </h2>
                </div>
                <span className="text-xs text-[#B5A08B]">
                  Empanadas y tequeños dorados
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {Array.from({ length: MAX_CALDERO_SLOTS }).map((_, idx) => {
                  const slot = calderoSlots[idx];
                  if (!slot) {
                    return (
                      <div
                        key={`cal_empty_${idx}`}
                        className="h-36 rounded-xl bg-[#19110D] border border-dashed border-amber-200/12 flex flex-col items-center justify-center text-center p-2"
                      >
                        <span className="text-xs text-[#8A735D]">
                          Aceite libre
                        </span>
                      </div>
                    );
                  }

                  const st = renderSlotStatus(slot.progress);
                  const isReady = slot.progress >= 65 && slot.progress < 100;
                  const isBurnt = slot.progress >= 100;

                  return (
                    <button
                      key={slot.uid}
                      type="button"
                      onClick={() => handlePullFromHeat(slot)}
                      className={`h-36 rounded-xl p-2.5 border flex flex-col items-center justify-between transition-transform active:scale-95 cursor-pointer relative overflow-hidden ${
                        isBurnt
                          ? 'bg-red-950/50 border-red-500/60'
                          : isReady
                            ? 'bg-[#362319] border-emerald-400/70'
                            : 'bg-[#2E1E16] border-amber-200/15'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#FAF4EC] truncate max-w-full">
                        {slot.base === 'empanada' ? 'Empanada' : 'Tequeños'}
                      </div>

                      <div className="relative">
                        <DishBaseVisual
                          base={slot.base}
                          fillings={slot.preFillings}
                          cookProgress={slot.progress}
                          size="md"
                        />
                        {!isBurnt && (
                          <span
                            aria-hidden="true"
                            className="animate-oil-bubble absolute top-0 left-1 w-2 h-2 rounded-full bg-amber-300/70"
                          />
                        )}
                      </div>

                      <div className="w-full space-y-1">
                        <div className={`text-[11px] font-bold truncate ${st.textColor}`}>
                          {st.label}
                        </div>
                        <div className="relative h-2 w-full rounded-full bg-[#170E0A] overflow-hidden">
                          <div
                            className="absolute top-0 bottom-0 bg-emerald-500/25"
                            style={{ left: '65%', width: '27%' }}
                          />
                          <div
                            className={`h-full transition-all duration-100 ${st.barColor}`}
                            style={{ width: `${Math.min(100, slot.progress)}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* MESÓN DE ESPERA */}
            <div className="rounded-2xl bg-[#20140F] border border-amber-200/10 p-3.5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="text-xs font-bold text-[#D6C5B3]">
                  Mesón Tibio (Espera)
                </h3>
                <span className="text-[11px] text-[#A89480]">
                  Toca una pieza para pasarla a tu bandeja
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {Array.from({ length: MAX_HOLDING_SLOTS }).map((_, idx) => {
                  const held = holdingRack[idx];
                  if (!held) {
                    return (
                      <div
                        key={`hold_empty_${idx}`}
                        className="h-16 rounded-xl bg-[#160E0A] border border-dashed border-amber-200/10 flex items-center justify-center text-xs text-[#78614B]"
                      >
                        Espacio libre
                      </div>
                    );
                  }
                  return (
                    <button
                      key={held.uid}
                      type="button"
                      onClick={() => handleMoveHeldToTray(held)}
                      className="h-16 rounded-xl bg-[#2E1E16] hover:bg-[#3A271D] border border-amber-200/15 px-3 flex items-center gap-2.5 text-left transition-colors cursor-pointer"
                    >
                      <DishBaseVisual
                        base={held.base}
                        fillings={held.fillings}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#FAF4EC] truncate capitalize">
                          {held.base === 'tequenos' ? 'Tequeños' : held.base}
                        </div>
                        <div className="text-[11px] text-emerald-300 truncate">
                          {held.quality === 'PERFECT' ? 'Punto Criollo' : 'Lista'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* COLUMN 3: Bandeja Activa, Rellenos, Salsas y Bebidas */}
          <div className="lg:col-span-4 rounded-2xl bg-[#251812] border border-amber-200/12 p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#FAF4EC]">
                3. Bandeja y Barra Criolla
              </h2>
              <button
                type="button"
                onClick={handleClearTray}
                className="inline-flex items-center gap-1 text-xs text-[#C7B39E] hover:text-red-300 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpiar</span>
              </button>
            </div>

            {/* Active Tray Preview */}
            <div className="rounded-xl bg-[#1A100B] border border-amber-200/15 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-16 h-16 rounded-xl bg-[#261812] border border-amber-200/10 flex items-center justify-center shrink-0">
                  {tray.dish ? (
                    <DishBaseVisual
                      base={tray.dish.base}
                      fillings={tray.dish.fillings}
                      size="md"
                    />
                  ) : (
                    <span className="text-[11px] text-[#78614B] text-center px-1">
                      Plato vacío
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#FAF4EC] truncate">
                    {tray.dish
                      ? tray.dish.base === 'arepa'
                        ? 'Arepa'
                        : tray.dish.base === 'empanada'
                          ? 'Empanada'
                          : tray.dish.base === 'cachapa'
                            ? 'Cachapa'
                            : 'Ración de Tequeños'
                      : 'Saca una base del fuego'}
                  </div>
                  <div className="text-xs text-[#D6C5B3] mt-0.5 line-clamp-2">
                    {tray.dish
                      ? tray.dish.fillings.length > 0
                        ? tray.dish.fillings.map((f) => FILLINGS[f].shortName).join(' + ')
                        : tray.dish.base === 'tequenos'
                          ? 'Lista para entregar'
                          : 'Agrega los rellenos abajo'
                      : 'Luego añade rellenos, salsas y bebida'}
                  </div>
                </div>
              </div>

              {/* Plated Sauce & Drink Indicators */}
              <div className="flex items-center gap-2 shrink-0">
                {tray.sauces.map((sid) => (
                  <div
                    key={sid}
                    title={SAUCES[sid].name}
                    className="p-1.5 rounded-lg bg-[#2A1C15] border border-amber-200/15"
                  >
                    <SauceCupIcon sauceId={sid} className="w-5 h-5" />
                  </div>
                ))}
                {tray.drink && (
                  <div
                    title={DRINKS[tray.drink].name}
                    className="p-1.5 rounded-lg bg-[#2A1C15] border border-amber-200/15"
                  >
                    <DrinkCupIcon drinkId={tray.drink} className="w-5 h-5" />
                  </div>
                )}
              </div>
            </div>

            {/* Rellenos Criollos (For Arepa & Cachapa) */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-[#E7D8C9]">Rellenos Criollos</span>
                <span className="text-[#A89480]">Para arepas y cachapas</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(FILLINGS) as FillingId[]).map((fid) => {
                  const def = FILLINGS[fid];
                  const isAdded = tray.dish?.fillings.includes(fid) ?? false;
                  const compatible = tray.dish
                    ? def.forBases.includes(tray.dish.base)
                    : false;
                  const locked =
                    (fid === 'queso_mano' && effectiveMenuDay < 2) ||
                    (fid === 'tajadas' && effectiveMenuDay < 3);

                  return (
                    <button
                      key={fid}
                      type="button"
                      disabled={locked}
                      onClick={() => handleToggleTrayFilling(fid)}
                      className={`px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-2 text-left cursor-pointer ${
                        locked
                          ? 'bg-[#170E0A] border-white/5 text-[#6D5947] cursor-not-allowed'
                          : isAdded
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                            : compatible
                              ? 'bg-[#332219] hover:bg-[#412B20] border-amber-200/20 text-[#FAF4EC]'
                              : 'bg-[#211510] border-amber-200/8 text-[#9E8873]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: def.color }}
                      />
                      <span className="truncate">{def.shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Salsas */}
            <div>
              <div className="text-xs font-bold text-[#E7D8C9] mb-2">
                Salsas de la Casa
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(SAUCES) as SauceId[]).map((sid) => {
                  const active = tray.sauces.includes(sid);
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => handleToggleSauce(sid)}
                      className={`py-2 px-2 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                          : 'bg-[#2E1E16] hover:bg-[#3A271D] border-amber-200/12 text-[#D6C5B3]'
                      }`}
                    >
                      <SauceCupIcon sauceId={sid} className="w-4 h-4 shrink-0" />
                      <span className="truncate">{SAUCES[sid].shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bebidas Frías */}
            <div>
              <div className="text-xs font-bold text-[#E7D8C9] mb-2">
                Enfriador de Bebidas
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(DRINKS) as DrinkId[]).map((did) => {
                  const active = tray.drink === did;
                  const locked = did === 'chicha' && effectiveMenuDay < 2;
                  return (
                    <button
                      key={did}
                      type="button"
                      disabled={locked}
                      onClick={() => handleToggleDrink(did)}
                      className={`py-2 px-2 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        locked
                          ? 'bg-[#170E0A] border-white/5 text-[#6D5947] cursor-not-allowed'
                          : active
                            ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                            : 'bg-[#2E1E16] hover:bg-[#3A271D] border-amber-200/12 text-[#D6C5B3]'
                      }`}
                    >
                      <DrinkCupIcon drinkId={did} className="w-4 h-4 shrink-0" />
                      <span className="truncate">{DRINKS[did].shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary Serve CTA */}
            <button
              type="button"
              disabled={!focusedOrder || !tray.dish}
              onClick={() => focusedOrder && handleServeOrder(focusedOrder)}
              className={`w-full py-3 px-4 rounded-xl font-bold text-sm transition-colors whitespace-nowrap cursor-pointer ${
                focusedOrder && tray.dish
                  ? 'bg-amber-500 hover:bg-amber-400 text-[#1C120D]'
                  : 'bg-[#2E1E16] text-[#7D6652] cursor-not-allowed'
              }`}
            >
              {focusedOrder
                ? `Servir Pedido a ${focusedOrder.profile.name}`
                : 'Esperando Cliente...'}
            </button>
          </div>
        </section>
      </main>

      {/* PAUSE MODAL */}
      {screenState === 'PAUSED' && (
        <div className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#261812] border border-amber-200/15 p-6 text-center space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#FAF4EC]">
                Juego en Pausa
              </h2>
              <p className="text-sm text-[#C7B39E] mt-1">
                El budare y el reloj están detenidos mientras descansas.
              </p>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setScreenState('PLAYING')}
                className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1C120D] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Reanudar</span>
              </button>
              <button
                type="button"
                onClick={onOpenRecipes}
                className="w-full py-3 px-4 rounded-xl bg-[#332219] hover:bg-[#3F2A20] text-[#FAF4EC] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Abrir Recetario</span>
              </button>
              <button
                type="button"
                onClick={handleRetryDay}
                className="w-full py-3 px-4 rounded-xl bg-[#332219] hover:bg-[#3F2A20] text-[#FAF4EC] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reiniciar Jornada</span>
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                className="w-full py-3 px-4 rounded-xl bg-transparent hover:bg-white/5 border border-amber-200/15 text-[#D6C5B3] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Menú Principal</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ROUND SUMMARY MODAL */}
      {screenState === 'ROUND_SUMMARY' && (
        <div className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#261812] border border-amber-200/15 p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold text-amber-400">
                Fin de la Jornada {currentDay}
              </p>
              <h2 className="font-display text-2xl font-bold text-[#FAF4EC] mt-1">
                {targetReached ? '¡Meta Superada en la Barra!' : 'Faltó un poco para la meta'}
              </h2>
              <p className="text-sm text-[#D6C5B3] mt-1">
                {targetReached
                  ? 'Excelente sazón. Tus clientes se fueron contentos y el kiosko sigue creciendo.'
                  : `Conseguiste $${money} de los $${shift.targetMoney} necesarios para avanzar.`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#1A100B] border border-amber-200/10 text-sm">
              <div>
                <div className="text-xs text-[#A89480]">Caja de hoy</div>
                <div className="font-mono-num text-xl font-bold text-amber-400">
                  ${money}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#A89480]">Meta del día</div>
                <div className="font-mono-num text-xl font-bold text-[#FAF4EC]">
                  ${shift.targetMoney}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#A89480]">Platos servidos</div>
                <div className="font-mono-num text-lg font-bold text-[#FAF4EC]">
                  {dishesServedThisShift}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#A89480]">Cocciones perfectas</div>
                <div className="font-mono-num text-lg font-bold text-emerald-400">
                  {perfectCooksThisShift}
                </div>
              </div>
              {wasteCostThisShift > 0 && (
                <div className="col-span-2 pt-2 border-t border-amber-200/10 flex items-center justify-between text-xs text-red-300">
                  <span>Mermas por quemado / descarte</span>
                  <span className="font-mono-num font-bold">-${wasteCostThisShift}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {targetReached ? (
                <button
                  type="button"
                  onClick={handleNextDay}
                  className="flex-1 py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1C120D] font-bold text-sm cursor-pointer"
                >
                  Abrir Jornada {currentDay + 1}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRetryDay}
                  className="flex-1 py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1C120D] font-bold text-sm cursor-pointer"
                >
                  Reintentar Jornada
                </button>
              )}
              <button
                type="button"
                onClick={onReturnToMenu}
                className="py-3 px-5 rounded-xl bg-[#332219] hover:bg-[#3F2A20] text-[#FAF4EC] font-semibold text-sm cursor-pointer"
              >
                Menú Principal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER MODAL (ENDLESS MODE) */}
      {screenState === 'GAME_OVER' && (
        <div className="fixed inset-0 z-40 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#261812] border border-amber-200/15 p-6 space-y-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-2xl font-bold text-[#FAF4EC]">
                  Cierre de Turno
                </h2>
                <p className="text-sm text-[#D6C5B3] mt-1">
                  Se marcharon 3 clientes seguidos esperando su pedido.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-[#1A100B] border border-amber-200/10">
              <div>
                <div className="text-xs text-[#A89480]">Caja Final</div>
                <div className="font-mono-num text-2xl font-bold text-amber-400">
                  ${money}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#A89480]">Récord Libre</div>
                <div className="font-mono-num text-2xl font-bold text-[#FAF4EC]">
                  ${Math.max(progress.endlessBestScore, money)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#A89480]">Platos Servidos</div>
                <div className="font-mono-num text-lg font-bold text-[#FAF4EC]">
                  {dishesServedThisShift}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#A89480]">Cocciones Perfectas</div>
                <div className="font-mono-num text-lg font-bold text-emerald-400">
                  {perfectCooksThisShift}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleRestartFullRun}
                className="flex-1 py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1C120D] font-bold text-sm cursor-pointer"
              >
                Jugar de Nuevo
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                className="py-3 px-5 rounded-xl bg-[#332219] hover:bg-[#3F2A20] text-[#FAF4EC] font-semibold text-sm cursor-pointer"
              >
                Menú Principal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
