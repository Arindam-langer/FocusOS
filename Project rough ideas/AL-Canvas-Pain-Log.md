# The Canvas Engine: A Developer's Descent into Madness

Building an infinite canvas seems like a fun weekend project. It is not. It is a mathematical and DOM-manipulation nightmare designed to test your sanity. Here is the ongoing log of every piece of bullshit we encountered while building the FocusOS Board Engine, and how we dragged ourselves out of the mud.

## 1. The Zoom-to-Cursor Coordinate Fuckery
**The Struggle:** You want to zoom in on the canvas where your mouse is pointing. Simple, right? Wrong. If you just scale the canvas, it zooms into the top-left corner (0,0). So you have to translate the offset. But wait, you have to translate the offset *relative to the mouse position scaled by the delta of the zoom*. I spent an hour staring at the screen while the canvas violently teleported itself into the void every time I touched the scroll wheel.
**The Fix:** You have to calculate the world coordinate of the mouse *before* the zoom, then calculate it *after* the zoom, and subtract the difference to adjust the `offsetX` and `offsetY`. It is four lines of high-school algebra that will completely fry your brain at 2 AM.

## 2. The 5000px Offset Abyss
**The Struggle:** I wanted the user to be able to click anywhere on the background to pan, even if the canvas was "empty". So, I added a massive `10000px` width/height to the world container and slapped a `-5000px` margin on it to center it. It worked perfectly for panning. 
Then we tried to spawn a sticky note. I clicked the exact center of the screen, and the note spawned in Narnia. The negative margins had completely destroyed the `screen-to-world` coordinate math. (500, 300) on screen was mapping to (-4500, -4700) in the container.
**The Fix:** Ripped out the massive container and negative margins. Instead, we attached the background click handlers to the absolute outermost `div` of the page that doesn't get transformed. The math went back to normal, and sticky notes stopped spawning in the abyss.

## 3. The contentEditable Backwards-Typing Hellscape
**The Struggle:** I wanted users to just double-click a sticky note and start typing. `contentEditable` is the standard way to do this. But we also wanted auto-save, so we added an `onInput` handler to push the text to the React state.
Here is the problem: when React's state updates, it re-renders the component. When React re-renders a `contentEditable` div, it completely destroys and rebuilds the raw DOM text node inside it. This forces the user's blinking cursor to immediately jump back to index 0 (the very beginning of the text) after *every single keystroke*. You try to type "hello" and it comes out as "olleh" because you are literally typing backwards.
**The Fix:** I had to forcefully divorce React from the inner text rendering. I removed the `{content.text}` child from the div entirely, turning it into an uncontrolled component while `isEditing` is true. I let the raw browser DOM handle the cursor and text. React is only allowed to sync the text back into the DOM using a `useEffect` *after* you stop editing. Fuck `contentEditable`.

## 4. The Accidental DDoS Auto-Save
**The Struggle:** When you drag a sticky note, your mouse fires a `mousemove` event every 16 milliseconds. If you hook that up directly to an API call, you will send 60 `PUT` requests per second to your database. Neon Serverless is great, but we don't want to get banned.
I added a 1-second debounce. But then we realized: if the user resizes a note and immediately hits `F5` to refresh the page before the 1-second timer finishes, the browser kills the timer and the size changes are completely lost. 
**The Fix:** I implemented a strict save status indicator in the top toolbar ("Saving..." -> "Saved") so the user knows when it's safe to bounce. I also added an `isDirty` flag that ensures we only hit the database when things *actually* change, and it batches the entire board state into a single transaction using raw SQL.

## 5. The Connection Arrow / Z-Index Nightmare
**The Struggle:** We wanted to connect nodes with arrows like a flowchart. Sounds simple! Just get the coordinates of node A and node B and draw a line. 
Wrong. We used `perfect-arrows` to draw a Bezier curve in an SVG overlay. But the math for dropping the arrow onto a target node relied on exact pointer events. Because nodes were absolute DOM elements with different Z-Indexes, dragging an arrow over a target node caused the target node to swallow the `mouseup` event. The canvas never received it. We spent hours trying to attach global `window` event listeners and doing mathematical boundary-box collision detection to figure out what node the mouse was over when the user let go.
**The Fix:** We completely gave up and threw it all in the trash. Rebuilding Miro/Figma is a distraction.
**What we are explicitly NOT doing:** We are NOT building a complex vector graphics flowchart engine from scratch. We are using the canvas solely as a "Mind Dump" corkboard for simple sticky notes, and we integrated Excalidraw as a completely separate module for complex flowchart needs. FocusOS is a productivity dashboard, not a graphics engine startup.
