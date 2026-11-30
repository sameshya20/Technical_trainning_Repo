# Taskshelf — To-Do Management

A responsive React + Vite task manager. Tasks are saved automatically in your browser using `localStorage`.

## Features
- Quick task creation with Enter
- Edit task title, priority, due date and notes in a side panel
- High / Medium / Low priority
- Mark tasks complete or active
- Delete tasks
- Search by title or notes
- Filter All / Active / Done
- Sort by recently added, due date or priority
- Overdue task highlighting
- Completion progress bar
- Responsive layout for desktop and mobile
- Automatic localStorage persistence

## Requirements
- Node.js 18 or newer
- VS Code

## Run locally
1. Extract the ZIP file.
2. Open the extracted `taskshelf` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Install dependencies:
   ```bash
   npm install
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
6. Open the local URL printed in the terminal (usually `http://localhost:5173`).

## Create a production build
```bash
npm run build
```
The generated production files will be in the `dist` folder.

## Data storage
Tasks are stored in your current browser's local storage. They remain after refreshing or restarting the browser, but are not automatically synced between different browsers or devices.
