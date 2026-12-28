// Serve only the public files on loopback. Run the build before previewing.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml'
};
const site = new URL('../_site/', import.meta.url);
const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? 'index.html' : path.slice(1);
  const type = types[extname(file)];
  if (type && /^(?:(?:bookshelf|musings|assets(?:\/covers|\/photos)?)\/)?[a-z0-9_-][\w.-]*$/i.test(file)) {
    try {
      let data = await readFile(new URL(file, site));
      // Local design tools live outside the Pages artifact.
      if (file === 'index.html') {
        const controls = await readFile(new URL('./portrait-preview.html', import.meta.url), 'utf8');
        data = data.toString().replace('</body>', () => controls + '</body>');
      }
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
      res.end(data);
      return;
    } catch { /* Unknown file */ }
  }
  res.writeHead(404).end('Page not found');
});
server.listen(Number(process.argv[2] ?? 8080), '127.0.0.1', () => {
  console.log('http://127.0.0.1:' + server.address().port + '/');
});
