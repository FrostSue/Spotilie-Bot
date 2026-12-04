const { InputFile, InlineKeyboard } = require('grammy');
const { getNowPlaying } = require('../api');
const { generateNowPlayingCard } = require('../card');

async function handleNow(ctx) {
  try {
    const data = await getNowPlaying();
    let track;

    if (data.is_playing) {
      track = { ...data.track, isPlaying: true };
    } else if (data.last_played) {
      track = { ...data.last_played, isPlaying: false };
    } else {
      return ctx.reply('Nothing has been played yet.');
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
      .url('▶ Play on Spotify', `https://open.spotify.com/track/${track.track_id}`)
      .row()
      .text('🔄 Refresh', 'refresh_now');

    await ctx.replyWithPhoto(new InputFile(imgBuffer, 'now-playing.png'), {
      reply_markup: keyboard,
    });
  } catch (err) {
    await ctx.reply(`Error: ${err.message}`);
  }
}

module.exports = { handleNow };
