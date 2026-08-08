# Decision Logging

### 03-08 — Decision log format
**Why:** Keep track of dev decisions for accountability, in a lightweight scannable format.

**Description:** the logger.md file would be for logging frustrations and stuff like that. 

**Status:** Accepted

---
04-08 - Decision: working music branch we need to change the ui of the music player. 
we need to connect to spotify web api provide some normal ambient noises feature and **maybe** some animation when among three ambient voices are used cafe, fireplace and rain nothing more,
status: in progress

---
08-08 - Decision: Canvas Rendering Engine - DOM vs HTML Canvas
**Why:** Needed a scalable visual workspace for sticky notes and flow diagrams.
**Description:** Chose to use absolute positioned React DOM nodes with CSS `transform` (pan/zoom) rather than `<canvas>` or WebGL. This trades off extreme scale (10,000+ objects) for native accessibility, text selection, CSS layouts, and `contentEditable` support, which perfectly fits a personal productivity tool.
**Status:** Accepted

---
08-08 - Decision: Auto-Save Architecture
**Why:** Needed a way to persist canvas objects to Postgres without overwhelming the DB during high-frequency drag/type events.
**Description:** Rejected WebSockets and Operational Transformation (Google Docs style) in favor of a stateless 1-second debounce batch `PUT` request. Kept the architecture "single-player" focused for simplicity and stability.
**Status:** Accepted


---
08-08 - Decision: Excalidraw Integration (Over Custom Flowcharts)
**Why:** Recreating Miro/Excalidraw requires handling matrix transformations, Bezier curve routing, z-index collision, and mathematical hit detection (which was incredibly frustrating and buggy), severely derailing the timeline from the core FocusOS features (Timers, Spotify, Tasks).
**Description:** We abandoned building our own SVG-based arrow routing and diagramming engine. Instead, we integrated the official `@excalidraw/excalidraw` package as a dedicated module. 
**Things we are explicitly NOT doing:** 
- We are NOT building custom connection arrows or complex shape routing. 
- We are NOT building flowchart capability into our native canvas. The existing custom canvas is kept purely as an infinite 'Mind Dump' corkboard for simple DOM-based sticky notes.
**Status:** Accepted
