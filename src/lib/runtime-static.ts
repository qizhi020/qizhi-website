import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';

const RUNTIME_ROOTS = [
  { prefix: '/images/gongyi020/content/', directory: 'images/gongyi020/content' },
  { prefix: '/uploads/', directory: 'uploads' },
] as const;

const CONTENT_TYPES: Record<string, string> = {
  '.avif': 'image/avif',
  '.bmp': 'image/bmp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

export function resolveRuntimeAsset(pathname: string, workspaceRoot: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const match = RUNTIME_ROOTS.find(({ prefix }) => decoded.startsWith(prefix));
  if (!match || decoded.includes('\0')) return null;

  const root = path.resolve(workspaceRoot, 'public', match.directory);
  const filePath = path.resolve(root, decoded.slice(match.prefix.length));
  const relative = path.relative(root, filePath);
  if (!relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    return null;
  }
  return filePath;
}

function notFound(res: ServerResponse, head: boolean): void {
  res.statusCode = 404;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(head ? undefined : 'Not Found');
}

/** Next 生产模式只保证提供构建时已有的 public 文件，这里补充运行时上传目录。 */
export async function serveRuntimeStatic(
  req: IncomingMessage,
  res: ServerResponse,
  workspaceRoot = process.cwd(),
): Promise<boolean> {
  const head = req.method === 'HEAD';
  if (!head && req.method !== 'GET') return false;

  const pathname = new URL(req.url || '/', 'http://localhost').pathname;
  const filePath = resolveRuntimeAsset(pathname, workspaceRoot);
  if (!filePath) return false;

  try {
    const info = await stat(filePath);
    if (!info.isFile()) {
      notFound(res, head);
      return true;
    }
    res.statusCode = 200;
    res.setHeader('Content-Type', CONTENT_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
    res.setHeader('Content-Length', info.size);
    res.setHeader('Last-Modified', info.mtime.toUTCString());
    res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (head) {
      res.end();
      return true;
    }
    const stream = createReadStream(filePath);
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());
    stream.pipe(res);
    return true;
  } catch {
    notFound(res, head);
    return true;
  }
}
