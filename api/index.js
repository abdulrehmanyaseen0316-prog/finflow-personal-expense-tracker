import app from '../server/app.js';

export default function handler(req, res) {
  const path = req.query.path;
  const route = Array.isArray(path) ? path.join('/') : path;
  const query = new URL(req.url, 'http://localhost').searchParams;
  query.delete('path');
  req.url = `/api/${route || ''}${query.size ? `?${query}` : ''}`;
  return app(req, res);
}
