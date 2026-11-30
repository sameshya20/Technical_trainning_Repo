require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs/promises');
const path = require('path');
const mysql = require('mysql2/promise');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const TASKS_FILE = path.join(__dirname, 'tasks.json');

const VALID_PRIORITIES = new Set(['low', 'medium', 'high']);
const VALID_FILTERS = new Set(['all', 'pending', 'completed']);
const PRIORITY_RANK = { high: 3, medium: 2, low: 1 };

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  })
);
app.use(express.json());

let pool = null;
let storageMode = 'json';
let dbStatusMessage = 'Using tasks.json fallback storage.';

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function normalizePriority(value) {
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (VALID_PRIORITIES.has(normalized)) {
      return normalized;
    }
  }
  return 'medium';
}

function normalizeDueDate(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const str = String(value).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return null;
  }
  return str;
}

function normalizeTaskRow(row) {
  return {
    id: Number(row.id),
    title: String(row.title),
    completed: Boolean(row.completed),
    priority: normalizePriority(row.priority),
    dueDate: row.due_date ? String(row.due_date).slice(0, 10) : row.dueDate ? String(row.dueDate).slice(0, 10) : null,
    createdAt: row.created_at || row.createdAt || new Date().toISOString(),
  };
}

function computeStats(allTasks) {
  const today = getTodayDateString();
  const total = allTasks.length;
  let completed = 0;
  let overdue = 0;
  let highPriority = 0;

  for (const task of allTasks) {
    if (task.completed) {
      completed += 1;
    } else {
      if (task.dueDate && task.dueDate < today) {
        overdue += 1;
      }
      if (task.priority === 'high') {
        highPriority += 1;
      }
    }
  }

  const pending = total - completed;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, completed, pending, overdue, highPriority, progress };
}

function filterAndSortTasks(tasks, { search = '', filter = 'all', priority = 'all', sort = 'newest' }) {
  const trimmedSearch = search.trim().toLowerCase();
  const safeFilter = VALID_FILTERS.has(filter) ? filter : 'all';
  const safePriority = priority === 'all' || VALID_PRIORITIES.has(priority) ? priority : 'all';

  const filtered = tasks.filter((task) => {
    if (safeFilter === 'completed' && !task.completed) return false;
    if (safeFilter === 'pending' && task.completed) return false;
    if (safePriority !== 'all' && task.priority !== safePriority) return false;
    if (trimmedSearch && !task.title.toLowerCase().includes(trimmedSearch)) return false;
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (sort) {
      case 'oldest':
        return a.id - b.id;
      case 'priority': {
        const diff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        return diff !== 0 ? diff : b.id - a.id;
      }
      case 'dueDate': {
        if (!a.dueDate && !b.dueDate) return b.id - a.id;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate) || b.id - a.id;
      }
      case 'alpha':
        return a.title.localeCompare(b.title);
      case 'newest':
      default:
        return b.id - a.id;
    }
  });

  return sorted;
}

// ---------- JSON File Storage Helpers ----------

async function readJsonTasks() {
  try {
    const raw = await fs.readFile(TASKS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeTaskRow) : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.writeFile(TASKS_FILE, '[]', 'utf8');
      return [];
    }
    throw err;
  }
}

async function writeJsonTasks(tasks) {
  await fs.writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf8');
}

// ---------- MySQL Initialization ----------

async function initDatabase() {
  if (String(process.env.USE_JSON_FALLBACK).toLowerCase() === 'true') {
    storageMode = 'json';
    dbStatusMessage = 'USE_JSON_FALLBACK=true; running with tasks.json.';
    console.log(`[Storage] ${dbStatusMessage}`);
    return;
  }

  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'todo_app',
  };

  let bootstrapConn;
  try {
    // Ensure database exists first (works seamlessly with MySQL Workbench setup)
    bootstrapConn = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
      connectTimeout: 4000,
    });

    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await bootstrapConn.end();
    bootstrapConn = null;

    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      dateStrings: true,
    });

    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        completed TINYINT(1) NOT NULL DEFAULT 0,
        priority ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
        due_date DATE NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    storageMode = 'mysql';
    dbStatusMessage = `Connected to MySQL (${dbConfig.host}:${dbConfig.port}/${dbConfig.database})`;
    console.log(`[Storage] ${dbStatusMessage}`);
  } catch (err) {
    if (bootstrapConn) {
      await bootstrapConn.end().catch(() => {});
    }
    if (pool) {
      await pool.end().catch(() => {});
      pool = null;
    }
    storageMode = 'json';
    dbStatusMessage = `MySQL unreachable (${err.code || err.message}); using tasks.json fallback.`;
    console.warn(`[Storage] ${dbStatusMessage}`);
  }
}

// ---------- Storage Operations ----------

async function getAllTasks() {
  if (storageMode === 'mysql' && pool) {
    const [rows] = await pool.query(
      'SELECT id, title, completed, priority, due_date, created_at FROM tasks ORDER BY id DESC'
    );
    return rows.map(normalizeTaskRow);
  }
  return readJsonTasks();
}

async function createTask({ title, priority, dueDate }) {
  if (storageMode === 'mysql' && pool) {
    const [result] = await pool.query(
      'INSERT INTO tasks (title, completed, priority, due_date) VALUES (?, 0, ?, ?)',
      [title, priority, dueDate]
    );
    const [rows] = await pool.query(
      'SELECT id, title, completed, priority, due_date, created_at FROM tasks WHERE id = ?',
      [result.insertId]
    );
    return normalizeTaskRow(rows[0]);
  }

  const tasks = await readJsonTasks();
  const nextId = tasks.reduce((max, t) => Math.max(max, Number(t.id) || 0), 0) + 1;
  const newTask = {
    id: nextId,
    title,
    completed: false,
    priority,
    dueDate,
    createdAt: new Date().toISOString(),
  };
  tasks.unshift(newTask);
  await writeJsonTasks(tasks);
  return newTask;
}

