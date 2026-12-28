/**
 * Shaders GLSL personalizados y generación de texturas procedurales
 * 
 * Genera texturas en Canvas Offscreen (1024x512) para:
 * - Sol: ruido de plasma animado, manchas solares, corona
 * - Planetas rocosos: relieve con bumpMap/roughnessMap
 * - Gigantes gaseosos: bandas turbulentas, Gran Mancha Roja (Júpiter)
 * - Atmósferas Fresnel como shader (no textura)
 * 
 * Los shaders Sol y gigantes gaseosos son ShaderMaterial con uniformes
 * dinámicos (uTime animado en useFrame).
 */

import * as THREE from 'three';

// ============================================================================
// CONSTANTES DE TEXELADO
// ============================================================================

const TEXTURE_WIDTH = 1024;
const TEXTURE_HEIGHT = 512;

// ============================================================================
// GENERADOR BASE DE TEXTURAS EN CANVAS OFFSCREEN
// ============================================================================

/**
 * Crea un canvas Offscreen de tamaño fijo (1024x512) y lo devuelve
 * como THREE.CanvasTexture
 */
function createOffscreenCanvas(
  width: number,
  height: number
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('No se pudo obtener el contexto 2D del canvas');
  }
  return [canvas, context];
}

// ============================================================================
// TEXTERAS PROCEDURALES POR TIPO
// ============================================================================

/**
 * Genera la textura del Sol: plasma solar animado con granulación,
 * manchas solares oscuras y faculas brillantes. Canvas estático generado una vez,
 * la animación se hace con shader uTime.
 */
