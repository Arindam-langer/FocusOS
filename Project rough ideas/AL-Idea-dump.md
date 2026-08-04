# FocusOS

## Why am I building this?

I keep switching between apps when I'm trying to work.

Spotify → Todo → Notes → Excalidraw → Browser → Timer.

I want one place where I can do everything.

Not trying to replace every app, just the ones I use while studying or working.

---

# Core Idea

One dashboard.

Everything I need while working lives here.

The app should get out of the way and let me focus.

Whenever I think of adding something, ask:

> Does this help me focus or does it just look cool?

---

# Main Features

## Auth

- Google login
- Email/password
- Guest mode
- Sync everything if logged in

---

## Dashboard

Landing page.

Shows:

- Today's tasks
- Current timer
- Focus time
- Streak
- Recent boards
- in a pinboard format like you are pin stuff
- can be only images or sticy notes for now

---

## Boards (Main Feature)

Think of this as an infinite workspace, not just a whiteboard.

Kind of like Excalidraw + Milanote.

Each board is basically a huge canvas where I can throw everything related to one topic.

Examples:

- Interview Prep
- Startup
- College
- Random Ideas

---

### Things I can add to a board

- Sticky notes
- Text
- Drawings
- Images
- PDFs
- Todo lists
- Code snippets
- Links

Later:

- Videos
- YouTube
- Audio

Everything should be draggable, resizable and movable.

Need zoom + pan.

---

## Drawing

Simple freehand drawing.

Mostly for diagrams and brainstorming.

---

## PDFs

Upload PDFs directly to the board.

Later:

- Highlight
- Notes
- AI summary
- Search inside PDF

---

## Images

Upload images.

Resize.

Annotate.

Maybe OCR later.

---

## Todo

Basic task manager.

Need:

- Priorities
- Due dates
- Categories
- Drag & drop

Nothing fancy.

---

## Pomodoro

Timer.

Custom work/break times.

Track completed sessions.

---

## Music

Spotify integration.

Don't want to open Spotify separately.

Need:

- Play/Pause
- Playlists
- Search
- Volume

---

## Ambient Sounds

Independent of Spotify.

Things like:

- Rain
- Forest
- Fireplace
- Coffee shop
- White noise

Would be nice if sounds can be mixed.

---

## Notes

Simple markdown notes.

Not everything belongs on the board.

---

## Themes

Dark/light.

A few nice themes.

Nothing crazy.

---

## Backgrounds

Users can upload their own background.

Guests -> local storage.

Logged in -> cloud storage.

---

## Analytics

Track:

- Focus hours
- Sessions
- Streaks

Enough to know if I'm actually getting work done.

---

## Focus Mode

Hide everything except:

- Current task
- Timer
- Music

---

## Keyboard Shortcuts

Need shortcuts for common actions.

Ctrl+K command palette later.

---

# Layout

```
-----------------------------------------

Sidebar

Dashboard
Boards
Tasks
Notes
Settings

-----------------------------------------

Main Area

Current Board

-----------------------------------------

Right Sidebar

Pomodoro
Spotify
Todo
Ambient Sounds

-----------------------------------------
```

Everything should be collapsible.

---

# Tech

Frontend

- Next.js
- React
- TypeScript
- Tailwind
- shadcn/ui

Backend

- Node
- Express
- Prisma
- PostgreSQL

Storage

- S3 / R2

Music

- Spotify Web API

Canvas

- Excalidraw for now
- Replace with custom canvas if needed

---

# Rules

Don't overengineer.
Ship first.
If a feature doesn't make working easier, don't build it.
Don't spend three days polishing animations.
Functionality first.

---

# Major Shit To deal with:
it is going to be heavy AF, i would need to deal with hanging up

---

# Random Ideas

Dump ideas here whenever I think of something.
## 1. monkey type functionality
like i wanna add monkey type embed link type shit.
later add this in idea-dump.md
```md
1. Build the word generator (produces random text to type)
2. Build the input tracker (compares typed chars vs expected chars)
3. Build the state machine (idle → running → finished, timer starts on first keystroke)
4. Build the stats calculator (WPM, accuracy, consistency from keystroke data)
5. Write a test script (feed fake keystrokes, verify stats are correct)
6. Add callback/event output (engine reports state, doesn't render anything)
7. Build an adapter (React hook or vanilla JS binder to connect engine to your app)
8. Wire it into your actual app UI (render chars, styles, input capture)
```

## 2. ambient sounds
- add ambient sounds downloaded that run in a loop and 
- 1 hour of silence occasionally broken up by youtube links
- 2 Hours of German WW2 Officer to help you Study/Work/Focus 
suggestions
- this is a feature called intensive focus work or something similar for 2 hour german content and 
- 1 hour silence content focus mode lets call it anxiety work mode video runs side by side with the timer in this 
- Pomodoro timer with 25/5 work-break cycles
- 6 noise colors: white, pink, brown, green, blue, violet
- Mix multiple noises at independent volumes
- Real-time audio via Web Audio API — no looped files
- Works on any device, no downloads
- No signup, no ads, no limits