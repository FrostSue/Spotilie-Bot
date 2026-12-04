const { getRecentlyPlayed } = require('../api');

async function handleRecent(ctx) {
  try {
    const items = await getRecentlyPlayed(5);
    if (!items.length) return ctx.reply('No recent plays found.');

    const lines = items.map((t, i) => {
      const ago = getTimeAgo(t.played_at);
      return `${i + 1}. ${t.track_name}\n   ${t.artist_name} · ${ago}`;
    });

    await ctx.reply(`🎵 Recent plays\n\n${lines.join('\n\n')}`, { parse_mode: 'HTML' });
  } catch (err) {
    await ctx.reply(`Error: ${err.message}`);
  }
}

function getTimeAgo(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return new Date(ts).toLocaleDateString();
}

module.exports = { handleRecent };
