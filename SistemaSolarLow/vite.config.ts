import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  /* Exponer el servidor de desarrollo en TODAS las interfaces de la red
     local: así se puede abrir la app desde el móvil o una tablet con la
     IP del ordenador (ej. http://192.168.1.x:5199). */
  server: {
    host: true,
  },
  /* El preview de producción también se expone en la red local (mismo motivo:
     probar el build final desde el móvil con http://192.168.1.x:5200). */
  preview: {
    host: true,
  },
  build: {
    /* three.js pesa ~1,3 MB por naturaleza: el límite de aviso se ajusta al
       tamaño real del vendor split (no es un problema en producción). */
    chunkSizeWarningLimit: 1400,
    /* Separar el motor 3D (three + R3F + postprocesado) del código de la
       aplicación: el bundle vendor se cachea entre despliegues y el aviso
       de chunk grande desaparece. */
    rollupOptions: {
      output: {
        manualChunks: {
          vendor3d: ['three', '@react-three/fiber', '@react-three/drei', '@react-three/postprocessing', 'postprocessing'],
        },
      },
    },
  },
});