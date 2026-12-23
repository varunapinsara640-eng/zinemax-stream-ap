export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { id, type = 'movie', season = 1, episode = 1 } = req.query;

  if (!id) return res.status(400).json({ error: 'TMDB ID is required' });

  try {
    const apiKey = process.env.TMDB_API_KEY;
    const epType = type === 'series' ? 'tv' : 'movie';
    const metaRes = await fetch(`https://themoviedb.org{epType}/${id}?api_key=${apiKey}&append_to_response=external_ids`);
    const meta = await metaRes.json();
    const imdbId = meta.external_ids?.imdb_id || meta.imdb_id;

    if (!imdbId) return res.status(404).json({ streams: [] });

    const stremioType = type === 'series' ? 'series' : 'movie';
    const stremioId = type === 'series' ? `${imdbId}:${season}:${episode}` : imdbId;

    // සක්‍රීය Stream Aggregator APIs
    const endpoints = [
      { name: 'MediaFusion', url: `https://elfhosted.com{stremioType}/${stremioId}.json` },
      { name: 'NuvioStreams', url: `https://hayd.uk{stremioType}/${stremioId}.json` }
    ];

    const results = await Promise.all(
      endpoints.map(ep =>
        fetch(ep.url).then(r => r.json()).then(data => ({ name: ep.name, data })).catch(() => null)
      )
    );

    const streams = [];
    for (const r of results) {
      if (r?.data?.streams) {
        for (const s of r.data.streams) {
          if (s.url && !s.url.includes('.html')) {
            streams.push({
              provider: r.name,
              title: (s.title || s.name || r.name).replace(/\n/g, ' '),
              url: s.url
            });
          }
        }
      }
    }

    res.status(200).json({ imdbId, streams });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