function generateSunTexture(): THREE.CanvasTexture {
  const [canvas, context] = createOffscreenCanvas(TEXTURE_WIDTH, TEXTURE_HEIGHT);
  
  // Fondo: degradado radial amarillo/naranja dorado (simula la fotosfera)
  const bgGradient = context.createRadialGradient(
    TEXTURE_WIDTH / 2, TEXTURE_HEIGHT / 2, 0,
    TEXTURE_WIDTH / 2, TEXTURE_HEIGHT / 2, TEXTURE_WIDTH / 2
  );
  bgGradient.addColorStop(0, '#FFF5E0');
  bgGradient.addColorStop(0.3, '#FFD700');
  bgGradient.addColorStop(0.6, '#FFA500');
  bgGradient.addColorStop(1, '#FF8C00');
  context.fillStyle = bgGradient;
  context.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);
  
  // PRNG determinista (LCG) para números aleatorios reproducibles entre sesiones
  let seed = 42;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  
  // Granulación solar: celdas poligonales que simulan la convección
  for (let i = 0; i < 800; i++) {
    const x = random() * TEXTURE_WIDTH;
    const y = random() * TEXTURE_HEIGHT;
    const radius = 3 + random() * 12;
    const brightness = 0.7 + random() * 0.3;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = `rgba(255, ${Math.round(200 * brightness)}, ${Math.round(100 * brightness)}, ${0.15 + random() * 0.15})`;
    context.fill();
  }
  
  // Manchas solares oscuras (grupos de manchas con penumbra y umbra)
  for (let i = 0; i < 8; i++) {
    const spotX = random() * TEXTURE_WIDTH;
    const spotY = random() * TEXTURE_HEIGHT;
    const spotRadius = 15 + random() * 40;
    
    // Penumbra (borde más claro)
    const penumbraGradient = context.createRadialGradient(
      spotX, spotY, 0, spotX, spotY, spotRadius
    );
    penumbraGradient.addColorStop(0, 'rgba(80, 30, 0, 0.6)');
    penumbraGradient.addColorStop(0.5, 'rgba(120, 50, 0, 0.4)');
    penumbraGradient.addColorStop(1, 'rgba(160, 80, 0, 0)');
    context.fillStyle = penumbraGradient;
    context.beginPath();
    context.arc(spotX, spotY, spotRadius, 0, Math.PI * 2);
    context.fill();
    
    // Umbra (centro más oscuro)
    context.beginPath();
    context.arc(spotX, spotY, spotRadius * 0.4, 0, Math.PI * 2);
    context.fillStyle = 'rgba(40, 15, 0, 0.7)';
    context.fill();
  }
  
  // Faculas: áreas brillantes cerca de las manchas (plagas brillantes)
  for (let i = 0; i < 30; i++) {
    const x = random() * TEXTURE_WIDTH;
    const y = random() * TEXTURE_HEIGHT;
    const radius = 5 + random() * 20;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fillStyle = `rgba(255, 255, 200, ${0.1 + random() * 0.2})`;
    context.fill();
  }
  
  // Prominencias: arcos en el borde (simetría aproximada)
  for (let i = 0; i < 12; i++) {
    const angle = random() * Math.PI * 2;
    const dist = TEXTURE_WIDTH / 2 - 20;
    const x = TEXTURE_WIDTH / 2 + Math.cos(angle) * dist;
    const y = TEXTURE_HEIGHT / 2 + Math.sin(angle) * (TEXTURE_HEIGHT / 2 - 10);
    const size = 10 + random() * 30;
    
    context.beginPath();
    context.arc(x, y, size, 0, Math.PI * 2);
    context.fillStyle = `rgba(255, 100, 0, ${0.2 + random() * 0.3})`;
    context.fill();
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Genera textura de planeta rocoso con ruido basado en simplex
 * (usado para Mercurio, Marte y la Tierra; cada uno tiene detalles específicos)
 */
function generateRockyTexture(baseColor: string, bodyId?: string): THREE.CanvasTexture {
  const [canvas, context] = createOffscreenCanvas(TEXTURE_WIDTH, TEXTURE_HEIGHT);
  
  // Relleno base con el color del planeta
  context.fillStyle = baseColor;
  context.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);
  
  // PRNG determinista
  let seed = bodyId === 'mercury' ? 54321 : bodyId === 'mars' ? 98765 : bodyId === 'earth' ? 77777 : 12345;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  
  // Textura específica por planeta rocoso
  if (bodyId === 'earth') {
    // Tierra: continentes verdes/marrones sobre océanos azules, con casquetes polares
    // Océanos (fondo azul ya está en baseColorHex)
    
    // Continentes: formas irregulares usando círculos superpuestos (aproximación simplificada)
    const continents = [
      { x: 0.25, y: 0.35, size: 120 }, // América del Norte
      { x: 0.3, y: 0.65, size: 100 }, // América del Sur
      { x: 0.55, y: 0.4, size: 140 }, // África + Europa
      { x: 0.75, y: 0.35, size: 130 }, // Asia
      { x: 0.8, y: 0.7, size: 90 }, // Australia
    ];
    
    for (const continent of continents) {
      const cx = continent.x * TEXTURE_WIDTH;
      const cy = continent.y * TEXTURE_HEIGHT;
      const size = continent.size;
      
      // Forma irregular: varios círculos superpuestos
      for (let i = 0; i < 8; i++) {
        const offsetX = (random() - 0.5) * size * 0.6;
        const offsetY = (random() - 0.5) * size * 0.4;
        const radius = size * (0.3 + random() * 0.4);
        
        context.beginPath();
        context.arc(cx + offsetX, cy + offsetY, radius, 0, Math.PI * 2);
        // Verde para selvas, marrón para desiertos/montañas
        const isDesert = random() > 0.6;
        context.fillStyle = isDesert 
          ? `rgba(${139 + random() * 40}, ${90 + random() * 30}, ${43 + random() * 20}, ${0.6 + random() * 0.3})`
          : `rgba(${34 + random() * 50}, ${139 + random() * 60}, ${34 + random() * 40}, ${0.7 + random() * 0.2})`;
        context.fill();
      }
    }
    
    // Casquete polar norte (Groenlandia + hielo ártico)
    const northPolarGradient = context.createRadialGradient(
      TEXTURE_WIDTH / 2, 0, 0, TEXTURE_WIDTH / 2, 0, TEXTURE_HEIGHT * 0.15
    );
    northPolarGradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    northPolarGradient.addColorStop(0.6, 'rgba(240, 240, 240, 0.6)');
    northPolarGradient.addColorStop(1, 'rgba(200, 200, 200, 0)');
    context.fillStyle = northPolarGradient;
    context.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT * 0.15);
    
    // Casquete polar sur (Antártida)
    const southPolarGradient = context.createRadialGradient(
      TEXTURE_WIDTH / 2, TEXTURE_HEIGHT, 0, TEXTURE_WIDTH / 2, TEXTURE_HEIGHT, TEXTURE_HEIGHT * 0.12
    );
    southPolarGradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    southPolarGradient.addColorStop(0.7, 'rgba(230, 230, 230, 0.7)');
    southPolarGradient.addColorStop(1, 'rgba(200, 200, 200, 0)');
    context.fillStyle = southPolarGradient;
    context.fillRect(0, TEXTURE_HEIGHT * 0.88, TEXTURE_WIDTH, TEXTURE_HEIGHT * 0.12);
    
    // Nubes blancas dispersas (atmósfera)
    for (let i = 0; i < 40; i++) {
      const x = random() * TEXTURE_WIDTH;
      const y = random() * TEXTURE_HEIGHT;
      const size = 20 + random() * 60;
      
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fillStyle = `rgba(255, 255, 255, ${0.15 + random() * 0.2})`;
      context.fill();
    }
    
  } else if (bodyId === 'mercury') {
    // Mercurio: superficie gris craterizada con cráteres grandes y pequeños
    for (let i = 0; i < 300; i++) {
      const x = random() * TEXTURE_WIDTH;
      const y = random() * TEXTURE_HEIGHT;
      const radius = 5 + random() * 40;
      
      // Cráter con borde más oscuro y centro más claro
      const craterGradient = context.createRadialGradient(x, y, 0, x, y, radius);
      craterGradient.addColorStop(0, 'rgba(180, 180, 180, 0.3)');
      craterGradient.addColorStop(0.7, 'rgba(100, 100, 100, 0.4)');
      craterGradient.addColorStop(1, 'rgba(60, 60, 60, 0.5)');
      context.fillStyle = craterGradient;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
    
    // Variaciones de brillo para dar relieve
    for (let y = 0; y < TEXTURE_HEIGHT; y += 3) {
      for (let x = 0; x < TEXTURE_WIDTH; x += 3) {
        const value = (random() - 0.5) * 0.2;
        const imageData = context.getImageData(x, y, 1, 1);
        if (imageData.data.length >= 4) {
          imageData.data[0] = Math.max(0, Math.min(255, imageData.data[0] + value * 255));
          imageData.data[1] = Math.max(0, Math.min(255, imageData.data[1] + value * 255));
          imageData.data[2] = Math.max(0, Math.min(255, imageData.data[2] + value * 255));
          context.putImageData(imageData, x, y);
        }
      }
    }
    
  } else if (bodyId === 'mars') {
    // Marte: rojo óxido con casquete polar blanco y cráteres
    // Casquete polar norte
    const northPolarGradient = context.createRadialGradient(
      TEXTURE_WIDTH / 2, 0, 0, TEXTURE_WIDTH / 2, 0, TEXTURE_HEIGHT * 0.3
    );
    northPolarGradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    northPolarGradient.addColorStop(0.5, 'rgba(240, 240, 240, 0.6)');
    northPolarGradient.addColorStop(1, 'rgba(200, 200, 200, 0)');
    context.fillStyle = northPolarGradient;
    context.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT * 0.3);
    
    // Casquete polar sur (más pequeño)
    const southPolarGradient = context.createRadialGradient(
      TEXTURE_WIDTH / 2, TEXTURE_HEIGHT, 0, TEXTURE_WIDTH / 2, TEXTURE_HEIGHT, TEXTURE_HEIGHT * 0.2
    );
    southPolarGradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
    southPolarGradient.addColorStop(0.6, 'rgba(230, 230, 230, 0.5)');
    southPolarGradient.addColorStop(1, 'rgba(200, 200, 200, 0)');
    context.fillStyle = southPolarGradient;
    context.fillRect(0, TEXTURE_HEIGHT * 0.8, TEXTURE_WIDTH, TEXTURE_HEIGHT * 0.2);
    
    // Cráteres y valles (Olympus Mons como punto destacado)
    for (let i = 0; i < 150; i++) {
      const x = random() * TEXTURE_WIDTH;
      const y = TEXTURE_HEIGHT * 0.2 + random() * TEXTURE_HEIGHT * 0.6;
      const radius = 3 + random() * 25;
      
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(${100 + random() * 50}, ${40 + random() * 30}, ${20 + random() * 20}, ${0.3 + random() * 0.3})`;
      context.fill();
    }
    
    // Monte Olimpo (volcán destacado)
    const olympusX = TEXTURE_WIDTH * 0.7;
    const olympusY = TEXTURE_HEIGHT * 0.5;
    const olympusGradient = context.createRadialGradient(
      olympusX, olympusY, 0, olympusX, olympusY, 40
    );
    olympusGradient.addColorStop(0, 'rgba(80, 30, 10, 0.8)');
    olympusGradient.addColorStop(0.5, 'rgba(120, 50, 20, 0.5)');
    olympusGradient.addColorStop(1, 'rgba(150, 70, 30, 0)');
    context.fillStyle = olympusGradient;
    context.beginPath();
    context.arc(olympusX, olympusY, 40, 0, Math.PI * 2);
    context.fill();
    
    // Variaciones de tono para dar relieve
    for (let y = 0; y < TEXTURE_HEIGHT; y += 2) {
      for (let x = 0; x < TEXTURE_WIDTH; x += 2) {
        const value = (random() - 0.5) * 0.15;
        const imageData = context.getImageData(x, y, 1, 1);
        if (imageData.data.length >= 4) {
          imageData.data[0] = Math.max(0, Math.min(255, imageData.data[0] + value * 200));
          imageData.data[1] = Math.max(0, Math.min(255, imageData.data[1] + value * 100));
          imageData.data[2] = Math.max(0, Math.min(255, imageData.data[2] + value * 50));
          context.putImageData(imageData, x, y);
        }
      }
    }
    
  } else {
    // Genérico: ruido suave para Mercurio u otros
    for (let y = 0; y < TEXTURE_HEIGHT; y += 2) {
      for (let x = 0; x < TEXTURE_WIDTH; x += 2) {
        const value = (random() - 0.5) * 0.15;
        const imageData = context.getImageData(x, y, 1, 1);
        if (imageData.data.length >= 4) {
          imageData.data[0] = Math.max(0, Math.min(255, imageData.data[0] + value));
          imageData.data[1] = Math.max(0, Math.min(255, imageData.data[1] + value));
          imageData.data[2] = Math.max(0, Math.min(255, imageData.data[2] + value));
          imageData.data[3] = 255;
          context.putImageData(imageData, x, y);
        }
      }
    }
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Genera textura de gigante gaseoso con bandas de colores y turbulencia.
 * Soporta Júpiter (bandas + Gran Mancha Roja), Saturno (bandas suaves),
 * Urano y Neptuno (azules con bandas sutiles).
 */
function generateGasGiantTexture(colors: string[], bodyId?: string): THREE.CanvasTexture {
  const [canvas, context] = createOffscreenCanvas(TEXTURE_WIDTH, TEXTURE_HEIGHT);
  
  // PRNG determinista
  let seed = bodyId === 'jupiter' ? 11111 : bodyId === 'saturn' ? 22222 : 33333;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  
  // Bandas horizontales con degradados suaves entre colores
  const bandCount = colors.length;
  for (let y = 0; y < TEXTURE_HEIGHT; y++) {
    // Encontrar el segmento de colores que contiene y
    let segmentIndex = 0;
    for (let i = 0; i < bandCount - 1; i++) {
      const y0 = (i / (bandCount - 1)) * TEXTURE_HEIGHT;
      const y1 = ((i + 1) / (bandCount - 1)) * TEXTURE_HEIGHT;
      if (y >= y0 && y <= y1) {
        segmentIndex = i;
        break;
      }
    }
    
    const fromColor = new THREE.Color(colors[segmentIndex]);
    const toColor = new THREE.Color(colors[Math.min(segmentIndex + 1, bandCount - 1)]);
    const ratio = (y - (segmentIndex / (bandCount - 1)) * TEXTURE_HEIGHT) / (TEXTURE_HEIGHT / (bandCount - 1));
    
    // Interpolación de color con variación turbulenta
    const turbulence = bodyId === 'jupiter' ? 0.15 : bodyId === 'saturn' ? 0.08 : 0.05;
    const r = fromColor.r + (toColor.r - fromColor.r) * ratio + (random() - 0.5) * turbulence;
    const g = fromColor.g + (toColor.g - fromColor.g) * ratio + (random() - 0.5) * turbulence;
    const b = fromColor.b + (toColor.b - fromColor.b) * ratio + (random() - 0.5) * turbulence;
    
    context.fillStyle = `rgb(${Math.round(Math.max(0, Math.min(1, r)) * 255)}, ${Math.round(Math.max(0, Math.min(1, g)) * 255)}, ${Math.round(Math.max(0, Math.min(1, b)) * 255)})`;
    context.fillRect(0, y, TEXTURE_WIDTH, 1);
  }
  
  // Júpiter: Gran Mancha Roja (tormenta ovalada característica)
  if (bodyId === 'jupiter') {
    const spotX = TEXTURE_WIDTH * 0.75;
    const spotY = TEXTURE_HEIGHT * 0.55;
    const spotRadiusX = 80;
    const spotRadiusY = 40;
    
    // Mancha principal (ovalada, no circular)
    context.save();
    context.translate(spotX, spotY);
    context.scale(1, spotRadiusY / spotRadiusX);
    
    const spotGradient = context.createRadialGradient(0, 0, 0, 0, 0, spotRadiusX);
    spotGradient.addColorStop(0, 'rgba(139, 37, 0, 0.9)');
    spotGradient.addColorStop(0.4, 'rgba(180, 60, 20, 0.7)');
    spotGradient.addColorStop(0.7, 'rgba(200, 100, 50, 0.4)');
    spotGradient.addColorStop(1, 'rgba(216, 176, 140, 0)');
    context.fillStyle = spotGradient;
    context.beginPath();
    context.arc(0, 0, spotRadiusX, 0, Math.PI * 2);
    context.fill();
    
    context.restore();
    
    // Turbulencia alrededor de la Mancha Roja (bandas onduladas)
    for (let i = 0; i < 50; i++) {
      const angle = random() * Math.PI * 2;
      const dist = spotRadiusX * (0.8 + random() * 0.5);
      const x = spotX + Math.cos(angle) * dist;
      const y = spotY + Math.sin(angle) * dist * 0.5;
      const size = 5 + random() * 15;
      
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fillStyle = `rgba(${180 + random() * 40}, ${80 + random() * 40}, ${40 + random() * 30}, ${0.2 + random() * 0.2})`;
      context.fill();
    }
    
    // Bandas polares más oscuras (polares de Júpiter)
    const northPolarGradient = context.createLinearGradient(0, 0, 0, TEXTURE_HEIGHT * 0.15);
    northPolarGradient.addColorStop(0, 'rgba(100, 80, 60, 0.6)');
    northPolarGradient.addColorStop(1, 'rgba(216, 176, 140, 0)');
    context.fillStyle = northPolarGradient;
    context.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT * 0.15);
    
    const southPolarGradient = context.createLinearGradient(0, TEXTURE_HEIGHT * 0.85, 0, TEXTURE_HEIGHT);
    southPolarGradient.addColorStop(0, 'rgba(216, 176, 140, 0)');
    southPolarGradient.addColorStop(1, 'rgba(100, 80, 60, 0.6)');
    context.fillStyle = southPolarGradient;
    context.fillRect(0, TEXTURE_HEIGHT * 0.85, TEXTURE_WIDTH, TEXTURE_HEIGHT * 0.15);
    
  } else if (bodyId === 'saturn') {
    // Saturno: bandas más suaves y doradas, con hexágono polar norte (simplificado)
    const hexagonSize = 60;
    const hexX = TEXTURE_WIDTH / 2;
    const hexY = TEXTURE_HEIGHT * 0.1;
    
    context.save();
    context.translate(hexX, hexY);
    context.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const x = Math.cos(angle) * hexagonSize;
      const y = Math.sin(angle) * hexagonSize * 0.6;
      if (i === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.closePath();
    context.fillStyle = 'rgba(200, 180, 140, 0.3)';
    context.fill();
    context.restore();
    
  } else if (bodyId === 'uranus' || bodyId === 'neptune') {
    // Urano/Neptuno: bandas muy sutiles, tonos azulados uniformes
    // Añadir variaciones de brillo sutiles para dar profundidad
    for (let i = 0; i < 100; i++) {
      const x = random() * TEXTURE_WIDTH;
      const y = random() * TEXTURE_HEIGHT;
      const size = 20 + random() * 60;
      
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      const brightness = 0.9 + random() * 0.1;
      context.fillStyle = `rgba(${Math.round(100 * brightness)}, ${Math.round(150 * brightness)}, ${Math.round(255 * brightness)}, ${0.05 + random() * 0.1})`;
      context.fill();
    }
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Genera textura de cuerpos helados (azul cian/azul cobalto) con variaciones
 * para Urano, Neptuno, Plutón, Eris, Makemake y la Luna.
 */
function generateIcyTexture(baseColor: string, bodyId?: string): THREE.CanvasTexture {
  const [canvas, context] = createOffscreenCanvas(TEXTURE_WIDTH, TEXTURE_HEIGHT);
  
  // PRNG determinista
  let seed = bodyId === 'uranus' ? 44444 : bodyId === 'neptune' ? 55555 : 66666;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  
  // Fondo base con degradado vertical sutil
  const gradient = context.createLinearGradient(0, 0, 0, TEXTURE_HEIGHT);
  gradient.addColorStop(0, baseColor);
  gradient.addColorStop(0.5, new THREE.Color(baseColor).offsetHSL(0, -0.05, 0.05).getStyle());
  gradient.addColorStop(1, new THREE.Color(baseColor).offsetHSL(0, -0.1, 0.1).getStyle());
  context.fillStyle = gradient;
  context.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);
  
  // Textura específica por cuerpo helado
  if (bodyId === 'neptune') {
    // Neptuno: bandas más definidas y Gran Mancha Oscura (tormenta similar a Júpiter pero más pequeña)
    const darkSpotX = TEXTURE_WIDTH * 0.3;
    const darkSpotY = TEXTURE_HEIGHT * 0.6;
    const spotGradient = context.createRadialGradient(
      darkSpotX, darkSpotY, 0, darkSpotX, darkSpotY, 50
    );
    spotGradient.addColorStop(0, 'rgba(20, 40, 100, 0.6)');
    spotGradient.addColorStop(0.5, 'rgba(40, 60, 120, 0.4)');
    spotGradient.addColorStop(1, 'rgba(59, 91, 255, 0)');
    context.fillStyle = spotGradient;
    context.beginPath();
    context.arc(darkSpotX, darkSpotY, 50, 0, Math.PI * 2);
    context.fill();
    
    // Bandas horizontales sutiles
    for (let i = 0; i < 8; i++) {
      const y = (i / 8) * TEXTURE_HEIGHT;
      const bandHeight = TEXTURE_HEIGHT / 16;
      context.fillStyle = `rgba(${60 + random() * 40}, ${100 + random() * 50}, ${200 + random() * 55}, ${0.1 + random() * 0.1})`;
      context.fillRect(0, y, TEXTURE_WIDTH, bandHeight);
    }
    
  } else if (bodyId === 'uranus') {
    // Urano: tonos azul verdoso muy uniformes, casi sin bandas (rotación lateral)
    for (let i = 0; i < 50; i++) {
      const x = random() * TEXTURE_WIDTH;
      const y = random() * TEXTURE_HEIGHT;
      const size = 30 + random() * 80;
      
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fillStyle = `rgba(${100 + random() * 30}, ${180 + random() * 40}, ${255}, ${0.03 + random() * 0.05})`;
      context.fill();
    }
    
  } else if (bodyId === 'pluton' || bodyId === 'eris' || bodyId === 'makemake') {
    // Planetas enanos helados: tonos grises/azulados con cráteres y variaciones
    for (let i = 0; i < 100; i++) {
      const x = random() * TEXTURE_WIDTH;
      const y = random() * TEXTURE_HEIGHT;
      const radius = 5 + random() * 30;
      
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(${150 + random() * 50}, ${150 + random() * 50}, ${160 + random() * 50}, ${0.2 + random() * 0.3})`;
      context.fill();
    }
    
  } else if (bodyId === 'moon') {
    // Luna: grises con cráteres prominentes y mares lunares (manchas oscuras)
    // Mares lunares (llanuras basálticas oscuras)
    for (let i = 0; i < 5; i++) {
      const x = random() * TEXTURE_WIDTH;
      const y = random() * TEXTURE_HEIGHT;
      const size = 80 + random() * 150;
      
      const mareGradient = context.createRadialGradient(x, y, 0, x, y, size);
      mareGradient.addColorStop(0, 'rgba(80, 80, 90, 0.4)');
      mareGradient.addColorStop(0.6, 'rgba(100, 100, 110, 0.3)');
      mareGradient.addColorStop(1, 'rgba(192, 192, 200, 0)');
      context.fillStyle = mareGradient;
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fill();
    }
    
    // Cráteres prominentes
    for (let i = 0; i < 200; i++) {
      const x = random() * TEXTURE_WIDTH;
      const y = random() * TEXTURE_HEIGHT;
      const radius = 3 + random() * 25;
      
      // Cráter con borde oscuro y centro claro
      const craterGradient = context.createRadialGradient(x, y, 0, x, y, radius);
      craterGradient.addColorStop(0, 'rgba(200, 200, 210, 0.4)');
      craterGradient.addColorStop(0.6, 'rgba(140, 140, 150, 0.5)');
      craterGradient.addColorStop(1, 'rgba(100, 100, 110, 0.6)');
      context.fillStyle = craterGradient;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// ============================================================================
// API PÚBLICA DE GENERACIÓN DE TEXTURAS
// ============================================================================

/**
 * Genera la textura correspondiente a cada tipo de cuerpo celeste
 * 
 * @param type Tipo de cuerpo ('rocky' | 'gaseous' | 'icy' | 'comet')
 * @param options Opciones adicionales (para Sun no aplica; para gas giants bandas, etc.)
 */
export function generateBodyTexture(
  type: 'rocky' | 'gaseous' | 'icy' | 'comet',
  options?: {
    baseColor?: string;
    bandsColors?: string[];
    redSpotPosition?: { x: number; y: number; radius: number; color: string };
    bodyId?: string;
  }
): THREE.CanvasTexture {
  switch (type) {
    case 'rocky':
      return generateRockyTexture(options?.baseColor ?? '#B5B5B5', options?.bodyId);
    case 'gaseous':
      return generateGasGiantTexture(options?.bandsColors ?? ['#D8B08C', '#C8A868', '#E8D5A0'], options?.bodyId);
    case 'icy':
      return generateIcyTexture(options?.baseColor ?? '#67B5FF', options?.bodyId);
    case 'comet':
      // Textura de cometa: núcleo blanco brillante sobre base oscura
      return generateRockyTexture('#D0D8E8');
  }
}

/**
 * Genera la textura del Sol (plasma con manchas)
 */
export function generateSunTexturePublic(): THREE.CanvasTexture {
  return generateSunTexture();
}

/**
 * Genera un mapa de relieve (bumpMap) procedural para planetas rocosos
 * 
 * @param size Resolución del mapa (por defecto 256x256)
 */
export function generateBumpMap(size: number = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('No se pudo obtener el contexto 2D del canvas');
  }
  // Patrón de relieve radial con ruido suave
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dist = Math.sqrt((x - size / 2) ** 2 + (y - size / 2) ** 2) / (size / 2);
      const value = Math.sin(dist * Math.PI) * 0.5 + 0.5;
      const imageData = context.getImageData(x, y, 1, 1);
      if (imageData.data.length >= 4) {
        imageData.data[0] = Math.round(value * 255);
        imageData.data[1] = Math.round(value * 255);
        imageData.data[2] = Math.round(value * 255);
        imageData.data[3] = 255;
        context.putImageData(imageData, x, y);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/**
 * Genera un mapa de rugosidad para planetas rocosos
 * 
 * @param size Resolución del mapa (por defecto 256x256)
 */
export function generateRoughnessMap(size: number = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('No se pudo obtener el contexto 2D del canvas');
  }
  // Patrón con variación radial para simular rugosidad
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dist = Math.sqrt((x - size / 2) ** 2 + (y - size / 2) ** 2) / (size / 2);
      const value = Math.min(1, Math.max(0, 0.5 + 0.5 * Math.sin(dist * 4)));
      const imageData = context.getImageData(x, y, 1, 1);
      if (imageData.data.length >= 4) {
        imageData.data[0] = Math.round(value * 255);
        imageData.data[1] = Math.round(value * 255);
        imageData.data[2] = Math.round(value * 255);
        imageData.data[3] = 255;
        context.putImageData(imageData, x, y);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// ============================================================================
// SHADERS GLSL
// ============================================================================

/**
 * Vertex shader para el Sol: posición estándar
 */
export const sunVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPosition;
  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

/**
 * Fragment shader para el Sol con ruido de plasma animado (uTime) y manchas
 */
export const sunFragmentShader = /* glsl */ `
  uniform vec3 uBaseColor;
  uniform float uTime;
  uniform float uSunSpotIntensity;
  uniform float uPlasmaSpeed;
  uniform float uTemperature;
  varying vec2 vUv;
  varying vec3 vWorldPosition;
  // Entorno: ruido 2D simple basado en distancia al centro
  float noise(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  void main() {
    // Posición normalizada en el plano de la textura
    vec2 uv = vUv;
    // Plasma animado: ruido con fase dependiente de uTime
    float plasma = noise(uv * 4.0 + uTime * uPlasmaSpeed);
    // Manchas oscuras
    float spots = smoothstep(0.3, 0.1, plasma) * uSunSpotIntensity;
    // Color base con variación de temperatura
    vec3 color = mix(uBaseColor, vec3(1.0, 0.8, 0.4), plasma * 0.5);
    // Ajustar según temperatura
    color = mix(color, vec3(1.0, 1.0, 0.9), uTemperature * 0.1);
    // Contraste de manchas
    color = mix(color, vec3(0.6, 0.3, 0.0), spots);
    gl_FragColor = vec4(color, 1.0);
  }
`;

/**
 * Vertex shader para atmósfera Fresnel (halo alrededor de planetas)
 * Usa BackSide para renderizar el interior de la esfera atmosférica
 */
export const atmosphereVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPosition;
  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

/**
 * Fragment shader para atmósfera Fresnel
 * Calcula el Fresnel effect basado en la dirección de la vista respecto al normal
 */
export const atmosphereFragmentShader = /* glsl */ `
  uniform float uAtmosphereIntensity;
  uniform float uAtmosphereHeight;
  uniform vec3 uAtmosphereColor;
  varying vec2 vUv;
  varying vec3 vWorldPosition;
  void main() {
    // Vector normal (simplificado usando la posición)
    vec3 normal = normalize(vWorldPosition - vec3(0.0, 0.0, 0.0));
    // Dirección de la vista (simplificada)
    vec3 viewDir = normalize(-vWorldPosition);
    float fresnel = pow(1.0 - dot(viewDir, normal), 3.0);
    // Atmósfera más visible cerca del horizonte (proporción con la altura)
    float horizonFactor = smoothstep(0.8, 0.2, abs(normal.y));
    float intensity = uAtmosphereIntensity * horizonFactor;
    vec3 color = mix(vec3(0.0), uAtmosphereColor, intensity);
    gl_FragColor = vec4(color, intensity);
  }
`;

// ============================================================================
// SHADER MATERIALS PREDEFINIDOS (para usar en componentes)
// ============================================================================

/**
 * Crea un ShaderMaterial para el Sol con el fragment shader de plasma
 * 
 * @param uniforms Uniformes adicionales a pasar al shader
 */
export function createSunShaderMaterial(uniforms?: Record<string, any>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: sunVertexShader,
    fragmentShader: sunFragmentShader,
    uniforms: {
      uBaseColor: { value: new THREE.Color('#FF8C00') },
      uTime: { value: 0 },
      uSunSpotIntensity: { value: 0.5 },
      uPlasmaSpeed: { value: 1.0 },
      uTemperature: { value: 0.8 },
      ...uniforms,
    },
  });
}

/**
 * Crea un ShaderMaterial para el gigante gaseoso (bandas turbulentes)
 * 
 * @param uniforms Uniformes adicionales a pasar al shader
 */
export function createGasGiantShaderMaterial(uniforms?: Record<string, any>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: sunVertexShader,
    fragmentShader: sunFragmentShader,
    uniforms: {
      uBaseColor: { value: new THREE.Color('#D8B08C') },
      uTime: { value: 0 },
      uSunSpotIntensity: { value: 0 },
      uPlasmaSpeed: { value: 0.5 },
      uTemperature: { value: 0.5 },
      ...uniforms,
    },
  });
}

