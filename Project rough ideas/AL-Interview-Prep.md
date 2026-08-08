# FocusOS Interview Preparation Guide

This document contains deep architectural questions an interviewer might ask about the FocusOS project (especially the Canvas Engine), outlining the core problems, the chosen solutions, the reasons why, and the rejected alternatives.

## 1. The Rendering Architecture: DOM vs Canvas API

**The Interview Question:** 
"I see you built an infinite canvas. Most design tools like Figma or Excalidraw use the HTML `<canvas>` API or WebGL. Why did you choose to implement this using raw HTML DOM nodes and CSS transforms?"

**The Problem:** 
Building a visual workspace requires rendering shapes, handling panning/zooming, and managing text input. 

**How I Solved It & Why:** 
I used a large container `div` manipulated via CSS `transform: translate(x, y) scale(z)`, and rendered every object (sticky note, diagram node) as an absolute positioned React component inside it.
*Why:* FocusOS is a personal productivity tool, not a massive multiplayer design tool. By using the DOM, I get native text selection, accessibility, `contentEditable` support, and CSS flexbox/grid layouts completely for free. For a board with ~200 objects, the browser's hardware-accelerated CSS engine easily hits 60fps. 

**The Alternative & Why I Rejected It:** 
The alternative was using the HTML `<canvas>` element (or libraries like Fabric.js/Konva). 
*Why Rejected:* If I used `<canvas>`, I would have had to build a custom text-rendering engine, a custom blinking cursor, and custom hit-detection algorithms from scratch. It would dramatically increase the complexity and bundle size for a personal tool that didn't need to support 10,000 simultaneous objects.

---

## 2. The Zoom Coordinate Math

**The Interview Question:** 
"When a user uses the scroll wheel to zoom in, how do you ensure the canvas zooms exactly into where their mouse cursor is, rather than zooming into the top-left corner?"

**The Problem:** 
Standard CSS `scale()` scales from the `transform-origin` (usually the center or top-left). If you just increase the scale, the objects fly away from the user's cursor.

**How I Solved It & Why:** 
I implemented a mathematical coordinate transformation on the `wheel` event. 
1. Convert the screen coordinates `(e.clientX, e.clientY)` into the current "world" coordinates using the old zoom level.
2. Calculate the new zoom level.
3. Convert those same screen coordinates into world coordinates using the *new* zoom level.
4. Subtract the difference and apply it to the `offsetX` and `offsetY` state.
*Why:* This perfectly counteracts the visual drift caused by the CSS scale, keeping the pixel exactly under the mouse completely stationary.

**The Alternative & Why I Rejected It:** 
The alternative was to dynamically change the CSS `transform-origin` to match the mouse coordinates on every scroll tick.
*Why Rejected:* Changing the `transform-origin` dynamically while panning and zooming simultaneously causes extreme stuttering and visual layout thrashing in the browser. Pure translation offset math is much faster and more reliable.

---

## 3. Real-time React Performance

**The Interview Question:** 
"If a user is dragging a sticky note at 60 frames per second, how do you prevent React from constantly re-rendering all the other sticky notes on the board?"

**The Problem:** 
If the global `objects` array in Zustand is updated 60 times a second, mapping over it in the `Canvas` component triggers a re-render for every child component.

**How I Solved It & Why:** 
By ensuring every `StickyNote` component uses a stable UUID as its `key`. React's virtual DOM diffing algorithm is fast enough to see that the props for the other 199 objects haven't changed, so it skips the heavy DOM reconciliation for them and only applies the inline `style={{ left, top }}` updates to the single note being dragged. 

**The Alternative & Why I Rejected It:** 
The alternative was completely bypassing React state for dragging, by using a `useRef` to directly mutate the DOM node's `style.transform` during the drag, and only syncing to React state on `mouseUp`.
*Why Rejected:* While this is the most performant method, it breaks the "single source of truth" paradigm. If another action (like auto-save or an incoming API update) triggers a render mid-drag, the DOM would snap back to the old state. Since 200 nodes didn't bottleneck the profiler, the simpler React state approach was kept for maintainability.

---

## 4. The `contentEditable` Cursor Jumping Bug

