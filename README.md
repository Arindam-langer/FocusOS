# FocusOS

FocusOS is a sleek, minimal focus dashboard designed to bring all your essential productivity tools (whiteboards, tasks, pomodoro timers, notes, and music) into a single workspace.

> *"Does this help me focus or does it just look cool?"*

---

## Why FocusOS?

When working or studying, context switching kills focus. Jumping between Spotify, Todo apps, Notes, Excalidraw, and Timers fragments attention. FocusOS consolidates these into a single, cohesive, local-first workspace that gets out of your way.

---

## Core Features

* **Dashboard**: Central hub displaying your daily tasks, focus time streak, pomodoro timer, music player, and recent boards.
* **Boards (Infinite Workspace)**: Interactive canvas (powered by Excalidraw) for visual notes, diagrams, sticky notes, and brainstorming.
* **Tasks**: Fast task manager with priorities and categories.
* **Pomodoro Timer**: Integrated timer supporting custom work/break intervals and tracking focus sessions.
* **Audio Integration**: Ambient background sounds (rain, forest, fireplace) and mini player integration.
* **Dark Minimal Aesthetic**: High-contrast, sharp 1px borders, Linear/Vercel-inspired dark theme designed to minimize distraction.

---

## Tech Stack & Architecture

* **Framework**: [Next.js](https://nextjs.org/) (App Router, React 19, TypeScript)
* **Package Manager / Runtime**: [Bun](https://bun.sh/)
* **Styling**: Tailwind CSS
* **State Management**: [Zustand](https://github.com/pmndrs/zustand) with `localStorage` persistence (Local-First MVP)
* **Canvas**: `@excalidraw/excalidraw`

---

## Getting Started

First, install dependencies (if not already installed):

```bash
bun install
```

Run the development server:

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to launch FocusOS.

---

## Development Roadmap

### Phase 0: Architecture & Mockups (Completed)
- [x] Defined local-first architecture (Zustand + `localStorage`)
- [x] Finalized dark minimal UI aesthetic
- [x] Initialized Next.js project with Bun, TypeScript, and Tailwind CSS

### Phase 1: Foundation & Core Layout (In Progress)
- [ ] Install component libraries (`shadcn/ui`, `lucide-react`)
- [ ] Build global layout frame (Left Sidebar, Main Dashboard, Right Utility Panel)
- [ ] Implement dark mode design system & tokens
- [ ] Basic task manager & local persistence

### Phase 2: Workspace & Boards
- [ ] Integrate Excalidraw canvas wrapper
- [ ] Board auto-saving to local storage
- [ ] Sticky notes, drawing tools, and object management

### Phase 3: Productivity & Audio
- [ ] Pomodoro session logging & focus analytics
- [ ] Spotify player integration & ambient sound mixer
- [ ] Markdown notes page

### Phase 4: Polish & Offline Support
- [ ] Command palette (`Ctrl+K`)
- [ ] Import / Export board data
- [ ] Advanced personalization & themes
