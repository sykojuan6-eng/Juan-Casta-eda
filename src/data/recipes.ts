import {
  CustomerProfile,
  DrinkDef,
  DrinkId,
  FillingDef,
  FillingId,
  RecipeDefinition,
  SauceDef,
  SauceId,
  ShiftConfig,
} from '../types/game';

export const ASSETS = {
  heroBanner: '/src/assets/images/kiosk_hero_banner_1797521016363.jpg',
  arepaReina: '/src/assets/images/dish_arepa_reina_1797521014829.jpg',
  empanadaCriolla: '/src/assets/images/dish_empanada_criolla_1797521015713.jpg',
  cachapaQueso: '/src/assets/images/dish_cachapa_queso_1797521015247.jpg',
  customerValeria: '/src/assets/images/customer_valeria_1797521016132.jpg',
  customerCarlos: '/src/assets/images/customer_carlos_1797521016062.jpg',
};

export const FILLINGS: Record<FillingId, FillingDef> = {
  pollo_aguacate: {
    id: 'pollo_aguacate',
    name: 'Pollo con Aguacate',
    shortName: 'Reina',
    color: '#65A30D',
    accentColor: '#ECFCCB',
    forBases: ['arepa'],
  },
  carne_mechada: {
    id: 'carne_mechada',
    name: 'Carne Mechada',
    shortName: 'Mechada',
    color: '#B45309',
    accentColor: '#FEF3C7',
    forBases: ['arepa', 'empanada'],
  },
  caraotas: {
    id: 'caraotas',
    name: 'Caraotas Negras',
    shortName: 'Caraotas',
    color: '#3F3F46',
    accentColor: '#E4E4E7',
    forBases: ['arepa', 'empanada'],
  },
  queso_blanco: {
    id: 'queso_blanco',
    name: 'Queso Blanco Rallado',
    shortName: 'Q. Blanco',
    color: '#E7E5E4',
    accentColor: '#FAFAF9',
    forBases: ['arepa', 'empanada'],
  },
  queso_amarillo: {
    id: 'queso_amarillo',
    name: 'Queso Amarillo',
    shortName: 'Q. Amarillo',
    color: '#EAB308',
    accentColor: '#FEF9C3',
    forBases: ['arepa'],
  },
  tajadas: {
    id: 'tajadas',
    name: 'Tajadas de Plátano',
    shortName: 'Tajadas',
    color: '#D97706',
    accentColor: '#FFEDD5',
    forBases: ['arepa', 'empanada'],
  },
  queso_mano: {
    id: 'queso_mano',
    name: 'Queso de Mano',
    shortName: 'Q. de Mano',
    color: '#F5F5F4',
    accentColor: '#FFFFFF',
    forBases: ['cachapa'],
  },
};

export const SAUCES: Record<SauceId, SauceDef> = {
  guasacaca: {
    id: 'guasacaca',
    name: 'Guasacaca',
    shortName: 'Guasacaca',
    color: '#22C55E',
  },
  ajo: {
    id: 'ajo',
    name: 'Salsa de Ajo',
    shortName: 'S. de Ajo',
    color: '#FDE68A',
  },
  picante: {
    id: 'picante',
    name: 'Picante Criollo',
    shortName: 'Picante',
    color: '#EF4444',
  },
};

export const DRINKS: Record<DrinkId, DrinkDef> = {
  papelon: {
    id: 'papelon',
    name: 'Papelón con Limón',
    shortName: 'Papelón',
    color: '#B45309',
  },
  chicha: {
    id: 'chicha',
    name: 'Chicha Criolla',
    shortName: 'Chicha',
    color: '#F5F5F4',
  },
  malta: {
    id: 'malta',
    name: 'Malta Fría',
    shortName: 'Malta',
    color: '#451A03',
  },
};

