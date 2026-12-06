# மறைந்த சொல் (Hidden Word)

A Tamil game-show version of the *Hidden Word* match from The Devil's Plan: Dead Again.
An AI scores how similar each clue is to a secret noun. Participants write on whiteboards; the **admin** types in what they write; the **audience screen** shows the board live.

## How the game works
- Each turn one player is the **setter**. The admin opens the private word picker and shows the five Tamil nouns to the setter. The setter selects one word, then the admin returns to the dashboard.
- The setter writes clues on a whiteboard. The admin types each clue; the AI returns a similarity %. Up to 5 clues per stage.
- A clue that reaches the score target (90% by default) ends the stage. If none reaches it, the **AI reveals its own best clue**.
- Everyone else has 2.5 minutes to guess. The admin ticks who guessed right.
- Points: each correct guesser gets **1**. If nobody guesses, the setter gets **1 / 2 / 3** for stage 1 / 2 / 3, times the round number (**x1, x2, x3**, and so on).
- Everyone is setter once per round. The default game has 3 rounds.

## Practice

Select **பயிற்சி** from the admin console, enter a Tamil word, and try clues. Practice uses the game’s judge and threshold. Clue history stays on the practice page and never affects the live game.

## Rehearsal
Play a rehearsal in the real game, then open **மறுதொடக்கம்** on the admin page and press **சுற்று 1 இலிருந்து தொடங்கு**. Scores reset and the game restarts at round 1 with the same players. Select **புதிய வீரர்களுடன் தொடங்கு** to return to name entry while keeping the used-word history. Every word that was ever shown to a setter is remembered, so rehearsal words never come back. **பயன்படுத்திய சொற்களை அழி** clears that list for a brand-new show. The list is kept in `data/state.json`.

## Settings
Open **விளையாட்டு அமைப்புகள்** in the admin console to set the number of rounds and the score target. These settings survive restarts. The AI judge scores clues in the live game and practice. The default five clues per stage and 2.5-minute guess timer are configured in `server.js`.

## Setup
```bash
npm install
cp .env.example .env     # set ADMIN_PASSWORD and OPENAI_API_KEY
npm start
```
- Admin console: `http://localhost:3000/admin.html`
- Audience screen (open on the projector): `http://localhost:3000/screen.html`

Get an [OpenAI API key](https://platform.openai.com/api-keys) and set `MOCK=0` for live word generation and scoring. With `MOCK=1`, scores are derived from a hash and words come from a fixed list.

### Local AI with no API key

Install and open [Ollama](https://ollama.com/download), then run `ollama pull gemma3:12b` (an 8.2 GB download). Set `AI_PROVIDER=ollama` and `MOCK=0` in `.env`, then restart with `npm start`. The local model generates words and fallback clues and scores the players' clues using the same rules. Use the practice page to check Tamil clue pairs before the show.

### Share a practice link

With local Ollama enabled, set `PUBLIC_TRIAL_PORT=3002` in `.env` and start the app. Run `cloudflared tunnel --url http://127.0.0.1:3002` and send contestants the generated HTTPS URL. This listener serves only the practice page and its scoring endpoint. The URL is temporary and requires this computer, Ollama, the app, and the tunnel to stay running.

## Notes
- The API key and the hidden word stay on the server. The audience screen only receives public state (the word is sent only at the reveal).
- In live mode, OpenAI generates words and fallback clues and scores clue similarity. The same word + clue is **cached** during a game so it always gets the same score.
- Game state is saved to `data/state.json`, so a server restart keeps the game. Use HTTPS and a strong `ADMIN_PASSWORD` if you deploy it publicly.
- Model: set `MODEL` in `.env` (default `gpt-4.1-mini`).
- The server listens locally by default. Set `HOST=0.0.0.0` to reach it from another device on your network.
- Guesses are marked by the admin by eye, so Tamil spelling variants are not an issue.
