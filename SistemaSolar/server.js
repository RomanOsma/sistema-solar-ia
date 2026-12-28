// Servidor estático mínimo sin dependencias para el Sistema Solar 3D
// Variables de entorno opcionales:
//   PORT             puerto inicial (por defecto 8080; si está ocupado prueba los siguientes)
//   SOLAR_NO_OPEN    si vale '1', no abre el navegador automáticamente
//   SOLAR_URL_FILE   ruta de un fichero donde escribir la URL final al arrancar
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const APP_NAME = 'sistema-solar-3d';
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

let currentPort = Number(process.env.PORT) || 8080;
const basePort = currentPort;

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

  // Endpoint de salud para los scripts .bat (inicio, estado y parada segura)
  if (urlPath === '/__health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, name: APP_NAME, pid: process.pid, port: currentPort }));
    return;
  }

  const rel = urlPath === '/' ? '/index.html' : urlPath;
  const filePath = path.join(root, path.normalize(rel));
  if (!filePath.startsWith(root)) { res.writeHead(403); res.end('Prohibido'); return; }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('No encontrado'); return; }
    res.writeHead(200, {
      'Content-Type': mime[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' && currentPort - basePort < 20) {
    currentPort++;
    server.listen(currentPort);
  } else {
    console.error('No se pudo iniciar el servidor: ' + err.message);
    process.exit(1);
  }
});

server.listen(currentPort, () => {
  const url = `http://localhost:${currentPort}`;
  console.log('');
  console.log('  Sistema Solar 3D disponible en: ' + url);
  console.log('  PID: ' + process.pid + ' | Puerto: ' + currentPort);
  console.log('  Pulsa Ctrl+C para detenerlo.');
  console.log('');

  if (process.env.SOLAR_URL_FILE) {
    try { fs.writeFileSync(process.env.SOLAR_URL_FILE, url, 'utf8'); } catch (_) { /* ignorar */ }
  }

  if (process.env.SOLAR_NO_OPEN !== '1') {
    const { exec } = require('child_process');
    const cmd = process.platform === 'win32'
      ? `start "" "${url}"`
      : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
    exec(cmd, (err) => {
      // Respaldo si la apertura normal falla (por ejemplo, asociacion de URL danada)
      if (err && process.platform === 'win32') exec(`explorer "${url}"`);
    });
  }
});
