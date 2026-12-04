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

bot.start({ onStart: () => console.log('Spotilie-Bot running') });
