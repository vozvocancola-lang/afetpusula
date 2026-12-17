export async function onRequest() {
  const headers = { 'content-type': 'application/json; charset=utf-8' };
  const now = new Date();
  const start = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const f = d => d.toISOString().slice(0, 19);
  const url = 'https://deprem.afad.gov.tr/apiv2/event/filter?start=' + f(start) +
    '&end=' + f(now) + '&limit=500&orderby=timedesc';
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'AfetPusula/1.0' } });
    if (!r.ok) {
      return new Response(JSON.stringify({ error: 'AFAD yanıt vermedi', status: r.status }), { status: 502, headers });
    }
    const data = await r.json();
    return new Response(JSON.stringify(data), {
      headers: { ...headers, 'cache-control': 'public, max-age=60' }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'AFAD bağlantı hatası' }), { status: 502, headers });
  }
}
