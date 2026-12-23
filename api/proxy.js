export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const { url, referer = '' } = req.query;

  if (!url) return res.status(400).send('URL is required');

  try {
    const targetUrl = decodeURIComponent(url);
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36'
    };
    if (referer) headers['Referer'] = decodeURIComponent(referer);

    const response = await fetch(targetUrl, { headers });
    if (!response.ok) return res.status(response.status).send('Upstream Error');

    const contentType = response.headers.get('content-type') || '';

    // M3U8 Playlist එකක් නම් ඇතුළත ඇති සියලුම ලින්ක් Proxy හරහා යොමු කිරීම
    if (targetUrl.includes('.m3u8') || contentType.includes('mpegurl')) {
      let text = await response.text();
      const baseUrl = targetUrl.substring(0, targetUrl.lastIndexOf('/') + 1);

      const rewritten = text.split('\n').map(line => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return line;
        const absoluteUrl = trimmed.startsWith('http') ? trimmed : baseUrl + trimmed;
        return `/api/proxy?url=${encodeURIComponent(absoluteUrl)}&referer=${encodeURIComponent(referer)}`;
      }).join('\n');

      res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
      return res.status(200).send(rewritten);
    }

    // වීඩියෝ කොටස් (.ts / .mp4) කෙළින්ම Stream කිරීම
    res.setHeader('Content-Type', contentType || 'video/mp2t');
    const buffer = Buffer.from(await response.arrayBuffer());
    res.status(200).send(buffer);
  } catch (err) {
    res.status(500).send(err.message);
  }
}