export const RECIPES: RecipeDefinition[] = [
  {
    id: 'arepa_reina',
    name: 'Arepa Reina Pepiada',
    subtitle: 'Clásica de Caracas',
    base: 'arepa',
    requiredFillings: ['pollo_aguacate'],
    price: 18,
    unlockedDay: 1,
    imagePath: ASSETS.arepaReina,
    description: 'Arepa asada en budare rellena con pollo mechado cremoso y aguacate.',
  },
  {
    id: 'arepa_domino',
    name: 'Arepa Dominó',
    subtitle: 'Blanco y negro criollo',
    base: 'arepa',
    requiredFillings: ['caraotas', 'queso_blanco'],
    price: 16,
    unlockedDay: 1,
    description: 'Arepa asada con caraotas negras aliñadas y queso blanco rallado.',
  },
  {
    id: 'arepa_pelua',
    name: 'Arepa Pelúa',
    subtitle: 'Tradición de arepera',
    base: 'arepa',
    requiredFillings: ['carne_mechada', 'queso_amarillo'],
    price: 19,
    unlockedDay: 1,
    description: 'Arepa asada con carne mechada jugosa y hebras de queso amarillo.',
  },
  {
    id: 'empanada_queso',
    name: 'Empanada de Queso',
    subtitle: 'Crujiente de maíz',
    base: 'empanada',
    requiredFillings: ['queso_blanco'],
    price: 15,
    unlockedDay: 1,
    imagePath: ASSETS.empanadaCriolla,
    description: 'Disco de masa rellena con queso blanco rallado, doblada y frita en caldero.',
  },
  {
    id: 'empanada_mechada',
    name: 'Empanada de Mechada',
    subtitle: 'Sabrosa y doradita',
    base: 'empanada',
    requiredFillings: ['carne_mechada'],
    price: 18,
    unlockedDay: 2,
    imagePath: ASSETS.empanadaCriolla,
    description: 'Empanada frita rellena con carne mechada sazonada al estilo criollo.',
  },
  {
    id: 'tequenos',
    name: 'Ración de Tequeños',
    subtitle: '4 unidades doradas',
    base: 'tequenos',
    requiredFillings: [],
    price: 16,
    unlockedDay: 2,
    description: 'Bastones de queso blanco envueltos en masa crujiente, fritos directo en caldero.',
  },
  {
    id: 'cachapa_queso',
    name: 'Cachapa con Queso de Mano',
    subtitle: 'Maíz tierno dulce',
    base: 'cachapa',
    requiredFillings: ['queso_mano'],
    price: 22,
    unlockedDay: 2,
    imagePath: ASSETS.cachapaQueso,
    description: 'Tortilla dulce de jojoto hecha en el budare y doblada con queso de mano.',
  },
  {
    id: 'arepa_pabellon',
    name: 'Arepa Pabellón',
    subtitle: 'El plato nacional',
    base: 'arepa',
    requiredFillings: ['carne_mechada', 'caraotas', 'tajadas', 'queso_blanco'],
    price: 25,
    unlockedDay: 3,
    description: 'Arepa completa con carne mechada, caraotas, tajadas maduras y queso blanco.',
  },
  {
    id: 'empanada_pabellon',
    name: 'Empanada de Pabellón',
    subtitle: 'Reina de la fritanga',
    base: 'empanada',
    requiredFillings: ['carne_mechada', 'caraotas', 'tajadas'],
    price: 24,
    unlockedDay: 3,
    imagePath: ASSETS.empanadaCriolla,
    description: 'Empanada armada con carne mechada, caraotas y tajadas antes de freír.',
  },
];

