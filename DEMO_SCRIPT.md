# VoiceQueue Demo Script (2:45)

Screen-record in Chrome at **http://localhost:3000**. Enable **Demo mode** before you start if the room is noisy.

## 0:00 – 0:20 · Problem

**On screen:** VoiceQueue home, large mic visible.

**Say (voice-over):**  
“In India, people still wait in long lines at labs and clinics. Seniors and busy parents struggle with apps full of forms. VoiceQueue lets you book a turn by speaking — one mic, one flow.”

## 0:20 – 1:10 · English booking by voice

1. Tap the mic (or use Demo → English sample).
2. App: “Namaste! Where would you like to book your turn?”
3. You: “Book my turn at the nearest diagnostic centre.”
4. Show three centre **Cards**. App lists Sri Lab, Apollo, City Care.
5. You: “Sri Lab” (or tap Sri Lab).
6. App asks for blood test / X-ray / consultation — tap or say **Blood test**.
7. **AlertDialog** confirms token — say **Yes** or tap Yes.
8. Huge token card appears with people ahead and Progress bar.

**Voice-over:** “Booked in under a minute, with every line shown as text.”

## 1:10 – 1:40 · Hindi / Hinglish switch

1. Say: “Hindi mein bolo.”
2. Say: “Mera turn book karo at the nearest lab” (or tap Hinglish sample on a fresh retry if needed).
3. Show the app replying in Hindi while keeping words like “token” and place names.

**Voice-over:** “It detects language from the first sentence — including Hinglish — and answers in that language.”

## 1:40 – 2:10 · Noise and misheard recovery

1. Turn on **Simulate noise**.
2. Speak or send any phrase — app asks “Did you say …?”
3. Say **No**, then show recovery; or force a second low-confidence path until “It is noisy here…”
4. Point at tap options / Call centre after repeated failures if shown.

**Voice-over:** “When speech is unclear, VoiceQueue clarifies — it never books without an explicit yes.”

## 2:10 – 2:30 · Reschedule / cancel with confirmation

1. With an active token, say “Reschedule to evening.”
2. Tap an evening slot → confirmation dialog → Yes.
3. Say “Cancel my booking” → dialog asks again → show that cancel needs Yes.

**Voice-over:** “Reschedule and cancel always ask for confirmation first.”

## 2:30 – 2:45 · Turn alert and close

1. Tap **Speed up queue**.
2. Banner + Sonner toast + spoken: “Your turn is near. Please reach Sri Lab in 10 minutes.”
3. End on the token card.

**Closing line:** “VoiceQueue — skip the line, keep your dignity. One mic for every Indian language home.”
