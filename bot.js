require('dotenv').config();
const { Bot, InlineKeyboard } = require('grammy');
const { handleNow } = require('./src/commands/now');
const { handleRecent } = require('./src/commands/recent');
const { handleStats } = require('./src/commands/stats');

const bot = new Bot(process.env.TELEGRAM_BOT_TOKEN);

bot.command('start', (ctx) => ctx.reply(
  `🎵 <b>Spotilie Bot</b>\n\nSee what I'm listening to on Spotify — live track cards, recent plays and weekly stats.\n\n` +
  `/now — what's playing right now\n/recent — last 5 tracks\n/stats — this week's top tracks & artists`,
  { parse_mode: 'HTML' }
));

bot.command('now', handleNow);
bot.command('recent', handleRecent);
bot.command('stats', handleStats);

bot.callbackQuery('refresh_now', async (ctx) => {
  await ctx.answerCallbackQuery({ text: 'Refreshing...' });
  await handleNow(ctx);
});

bot.callbackQuery('stats_alltime', async (ctx) => {
  await ctx.answerCallbackQuery({ text: 'All time stats coming soon!' });
});

bot.inlineQuery(/.*/, async (ctx) => {
  try {
    const axios = require('axios');
    const BASE = process.env.SPOTILIE_API_URL || 'http://localhost:3000';
    const { data } = await axios.get(`${BASE}/api/now-playing`);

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
        reply_markup: {
          inline_keyboard: [[{ text: '▶ Play on Spotify', url: spotifyUrl }]],
        },
      },
    ], { cache_time: 10 });
  } catch {
    await ctx.answerInlineQuery([]);
  }
});

bot.start({ onStart: () => console.log('Spotilie-Bot running') });
