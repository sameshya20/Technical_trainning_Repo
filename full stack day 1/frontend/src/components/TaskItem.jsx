import { useEffect, useRef, useState } from 'react';

function getTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDueBadge(dueDate, completed) {
  if (!dueDate) return null;
  const today = getTodayString();

  if (completed) {
    return { label: `Due ${dueDate}`, variant: 'due-muted' };
  }
  if (dueDate < today) {
    return { label: `Overdue (${dueDate})`, variant: 'due-overdue' };
  }
  if (dueDate === today) {
    return { label: 'Due Today', variant: 'due-today' };
  }
  return { label: `Due ${dueDate}`, variant: 'due-upcoming' };
}

function TaskItem({ task, onToggleComplete, onUpdateTask, onDeleteTask }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editPriority, setEditPriority] = useState(task.priority || 'medium');
  const [editDueDate, setEditDueDate] = useState(task.dueDate || '');
  const [editError, setEditError] = useState('');
  const [busy, setBusy] = useState(false);
  const editInputRef = useRef(null);

  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);

  function startEditing() {
    setEditTitle(task.title);
    setEditPriority(task.priority || 'medium');
    setEditDueDate(task.dueDate || '');
    setEditError('');
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setEditError('');
  }

  async function saveEdit() {
    const trimmed = editTitle.trim();
    if (!trimmed) {
      setEditError('Task title cannot be empty.');
      return;
    }

    setBusy(true);
    setEditError('');
    const success = await onUpdateTask(task.id, {
      title: trimmed,
      priority: editPriority,
      dueDate: editDueDate || null,
    });
    setBusy(false);

    if (success) {
      setIsEditing(false);
    }
  }

  function handleEditKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveEdit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEditing();
    }
  }

  async function handleToggle() {
    setBusy(true);
    await onToggleComplete(task);
    setBusy(false);
  }

  async function handleDelete() {
    setBusy(true);
    await onDeleteTask(task.id);
    setBusy(false);
  }

  const dueBadge = getDueBadge(task.dueDate, task.completed);
  const priorityLabel = (task.priority || 'medium').toUpperCase();

  return (
    <li className={`task-item ${task.completed ? 'is-completed' : ''}`}>
      {isEditing ? (
        <div className="task-edit-form">
          <input
            ref={editInputRef}
            type="text"
            className="task-edit-input"
            aria-label="Edit task title"
            value={editTitle}
            maxLength={255}
            onChange={(e) => {
              setEditTitle(e.target.value);
              if (editError) setEditError('');
            }}
            onKeyDown={handleEditKeyDown}
            disabled={busy}
          />
          <div className="task-edit-controls">
            <select
              className="select-input select-sm"
              aria-label="Edit task priority"
              value={editPriority}
              onChange={(e) => setEditPriority(e.target.value)}
              disabled={busy}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <input
              type="date"
              className="date-input date-sm"
              aria-label="Edit due date"
              value={editDueDate}
              onChange={(e) => setEditDueDate(e.target.value)}
              disabled={busy}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={saveEdit}
              disabled={busy}
            >
              Save
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={cancelEditing}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
          {editError && (
            <p className="validation-error" role="alert">
              {editError}
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="task-content">
            <div className="task-badges">
              <span className={`priority-badge priority-${task.priority || 'medium'}`}>
                {priorityLabel}
              </span>
              {dueBadge && (
                <span className={`due-badge ${dueBadge.variant}`}>
                  {dueBadge.label}
                </span>
              )}
            </div>
            <span
              className={`task-title ${task.completed ? 'completed-text' : ''}`}
              onDoubleClick={startEditing}
              title="Double-click to edit"
            >
              {task.title}
            </span>
          </div>

          <div className="task-actions">
            <button
              type="button"
              className={`btn btn-sm ${
                task.completed ? 'btn-undo' : 'btn-complete'
              }`}
              onClick={handleToggle}
              disabled={busy}
            >
              {task.completed ? 'Undo' : 'Completed'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={startEditing}
              disabled={busy}
              aria-label={`Edit ${task.title}`}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-delete btn-sm"
              onClick={handleDelete}
              disabled={busy}
            >
              Delete
            </button>
          </div>
        </>
      )}
    </li>
  );
}

export default TaskItem;
