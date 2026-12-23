export default async function handler(req, res) {
  const sendJson = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify(body));
  };
  const requestUrl = new URL(req.url, 'http://localhost');
  const route = requestUrl.searchParams.get('path');

  if (route === 'health') {
    const value = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64
      ? Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, 'base64').toString('utf8')
      : process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!value) return sendJson(503, { error: 'Firebase is not configured.' });
    let credential;
    try {
      credential = JSON.parse(value);
    } catch (error) {
      console.error('Firebase service account JSON is invalid:', error.name);
      return sendJson(500, { error: 'Firebase service account must be valid JSON.' });
    }
    if (!credential.project_id || !credential.client_email || !credential.private_key) {
      return sendJson(500, { error: 'Firebase credentials are incomplete.' });
    }
    try {
      const { cert } = await import('firebase-admin/app');
      cert(credential);
      return sendJson(200, { status: 'ok', firebaseConfigured: true });
    } catch (error) {
      console.error('Firebase private key validation failed:', error.name);
      return sendJson(500, { error: 'Firebase private key could not be validated.' });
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