export const CUSTOMERS: CustomerProfile[] = [
  {
    id: 'valeria',
    name: 'Valeria',
    region: 'Chacao',
    avatarPath: ASSETS.customerValeria,
    avatarVariant: 'valeria',
    greetings: [
      '¡Hola! Con hambre de desayuno criollo.',
      '¡Qué rico huele ese budare! Dame esto porfa.',
      '¡Buenas! Para llevar rapidito que voy tarde.',
    ],
  },
  {
    id: 'carlos',
    name: 'Carlos',
    region: 'Sabana Grande',
    avatarPath: ASSETS.customerCarlos,
    avatarVariant: 'carlos',
    greetings: [
      '¡Épale mi pana! Provoca algo bien resuelto.',
      '¡Buen provecho! Ponle cariño a ese pedido.',
      '¡Al fin llegué al kiosko! Mira lo que quiero.',
    ],
  },
  {
    id: 'carmen',
    name: 'Doña Carmen',
    region: 'El Hatillo',
    avatarVariant: 'carmen',
    greetings: [
      'Mi amor, prepárame esto bien doradito.',
      'Buenas tardes, hijo. Que quede en su punto.',
      '¡Qué bendición este puesto! Quiero pedir esto.',
    ],
  },
  {
    id: 'luis',
    name: 'Luis',
    region: 'Maracaibo',
    avatarVariant: 'luis',
    greetings: [
      '¡Qué molleja, qué aroma! Mándame esto pues.',
      '¡Habla claro! Hoy vengo con filo parejo.',
      '¡Pana! Hazme ese favor ahí con buen queso.',
    ],
  },
  {
    id: 'sofia',
    name: 'Sofía',
    region: 'Valencia',
    avatarVariant: 'sofia',
    greetings: [
      '¡Hola! Me recomendaron tus empanadas.',
      '¡Qué buena pinta tiene todo hoy!',
      'Por favor, me preparas este combo.',
    ],
  },
  {
    id: 'ramon',
    name: 'Don Ramón',
    region: 'Mérida',
    avatarVariant: 'ramon',
    greetings: [
      'Con calma pero seguro, maestro del budare.',
      '¡Saludos! Algo calientito para agarrar energía.',
      'Deme un gustico criollo de los suyos.',
    ],
  },
];

export const SHIFTS: ShiftConfig[] = [
  {
    day: 1,
    title: 'Mañana en Chacao',
    location: 'Esquina de la Plaza',
    durationSec: 105,
    targetMoney: 90,
    maxConcurrentOrders: 3,
    spawnIntervalSec: 10,
    patienceSec: 48,
    description: 'Desayuno tranquilo: arepas Reina, Pelúa, Dominó y empanadas de queso.',
  },
  {
    day: 2,
    title: 'Mediodía en Sabana Grande',
    location: 'Bulevar Criollo',
    durationSec: 120,
    targetMoney: 155,
    maxConcurrentOrders: 3,
    spawnIntervalSec: 8.5,
    patienceSec: 42,
    description: 'Se suman cachapas con queso de mano, tequeños, empanadas de mechada y salsas.',
  },
  {
    day: 3,
    title: 'Hora Pico en Las Mercedes',
    location: 'Feria Nocturna',
    durationSec: 135,
    targetMoney: 225,
    maxConcurrentOrders: 4,
    spawnIntervalSec: 7.5,
    patienceSec: 38,
    description: 'Llegan la arepa y empanada Pabellón con pedidos completos y bebidas frías.',
  },
];

export function getShiftConfig(day: number): ShiftConfig {
  const existing = SHIFTS.find((s) => s.day === day);
  if (existing) return existing;
  return {
    day,
    title: `Jornada Nocturna #${day}`,
    location: 'Plaza Bolívar',
    durationSec: 135,
    targetMoney: 225 + (day - 3) * 50,
    maxConcurrentOrders: 4,
    spawnIntervalSec: Math.max(5.5, 7.5 - (day - 3) * 0.4),
    patienceSec: Math.max(30, 38 - (day - 3) * 1.5),
    description: 'Ritmo intenso de calle con todo el menú criollo habilitado.',
  };
}

export function normalizeSetMatch<T extends string>(actual: T[], expected: T[]): boolean {
  if (actual.length !== expected.length) return false;
  const sortedActual = [...actual].sort();
  const sortedExpected = [...expected].sort();
  return sortedActual.every((val, idx) => val === sortedExpected[idx]);
}
