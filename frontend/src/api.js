// KINSOU Osias : GL-1 US01 - Authentification
export async function api(path, method = 'GET', body) {
  const token = sessionStorage.getItem('token');
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) { sessionStorage.clear(); location.reload(); }
    throw new Error(data.message || 'Le serveur ne répond pas.');
  }
  return data;
}
