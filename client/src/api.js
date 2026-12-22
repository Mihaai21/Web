export async function api(cale, { method = 'GET', body } = {}) {
  const raspuns = await fetch(`/api${cale}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const date = await raspuns.json().catch(() => null);
  if (!raspuns.ok) throw new Error(date?.error ?? 'Serverul nu raspunde');
  return date;
}