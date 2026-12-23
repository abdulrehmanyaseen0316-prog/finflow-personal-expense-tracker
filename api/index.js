export default async function handler(req, res) {
  let app;
  try {
    ({ default: app } = await import('../server/app.js'));
  } catch (error) {
    console.error('FinFlow API initialization failed:', error.name);
    return res.status(500).json({ error: 'Server error' });
  }

  const requestUrl = new URL(req.url, 'http://localhost');
  const route = requestUrl.searchParams.get('path');
  requestUrl.searchParams.delete('path');
  const query = requestUrl.searchParams.toString();
  req.url = `/api/${route || ''}${query ? `?${query}` : ''}`;
  return app(req, res);
}