async function updateTask(id, updates) {
  if (storageMode === 'mysql' && pool) {
    const [existingRows] = await pool.query(
      'SELECT id, title, completed, priority, due_date, created_at FROM tasks WHERE id = ?',
      [id]
    );
    if (existingRows.length === 0) return null;

    const current = normalizeTaskRow(existingRows[0]);
    const nextTitle = updates.title !== undefined ? updates.title : current.title;
    const nextCompleted = updates.completed !== undefined ? updates.completed : current.completed;
    const nextPriority = updates.priority !== undefined ? updates.priority : current.priority;
    const nextDueDate = updates.dueDate !== undefined ? updates.dueDate : current.dueDate;

    await pool.query(
      'UPDATE tasks SET title = ?, completed = ?, priority = ?, due_date = ? WHERE id = ?',
      [nextTitle, nextCompleted ? 1 : 0, nextPriority, nextDueDate, id]
    );

    const [updatedRows] = await pool.query(
      'SELECT id, title, completed, priority, due_date, created_at FROM tasks WHERE id = ?',
      [id]
    );
    return normalizeTaskRow(updatedRows[0]);
  }

  const tasks = await readJsonTasks();
  const index = tasks.findIndex((t) => Number(t.id) === Number(id));
  if (index === -1) return null;

  const updated = {
    ...tasks[index],
    ...(updates.title !== undefined ? { title: updates.title } : {}),
    ...(updates.completed !== undefined ? { completed: updates.completed } : {}),
    ...(updates.priority !== undefined ? { priority: updates.priority } : {}),
    ...(updates.dueDate !== undefined ? { dueDate: updates.dueDate } : {}),
  };
  tasks[index] = updated;
  await writeJsonTasks(tasks);
  return updated;
}

async function deleteTaskById(id) {
  if (storageMode === 'mysql' && pool) {
    const [result] = await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  const tasks = await readJsonTasks();
  const nextTasks = tasks.filter((t) => Number(t.id) !== Number(id));
  if (nextTasks.length === tasks.length) return false;
  await writeJsonTasks(nextTasks);
  return true;
}

async function clearAllTasks() {
  if (storageMode === 'mysql' && pool) {
    await pool.query('DELETE FROM tasks');
    return;
  }
  await writeJsonTasks([]);
}

// ---------- Routes ----------

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    storage: storageMode,
    message: dbStatusMessage,
  });
});

app.get('/api/tasks', async (req, res) => {
  try {
    const { search = '', filter = 'all', priority = 'all', sort = 'newest' } = req.query;
    const allTasks = await getAllTasks();
    const stats = computeStats(allTasks);
    const tasks = filterAndSortTasks(allTasks, {
      search: String(search),
      filter: String(filter),
      priority: String(priority),
      sort: String(sort),
    });

    res.json({
      tasks,
      stats,
      storage: storageMode,
    });
  } catch (err) {
    console.error('GET /api/tasks error:', err);
    res.status(500).json({ error: 'Failed to load tasks.' });
  }
});

app.post('/api/tasks', async (req, res) => {
  try {
    const rawTitle = req.body?.title;
    const title = typeof rawTitle === 'string' ? rawTitle.trim() : '';

    if (!title) {
      return res.status(400).json({ error: 'Task title cannot be empty.' });
    }
    if (title.length > 255) {
      return res.status(400).json({ error: 'Task title must be 255 characters or fewer.' });
    }

    const priority = normalizePriority(req.body?.priority);
    const dueDate = normalizeDueDate(req.body?.dueDate);

    const task = await createTask({ title, priority, dueDate });
    res.status(201).json({ task });
  } catch (err) {
    console.error('POST /api/tasks error:', err);
    res.status(500).json({ error: 'Failed to create task.' });
  }
});

app.patch('/api/tasks/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid task ID.' });
    }

    const updates = {};

    if (req.body?.title !== undefined) {
      const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
      if (!title) {
        return res.status(400).json({ error: 'Task title cannot be empty.' });
      }
      if (title.length > 255) {
        return res.status(400).json({ error: 'Task title must be 255 characters or fewer.' });
      }
      updates.title = title;
    }

    if (req.body?.completed !== undefined) {
      updates.completed = Boolean(req.body.completed);
    }

    if (req.body?.priority !== undefined) {
      updates.priority = normalizePriority(req.body.priority);
    }

    if (req.body?.dueDate !== undefined) {
      updates.dueDate = normalizeDueDate(req.body.dueDate);
    }

    const task = await updateTask(id, updates);
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    res.json({ task });
  } catch (err) {
    console.error('PATCH /api/tasks/:id error:', err);
    res.status(500).json({ error: 'Failed to update task.' });
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid task ID.' });
    }

    const deleted = await deleteTaskById(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    res.json({ deleted: true, id });
  } catch (err) {
    console.error('DELETE /api/tasks/:id error:', err);
    res.status(500).json({ error: 'Failed to delete task.' });
  }
});

app.delete('/api/tasks', async (_req, res) => {
  try {
    await clearAllTasks();
    res.json({ cleared: true });
  } catch (err) {
    console.error('DELETE /api/tasks error:', err);
    res.status(500).json({ error: 'Failed to clear tasks.' });
  }
});

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
