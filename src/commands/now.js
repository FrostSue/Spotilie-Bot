const { InputFile, InlineKeyboard } = require('grammy');
const { getNowPlaying } = require('../api');
const { generateNowPlayingCard } = require('../card');

async function handleNow(ctx) {
  const userId = String(ctx.from.id);
  try {
    const data = await getNowPlaying(userId);
    let track;

    if (data.is_playing) {
      track = { ...data.track, isPlaying: true };
    } else if (data.last_played) {
      track = { ...data.last_played, isPlaying: false };
    } else {
      return ctx.reply('Nothing has been played yet. Start listening on Spotify!');
    }

    const imgBuffer = await generateNowPlayingCard({
      trackName: track.track_name,
      artistName: track.artist_name,
      albumName: track.album_name,
      albumArt: track.album_art,
      isPlaying: track.isPlaying,
      progressMs: track.progress_ms,
      durationMs: track.duration_ms,
    });

    const keyboard = new InlineKeyboard()
      .url('▶ Play on Spotify', `https://open.spotify.com/track/${track.track_id}`);

    await ctx.replyWithPhoto(new InputFile(imgBuffer, 'now-playing.png'), {
      reply_markup: keyboard,
    });
  } catch (err) {
    if (err.response?.status === 400 || err.message?.includes('Missing user_id') || err.message?.includes('Not authenticated')) {
      return sendAuthPrompt(ctx, userId);
    }
    await ctx.reply(`Error: ${err.message}`);
  }
}

function sendAuthPrompt(ctx, userId) {
  const BASE = process.env.SPOTILIE_API_URL || 'http://localhost:3000';
  const keyboard = new InlineKeyboard()
    .url('🔗 Connect Spotify', `${BASE}/auth/login?user_id=${userId}`);
  return ctx.reply(
    '❌ Your Spotify account is not connected yet.\n\nTap the button below to authorize, then come back and try again.',
    { reply_markup: keyboard }
  );
}

module.exports = { handleNow, sendAuthPrompt };