/**
 * Crea un ShaderMaterial para la atmósfera Fresnel de un planeta
 * 
 * @param atmosphereConfig Configuración de la atmósfera
 */
export function createAtmosphereShaderMaterial(
  atmosphereConfig: { colorHex: string; intensity: number; height: number }
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: atmosphereVertexShader,
    fragmentShader: atmosphereFragmentShader,
    uniforms: {
      uAtmosphereIntensity: { value: atmosphereConfig.intensity },
      uAtmosphereHeight: { value: atmosphereConfig.height },
      uAtmosphereColor: { value: new THREE.Color(atmosphereConfig.colorHex) },
    },
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
  });
}

// ============================================================================
// GENERADOR DE OBJETOS TEXTURAS POR PLANETA (helper)
// ============================================================================

/**
 * Genera la textura y el bump/roughness para un planeta según su tipo
 * 
 * @param type Tipo de planeta ('rocky' | 'gaseous' | 'icy' | 'comet')
 * @param baseColorHex Color base del planeta
 * @returns { texture, bumpMap, roughnessMap }
 */
export function createPlanetMaterialAssets(type: 'rocky' | 'gaseous' | 'icy' | 'comet', baseColorHex: string) {
  const texture = generateBodyTexture(type, { baseColor: baseColorHex });
  const bumpMap = generateBumpMap();
  const roughnessMap = generateRoughnessMap();
  return { texture, bumpMap, roughnessMap };
}
