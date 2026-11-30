# VoiceQueue

VoiceQueue is a voice-first virtual queue app for India. Tap one large microphone, say where you want to go in English, Hindi, Kannada, Tamil, or Hinglish, and book a turn at nearby diagnostic centres, clinics, salons, or banks — with every spoken line shown as text for seniors and first-time smartphone users.

## Features

- One-screen flow with a large mic button and live transcript
- Browser-only speech (Web Speech API) — no backend, no API keys
- Language detection and replies in English, Hindi, Kannada, and Tamil
- Centre cards, service buttons, confirmation dialog, and a large token card with queue progress
- Noise / low-confidence recovery, tap fallbacks, and Demo mode for quiet screen recordings
- Light and dark theme via shadcn/ui CSS variables

## Run it

```bash
git clone https://github.com/joisemp/VoiceQueue.git
cd VoiceQueue
docker compose up --build
```

Open **http://localhost:3000** in **Chrome** and allow microphone access.

> Microphone and geolocation only work on `localhost` or HTTPS. Do not use your machine’s LAN IP for the demo.

Stop the stack:

```bash
docker compose down
```

### Local development (optional)

```bash
npm install
npm run dev
```

No `.env` file and no API keys are required.

## Supported languages

- English (`en-IN`)
- Hindi (`hi-IN`)
- Kannada (`kn-IN`)
- Tamil (`ta-IN`)
- Hinglish mixing (e.g. “Mera turn book karo at the nearest lab”)

Say “Hindi mein bolo” or “speak English” to switch reply language.

## Tech stack

- Vite + React + TypeScript
- Tailwind CSS + shadcn/ui + lucide-react
- Web Speech API (`SpeechRecognition` / `speechSynthesis`)
- Docker multi-stage build (`node:20-alpine` → `nginx:alpine`)

## Project structure

```
src/
  components/ui/   # shadcn components (committed)
  data/            # mock centres, services, slots
  flow/            # state machine, intents, fuzzy match, confidence
  i18n/            # translations + language detection
  speech/          # recognition + synthesis wrappers
  App.tsx          # single-screen UI
Dockerfile
docker-compose.yml
nginx.conf
```

## Tests

```bash
npm test
```

## Known limitations

- Queue data and centres are mock JSON in memory
- Browser speech accuracy varies by accent, noise, and device
- Microphone / geolocation require localhost or HTTPS
- Best experience in Chromium-based browsers

## Live demo

_Coming soon — add your deployed HTTPS link here._

## License

MIT
