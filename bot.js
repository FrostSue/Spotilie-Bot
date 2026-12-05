require('dotenv').config();
const axios = require('axios');
const { Bot, InlineKeyboard } = require('grammy');
const { handleNow, sendAuthPrompt } = require('./src/commands/now');
const { handleRecent } = require('./src/commands/recent');
const { handleStats } = require('./src/commands/stats');

const bot = new Bot(process.env.TELEGRAM_BOT_TOKEN);
const BASE = process.env.SPOTILIE_API_URL || 'http://localhost:3000';

bot.command('start', async (ctx) => {
  const userId = String(ctx.from.id);
  let isAuthed = false;
  try {
    await axios.get(`${BASE}/api/now-playing`, { params: { user_id: userId } });
    isAuthed = true;
  } catch (err) {
    isAuthed = err.response?.status !== 400;
  }

  if (isAuthed) {
    return ctx.reply(
      `🎵 <b>Spotilie Bot</b>\n\nYour Spotify is connected. Try:\n/now — what's playing\n/recent — last 5 tracks\n/stats — this week's stats`,
      { parse_mode: 'HTML' }
    );
  }

  const keyboard = new InlineKeyboard()
    .url('🔗 Connect Spotify', `${BASE}/auth/login?user_id=${userId}`);
  return ctx.reply(
    `🎵 <b>Spotilie Bot</b>\n\nTrack your Spotify listening — now-playing cards, recent plays, and weekly stats.\n\nFirst, connect your Spotify account:`,
    { parse_mode: 'HTML', reply_markup: keyboard }
  );
});

bot.command('now', handleNow);
bot.command('recent', handleRecent);
bot.command('stats', handleStats);

bot.inlineQuery(/.*/, async (ctx) => {
  const userId = String(ctx.from.id);
  try {
    const { data } = await axios.get(`${BASE}/api/now-playing`, { params: { user_id: userId } });
    let title, description, spotifyUrl, thumb;

    if (data.is_playing && data.track) {
      const t = data.track;
      title = `▶ ${t.track_name}`;
      description = `${t.artist_name} — ${t.album_name}`;
      spotifyUrl = `https://open.spotify.com/track/${t.track_id}`;
      thumb = t.album_art;
    } else if (data.last_played) {
      const t = data.last_played;
      title = `◼ ${t.track_name}`;
      description = `Last played · ${t.artist_name}`;
      spotifyUrl = `https://open.spotify.com/track/${t.track_id}`;
      thumb = t.album_art;
    } else {
      return ctx.answerInlineQuery([]);
    }

    await ctx.answerInlineQuery([
      {
        type: 'article',
        id: '1',
        title,
        description,
        thumbnail_url: thumb || undefined,
        input_message_content: {
          message_text: `🎵 <b>${title}</b>\n${description}\n\n<a href="${spotifyUrl}">▶ Play on Spotify</a>`,
          parse_mode: 'HTML',
        },
        reply_markup: { inline_keyboard: [[{ text: '▶ Play on Spotify', url: spotifyUrl }]] },
      },
    ], { cache_time: 10 });
  } catch {
    await ctx.answerInlineQuery([]);
  }
});

bot.start({ onStart: () => console.log('Spotilie-Bot running') });
