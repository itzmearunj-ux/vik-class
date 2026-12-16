const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, 'dist-web');
const API = { host: 'localhost', port: 3001 };
const mime = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.map': 'application/json',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
};

const proxy = http.request(
  { host: API.host, port: API.port, path: '/api/__healthcheck__', method: 'GET' },
  (r) => r.resume(),
);
proxy.on('error', () => {});
proxy.end();

http
  .createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split('?')[0]);

    // Proxy API calls to the ViK backend
    if (urlPath.startsWith('/api/')) {
      const proxyReq = http.request(
        {
          host: API.host,
          port: API.port,
          path: req.url,
          method: req.method,
          headers: { 'Content-Type': req.headers['content-type'] || 'application/json' },
        },
        (proxyRes) => {
          res.writeHead(proxyRes.statusCode, {
            'Content-Type': proxyRes.headers['content-type'] || 'application/json',
            'Access-Control-Allow-Origin': '*',
          });
          proxyRes.pipe(res);
        },
      );
      proxyReq.on('error', () => {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'API unavailable' }));
      });
      req.pipe(proxyReq);
      return;
    }

    let file = path.join(root, urlPath);
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      file = path.join(root, 'index.html');
    }
    res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  })
  .listen(8082, () => console.log('Serving dist-web + /api proxy at http://localhost:8082'));
