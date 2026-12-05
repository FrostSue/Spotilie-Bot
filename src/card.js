const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');

const CARD_W = 600;
const CARD_H = 180;

async function generateNowPlayingCard({ trackName, artistName, albumName, albumArt, isPlaying, progressMs, durationMs }) {
  const canvas = createCanvas(CARD_W, CARD_H);
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#121212';
  ctx.roundRect(0, 0, CARD_W, CARD_H, 16);
  ctx.fill();

  // Album art with blur background effect
  if (albumArt) {
    try {
      const img = await loadImage(albumArt);
      // Blurred large background art
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.filter = 'blur(20px)';
      ctx.drawImage(img, -20, -20, CARD_W + 40, CARD_H + 40);
      ctx.filter = 'none';
      ctx.restore();

      // Sharp album art square
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(20, 20, 140, 140, 10);
      ctx.clip();
      ctx.drawImage(img, 20, 20, 140, 140);
      ctx.restore();
    } catch (_) { /* skip if image fails */ }
  }

  // Green left accent bar
  ctx.fillStyle = '#1DB954';
  ctx.fillRect(0, 0, 4, CARD_H);

  // Status indicator
  ctx.fillStyle = isPlaying ? '#1DB954' : '#737373';
  ctx.font = '500 11px -apple-system, sans-serif';
  ctx.fillText(isPlaying ? '▶  NOW PLAYING' : '◼  LAST PLAYED', 176, 44);

  // Track name
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px -apple-system, sans-serif';
  const shortTrack = trackName.length > 30 ? trackName.substring(0, 28) + '…' : trackName;
  ctx.fillText(shortTrack, 176, 76);

  // Artist name
  ctx.fillStyle = '#B3B3B3';
  ctx.font = '500 15px -apple-system, sans-serif';
  const shortArtist = artistName.length > 36 ? artistName.substring(0, 34) + '…' : artistName;
  ctx.fillText(shortArtist, 176, 100);

  // Album name
  ctx.fillStyle = '#737373';
  ctx.font = '400 13px -apple-system, sans-serif';
  const shortAlbum = albumName.length > 40 ? albumName.substring(0, 38) + '…' : albumName;
  ctx.fillText(shortAlbum, 176, 120);

  // Progress bar background
  const barX = 176, barY = 144, barW = CARD_W - 196, barH = 4;
  ctx.fillStyle = '#2a2a2a';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 2);
  ctx.fill();

  // Progress bar fill
  if (progressMs && durationMs) {
    const pct = Math.min(progressMs / durationMs, 1);
    ctx.fillStyle = '#1DB954';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * pct, barH, 2);
    ctx.fill();
  }

  // Spotilie watermark — top right
  ctx.fillStyle = '#1DB954';
  ctx.font = '700 12px -apple-system, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Spotilie', CARD_W - 16, 30);
  ctx.textAlign = 'left';

  // Duration text
  const fmtTime = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`; };
  if (progressMs && durationMs) {
    ctx.fillStyle = '#737373';
    ctx.font = '400 11px -apple-system, sans-serif';
    ctx.fillText(fmtTime(progressMs), barX, barY + 18);
    ctx.textAlign = 'right';
    ctx.fillText(fmtTime(durationMs), barX + barW, barY + 18);
    ctx.textAlign = 'left';
  }

  return canvas.toBuffer('image/png');
}

module.exports = { generateNowPlayingCard };
