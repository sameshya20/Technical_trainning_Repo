import { useEffect, useMemo, useState } from 'react';
import {
  Check, CheckCheck, ChevronDown, Circle, ClipboardList, Clock3,
  ListFilter, MoreHorizontal, Pencil, Plus, Search, SlidersHorizontal,
  Sparkles, Trash2, X, CalendarDays, Flag, FileText, ArrowUpDown
} from 'lucide-react';

const STORAGE_KEY = 'taskshelf.tasks.v1';
const priorityOrder = { High: 0, Medium: 1, Low: 2 };

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}
function dateOnly(value) {
  if (!value) return '';
  const d = new Date(`${value}T00:00:00`);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}
function isOverdue(task) {
  return !task.done && task.dueDate && task.dueDate < new Date().toISOString().slice(0, 10);
}
function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [quickText, setQuickText] = useState('');
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('created');
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState(null);
  const [showSort, setShowSort] = useState(false);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)), [tasks]);

  const stats = useMemo(() => {
    const done = tasks.filter(t => t.done).length;
    return { total: tasks.length, done, active: tasks.length - done, percent: tasks.length ? Math.round(done / tasks.length * 100) : 0 };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    let result = tasks.filter(t => filter === 'All' || (filter === 'Active' ? !t.done : t.done));
    const term = query.trim().toLowerCase();
    if (term) result = result.filter(t => `${t.title} ${t.notes || ''}`.toLowerCase().includes(term));
    return [...result].sort((a, b) => {
      if (sort === 'due') return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
      if (sort === 'priority') return priorityOrder[a.priority] - priorityOrder[b.priority];
      return b.createdAt - a.createdAt;
    });
  }, [tasks, filter, query, sort]);

  function addTask(event) {
    event.preventDefault();
    const title = quickText.trim();
    if (!title) return;
    const task = { id: crypto.randomUUID(), title, priority: 'Medium', dueDate: '', notes: '', done: false, createdAt: Date.now() };
    setTasks(prev => [task, ...prev]);
    setQuickText('');
  }
  function openEditor(task) {
    setSelected(task.id);
    setDraft({ ...task });
  }
  function updateDraft(key, value) { setDraft(prev => ({ ...prev, [key]: value })); }
  function saveDraft() {
    if (!draft.title.trim()) return;
    setTasks(prev => prev.map(t => t.id === draft.id ? { ...draft, title: draft.title.trim() } : t));
    setSelected(null); setDraft(null);
  }
  function closeEditor() { setSelected(null); setDraft(null); }
  function toggleDone(id) { setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t)); }
  function deleteTask(id) {
    setTasks(prev => prev.filter(t => t.id !== id));
    if (selected === id) closeEditor();
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><ClipboardList size={21}/></div><span>taskshelf</span></div>
        <div className="side-label">WORKSPACE</div>
        <nav className="nav-list">
          {['All', 'Active', 'Done'].map((item, i) => (
            <button key={item} className={`nav-item ${filter === item ? 'selected' : ''}`} onClick={() => setFilter(item)}>
              {i === 0 ? <ListFilter size={17}/> : i === 1 ? <Circle size={17}/> : <CheckCheck size={17}/>}
              <span>{item} tasks</span><span className="nav-count">{item === 'All' ? stats.total : item === 'Active' ? stats.active : stats.done}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="focus-card">
            <div className="focus-icon"><Sparkles size={16}/></div>
            <div className="focus-title">Small steps, big progress.</div>
            <p>Keep your day clear and your goals close.</p>
          </div>
          <div className="profile"><div className="avatar">M</div><div><strong>My workspace</strong><span>Personal</span></div><MoreHorizontal size={18}/></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>{filter} tasks</strong></div><div className="today">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div></header>
        <section className="content-wrap">
          <div className="page-heading">
            <div><div className="eyebrow">YOUR PERSONAL SPACE</div><h1>{filter === 'All' ? 'My tasks' : `${filter} tasks`}<span className="heading-dot">.</span></h1><p>Make room for what matters today.</p></div>
            <div className="heading-stat"><div className="stat-number">{stats.percent}%</div><div className="stat-caption">completed</div></div>
          </div>

          <section className="progress-card">
            <div className="progress-top"><div><span className="progress-title">Your progress</span><span className="progress-sub">{stats.done} of {stats.total} tasks completed</span></div><span className="progress-percent">{stats.percent}%</span></div>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${stats.percent}%` }}/></div>
          </section>

          <form className="quick-add" onSubmit={addTask}>
            <div className="plus-wrap"><Plus size={19}/></div>
            <input value={quickText} onChange={e => setQuickText(e.target.value)} placeholder="Add a task… press Enter to save" aria-label="New task title"/>
            <button type="submit" disabled={!quickText.trim()} className="add-button">Add task <span>↵</span></button>
          </form>

          <div className="toolbar">
            <div className="filter-tabs">{['All', 'Active', 'Done'].map(item => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'active' : ''}>{item}<span>{item === 'All' ? stats.total : item === 'Active' ? stats.active : stats.done}</span></button>)}</div>
            <div className="toolbar-right">
              <div className="search-box"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tasks…"/>{query && <button onClick={() => setQuery('')} type="button"><X size={14}/></button>}</div>
              <div className="sort-wrap"><button className="sort-button" onClick={() => setShowSort(!showSort)} type="button"><ArrowUpDown size={15}/> Sort <ChevronDown size={14}/></button>{showSort && <div className="sort-menu">{[['created','Recently added'],['due','Due date'],['priority','Priority']].map(([v,l]) => <button key={v} onClick={() => {setSort(v);setShowSort(false)}}>{l}{sort === v && <Check size={14}/>}</button>)}</div>}</div>
            </div>
          </div>

          <div className="task-list">
            {visibleTasks.length === 0 ? (
              <div className="empty-state"><div className="empty-icon"><ClipboardList size={25}/></div><h3>{query ? 'No matching tasks' : filter === 'Done' ? 'Nothing completed yet' : 'Your shelf is clear'}</h3><p>{query ? 'Try a different search term.' : 'Add a task above and take the first step.'}</p></div>
            ) : visibleTasks.map(task => (
              <article key={task.id} className={`task-row ${task.done ? 'is-done' : ''} ${isOverdue(task) ? 'is-overdue' : ''}`}>
                <button className={`check-button ${task.done ? 'checked' : ''}`} onClick={() => toggleDone(task.id)} aria-label={task.done ? 'Mark as active' : 'Mark as done'}>{task.done && <Check size={14}/>}</button>
                <button className="task-main" onClick={() => openEditor(task)}>
                  <span className="task-title">{task.title}</span>
                  <span className="task-meta">
                    <span className={`priority-dot ${task.priority.toLowerCase()}`}/><span>{task.priority}</span>
                    {task.dueDate && <><span className="meta-divider">·</span><CalendarDays size={13}/><span className={isOverdue(task) ? 'overdue-text' : ''}>{isOverdue(task) ? 'Overdue · ' : ''}{dateOnly(task.dueDate)}</span></>}
                    {task.notes && <><span className="meta-divider">·</span><FileText size={13}/><span>Notes</span></>}
                  </span>
                </button>
                <div className="row-actions"><button onClick={() => openEditor(task)} aria-label="Edit task"><Pencil size={15}/></button><button onClick={() => deleteTask(task.id)} aria-label="Delete task"><Trash2 size={15}/></button></div>
              </article>
            ))}
          </div>
          <footer className="list-footer"><span>Showing {visibleTasks.length} of {tasks.length} tasks</span><span><span className="live-dot"/> Saved automatically</span></footer>
        </section>
      </main>

      {draft && <div className="drawer-backdrop" onMouseDown={e => {if(e.target === e.currentTarget) closeEditor()}}>
        <aside className="edit-drawer">
          <div className="drawer-header"><div><span className="eyebrow">TASK DETAILS</span><h2>Edit task</h2></div><button className="close-button" onClick={closeEditor}><X size={19}/></button></div>
          <label className="field-label">Task name</label>
          <input className="field-input" value={draft.title} onChange={e => updateDraft('title', e.target.value)} autoFocus/>
          <label className="field-label">Priority</label>
          <div className="priority-options">{['High','Medium','Low'].map(p => <button key={p} className={`priority-option ${p.toLowerCase()} ${draft.priority === p ? 'chosen' : ''}`} onClick={() => updateDraft('priority',p)}><Flag size={14}/>{p}</button>)}</div>
          <label className="field-label">Due date</label>
          <div className="date-input-wrap"><CalendarDays size={16}/><input type="date" className="field-input date-field" value={draft.dueDate} onChange={e => updateDraft('dueDate',e.target.value)}/></div>
          <label className="field-label">Notes <span className="optional">OPTIONAL</span></label>
          <textarea className="field-input notes-input" value={draft.notes} onChange={e => updateDraft('notes',e.target.value)} placeholder="Add any helpful details…"/>
          <div className="done-toggle"><div><strong>Mark as completed</strong><span>Move this task to Done</span></div><button className={`toggle ${draft.done ? 'on' : ''}`} onClick={() => updateDraft('done',!draft.done)}><span/></button></div>
          <div className="drawer-actions"><button className="delete-button" onClick={() => deleteTask(draft.id)}><Trash2 size={15}/> Delete</button><div><button className="cancel-button" onClick={closeEditor}>Cancel</button><button className="save-button" onClick={saveDraft}>Save changes</button></div></div>
        </aside>
      </div>}
    </div>
  );
}
export default App;