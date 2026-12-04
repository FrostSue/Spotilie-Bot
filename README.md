# Spotilie Bot

> Telegram bot for [Spotilie](https://github.com/FrostSue/Spotilie) — live now-playing cards, recent plays, weekly stats, and inline mode.

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- `/now` — Canvas-rendered card: blurred album art, progress bar, track info + **Play on Spotify** button
- `/recent` — Last 5 played tracks with timestamps and per-track Spotify links
- `/stats` — Weekly top tracks and artists with total listening time
- **Inline mode** — type `@Spotilie_bot` in any chat to share now-playing
- Rich card design: 600×180px, green accent bar, Spotilie watermark

## Stack

- Node.js 20+, [Grammy](https://grammy.dev) (Telegram Bot Framework)
- `@napi-rs/canvas` for card image generation
- Reads from [Spotilie](https://github.com/FrostSue/Spotilie) API

## Setup

1. Start [Spotilie](https://github.com/FrostSue/Spotilie) first
2. Create a bot via [@BotFather](https://t.me/botfather) and copy the token
3. Enable inline mode: send `/setinline` to BotFather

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
| `TELEGRAM_BOT_TOKEN` | Token from [@BotFather](https://t.me/botfather) |
| `SPOTILIE_API_URL` | URL of running Spotilie instance (default: `http://localhost:3000`) |

## Commands

| Command | Description |
|---|---|
| `/start` | Welcome message |
| `/now` | Now playing card with Spotify button |
| `/recent` | Last 5 played tracks |
| `/stats` | Weekly listening stats |

## Inline Mode

Type `@Spotilie_bot` (+ anything) in any Telegram chat to share what's playing as a message with a Spotify button.

Enable it in BotFather with `/setinline`.

## License

[MIT](LICENSE) © FrostSue
