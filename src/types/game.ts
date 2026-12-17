export type GameScreenState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'ROUND_SUMMARY'
  | 'GAME_OVER';

export type GameMode = 'CAMPAIGN' | 'ENDLESS';

export type DishBase = 'arepa' | 'empanada' | 'cachapa' | 'tequenos';

export type FillingId =
  | 'pollo_aguacate'
  | 'carne_mechada'
  | 'caraotas'
  | 'queso_blanco'
  | 'queso_amarillo'
  | 'tajadas'
  | 'queso_mano';

export type SauceId = 'guasacaca' | 'ajo' | 'picante';

export type DrinkId = 'papelon' | 'chicha' | 'malta';

export type CookStation = 'budare' | 'caldero';

export type CookQuality = 'PERFECT' | 'GOOD' | 'BURNT';

export interface FillingDef {
  id: FillingId;
  name: string;
  shortName: string;
  color: string;
  accentColor: string;
  forBases: DishBase[];
}

export interface SauceDef {
  id: SauceId;
  name: string;
  shortName: string;
  color: string;
}

export interface DrinkDef {
  id: DrinkId;
  name: string;
  shortName: string;
  color: string;
}

export interface RecipeDefinition {
  id: string;
  name: string;
  subtitle: string;
  base: DishBase;
  requiredFillings: FillingId[];
  price: number;
  unlockedDay: number;
  imagePath?: string;
  description: string;
}

export interface CookingSlotItem {
  uid: string;
  base: DishBase;
  station: CookStation;
  preFillings: FillingId[]; // For empanadas (stuffed before frying)
  progress: number; // 0 to 120 (65-92 is sweet spot, >= 100 is burnt)
  cookDurationMs: number;
  flipped?: boolean;
}

export interface PlatedDish {
  uid: string;
  base: DishBase;
  fillings: FillingId[];
  quality: Exclude<CookQuality, 'BURNT'>;
}

export interface TrayState {
  dish: PlatedDish | null;
  sauces: SauceId[];
  drink: DrinkId | null;
}

export interface CustomerProfile {
  id: string;
  name: string;
  region: string;
  avatarPath?: string;
  avatarVariant: 'valeria' | 'carlos' | 'carmen' | 'luis' | 'sofia' | 'ramon';
  greetings: string[];
}

export interface CustomerOrder {
  uid: string;
  profile: CustomerProfile;
  recipe: RecipeDefinition;
  wantedSauce: SauceId | null;
  wantedDrink: DrinkId | null;
  greeting: string;
  maxPatienceSec: number;
  remainingPatienceSec: number;
  rewardBonus: number;
}

export interface ShiftConfig {
  day: number;
  title: string;
  location: string;
  durationSec: number;
  targetMoney: number;
  maxConcurrentOrders: number;
  spawnIntervalSec: number;
  patienceSec: number;
  description: string;
}

export interface FeedbackToast {
  id: string;
  title: string;
  detail: string;
  tone: 'success' | 'warning' | 'error';
}

export interface PlayerProgress {
  highScore: number;
  bestDay: number;
  totalDishesServed: number;
  totalPerfectCooks: number;
  endlessBestScore: number;
}
