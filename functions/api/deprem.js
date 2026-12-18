export async function onRequest(context) {
  const headers = { 'content-type': 'application/json; charset=utf-8' };
  const p = new URL(context.request.url).searchParams;
  let days = parseFloat(p.get('days'));
  if (!(days > 0)) days = 1;
  days = Math.min(days, 30);
  const minmag = parseFloat(p.get('minmag')) || 0;
  const now = new Date();
  const start = new Date(now.getTime() - days * 86400000);
  const f = d => d.toISOString().slice(0, 19);
  const url = 'https://deprem.afad.gov.tr/apiv2/event/filter?start=' + f(start) +
    '&end=' + f(now) + '&limit=10000&orderby=timedesc';
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'AfetPusula/1.0' } });
    if (!r.ok) {
      return new Response(JSON.stringify({ error: 'AFAD yanıt vermedi', status: r.status }), { status: 502, headers });
    }
    const raw = await r.json();
    if (!Array.isArray(raw)) {
      return new Response(JSON.stringify({ error: 'Beklenmeyen yanıt' }), { status: 502, headers });
    }
    const out = raw
      .filter(q => (parseFloat(q.magnitude) || 0) >= minmag)
      .map(q => ({
        eventID: q.eventID, location: q.location, latitude: q.latitude,
        longitude: q.longitude, depth: q.depth, magnitude: q.magnitude,
        country: q.country, province: q.province, district: q.district, date: q.date
      }));
    return new Response(JSON.stringify(out), {
      headers: { ...headers, 'cache-control': 'public, max-age=60', 'x-raw-count': String(raw.length) }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'AFAD bağlantı hatası' }), { status: 502, headers });
  }
}
