export default async function handler(req, res) {
  const sendJson = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify(body));
  };
  const requestUrl = new URL(req.url, 'http://localhost');
  const route = requestUrl.searchParams.get('path');

  if (route === 'health') {
    try {
      await import('../server/app.js');
      return sendJson(200, { status: 'ok', firebaseConfigured: true });
    } catch (error) {
      console.error('Firebase initialization check failed:', error.name);
      return sendJson(500, { error: 'Firebase initialization failed.' });
    }
  }

  let app;
  try {
    ({ default: app } = await import('../server/app.js'));
  } catch (error) {
    console.error('FinFlow API initialization failed:', error.name);
    return sendJson(500, { error: 'Server error' });
  }

  requestUrl.searchParams.delete('path');
  const query = requestUrl.searchParams.toString();
  req.url = `/api/${route || ''}${query ? `?${query}` : ''}`;
  return app(req, res);
}
