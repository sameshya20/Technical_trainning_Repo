import { useCallback, useEffect, useState } from 'react';
import {
  clearAllTasks,
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
} from './api';
import Stats from './components/Stats';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
];

const DEFAULT_STATS = {
  total: 0,
  completed: 0,
  pending: 0,
  overdue: 0,
  highPriority: 0,
  progress: 0,
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [storageMode, setStorageMode] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('todo-dark-mode') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('todo-dark-mode', String(darkMode));
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const loadTasks = useCallback(
    async (signal) => {
      try {
        setLoading(true);
        const data = await fetchTasks({
          search,
          filter,
          priority: priorityFilter,
          sort: sortBy,
          signal,
        });
        setTasks(data.tasks || []);
        setStats(data.stats || DEFAULT_STATS);
        setStorageMode(data.storage || '');
        setError('');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Failed to load tasks from the server.');
      } finally {
        setLoading(false);
      }
    },
    [search, filter, priorityFilter, sortBy]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      loadTasks(controller.signal);
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadTasks]);

  async function handleAddTask(payload) {
    try {
      setIsSubmitting(true);
      await createTask(payload);
      setError('');
      await loadTasks();
      return true;
    } catch (err) {
      setError(err.message || 'Failed to add task.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleComplete(task) {
    try {
      await updateTask(task.id, { completed: !task.completed });
      setError('');
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Failed to update task status.');
    }
  }

  async function handleUpdateTask(id, updates) {
    try {
      await updateTask(id, updates);
      setError('');
      await loadTasks();
      return true;
    } catch (err) {
      setError(err.message || 'Failed to update task.');
      return false;
    }
  }

  async function handleDeleteTask(id) {
    try {
      await deleteTask(id);
      setError('');
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
    }
  }

  async function handleConfirmClearAll() {
    try {
      setIsSubmitting(true);
      await clearAllTasks();
      setShowClearConfirm(false);
      setError('');
      await loadTasks();
    } catch (err) {
      setError(err.message || 'Failed to clear tasks.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={`app-shell ${darkMode ? 'dark-theme' : ''}`}>
      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <h1>To Do App</h1>
            <p className="header-subtitle">
              Stay organized with priorities, due dates, and real-time progress tracking
            </p>
          </div>

          <div className="header-controls">
            {storageMode && (
              <span
                className={`storage-badge ${
                  storageMode === 'mysql' ? 'storage-mysql' : 'storage-json'
                }`}
                title={
                  storageMode === 'mysql'
                    ? 'Connected to MySQL database'
                    : 'Running on tasks.json fallback'
                }
              >
                {storageMode === 'mysql' ? 'MySQL Connected' : 'JSON Fallback'}
              </span>
            )}

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {error && (
          <div className="error-banner" role="alert">
            <div className="error-banner-text">
              <strong>Connection / Server Error:</strong> {error}
            </div>
            <div className="error-banner-actions">
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => loadTasks()}
              >
                Retry
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => setError('')}
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <Stats stats={stats} />

        <section className="workspace-card" aria-label="Task management">
          <TaskForm
            onAddTask={handleAddTask}
            onRequestClearAll={() => setShowClearConfirm(true)}
            hasTasks={stats.total > 0}
            isSubmitting={isSubmitting}
          />

          <div className="toolbar">
            <div className="search-box">
              <input
                type="search"
                className="search-input"
                placeholder="Search tasks..."
                aria-label="Search tasks"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  type="button"
                  className="clear-search-btn"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <div className="filter-controls">
              <div className="filter-tabs" role="tablist" aria-label="Task status filter">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={filter === tab.key}
                    className={`filter-tab ${filter === tab.key ? 'active' : ''}`}
                    onClick={() => setFilter(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="select-group">
                <select
                  className="select-input select-sm"
                  aria-label="Filter by priority"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="all">All Priorities</option>
                  <option value="high">High Only</option>
                  <option value="medium">Medium Only</option>
                  <option value="low">Low Only</option>
                </select>

                <select
                  className="select-input select-sm"
                  aria-label="Sort tasks"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="priority">Sort: Priority</option>
                  <option value="dueDate">Sort: Due Date</option>
                  <option value="alpha">Sort: A–Z</option>
                  <option value="oldest">Sort: Oldest</option>
                </select>
              </div>
            </div>
          </div>

          <TaskList
            tasks={tasks}
            loading={loading}
            totalTasks={stats.total}
            searchQuery={search}
            activeFilter={filter}
            onToggleComplete={handleToggleComplete}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
          />
        </section>
      </main>

      {showClearConfirm && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-modal-title"
        >
          <div className="modal-card">
            <h2 id="clear-modal-title">Clear All Tasks?</h2>
            <p>
              This will permanently delete all {stats.total}{' '}
              {stats.total === 1 ? 'task' : 'tasks'}. This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowClearConfirm(false)}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-delete"
                onClick={handleConfirmClearAll}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Clearing...' : 'Yes, Clear All'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
