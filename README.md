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

## Project Rough Ideas & Planning

For detailed project architecture, design choices, feature dumps, and activity logs:

* [AL-Project-Struct-Idea.md](./Project%20rough%20ideas/AL-Project-Struct-Idea.md)
* [AL-Decisions.md](./Project%20rough%20ideas/AL-Decisions.md)
* [AL-Idea-dump.md](./Project%20rough%20ideas/AL-Idea-dump.md)
* [AL-logger.md](./Project%20rough%20ideas/AL-logger.md)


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

# TODO:
- [ ] add illit grwm chime when timer ends.
- [ ] work on music module and complete it 
