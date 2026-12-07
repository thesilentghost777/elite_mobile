// An MP4 is media, not a page to navigate to. Keep embeds only for YouTube.
export function lessonVideoSource(url) {
  const parsed = new URL(url);
  if (['www.youtube.com', 'youtube.com', 'youtu.be', 'www.youtube-nocookie.com'].includes(parsed.hostname)) {
    return { uri: url };
  }
  if (!['https:', 'http:'].includes(parsed.protocol)) {
    throw new Error('URL vidéo non prise en charge');
  }
  const escaped = url.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
    .replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#39;');
  return { html: `<!DOCTYPE html><html lang="fr"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<style>html,body{margin:0;height:100%;background:#000;color:#fff;font-family:Arial,sans-serif}video{width:100%;height:100%;object-fit:contain}p{position:absolute;inset:25% 16px;text-align:center}</style>
</head><body><video id="player" src="${escaped}" controls autoplay playsinline preload="metadata"></video>
<p id="error" hidden>La vidéo ne peut pas être chargée. Vérifiez votre connexion ou réessayez plus tard.</p>
<script>document.getElementById('player').addEventListener('error',function(){this.hidden=true;document.getElementById('error').hidden=false;});</script>
</body></html>` };
}
