import React, { useState } from 'react';
import { BookOpen, Flame, Play, Volume2, VolumeX } from 'lucide-react';
import { ASSETS } from '../data/recipes';
import { GameMode, PlayerProgress } from '../types/game';

interface TitleScreenProps {
  progress: PlayerProgress;
  selectedMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  onStartGame: (mode: GameMode) => void;
  onOpenRecipes: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  progress,
  selectedMode,
  onSelectMode,
  onStartGame,
  onOpenRecipes,
  muted,
  onToggleMute,
}) => {
  const [heroError, setHeroError] = useState(false);

  const featuredDishes = [
    {
      name: 'Arepa Reina Pepiada',
      meta: 'Budare · Pollo con Aguacate',
      price: '$18',
      image: ASSETS.arepaReina,
      desc: 'Asada hasta el punto dorado en el budare y rellena al momento con pollo mechado y aguacate cremoso.',
    },
    {
      name: 'Empanada de Maíz',
      meta: 'Caldero · Armado previo',
      price: '$15 – $24',
      image: ASSETS.empanadaCriolla,
      desc: 'Rellena el disco con queso blanco, carne mechada o pabellón, dóblalo y fríelo en aceite burbujeante.',
    },
    {
      name: 'Cachapa con Queso de Mano',
      meta: 'Budare · Maíz tierno',
      price: '$22',
      image: ASSETS.cachapaQueso,
      desc: 'Mezcla dulce de jojoto dorada en plancha, doblada con queso de mano fresco y toque de mantequilla.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#1C120D] text-[#FAF4EC] flex flex-col">
      {/* 3-Zone Top Navigation Bar */}
      <header className="w-full border-b border-amber-200/10 bg-[#180F0B]">
        <div className="max-w-[1280px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#inicio"
            className="font-display text-xl font-extrabold tracking-tight text-[#FAF4EC] whitespace-nowrap shrink-0"
          >
            El Kiosko D&apos; Arepas
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#D6C5B3]">
            <a
              href="#especialidades"
              className="hover:text-amber-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Especialidades
            </a>
            <a
              href="#como-jugar"
              className="hover:text-amber-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Cómo Jugar
            </a>
            <button
              type="button"
              onClick={onOpenRecipes}
              className="hover:text-amber-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Recetario
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
              aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{muted ? 'Sin Sonido' : 'Sonido'}</span>
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onStartGame(selectedMode)}
              className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#1C120D] font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Jugar Ahora
            </button>
          </div>
        </div>
      </header>

      <main id="inicio" className="flex-1">
        {/* Hero Section: Balanced 2-Column Split */}
        <section className="max-w-[1280px] mx-auto px-6 pt-10 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p className="text-sm font-semibold text-amber-400 mb-3">
                  Cocina Callejera Venezolana
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#FAF4EC] leading-[1.08] text-balance">
                  Prende el budare y atiende la barra criolla
                </h1>
                <p className="mt-4 text-base text-[#D6C5B3] leading-relaxed max-w-xl">
                  Asa arepas y cachapas al punto exacto, arma empanadas rellenas antes de freír en el caldero, dora tequeños y despacha cada pedido con guasacaca y papelón bien frío.
                </p>

                {/* Mode Switcher */}
                <div className="mt-7">
                  <p className="text-xs font-semibold text-[#C7B39E] mb-2">
                    Modalidad de turno
                  </p>
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#271912] border border-amber-200/10">
                    <button
                      type="button"
                      onClick={() => onSelectMode('CAMPAIGN')}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedMode === 'CAMPAIGN'
                          ? 'bg-amber-500 text-[#1C120D]'
                          : 'text-[#D6C5B3] hover:text-white'
                      }`}
                    >
                      Por Jornadas
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectMode('ENDLESS')}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedMode === 'ENDLESS'
                          ? 'bg-amber-500 text-[#1C120D]'
                          : 'text-[#D6C5B3] hover:text-white'
                      }`}
                    >
                      Modo Libre
                    </button>
                  </div>
                  <p className="mt-2.5 text-xs text-[#B5A08B]">
                    {selectedMode === 'CAMPAIGN'
                      ? 'Supera metas por día desde Chacao hasta Las Mercedes desbloqueando todo el menú.'
                      : 'Todo el menú disponible desde el inicio. Aguanta el ritmo hasta que se acabe la paciencia.'}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onStartGame(selectedMode)}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1C120D] font-bold text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Abrir el Kiosko</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenRecipes}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#2A1C15] hover:bg-[#36241B] text-[#FAF4EC] border border-amber-200/15 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <span>Ver Recetario</span>
                </button>
              </div>
            </div>

            {/* Hero Image Container */}
            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-amber-200/15 bg-[#2A1B14] relative">
                {!heroError ? (
                  <img
                    src={ASSETS.heroBanner}
                    alt="Kiosko callejero venezolano con budare y arepas doradas al atardecer"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#3B2314] to-[#1C120D]">
                    <Flame className="w-12 h-12 text-amber-400 mb-3" />
                    <span className="font-display text-xl font-bold text-[#FAF4EC]">
                      El Kiosko D&apos; Arepas
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4-Column Persisted Score Strip */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-b border-amber-200/10 py-5">
            <div>
              <div className="text-xs text-[#C7B39E]">Mejor Puntaje (Jornada)</div>
              <div className="font-mono-num text-2xl font-bold text-[#FAF4EC] mt-1">
                ${progress.highScore}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#C7B39E]">Récord Modo Libre</div>
              <div className="font-mono-num text-2xl font-bold text-amber-400 mt-1">
                ${progress.endlessBestScore}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#C7B39E]">Jornada Máxima</div>
              <div className="font-mono-num text-2xl font-bold text-[#FAF4EC] mt-1">
                Día {progress.bestDay}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#C7B39E]">Platos Despachados</div>
              <div className="font-mono-num text-2xl font-bold text-[#FAF4EC] mt-1">
                {progress.totalDishesServed}
              </div>
            </div>
          </div>
        </section>

        {/* Featured Dishes Showcase */}
        <section id="especialidades" className="max-w-[1280px] mx-auto px-6 py-10">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF4EC]">
                Especialidades de la Barra
              </h2>
              <p className="text-sm text-[#C7B39E] mt-1">
                9 preparaciones criollas entre arepas, empanadas, cachapas y tequeños
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenRecipes}
              className="text-sm font-semibold text-amber-400 hover:text-amber-300 hover:underline underline-offset-4 cursor-pointer"
            >
              Explorar las 9 recetas
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredDishes.map((dish) => (
              <article
                key={dish.name}
                className="rounded-2xl bg-[#271912] border border-amber-200/12 overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#1A100B] overflow-hidden">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs text-amber-300/90 flex items-center gap-2">
                    <span>{dish.meta}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num font-bold">{dish.price}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#FAF4EC] mt-1.5">
                    {dish.name}
                  </h3>
                  <p className="text-sm text-[#D6C5B3] mt-2 leading-relaxed">
                    {dish.desc}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* How to Play Section */}
        <section id="como-jugar" className="max-w-[1280px] mx-auto px-6 pt-4 pb-14">
          <div className="rounded-2xl bg-[#231610] border border-amber-200/10 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#FAF4EC]">
              Cómo funciona la cocina
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <div>
                <div className="font-mono-num text-sm font-bold text-amber-400">
                  01. Prepara la masa y el fuego
                </div>
                <p className="text-sm text-[#D6C5B3] mt-2 leading-relaxed">
                  Envía arepas y cachapas directo al budare. Para empanadas, coloca primero el relleno en el disco de maíz, dóblala y mándala al caldero.
                </p>
              </div>
              <div>
                <div className="font-mono-num text-sm font-bold text-amber-400">
                  02. Saca en el Punto Criollo
                </div>
                <p className="text-sm text-[#D6C5B3] mt-2 leading-relaxed">
                  Retira cada pieza cuando la barra llegue a la franja dorada para ganar propina extra. Si se pasa de tiempo, se quema y toca botarla.
                </p>
              </div>
              <div>
                <div className="font-mono-num text-sm font-bold text-amber-400">
                  03. Rellena, sazona y despacha
                </div>
                <p className="text-sm text-[#D6C5B3] mt-2 leading-relaxed">
                  Abre tu arepa o cachapa en la bandeja, agrega los rellenos pedidos, añade guasacaca o salsa de ajo, sirve el papelón o chicha y entrega al cliente.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-amber-200/10 bg-[#180F0B] py-5 px-6">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#A89480]">
          <span>El Kiosko D&apos; Arepas — Sazón Callejero Venezolano</span>
          <span>Progreso guardado localmente en este navegador</span>
        </div>
      </footer>
    </div>
  );
};
