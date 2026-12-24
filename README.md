# Hebrew Espanol Word Bridge

Learn Hebrew through Spanish, so neither language rusts.

**Live demo:** https://hebrew-espanol-word-bridge.lovable.app

I live in Spain and I want to keep both languages alive. Most Hebrew courses teach you through English, which does nothing for my Spanish. This one flips it - every explanation is in Spanish, and every lesson makes you translate in both directions, so your Spanish gets a workout at the same time as your Hebrew.

It starts from zero, with the alphabet, and builds up to words, phrases and full sentences.

## What it does

- **Lessons from the alphabet** - a path that starts with the alefbet and works up through vocabulary, phrases and sentences, all explained in Spanish.
- **Flashcards and quizzes** - learn cards, multiple choice, word tiles and type-the-translation exercises.
- **Translation both ways** - every item is tracked Hebrew to Spanish and Spanish to Hebrew as separate cards, so you practise producing both languages, not just recognising them.
- **Spaced repetition** - an SM-2 style scheduler in `src/lib/srs.ts` brings words back just before you would forget them, with grades from "otra vez" to "fácil".
- **Vowel marks you can hide** - toggle niqqud on while you are learning to read, then switch it off to read Hebrew the way it is actually written. Transliteration can be toggled too.
- **Right-to-left done properly** - Hebrew renders RTL where it should, mixed in with left-to-right Spanish.
- **Audio pronunciation** - tap to hear a word spoken using the browser's speech synthesis with a Hebrew voice.
- **Progress that sticks around** - completed lessons, review cards, XP and streak are saved in `localStorage`, so there is no account and nothing to sign up for.
- **Tests** - Vitest suites cover the spaced repetition scheduler, the exercise logic and app routing.

## Stack

- TypeScript and React
- TanStack Start and TanStack Router
- Tailwind CSS
- Vite and Vitest
- Built with [Lovable](https://lovable.dev)

## Run it locally

You need Node.js and npm.

```sh
git clone https://github.com/robspitz/hebrew-espanol-word-bridge.git
cd hebrew-espanol-word-bridge
npm i
npm run dev
```

Other scripts from `package.json`:

```sh
npm run build     # production build
npm run preview   # preview the production build
npm test          # run the Vitest suite once
npm run lint      # ESLint
npm run format    # Prettier
```

## A note on syncing

This repo syncs two-way with Lovable. Changes made in the Lovable editor are committed here, and pushes to `main` on GitHub sync back into Lovable.
