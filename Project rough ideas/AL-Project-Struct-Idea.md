I think the best way to organize this project is **by domain**, not by pages or components.

Think of it like a company. Each folder/branch owns one part of the product.

```text
FocusOS
│
├── Core
├── Authentication
├── Dashboard
├── Boards
├── Tasks
├── Pomodoro
├── Music
├── Notes
├── Personalization
├── Analytics
├── UI
├── Backend
├── Infrastructure
├── Future
└── Ideas
```

---

# 1. Core

Everything required for the app to exist.

### Features

* App layout
* Routing
* Navigation
* Sidebar
* Right panel
* Global search
* Settings
* User preferences

---

# 2. Authentication

Everything related to users.

### Features

* Google OAuth
* Email/password
* Guest mode
* Forgot password
* Sessions

### Database

* Users
* Sessions

---

# 3. Dashboard

Landing page after login.

### Features

* Greeting
* Recent boards
* Today's tasks
* Focus time
* Streak
* Current Pomodoro

---

# 4. Boards (Largest Module)

This should honestly be treated as its own project.

## Canvas

* Infinite pan
* Infinite zoom
* Grid
* Selection
* Drag
* Resize

## Objects

* Sticky Notes
* Text
* Drawings
* Shapes
* Images
* PDFs
* Todo cards
* Links

## Board Features

* Multiple boards
* Rename
* Delete
* Duplicate
* Search
* Auto Save

## Future

* Connections
* Frames
* Layers
* Templates

---

# 5. Tasks

Independent task manager.

### Features

* Create
* Delete
* Edit
* Priorities
* Categories
* Due dates
* Recurring

---

# 6. Pomodoro

Everything timer related.

### Features

* Timer
* Short break
* Long break
* Session history
* Daily goal

---

# 7. Music

Everything audio.

## Spotify

* Login
* Player
* Search
* Playlists
* Volume

## Ambient Sounds

* Rain
* Ocean
* Forest
* White Noise
* Brown Noise
* Mix sounds

---

# 8. Notes

Markdown notes.

### Features

* Notebook
* Pages
* Search

---

# 9. Personalization

Everything related to appearance.

### Themes

* Dark
* Light
* Nord
* Dracula
* Catppuccin

### Backgrounds

* Upload
* Blur
* Brightness

### Preferences

* Default board
* Default timer
* Default music

---

# 10. Analytics

Everything productivity related.

### Features

* Daily hours
* Weekly graph
* Streak
* Sessions
* History

---

# 11. UI

This is ONLY reusable components.

Examples

```
Button

Modal

Sidebar

Dropdown

Tabs

Tooltip

Toast

Card

Context Menu

Color Picker

Resizable Panels
```

No business logic here.

---

# 12. Backend

## API

```
Users

Boards

Tasks

Music

Files

Analytics

Settings
```

---

## Database

```
User

Board

BoardObject

Task

Session

Theme

Background

Settings
```

---

## Storage

```
Images

Backgrounds

PDFs
```

---

# 13. Infrastructure

Everything deployment related.

### Docker

### CI/CD

### Environment Variables

### Logging

### Monitoring

---

# 14. Future

Don't think about these until MVP.

* Collaboration
* Offline mode
* Export
* Calendar
* OCR
* Mobile app
* Browser extension

---

# 15. Ideas

Brain dump.

Whenever an idea comes up:

```
Idea

Why

Difficulty

Priority

Notes
```

---

# Development Roadmap

## Phase 0 – Planning
*Figure out what the hell I'm building before writing code.*

- Finalize UI mockups – Doesn't have to be pretty, just enough so I'm not designing while coding.
- Design database schema – Decide what tables/models I actually need.
- Define board object model – Probably the most important decision. Every object on the board should follow one structure.
- Plan API routes – Figure out what endpoints I'll need.
- Decide folder structure – Keep the project organized from day one.
- Choose third-party libraries – Don't reinvent stuff that already exists.

---

## Phase 1 – Foundation (MVP)

### Core
*Just getting the project off the ground.*

- Setup project – Literally create the project. Nothing complicated.
- Routing – Pages should actually exist.
- Layout – Sidebar, main content, right panel.
- API – Basic backend setup.
- Database – Connect PostgreSQL.
- Global state – Stuff shared across the app.

### UI
*Build the Lego pieces before building the house.*

- Design system – Colors, spacing, fonts.
- Reusable components – Buttons, cards, dialogs, etc.
- Responsive layout – Doesn't fall apart on smaller screens.

### Authentication
*People need a way in.*

- Google OAuth
- Email/password
- Guest mode

### Dashboard
*The first thing users see.*

- Homepage
- Quick actions
- Recent boards

### Tasks
*Basic task manager. Don't overcomplicate it.*

- CRUD
- Priorities
- Categories

### Pomodoro
*A timer. That's it.*

- Timer
- Breaks
- Notifications

### Themes
*People love personalization.*

- Theme switching
- Theme persistence

### Backgrounds
*Make the workspace feel personal.*

- Upload
- Cloud storage

### Music
*No need to open Spotify separately.*

- Spotify
- Ambient sounds

---

## Phase 2 – Workspace
*This is where most of the pain begins.*

### Boards
*Users need multiple workspaces.*

- Board management
- Autosave

### Canvas
*The heart of the app.*

- Pan
- Zoom
- Selection

### Board Objects
*Everything placed on the board should just be another object.*

- Sticky notes
- Text
- Shapes
- Todo cards

### Drawing
*Simple freehand drawing.*

- Pencil
- Eraser

### Images
*Drop images anywhere on the board.*

- Upload
- Resize
- Persistence

### PDFs
*Treat PDFs like another board object.*

- Upload
- Render
- Move

---

## Phase 3 – Productivity
*Improve the experience instead of adding shiny features.*

### Notes
*Sometimes a board is overkill.*

- Markdown
- Search

### Analytics
*Track if I'm actually getting work done.*

- Focus hours
- Streaks

### Settings
*Everything customizable goes here.*

- Preferences
- Account

### Command Palette
*VSCode muscle memory.*

- Search
- Shortcuts

### Performance
*Time to fix all the dumb decisions I made earlier.*

- Lazy loading
- Rendering optimization

---

## Phase 4 – Polish & Future
*Things I don't need for MVP but would be nice later.*

### Export
*People should own their data.*

- PDF
- PNG
- JSON

### Offline Support
*Should still work when the internet dies.*

### Calendar Integration
*See what's coming up without leaving the app.*

### Workspace Improvements
*Make the board nicer to work with.*

- Frames
- Connections
- Templates
- Minimap

### Collaboration
*Cool feature, definitely not an MVP feature. added in AL-IDEAD-DUMP.md*

### Testing & Deployment
*Make sure it doesn't explode in production.*
