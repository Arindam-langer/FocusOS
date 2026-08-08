# Logs

## 08-03 — Working on: Adding logs md file

**How:** using the fucking github to add files

**Remarks:** i am using fucking github because i am at work and i dont have my laptop

---

## 08-03: Scaffolding Core Layout Frame

**How:** Created Sidebar navigation, RightPanel utilities, updated root layout, and updated Dashboard overview page. Switched branch to core.

**Remarks:** Phase 1 core layout foundation established.

---

## 08-03: Zustand Core Store and Route Scaffolding

**How:** Implemented useCoreStore (Zustand) with local storage persistence and created placeholder routes for boards, tasks, timer, music, and notes.

**Remarks:** All core navigation items now map to valid routes.

---

## 08-03: Task Manager Module Implementation

**How:** Created useTaskStore (Zustand) with local storage persistence, built TaskInput and TaskItem components, updated Tasks page with category and status filters, and connected Dashboard page to live task state.

**Remarks:** Full Task Manager MVP operational with state synchronized across Dashboard and Tasks views.

---

## 08-03: Task Priority Sorting, Category Management, and Custom Select Component

**How:** Implemented category creation and deletion, multi-line category layout with count badges, priority sorting (High to Low, Low to High, Newest), and built a reusable CustomSelect UI component to replace native browser selects with a greyish dark minimal style.

**Remarks:** Complete Task Manager UI enhancements with custom dropdown controls and scalable category management.

---

## 08-03: Pomodoro Timer Utility Module Implementation

**How:** Created useTimerStore (Zustand) with local storage persistence, built live PomodoroWidget for RightPanel utilities, and created full interactive Pomodoro page with custom interval settings and streak tracking.

**Remarks:** Pomodoro timer fully functional across side panel and dedicated timer view.

---

## 08-04: Spotify Music Integration Module Implementation

**How:** Implemented NextAuth Spotify OAuth authentication, token refresh handling, Spotify Web Playback SDK streaming, Zustand Spotify store, custom Spotify player controls, and playlist streaming in Music view.

**Remarks:** Complete Spotify Premium audio streaming integration operational with error handling and custom playback controls. the biggest bitch i have dealt with i mean who the fuck does this shit and it not seamless at all, i hope premium users like it i think.

---

## 08-05: Pomodoro Audio Alarm Implementation

**How:** Integrated faah.mp3 audio alarm playback on session completion, added global TimerController for tab title updating and desktop notifications, created stop alarm actions and visual alarm indicators across PomodoroWidget, Timer view, and floating global application banner.

**Remarks:** Pomodoro timer completion audio alarm and dismissal controls fully integrated.

---

## 08-05: Direct Inline Timer Digit Editing Implementation

**How:** Removed the Timer Settings button and modal form completely. Implemented direct inline digit editing on timer countdown numbers when paused (supports mm:ss or direct minute input by pressing Enter or clicking away), updated useTimerStore with setCustomTime action, and added inline edit prompts across PomodoroWidget and TimerPage views.

**Remarks:** Zero-friction minimal timer interaction where time is edited directly on the countdown display.

---

## 08-05: Timer UX Simplification and Audio Reliability Fix

**How:** Removed keyboard shortcut listeners and UI hints to avoid input interference, lowered minimum timer duration limit to 1 second (supports 00:01, 1s, or minute entries), and integrated explicit browser audio unlock on click with Web Audio synth fallback to ensure faah.mp3 plays reliably on session completion.

**Remarks:** Simplified, un-complicated timer UI with 1-second interval testing support and reliable audio alarm playback.

---

## 08-05: Timer Code Module Refactoring and Simplification

**How:** Extracted duplicated formatTime and parseTimeInput utility functions into a dedicated src/utils/timer.ts module, simplified useTimerStore store actions by reusing setCustomTime, and cleaned up component dependencies across PomodoroWidget and TimerPage.

**Remarks:** Codebase refactored into a clean, modular structure ready for production shipping.

## 08-05: Eureka

**Remarks:** if i just think of every part of my project as independant modules it might make the code easier.

---

## 08-05: Ambient White Noise Audio Generator Implementation

**How:** Fixed non-invoked function expression in button event handler, added use client directive to Music page, and implemented toggleWhiteNoise with Web Audio API AudioBufferSourceNode and GainNode for smooth ambient sound playback and pausing.

