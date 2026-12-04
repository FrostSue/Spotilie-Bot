# Spotilie Bot

Telegram bot for Spotilie — sends beautifully designed now-playing cards, recent plays, and listening stats.

## Features

- `/now` — Canvas-rendered card: blurred album art background, progress bar, track/artist/album info
- `/recent` — Last 5 played tracks with timestamps
- `/stats` — Weekly top tracks and artists with total listening time
- Rich card design: 600×180px, green accent bar, Spotilie watermark

## Stack

- Node.js 20+, Grammy (Telegram Bot Framework)
- `@napi-rs/canvas` for card image generation
- Reads from [Spotilie](https://github.com/FrostSue/Spotilie) API

## Setup

1. Start [Spotilie](https://github.com/FrostSue/Spotilie) first
2. Create a Telegram bot via [@BotFather](https://t.me/botfather) and copy the token

```bash
git clone https://github.com/FrostSue/Spotilie-Bot.git
cd Spotilie-Bot
npm install
cp .env.example .env
# Fill TELEGRAM_BOT_TOKEN and SPOTILIE_API_URL
npm start
```

## Environment Variables

| Variable | Description |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Token from @BotFather |
| `SPOTILIE_API_URL` | URL of running Spotilie instance (default: `http://localhost:3000`) |

## Commands

| Command | Description |
|---|---|
| `/start` | Welcome message |
| `/now` | Now playing card image |
| `/recent` | Last 5 played tracks |
| `/stats` | Weekly listening stats |

## License

MIT
