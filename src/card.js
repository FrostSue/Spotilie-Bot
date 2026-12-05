const { createCanvas, loadImage } = require('@napi-rs/canvas');

const CARD_W = 600;
const CARD_H = 180;
const ART_W = 180;

async function generateNowPlayingCard({
  trackName, artistName, albumName, albumArt,
  isPlaying, progressMs, durationMs,
  userName, profilePhotoBuffer,
}) {
  const canvas = createCanvas(CARD_W, CARD_H);
  const ctx = canvas.getContext('2d');

  // Clip entire card to rounded rect
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, CARD_W, CARD_H, 16);
  ctx.clip();

  // Dark background
  ctx.fillStyle = '#121212';
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Album art — full left column with blurred bg
  if (albumArt) {
    try {
      const img = await loadImage(albumArt);

      // Blurred full-card background
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.filter = 'blur(24px)';
      ctx.drawImage(img, -20, -20, CARD_W + 40, CARD_H + 40);
      ctx.filter = 'none';
      ctx.globalAlpha = 1;
      ctx.restore();

      // Sharp album art left column
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, ART_W, CARD_H);
      ctx.clip();
      ctx.drawImage(img, 0, 0, ART_W, CARD_H);
      ctx.restore();

      // Gradient fade album art → dark on the right edge
      const grad = ctx.createLinearGradient(ART_W - 40, 0, ART_W + 10, 0);
      grad.addColorStop(0, 'rgba(18,18,18,0)');
      grad.addColorStop(1, 'rgba(18,18,18,0.92)');
      ctx.fillStyle = grad;
      ctx.fillRect(ART_W - 40, 0, 50, CARD_H);
    } catch (_) {}
  }

  // Dark overlay on right text area
  ctx.fillStyle = 'rgba(18,18,18,0.6)';
  ctx.fillRect(ART_W, 0, CARD_W - ART_W, CARD_H);

  const TX = ART_W + 14; // text start X

  // Profile photo circle (top right, only if available)
  let profileDrawn = false;
  if (profilePhotoBuffer) {
    try {
      const profileImg = await loadImage(profilePhotoBuffer);
      const pSize = 38;
      const pX = CARD_W - pSize - 12;
      const pY = 12;
      ctx.save();
      ctx.beginPath();
      ctx.arc(pX + pSize / 2, pY + pSize / 2, pSize / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(profileImg, pX, pY, pSize, pSize);
      ctx.restore();
      profileDrawn = true;
    } catch (_) {}
  }

  // Username
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 17px sans-serif';
  const maxNameW = profileDrawn ? CARD_W - TX - 60 : CARD_W - TX - 16;
  const displayName = truncate(ctx, userName || 'Unknown', maxNameW);
  ctx.fillText(displayName, TX, 34);

  // "is listening to"
  ctx.fillStyle = '#B3B3B3';
  ctx.font = '400 12px sans-serif';
  ctx.fillText('is listening to', TX, 52);

  // Track name
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 19px sans-serif';
  ctx.fillText(truncate(ctx, trackName, CARD_W - TX - 16), TX, 90);

  // Artist
  ctx.fillStyle = '#B3B3B3';
  ctx.font = '500 13px sans-serif';
  ctx.fillText(truncate(ctx, artistName, CARD_W - TX - 16), TX, 110);

  // Album
  ctx.fillStyle = '#737373';
  ctx.font = '400 12px sans-serif';
  ctx.fillText(truncate(ctx, albumName, CARD_W - TX - 16), TX, 128);

  // Progress bar
  const barX = TX, barY = 148, barW = CARD_W - TX - 16, barH = 3;
  ctx.fillStyle = '#333';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 2);
  ctx.fill();

  if (progressMs && durationMs) {
    const pct = Math.min(progressMs / durationMs, 1);
    ctx.fillStyle = '#1DB954';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * pct, barH, 2);
    ctx.fill();
  }

  // Time stamps
  const fmtTime = (ms) => {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  if (progressMs && durationMs) {
    ctx.fillStyle = '#737373';
    ctx.font = '400 10px sans-serif';
    ctx.fillText(fmtTime(progressMs), barX, barY + 15);
    ctx.textAlign = 'right';
    ctx.fillText(fmtTime(durationMs), barX + barW, barY + 15);
    ctx.textAlign = 'left';
  }

  // Spotilie branding
  ctx.fillStyle = '#1DB954';
  ctx.font = '700 10px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Spotilie', CARD_W - 10, CARD_H - 6);
  ctx.textAlign = 'left';

  ctx.restore(); // remove card clip

  return canvas.toBuffer('image/png');
}

function truncate(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 0 && ctx.measureText(t + '…').width > maxWidth) {
    t = t.slice(0, -1);
  }
  return t + '…';
}

module.exports = { generateNowPlayingCard };
