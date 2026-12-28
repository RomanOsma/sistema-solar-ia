/**
 * Interfaz de usuario educativa para niños de 7-12 años
 * 
 * Muestra:
 * - Panel educativo con información del cuerpo celeste seleccionado
 * - Controles de tiempo (pausa, velocidad)
 * - Botones para mostrar/ocultar elementos (órbitas, etiquetas, cinturones)
 * - Sistema de misiones espaciales interactivas
 */

import React, { useState } from 'react';
import { SolarSystemData, CelestialBody, EducationalCardData } from '../../types/astronomy';
import { getBodyById } from '../../data/solarSystemData';

// ============================================================================
// PROPS
// ============================================================================

export interface KidsSpaceHUDProps {
  solarSystemData: SolarSystemData;
  selectedBodyId: string | null;
  onBodySelect: (id: string | null) => void;
  showOrbits: boolean;
  onToggleOrbits: () => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  showAsteroidBelt: boolean;
  onToggleAsteroidBelt: () => void;
  timeSpeedMultiplier: number;
  onTimeSpeedChange: (speed: number) => void;
}

// ============================================================================
// RECURSOS VISUALES EDUCATIVOS GENERADOS EN LOCAL (ImagenVideo / ComfyUI)
// ============================================================================

const BODY_MEDIA: Record<string, { src: string; alt: string; caption: string }> = {
  saturn: {
    src: '/media/saturno-prueba.png',
    alt: 'Saturno y sus anillos dorados vistos desde su luna helada Encélado',
    caption: 'Postal espacial: Saturno visto desde la superficie helada de Encélado',
  },
};

// ============================================================================
// COMPONENTE PRINCIPAL: HUD INFANTIL
// ============================================================================