**Remarks:** Interactive white noise generator functional in Music view.

---

## 08-05: Ambient Soundscapes and Noise Colors Implementation

**How:** Built Web Audio noise synthesis engine (src/utils/noise.ts) providing White, Pink, Brown, Green, Blue, and Violet noise colors alongside Rain, Cafe, and Fireplace ambient textures. Redesigned Music view ambient panel inspired by PomoNoise design layout featuring quick preset chips, grid cards, and master volume control.

**Remarks:** Complete ambient soundscapes module operational with multi-frequency noise colors and real-time volume adjustment.

---

## 08-08: Concurrent Dual Audio Ambient Engine Refactor

**How:** Refactored src/utils/noise.ts to support concurrent audio playback, mapping individual active sound states with their own volume levels. Integrated actual downloaded .mp3 files for Rain, Cafe, and Fireplace while keeping real-time Web Audio API generation for noise colors. Updated UI in Music page to dynamically render individual volume sliders for each active sound card.

**Remarks:** Allows seamless mixing of multiple noise colors and ambient tracks simultaneously (e.g., Brown Noise + Rain), mirroring high-fidelity productivity apps.

---

## 08-08: Exclusive Sound Categories and Compound Presets

**How:** Updated toggleSound logic in src/utils/noise.ts to strictly enforce maximum one ambient sound and maximum one noise color playing at any time. Refactored MusicPage presets to load compound soundscape states (e.g., Green Noise + Cafe) with pre-configured individual volume levels and dynamic active state tracking.

**Remarks:** Matched Pomonoise behavior ensuring clean mixing of 1 color noise and 1 ambient sound, complete with one-click compound mood presets.

---

## 08-08: Volume Slider UI Refinement

**How:** Converted native range inputs to custom styled WebKit pseudo-elements across the Music page. Shrunk the individual track sliders to a minimal 8px thumb that illuminates on hover, and styled the master volume thumb with the application's signature amber accent color.

**Remarks:** Small CSS aesthetic tweaks making the volume mixing dials more minimal and native-feeling.

---

## 08-08: Audio Engine UX and Reliability Patches

**How:** Fixed a UX bug where switching between sounds within the same category (e.g., from Pink to Brown noise) would abruptly reset the volume to 80% instead of inheriting the user's previously set volume for that category. Also refactored the Web Audio API engine to use a singleton AudioContext, preventing the browser from hitting its strict hardware context limit (which would crash the audio synthesis engine after 6 toggles).

**Remarks:** Deep architectural fix preventing memory leaks and providing a completely seamless mixing experience.

---

## 08-08: Global Ambient Widget Implementation

**How:** Implemented an event-driven pub/sub architecture directly in the `noise.ts` engine to broadcast active sound state changes globally across the application. Replaced the static UI in `RightPanel.tsx` with a dynamic `AmbientWidget` that subscribes to these events. The widget now displays a real-time list of only the currently playing sounds, featuring live mini-volume sliders for each sound, individual cancel buttons to remove them from the mix, and a global master volume/mute control—all perfectly synced with the main Music page without duplicating React state.

**Remarks:** The Right Panel now acts as a true global control center for ambient audio, allowing users to tweak their perfect focus mix directly from their task view or Kanban board without switching contexts. Includes a true Master Play/Pause toggle that correctly suspends the global AudioContext and HTMLAudioElements without losing state.

---

## 08-08: Database Authentication and Task Synchronization

**How:** Integrated a Neon Postgres Serverless database using raw SQL to ensure a lightweight and atomic backend. Replaced local-only session logic by integrating NextAuth with a Google OAuth provider, seamlessly tying authenticated Google sessions directly to the Postgres `users` table via custom callbacks. Developed a dynamic frontend Sidebar authentication widget featuring a context menu dropdown, and implemented a full suite of backend CRUD API routes for tasks. Finally, transitioned the Zustand task store to seamlessly synchronize optimistic frontend updates with the database.

**Remarks:** FocusOS is now a true persistent web application. By avoiding heavy ORM abstractions in favor of tagged SQL template literals, the backend remains extremely fast while fully isolating per-user data.

---

## 08-08: Canvas Engine Planning (Pre-Build Notes)

**What:** Planning the infinite canvas workspace module. Excalidraw + Milanote hybrid, scoped down to sticky notes and flow diagram nodes only. No images, no PDFs, no cloud storage. Everything is pure JSON in Postgres.

