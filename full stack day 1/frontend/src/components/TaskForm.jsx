import { useState } from 'react';

function TaskForm({ onAddTask, onRequestClearAll, hasTasks, isSubmitting }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [validationError, setValidationError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();

    if (!trimmed) {
      setValidationError('Please enter a task before adding.');
      return;
    }

    setValidationError('');
    const success = await onAddTask({
      title: trimmed,
      priority,
      dueDate: dueDate || null,
    });

    if (success) {
      setTitle('');
      setPriority('medium');
      setDueDate('');
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="task-form-main">
        <input
          type="text"
          className="task-input"
          placeholder="Enter a task"
          aria-label="Enter a task"
          value={title}
          maxLength={255}
          onChange={(e) => {
            setTitle(e.target.value);
            if (validationError) setValidationError('');
          }}
          disabled={isSubmitting}
        />

        <div className="task-form-meta">
          <select
            className="select-input"
            aria-label="Task priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={isSubmitting}
          >
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <input
            type="date"
            className="date-input"
            aria-label="Due date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="task-form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Adding...' : 'Add'}
          </button>

          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={onRequestClearAll}
            disabled={!hasTasks || isSubmitting}
          >
            Clear All
          </button>
        </div>
      </div>

      {validationError && (
        <p className="validation-error" role="alert">
          {validationError}
        </p>
      )}
    </form>
  );
}

export default TaskForm;
