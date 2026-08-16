# FocusOS

FocusOS is a minimal, highly cohesive focus dashboard designed to bring all your essential productivity tools—tasks, pomodoro timers, notes, whiteboards, and music—into a single workspace. By eliminating context switching, FocusOS helps users achieve and maintain a deep flow state. Or it can just look cool like whats that focus thing u do, i mean it provides mind dumps

> *"Does this help me focus or does it just look cool?"*

**🌐 Live Demo:** [https://focus-os-ochre.vercel.app/](https://focus-os-ochre.vercel.app/)

![FocusOS Demo](./public/focus-os.gif)

---
```FYI this part of Readme is AI slop for real```
## Architecture & Technical Overview

This section outlines the core technical decisions, state management patterns, and file structure of the project, designed to provide deep context for anyone contributing to or reviewing the codebase.

### Tech Stack & Architecture
- **Framework:** [Next.js](https://nextjs.org/) (App Router, React, TypeScript).
- **Package Manager / Runtime:** [Bun](https://bun.sh/)
- **State Management:** [Zustand](https://github.com/pmndrs/zustand)
- **Styling:** Tailwind CSS (Focus on dark, minimal, 1px border aesthetic inspired by Linear/Vercel).
- **Authentication:** NextAuth (Google OAuth for primary account login).
- **Key External Integrations:**
  - `@excalidraw/excalidraw` for interactive Boards.
  - `@tiptap/react` for rich text markdown Notes.
  - Custom embedded iFrame widget for Music (Spotify/YouTube) to bypass strict API paywalls.

### Core Modules & Implementation Details

1. **State Management & "Try Before You Buy" UX**
   - **File:** `src/store/useNoteStore.ts`, `src/store/useCoreStore.ts`
   - **Pattern:** The application utilizes Zustand for global state. Crucially, it features a "local fallback" mechanism. If a user is unauthenticated (NextAuth session is null), the store falls back to `localStorage` to allow the creation of a single note/timer state. When they hit the limit, it prompts them to log in. Optimistic UI updates are used throughout the store for immediate feedback.

2. **Notes Module (Tiptap)**
   - **Files:** `src/app/notes/page.tsx`, `src/components/Notes/TiptapEditor.tsx`
   - **Details:** Markdown-compatible rich text editor using Tiptap. Supports live preview toggling and debounced autosave to the backend API (`/api/notes`).

3. **Boards Module (Excalidraw)**
   - **Files:** `src/app/boards/page.tsx`, `src/components/Boards/ExcalidrawWrapper.tsx`
   - **Details:** Infinite canvas wrapper. It stores the `elements` and `appState` JSON arrays to the database. Excalidraw is dynamically imported to avoid SSR issues.

4. **Audio & Timer (Pomodoro)**
   - **Files:** `src/components/Core/RightPanel.tsx`, `src/app/timer/page.tsx`
   - **Details:** Global ambient audio state (White noise, rain, etc.) managed via Web Audio API. Pomodoro timer features custom work/break intervals and a "Zen Mode" utilizing the browser's Fullscreen API.

5. **Security & API Routes**
   - **Files:** `src/app/api/...`, `src/proxy.ts`
   - **Details:** 
     - Replaced `middleware.ts` with `proxy.ts` (Next.js 16+ convention).
     - Strict IDOR (Insecure Direct Object Reference) prevention checking user session IDs against resource ownership.
     - Rate limiting and CORS configurations are applied at the API level.

6. **Strict Typing**
   - The codebase strictly enforces TypeScript rules. There are zero `any` types permitted.

---
```this is the real me```
---

## Why FocusOS?

When working or studying, context switching kills focus. Jumping between Spotify, Todo apps, Notes, Excalidraw, and Timers fragments attention. FocusOS consolidates these into a single, cohesive, local-first workspace that gets out of your way.

---

## Core Features

* **Dashboard**: Central hub displaying your daily tasks, focus time streak, pomodoro timer, music player, and recent boards.
* **Boards (Infinite Workspace)**(Now mind dump): Interactive canvas where users can add sticky notes with random thoughts and comeback to them like you do in exam seasons like sitcking papers on the wall.
* **Tasks**: Fast task manager with priorities and categories.
* **Pomodoro Timer**: Integrated timer supporting custom work/break intervals and tracking focus sessions.
* **Audio Integration**: Ambient background sounds (rain, forest, fireplace) and mini player integration.
* **Dark Minimal Aesthetic**: High-contrast, sharp 1px borders, Linear/Vercel-inspired dark theme designed to minimize distraction.

---
## 🏗️ Build in Public & Raw Notes

I believe in transparent development. If you are curious about the raw, unfiltered problem-solving journey—including technical pivots (like why I dropped the Spotify API), architectural debates, and unpolished feature dumps—check out the development logs:

- [Project Rough Ideas Folder](./Project%20rough%20ideas/)


### Upcoming
- [ ] Settings Page and Global Preference Customization
- [ ] MonkeyType Focus Typing Speed Widget Integration
- [ ] This is a feature called intensive focus work or something similar for 2 hour german comes and sees if you are working or not.
- [ ] 1 hour silence randomly broken by something content focus mode lets call it anxiety work mode video runs side by side with the timer in this mode  

---
---

## Getting Started (For my Local Guys)

First, install dependencies using Bun:

```bash
bun install
```

Set up your environment variables by copying the example file:
```bash
cp .env.example .env.local
```
*(Ensure you add your NextAuth secret, Google OAuth IDs, and database URLs if configured).*

Run the development server:

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to launch FocusOS.

---

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.