**Frustrations I know are coming:**
- Zoom-to-cursor math. Every single person who builds a canvas engine gets this wrong the first time. You scroll to zoom and the entire canvas flies to the top-left corner because you forgot to recompute the offset relative to the mouse position. It is one line of math but it will take an hour of staring at the screen wondering why the fuck the canvas keeps teleporting.
- Screen-to-world coordinate conversion. Click at pixel (500, 300) on screen, but the canvas is panned and zoomed so that position is actually (1200, -400) in world space. Forget to divide by zoom and suddenly every sticky note spawns in the wrong damn place.
- Drag vs Pan conflict. Mouse down on a sticky note: should it drag the note or pan the canvas? Mouse down on empty space: pan. Sounds obvious until you realize event propagation in React is a pain in the ass and stopPropagation breaks other things.
- contentEditable. The single worst API in the entire browser. Double-click a sticky note to edit text, cool. Now try pasting something and watch it inject random `<div>`, `<span>`, and `<br>` tags everywhere. Cursor jumps to the beginning for no reason. Selection disappears on re-render. I already hate this and I have not written a single line yet.
- Auto-save debouncing. Drag a note for 2 seconds and that is 120 mouse move events, each one changing state. If I save on every change I will DDoS my own database. Need to batch and debounce, but then race conditions show up when the user keeps editing while a save is in flight.
- Arrow anchor math for diagram connections. Computing where an arrow hits the edge of a rectangle vs a circle is two completely different geometry calculations. Straight lines look dumb when nodes overlap. But curved routing is a rabbit hole I am not going down for MVP.

**Decision:** CSS transform approach (not HTML Canvas). Each object is a real React component with native DOM events and contentEditable text. Will not scale past 200 objects but we do not need it to. This is a personal productivity tool, not Figma.

**Remarks:** Cutting images and PDFs was the smartest decision so far. Zero cloud storage, zero file upload infrastructure, the entire board state fits in a JSONB column. Ship it lean.

---

## 08-08: Canvas Engine Implementation Reality Check

**How:** Built the infinite canvas workspace and immediately ran into the exact nightmares predicted. 
- Started by adding CSS `transform` for pan/zoom which worked great, but then added a `10000px` negative margin to the world container to expand the clickable background. This completely broke the coordinate system—clicked the center of the screen, and sticky notes spawned 5000 pixels off-screen in the abyss. Fixed by removing the massive negative margins and just relying on the parent container for background clicks.
- Added sticky notes with `contentEditable`. As expected, it was hell. Added an `onInput` handler to save text while typing, but React's state updates caused the component to re-render. Every re-render destroyed the DOM text node, forcing the cursor to jump back to index 0 on every single keystroke (typing backwards!). Fixed by detaching React from the inner text rendering while `isEditing` is true, letting raw DOM handle the cursor and manually syncing it with a `useEffect`.
- Implemented a 1-second debounce for auto-saving to Postgres. Realized that if the user resized the note and refreshed instantly, the 1-second timer got killed and size changes were lost. 
- Switched from auto-expanding height to true manual resizing by adding a bottom-right drag handle, allowing exact width/height control and native scrolling for overflow text.

**Remarks:** The classic React vs raw DOM battle. `contentEditable` remains the absolute worst API in the browser. But the canvas is now stable, coordinates are mapped correctly, and auto-save debounce is working beautifully without DDoS-ing the Neon DB.

---

## 08-08: Excalidraw Module Pivot and Feature Creep Avoidance

**How:** Attempted to build a flowchart system using `perfect-arrows` to draw Bezier curves between Diagram Nodes. Discovered that doing exact mathematical drop detection and connection routing across nodes with dynamic Z-indexes is incredibly difficult and unstable in a purely DOM-based React setup. Decided to roll back all diagramming code, wipe it from the repository using `git checkout -- src/`, and integrate the official `@excalidraw/excalidraw` package as an independent module. Renamed the native Canvas module to "Mind Dumps" to emphasize its stripped-down, sticky-notes-only nature.

**Remarks (Things we are explicitly NOT doing):** We are NOT rebuilding Miro. The native canvas will remain a dumb corkboard for sticky notes. When the user wants complex flowcharting, they use the new dedicated Excalidraw module. Knowing when to stop building a feature and just use an external package is the difference between shipping a product and being stuck in a repo for 6 months.
