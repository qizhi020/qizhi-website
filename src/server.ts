import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { serveRuntimeStatic } from './lib/runtime-static';

// 沙箱环境读 COZE_PROJECT_ENV；独立服务器（systemd）读 NODE_ENV=production
const dev = process.env.COZE_PROJECT_ENV
  ? process.env.COZE_PROJECT_ENV !== 'PROD'
  : process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || 'localhost';
const port = parseInt(process.env.PORT || '5000', 10);

// Create Next.js app
const app = next({ dev, hostname, port, webpack: true });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url!, true);
      if (await serveRuntimeStatic(req, res)) return;
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('Internal server error');
    }
  });
  server.once('error', err => {
    console.error(err);
    process.exit(1);
  });
  server.listen(port, () => {
    console.log(
      `> Server listening at http://${hostname}:${port} as ${
        dev ? 'development' : process.env.COZE_PROJECT_ENV
      }`,
    );
  });
});