const KidsSpaceHUD: React.FC<KidsSpaceHUDProps> = ({
  selectedBodyId,
  onBodySelect,
  showOrbits,
  onToggleOrbits,
  showLabels,
  onToggleLabels,
  showAsteroidBelt,
  onToggleAsteroidBelt,
  timeSpeedMultiplier,
  onTimeSpeedChange,
}) => {
  // Estado para el panel educativo desplegable
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  
  // Obtener datos del cuerpo seleccionado
  const selectedBody = selectedBodyId ? getBodyById(selectedBodyId) : null;
  const bodyMedia = selectedBody ? BODY_MEDIA[selectedBody.id] : undefined;
  
  // Generar tarjeta educativa si hay un cuerpo seleccionado
  const educationalCard: EducationalCardData | null = selectedBody
    ? generateEducationalCard(selectedBody)
    : null;
  
  return (
    <div className="fixed inset-0 pointer-events-none">
      {/* Panel de controles superior */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-auto">
        {/* Controles de tiempo */}
        <div className="bg-blue-900 bg-opacity-80 rounded-lg p-4 text-white">
          <h3 className="text-sm font-bold mb-2">⏰ Control de Tiempo</h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onTimeSpeedChange(0)}
              className={`px-3 py-1 rounded ${timeSpeedMultiplier === 0 ? 'bg-red-600' : 'bg-gray-600'}`}
            >
              ⏸️ Pausa
            </button>
            <button
              onClick={() => onTimeSpeedChange(1)}
              className={`px-3 py-1 rounded ${timeSpeedMultiplier === 1 ? 'bg-green-600' : 'bg-gray-600'}`}
            >
              ▶️ Normal
            </button>
            <button
              onClick={() => onTimeSpeedChange(10)}
              className={`px-3 py-1 rounded ${timeSpeedMultiplier === 10 ? 'bg-yellow-600' : 'bg-gray-600'}`}
            >
              ⏩ Rápido
            </button>
          </div>
        </div>
        
        {/* Controles de visualización */}
        <div className="bg-purple-900 bg-opacity-80 rounded-lg p-4 text-white">
          <h3 className="text-sm font-bold mb-2">👁️ Visualización</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={onToggleOrbits}
              className={`px-3 py-1 rounded text-xs ${showOrbits ? 'bg-green-600' : 'bg-gray-600'}`}
            >
              {showOrbits ? '🟢 Órbitas' : '⚫ Órbitas'}
            </button>
            <button
              onClick={onToggleLabels}
              className={`px-3 py-1 rounded text-xs ${showLabels ? 'bg-green-600' : 'bg-gray-600'}`}
            >
              {showLabels ? '🏷️ Etiquetas' : '⚫ Etiquetas'}
            </button>
            <button
              onClick={onToggleAsteroidBelt}
              className={`px-3 py-1 rounded text-xs ${showAsteroidBelt ? 'bg-green-600' : 'bg-gray-600'}`}
            >
              {showAsteroidBelt ? '🪨 Cinturones' : '⚫ Cinturones'}
            </button>
          </div>
        </div>
      </div>
      
      {/* Panel educativo lateral (desplegable) */}
      {selectedBody && educationalCard && (
        <div className="absolute right-4 top-20 w-80 bg-indigo-900 bg-opacity-90 rounded-lg p-6 text-white pointer-events-auto">
          {/* Cabecera del panel */}
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">{selectedBody.displayName}</h2>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsPanelOpen(!isPanelOpen)}
                className="text-white hover:text-yellow-300"
                aria-label={isPanelOpen ? 'Contraer información' : 'Desplegar información'}
              >
                {isPanelOpen ? '▼' : '▶'}
              </button>
              <button
                onClick={() => {
                  setIsPanelOpen(false);
                  onBodySelect(null);
                }}
                className="text-gray-300 hover:text-white text-sm px-1"
                aria-label="Cerrar ficha"
              >
                ✕
              </button>
            </div>
          </div>
          
          {/* Insignia de categoría */}
          <div className="mb-4">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-blue-600">
              {educationalCard.categoryBadge.icon} {selectedBody.category}
            </span>
          </div>

          {/* Postal espacial generada con ImagenVideo */}
          {bodyMedia && (
            <figure className="mb-4 rounded-lg overflow-hidden border border-indigo-400/40 bg-black/40 shadow-md">
              <img
                src={bodyMedia.src}
                alt={bodyMedia.alt}
                className="w-full h-44 object-cover"
              />
              <figcaption className="px-2.5 py-1.5 text-[11px] text-indigo-100">
                {bodyMedia.caption}
              </figcaption>
            </figure>
          )}
          
          {/* Contenido desplegable */}
          {isPanelOpen && (
            <div className="space-y-4">
              {/* Comparaciones visuales */}
              <div>
                <h3 className="text-sm font-bold text-yellow-300 mb-2">🔍 Comparaciones</h3>
                <ul className="text-xs space-y-1">
                  {educationalCard.visualComparisons.map((comp, index) => (
                    <li key={index} className="flex items-start">
                      <span className="mr-2">{comp.emoji}</span>
                      <span>{comp.description}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* Datos clave */}
              <div>
                <h3 className="text-sm font-bold text-yellow-300 mb-2">📊 Datos Clave</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {educationalCard.keyStats.diameterKm && (
                    <div>
                      <span className="text-gray-300">Diámetro:</span>{' '}
                      <span className="font-mono">{educationalCard.keyStats.diameterKm.toLocaleString()} km</span>
                    </div>
                  )}
                  {educationalCard.keyStats.distanceFromSunAU && (
                    <div>
                      <span className="text-gray-300">Distancia al Sol:</span>{' '}
                      <span className="font-mono">{educationalCard.keyStats.distanceFromSunAU} UA</span>
                    </div>
                  )}
                  {educationalCard.keyStats.temperatureAvgCelsius !== undefined && (
                    <div>
                      <span className="text-gray-300">Temperatura media:</span>{' '}
                      <span className="font-mono">{educationalCard.keyStats.temperatureAvgCelsius}°C</span>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Curiosidad "¿Sabías qué?" */}
              <div className="bg-blue-800 bg-opacity-50 rounded p-3">
                <h3 className="text-sm font-bold text-yellow-300 mb-1">
                  🤔 {educationalCard.didYouKnowSection.question}
                </h3>
                <p className="text-xs">{educationalCard.didYouKnowSection.answer}</p>
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Botón para abrir/cerrar panel educativo */}
      {selectedBody && (
        <button
          onClick={() => setIsPanelOpen(!isPanelOpen)}
          className="absolute bottom-4 right-4 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-full shadow-lg pointer-events-auto"
        >
          {isPanelOpen ? '❌ Cerrar Panel' : '📚 Ver Información'}
        </button>
      )}
      
      {/* Mensaje de bienvenida si no hay cuerpo seleccionado */}
      {!selectedBody && (
        <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white p-4 rounded-lg pointer-events-auto flex flex-wrap items-center gap-3">
          <p className="text-sm">
            👆 Haz clic en cualquier cuerpo celeste para aprender sobre él
          </p>
          <button
            onClick={() => {
              onBodySelect('saturn');
              setIsPanelOpen(true);
            }}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-full transition-colors"
          >
            🪐 Explorar Saturno
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// FUNCIÓN PARA GENERAR TARJETA EDUCATIVA DESDE DATOS DEL CUERPO
// ============================================================================

function generateEducationalCard(body: CelestialBody): EducationalCardData {
  // Generar comparaciones visuales basadas en el tipo de cuerpo
  const visualComparisons = generateVisualComparisons(body);
  
  // Generar pregunta y respuesta para la curiosidad
  const didYouKnowSection = {
    question: '¿Sabías qué...?',
    answer: body.educationalInfo.didYouKnow,
  };
  
  return {
    categoryBadge: {
      type: body.category,
      icon: getCategoryIcon(body.category),
      colorTheme: body.baseColorHex,
    },
    visualComparisons,
    keyStats: {
      diameterKm: body.diameterKm,
      distanceFromSunAU: body.distanceFromSunAU,
      temperatureAvgCelsius: body.temperatureAvgCelsius,
      dayDurationHours: body.dayDurationHours,
      yearDurationDays: body.yearDurationDays,
    },
    didYouKnowSection,
  };
}

// ============================================================================
// HELPERS PARA GENERAR COMPARACIONES VISUALES
// ============================================================================

function generateVisualComparisons(body: CelestialBody): Array<{ description: string; emoji: string }> {
  const comparisons: Array<{ description: string; emoji: string }> = [];
  
  // Comparaciones específicas por tipo de cuerpo
  switch (body.category) {
    case 'Sol':
      comparisons.push({
        description: 'El Sol es una estrella media que contiene el 99.86% de la masa del sistema solar',
        emoji: '☀️',
      });
      break;
      
    case 'PlanetaRocoso':
      comparisons.push({
        description: `${body.displayName} tiene una superficie rocosa con cráteres como la Luna`,
        emoji: '🪨',
      });
      break;
      
    case 'GiganteGasoso':
      comparisons.push({
        description: `${body.displayName} es tan grande que cabrían más de 1,300 Tierras dentro`,
        emoji: '🌀',
      });
      break;
      
    case 'GiganteHielo':
      comparisons.push({
        description: `${body.displayName} está compuesto principalmente de hielos y gases helados`,
        emoji: '❄️',
      });
      break;
      
    case 'PlanetaEnano':
      comparisons.push({
        description: `${body.displayName} es más pequeño que la Luna pero más grande que muchos asteroides`,
        emoji: '🌍',
      });
      break;
      
    case 'SatéliteNatural':
      comparisons.push({
        description: `${body.displayName} orbita alrededor de su planeta principal`,
        emoji: '🌙',
      });
      break;
      
    case 'Cometa':
      comparisons.push({
        description: `${body.displayName} tiene una cola brillante cuando se acerca al Sol`,
        emoji: '☄️',
      });
      break;
  }
  
  return comparisons;
}

function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    'Sol': '☀️',
    'PlanetaRocoso': '🪨',
    'GiganteGasoso': '🌀',
    'GiganteHielo': '❄️',
    'PlanetaEnano': '🌍',
    'SatéliteNatural': '🌙',
    'Cometa': '☄️',
  };
  
  return icons[category] ?? '🌌';
}

export default KidsSpaceHUD;