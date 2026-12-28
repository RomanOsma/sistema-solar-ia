/**
 * Punto de entrada principal del Sistema Solar 3D Interactivo
 * 
 * Gestiona:
 * - Estado global de la aplicación (cuerpo seleccionado, controles de tiempo, visualización)
 * - Renderizado de la escena 3D y el HUD educativo infantil
 * - Actualización del tiempo simulado
 */

import React, { useState, useEffect, useCallback } from 'react';
import SolarSystemScene from './components/3d/SolarSystemScene';
import KidsSpaceHUD from './components/ui/KidsSpaceHUD';
import { solarSystemData } from './data/solarSystemData';
import { SolarSystemConfig } from './types/astronomy';

// ============================================================================
// CONFIGURACIÓN INICIAL DEL SISTEMA SOLAR
// ============================================================================

const initialConfig: SolarSystemConfig = {
  scaleMode: 'didactic', // Modo didáctico por defecto (escalas visibles)
  timeSpeedMultiplier: 1, // Velocidad normal (1 día simulado = 1 segundo real)
  simulatedDate: new Date(), // Fecha actual como punto de partida
  showOrbits: true, // Mostrar órbitas por defecto
  showLabels: false, // No mostrar etiquetas por defecto
  showAsteroidBelt: true, // Mostrar cinturones por defecto
  showDwarfPlanetsAndMoons: true, // Mostrar planetas enanos y lunas por defecto
};

// ============================================================================
// COMPONENTE PRINCIPAL: APP
// ============================================================================

const App: React.FC = () => {
  // Estado global de la aplicación
  const [config, setConfig] = useState<SolarSystemConfig>(initialConfig);
  const [selectedBodyId, setSelectedBodyId] = useState<string | null>(null);
  const [time, setTime] = useState<number>(0); // Tiempo simulado en días desde la referencia
  
  // Actualizar el tiempo simulado según la velocidad configurada
  useEffect(() => {
    if (config.timeSpeedMultiplier === 0) return; // Pausa
    
    const interval = setInterval(() => {
      setTime((prevTime) => prevTime + config.timeSpeedMultiplier * 0.1); // Avanzar 0.1 días por tick
    }, 100); // Actualizar cada 100ms
    
    return () => clearInterval(interval);
  }, [config.timeSpeedMultiplier]);
  
  // Callback para cambiar el cuerpo seleccionado
  const handleBodySelect = useCallback((id: string | null) => {
    setSelectedBodyId(id);
  }, []);
  
  // Callbacks para los controles de visualización
  const handleToggleOrbits = useCallback(() => {
    setConfig((prev) => ({ ...prev, showOrbits: !prev.showOrbits }));
  }, []);
  
  const handleToggleLabels = useCallback(() => {
    setConfig((prev) => ({ ...prev, showLabels: !prev.showLabels }));
  }, []);
  
  const handleToggleAsteroidBelt = useCallback(() => {
    setConfig((prev) => ({ ...prev, showAsteroidBelt: !prev.showAsteroidBelt }));
  }, []);
  
  const handleTimeSpeedChange = useCallback((speed: number) => {
    setConfig((prev) => ({ ...prev, timeSpeedMultiplier: speed }));
  }, []);
  
  return (
    <div className="w-full h-screen bg-black relative overflow-hidden">
      {/* Escena 3D del sistema solar */}
      <SolarSystemScene
        solarSystemData={solarSystemData}
        config={config}
        showOrbits={config.showOrbits}
        showAsteroidBelt={config.showAsteroidBelt}
        showDwarfPlanetsAndMoons={config.showDwarfPlanetsAndMoons}
        time={time}
      />
      
      {/* HUD educativo infantil */}
      <KidsSpaceHUD
        solarSystemData={solarSystemData}
        selectedBodyId={selectedBodyId}
        onBodySelect={handleBodySelect}
        showOrbits={config.showOrbits}
        onToggleOrbits={handleToggleOrbits}
        showLabels={config.showLabels}
        onToggleLabels={handleToggleLabels}
        showAsteroidBelt={config.showAsteroidBelt}
        onToggleAsteroidBelt={handleToggleAsteroidBelt}
        timeSpeedMultiplier={config.timeSpeedMultiplier}
        onTimeSpeedChange={handleTimeSpeedChange}
      />
    </div>
  );
};

export default App;