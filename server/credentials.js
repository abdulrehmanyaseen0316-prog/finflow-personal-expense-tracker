export function parseServiceAccount(value) {
  const normalized = value.trim();
  const json = normalized.startsWith('{')
    ? normalized
    : Buffer.from(normalized, 'base64').toString('utf8');
  return JSON.parse(json);
}
