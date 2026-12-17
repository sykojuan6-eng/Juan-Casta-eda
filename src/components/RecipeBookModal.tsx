import React, { useState } from 'react';
import { X, Flame, Utensils } from 'lucide-react';
import { DRINKS, FILLINGS, RECIPES, SAUCES } from '../data/recipes';
import { DishBaseVisual } from './FoodIllustrations';

interface RecipeBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDay?: number;
}

export const RecipeBookModal: React.FC<RecipeBookModalProps> = ({
  isOpen,
  onClose,
  currentDay = 3,
}) => {
  const [filterBase, setFilterBase] = useState<'all' | 'arepa' | 'empanada' | 'otros'>('all');

  if (!isOpen) return null;

  const filtered = RECIPES.filter((r) => {
    if (filterBase === 'all') return true;
    if (filterBase === 'otros') return r.base === 'cachapa' || r.base === 'tequenos';
    return r.base === filterBase;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recetario-title"
    >
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-2xl bg-[#261812] border border-amber-200/15 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-200/10 bg-[#1F130E]">
          <div>
            <h2 id="recetario-title" className="text-xl font-bold text-[#FAF4EC]">
              Recetario Criollo del Kiosko
            </h2>
            <p className="text-sm text-[#D6C5B3]">
              Consulta las preparaciones auténticas para el budare y el caldero
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#D6C5B3] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Cerrar recetario"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-3 border-b border-amber-200/10 bg-[#22150F]">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#170E0A]">
            {[
              { id: 'all', label: 'Todo el Menú' },
              { id: 'arepa', label: 'Arepas' },
              { id: 'empanada', label: 'Empanadas' },
              { id: 'otros', label: 'Cachapas y Tequeños' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterBase(tab.id as typeof filterBase)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterBase === tab.id
                    ? 'bg-amber-500 text-[#1C120D]'
                    : 'text-[#D6C5B3] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="text-xs text-[#C7B39E] flex items-center gap-3">
            <span>Arepas y Cachapas: Budare</span>
            <span aria-hidden="true">·</span>
            <span>Empanadas y Tequeños: Caldero</span>
          </div>
        </div>

        {/* Recipe List */}
        <div className="overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((recipe) => {
            const stationLabel =
              recipe.base === 'arepa' || recipe.base === 'cachapa'
                ? 'Cocinar en Budare → Rellenar en Bandeja'
                : recipe.base === 'empanada'
                  ? 'Rellenar en Mesón → Freír en Caldero'
                  : 'Freír directo en Caldero';

            const unlocked = recipe.unlockedDay <= currentDay;

            return (
              <div
                key={recipe.id}
                className={`flex gap-4 p-4 rounded-xl border transition-colors ${
                  unlocked
                    ? 'bg-[#2E1E16] border-amber-200/12'
                    : 'bg-[#20140F] border-amber-200/5 opacity-75'
                }`}
              >
                <div className="w-20 h-20 rounded-xl bg-[#1A100B] border border-amber-200/10 flex items-center justify-center shrink-0 overflow-hidden">
                  {recipe.imagePath ? (
                    <img
                      src={recipe.imagePath}
                      alt={recipe.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <DishBaseVisual
                      base={recipe.base}
                      fillings={recipe.requiredFillings}
                      size="md"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-base font-bold text-[#FAF4EC] truncate">
                      {recipe.name}
                    </h3>
                    <span className="font-mono-num text-sm font-bold text-amber-400 shrink-0">
                      ${recipe.price}
                    </span>
                  </div>

                  <div className="text-xs text-[#C7B39E] mt-0.5 flex items-center gap-2">
                    <span>{recipe.subtitle}</span>
                    <span aria-hidden="true">·</span>
                    <span>{unlocked ? `Día ${recipe.unlockedDay}+` : `Se abre en Día ${recipe.unlockedDay}`}</span>
                  </div>

                  <p className="text-xs text-[#E7D8C9] mt-2 leading-relaxed">
                    {recipe.description}
                  </p>

                  <div className="mt-2.5 pt-2 border-t border-amber-200/10 flex flex-col gap-1">
                    <div className="text-xs text-amber-300/90 flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 shrink-0" />
                      <span>{stationLabel}</span>
                    </div>
                    <div className="text-xs text-[#D6C5B3] flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5 shrink-0 text-[#A89480]" />
                      <span>
                        {recipe.requiredFillings.length > 0
                          ? recipe.requiredFillings.map((f) => FILLINGS[f].name).join(' + ')
                          : 'Sin relleno adicional (solo masa y queso interno)'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer note on salsas and drinks */}
        <div className="px-6 py-3 border-t border-amber-200/10 bg-[#1F130E] flex flex-wrap items-center justify-between gap-3 text-xs text-[#C7B39E]">
          <div>
            Salsas disponibles: {Object.values(SAUCES).map((s) => s.name).join(' · ')}
          </div>
          <div>
            Bebidas frías: {Object.values(DRINKS).map((d) => d.name).join(' · ')}
          </div>
        </div>
      </div>
    </div>
  );
};
