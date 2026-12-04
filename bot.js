require('dotenv').config();
const { Bot } = require('grammy');
const { handleNow } = require('./src/commands/now');
const { handleRecent } = require('./src/commands/recent');
const { handleStats } = require('./src/commands/stats');

const bot = new Bot(process.env.TELEGRAM_BOT_TOKEN);

bot.command('start', (ctx) => ctx.reply('🎵 Spotilie Bot\n\n/now — currently playing\n/recent — last 5 tracks\n/stats — weekly stats'));
bot.command('now', handleNow);
bot.command('recent', handleRecent);
bot.command('stats', handleStats);

bot.start({ onStart: () => console.log('Spotilie-Bot running') });
