# Clawb Agency Kanban Board Demo

A polished, dark-mode Task Management / Kanban Board experience built for the Clawb Agency portfolio. It includes drag-and-drop columns, priority badges, editable tasks, and sleek violet/indigo styling.

## ? Features

- **React + Vite + Tailwind CSS** stack
- **Dark theme** with violet/indigo accents
- **Drag-and-drop** columns (To Do, In Progress, Review, Done)
- **Add / edit / delete tasks** with title, description, and priority
- **Task counts** per column
- **Smooth animations & hover states**
- **Clawb Agency branding** in header and footer

## ?? Getting Started

```bash
npm install
npm run dev
```

Open the local dev server URL shown in your terminal.

## ? Production Build

```bash
npm run build
npm run preview
```

## ?? Project Structure

```
kanban-board/
+- public/
+- src/
¦  +- App.jsx         # Main Kanban UI + drag-and-drop logic
¦  +- index.css       # Tailwind base styles + dark theme tweaks
¦  +- main.jsx        # React entry
+- tailwind.config.js
+- postcss.config.js
+- package.json
```

## ?? Customization

- **Columns**: update the `columnConfig` array in `src/App.jsx`.
- **Default tasks**: edit `initialTasks` and `initialColumns` in `src/App.jsx`.
- **Branding**: update header/footer copy in `src/App.jsx`.
- **Colors**: tweak `tailwind.config.js` for accent palette changes.

## ?? Built By

**Clawb Agency** — building premium digital experiences with precision and speed.
