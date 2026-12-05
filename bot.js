require('dotenv').config();
const axios = require('axios');
const { Bot, InlineKeyboard } = require('grammy');
const { handleNow } = require('./src/commands/now');
const { handleRecent } = require('./src/commands/recent');
const { handleStats } = require('./src/commands/stats');

const bot = new Bot(process.env.TELEGRAM_BOT_TOKEN);
const BASE = process.env.SPOTILIE_API_URL || 'http://localhost:3000';

async function isConnected(userId) {
  try {
    const res = await axios.get(`${BASE}/api/now-playing`, { params: { user_id: userId } });
    return res.status === 200;
  } catch (err) {
    return err.response?.status !== 400;
  }
}

function connectKeyboard(userId) {
  return new InlineKeyboard().url('🔗  Connect Spotify', `${BASE}/auth/login?user_id=${userId}`);
}

bot.command('start', async (ctx) => {
  const userId = String(ctx.from.id);
  const name = ctx.from.first_name || 'there';
  const connected = await isConnected(userId);

  if (connected) {
    return ctx.reply(
      `👋 Hey ${name}!\n\n` +
      `Your Spotify is already connected to Spotilie.\n\n` +
      `<b>Commands</b>\n` +
      `/now — currently playing\n` +
      `/recent — last 5 tracks\n` +
      `/stats — weekly listening stats\n` +
      `/disconnect — unlink your Spotify`,
      { parse_mode: 'HTML' }
    );
  }

  return ctx.reply(
    `👋 Hey ${name}! Welcome to <b>Spotilie</b>.\n\n` +
    `Track your Spotify listening — now-playing cards, recent plays and weekly stats. ` +
    `Share what you're listening to with one tap.\n\n` +
    `<b>To get started, connect your Spotify account:</b>`,
    { parse_mode: 'HTML', reply_markup: connectKeyboard(userId) }
  );
});

bot.command('connect', async (ctx) => {
  const userId = String(ctx.from.id);
  const connected = await isConnected(userId);

  if (connected) {
    return ctx.reply(
      `✅ Your Spotify is already connected.\n\nUse /disconnect to unlink it.`
    );
  }

  return ctx.reply(
    `🔗 <b>Connect your Spotify</b>\n\n` +
    `Tap the button below, authorize Spotilie on Spotify, then come back here.`,
    { parse_mode: 'HTML', reply_markup: connectKeyboard(userId) }
  );
});

bot.command('disconnect', async (ctx) => {
  const userId = String(ctx.from.id);
  try {
    await axios.delete(`${BASE}/auth/token`, { params: { user_id: userId } });
    ctx.reply(`✅ Your Spotify account has been disconnected.\n\nUse /connect to link it again.`);
  } catch {
    ctx.reply(`⚠️ Could not disconnect. Try again later.`);
  }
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
      title = `▶  ${t.track_name}`;
      description = `${t.artist_name} — ${t.album_name}`;
      spotifyUrl = `https://open.spotify.com/track/${t.track_id}`;
      thumb = t.album_art;
    } else if (data.last_played) {
      const t = data.last_played;
      title = `◼  ${t.track_name}`;
      description = `Last played · ${t.artist_name}`;
      spotifyUrl = `https://open.spotify.com/track/${t.track_id}`;
      thumb = t.album_art;
    } else {
      return ctx.answerInlineQuery([]);
    }

    await ctx.answerInlineQuery([{
      type: 'article',
      id: '1',
      title,
      description,
      thumbnail_url: thumb || undefined,
      input_message_content: {
        message_text: `🎵 <b>${title}</b>\n${description}\n\n<a href="${spotifyUrl}">▶ Play on Spotify</a>`,
        parse_mode: 'HTML',
      },
      reply_markup: { inline_keyboard: [[{ text: '▶  Play on Spotify', url: spotifyUrl }]] },
    }], { cache_time: 10 });
  } catch {
    await ctx.answerInlineQuery([]);
  }
});

bot.start({ onStart: () => console.log('Spotilie-Bot running') });
