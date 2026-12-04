const { getStats } = require('../api');

async function handleStats(ctx) {
  try {
    const data = await getStats('weekly');
    const top3 = data.topTracks.slice(0, 3).map((t, i) => `${i + 1}. ${t.track_name} — ${t.play_count}x`).join('\n');
    const top3artists = data.topArtists.slice(0, 3).map((a, i) => `${i + 1}. ${a.artist_name} — ${a.play_count} plays`).join('\n');

    const msg = `📊 This week\n\n🎵 ${data.totalPlays} plays · ${data.totalMinutes} minutes\n\nTop tracks:\n${top3}\n\nTop artists:\n${top3artists}`;
    await ctx.reply(msg);
  } catch (err) {
    await ctx.reply(`Error: ${err.message}`);
  }
}

module.exports = { handleStats };
