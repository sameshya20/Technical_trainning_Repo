function Stats({ stats }) {
  const {
    total = 0,
    completed = 0,
    pending = 0,
    overdue = 0,
    progress = 0,
  } = stats || {};

  return (
    <section className="stats-card" aria-label="Task statistics">
      <div className="stats-grid">
        <div className="stat-box">
          <span className="stat-label">Total Tasks</span>
          <strong className="stat-value">{total}</strong>
        </div>
        <div className="stat-box stat-completed">
          <span className="stat-label">Completed Tasks</span>
          <strong className="stat-value">{completed}</strong>
        </div>
        <div className="stat-box stat-pending">
          <span className="stat-label">Pending Tasks</span>
          <strong className="stat-value">{pending}</strong>
        </div>
        <div className={`stat-box ${overdue > 0 ? 'stat-overdue' : ''}`}>
          <span className="stat-label">Overdue</span>
          <strong className="stat-value">{overdue}</strong>
        </div>
      </div>

      <div className="progress-wrapper">
        <div className="progress-header">
          <span>Completion Progress</span>
          <span className="progress-percent">{progress}%</span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </section>
  );
}

export default Stats;