**The Interview Question:** 
"Using `contentEditable` in React is notoriously buggy. How did you handle text editing without the cursor jumping to the beginning of the word on every keystroke?"

**The Problem:** 
To trigger auto-saves, I needed an `onInput` listener on the sticky note. But when `onInput` updates the Zustand store, the store passes the new text back to the component as a prop. React re-renders the `contentEditable` div, destroying and recreating the text node, which resets the user's cursor to index 0.

**How I Solved It & Why:** 
I forcefully detached React from the internal text rendering during edit mode. I removed the `{content.text}` child from the JSX entirely, making it an uncontrolled component. The raw browser DOM handles the text and cursor natively. I then use a `useEffect` to manually sync the text back into the DOM (`textRef.current.innerText = content.text`) *only* when the user is not actively editing (`isEditing === false`).

**The Alternative & Why I Rejected It:** 
The alternative was using a controlled `<textarea>` instead of a `contentEditable` div.
*Why Rejected:* `<textarea>` cannot easily auto-expand its height based on the text content without hacky JavaScript measurements or complex CSS Grid tricks. `contentEditable` natively expands, making it much better for sticky notes.

---

## 5. High-Frequency Database Auto-Saving

**The Interview Question:** 
"If a user drags a note for 5 seconds, it generates hundreds of state changes. How do you auto-save this to the database without causing a DDoS attack on your backend?"

**The Problem:** 
Saving on every `mousemove` or `onInput` event would crash the server and rapidly consume serverless function quotas.

**How I Solved It & Why:** 
I implemented a strict 1-second debounce loop tied to an `isDirty` flag in the Zustand store. Whenever the store updates, it clears and resets a 1-second `setTimeout`. This means that if a user types or drags continuously for 5 minutes, exactly **zero** API calls are made. It only fires a single batch `PUT` request after the user finally stops interacting for a full second. I also added a visual "Saving..." -> "Saved" indicator so the user knows not to close the tab prematurely.

**The Alternative & Why I Rejected It:** 
The alternative was implementing a complex Operational Transformation (OT) or CRDT algorithm over a WebSocket connection (like Google Docs).
*Why Rejected:* Building CRDTs from scratch is extremely difficult and requires a heavy real-time backend. Since FocusOS is a "single-player" productivity tool (no real-time multi-user editing), a simple debounced REST API call batching the JSON state is vastly simpler, cheaper, and perfectly fulfills the requirements.

---

## 6. The "Build vs. Buy" Feature Pivot (Diagramming)

**The Interview Question:** 
"Can you describe a time you attempted a technical approach, realized it was the wrong path, and had to pivot? What did you explicitly decide *not* to build?"

**The Problem:** 
After building the sticky note canvas, I attempted to build a flowchart engine. I wanted nodes (rectangles, diamonds) that could be connected with curved SVG arrows.

**How I Solved It & Why (The Pivot):** 
I originally used the `perfect-arrows` library to draw Bezier curves in an SVG overlay. However, the math for dropping an arrow onto a target node relied on exact pointer events. Because the DOM nodes had dynamic Z-indexes and `pointer-events: auto` to support dragging, they swallowed the `mouseup` events, causing the connection logic to fail constantly. 
I realized I was spending hours trying to attach global `window` event listeners and doing mathematical boundary-box collision detection to figure out what node the mouse was over when the user let go. 

I made the architectural decision to **delete the entire feature and pivot**. I explicitly chose *not* to build a complex vector graphics flowchart engine from scratch. Rebuilding Miro/Figma was a distraction from the core product (a productivity dashboard). Instead, I kept the native canvas purely as a simple "Mind Dump" corkboard for sticky notes, and integrated the official `@excalidraw/excalidraw` React package as a separate module for users who need complex flowcharting.

**The Alternative & Why I Rejected It:** 
The alternative was continuing to debug the custom DOM-based collision detection, or completely rewriting the canvas using the HTML `<canvas>` API to natively control rendering layers.
*Why Rejected:* Sunk cost fallacy. Knowing when to stop building a feature and use an external package is the difference between shipping a product and being stuck in a repository for 6 months. It derailed the timeline and added immense technical debt for a feature that wasn't the core value proposition.
