import TaskItem from './TaskItem';

function TaskList({
  tasks,
  loading,
  totalTasks,
  searchQuery,
  activeFilter,
  onToggleComplete,
  onUpdateTask,
  onDeleteTask,
}) {
  if (loading) {
    return (
      <div className="state-box" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p>Loading tasks...</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    const hasFilters = Boolean(searchQuery.trim()) || activeFilter !== 'all' || totalTasks > 0;
    return (
      <div className="state-box empty-state">
        <p className="empty-title">
          {totalTasks === 0
            ? 'No tasks yet'
            : hasFilters
              ? 'No matching tasks found'
              : 'No tasks to display'}
        </p>
        <p className="empty-subtitle">
          {totalTasks === 0
            ? 'Add your first task above to get started.'
            : 'Try clearing your search or switching filter tabs.'}
        </p>
      </div>
    );
  }

  return (
    <div className="task-list-container">
      <p className="edit-hint">Tip: Double-click any task title to edit it inline.</p>
      <ul className="task-list">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggleComplete={onToggleComplete}
            onUpdateTask={onUpdateTask}
            onDeleteTask={onDeleteTask}
          />
        ))}
      </ul>
    </div>
  );
}

export default TaskList;
