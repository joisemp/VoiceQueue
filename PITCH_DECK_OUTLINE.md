# VoiceQueue — Pitch Deck Outline (7 slides)

Use this outline to build a short PDF deck.

## Slide 1 — Problem

- Physical queues at diagnostic centres, clinics, salons, and banks waste hours
- Apps assume literacy, small taps, and English-first flows
- Seniors and first-time users abandon digital queues
- Result: crowding, missed turns, and distrust of “smart” systems

## Slide 2 — Our users

- Senior citizens who prefer speaking over typing
- Parents juggling errands with one free hand
- People with limited digital skills in cities and small towns
- Busy adults who need a reliable turn without standing in line

## Slide 3 — Solution and demo

- VoiceQueue: one large mic, voice-first booking, text always on screen
- Works in English, Hindi, Kannada, Tamil, and Hinglish
- Virtual token with live wait estimate and turn alert
- **Demo screenshot:** token card + transcript + centre cards on a phone frame

## Slide 4 — What it depends on

- Browser speech accuracy (Chrome / Web Speech API)
- Live queue data from partner centres (today: mock data)
- Internet connectivity on the user’s phone
- Regional language support and clear confirmation UX

## Slide 5 — Launch plan

- Pilot with **10 diagnostic centres in one city**
- Expand to clinics, salons, and banks
- Partnership model: centres publish queue status; VoiceQueue owns the voice UX
- Success metric: **cut physical waiting time by 50%** for booked users

## Slide 6 — Impact and key risk

- Impact: dignity for seniors, calmer waiting rooms, higher centre throughput
- Key risk: speech misrecognition in noisy Indian environments
- Mitigation: clarify-before-confirm, tap fallbacks, Demo mode, offline-friendly UI copy

## Slide 7 — Team and ask

- Team: product + eng building a browser-only prototype (no paid APIs)
- Ask: pilot partners (labs), city introductions, and design-partner feedback
- Near-term: connect real queue feeds over HTTPS and ship a PWA
