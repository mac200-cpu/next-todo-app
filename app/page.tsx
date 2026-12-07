'use client';

import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';

type Task = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
};

type Filter = 'all' | 'active' | 'completed';
const STORAGE_KEY = 'daylist-tasks-v1';

function Icon({ name }: { name: 'spark' | 'sun' | 'plus' | 'check' | 'trash' | 'search' | 'arrow' }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const };
  const paths = {
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>,
    plus: <><path d="M12 5v14m-7-7h14"/></>,
    check: <><path d="m5 12 4 4L19 6"/></>,
    trash: <><path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10"/></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function formatDate() {
  return new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [value, setValue] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [loaded, setLoaded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setTasks(JSON.parse(saved) as Task[]);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, loaded]);

  const remaining = tasks.filter((task) => !task.completed).length;
  const completed = tasks.length - remaining;
  const visibleTasks = useMemo(() => tasks.filter((task) => {
    const matchesFilter = filter === 'all' || (filter === 'active' ? !task.completed : task.completed);
    return matchesFilter && task.title.toLowerCase().includes(query.trim().toLowerCase());
  }), [tasks, filter, query]);

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = value.trim();
    if (!title) return;
    setTasks((current) => [{ id: crypto.randomUUID(), title, completed: false, createdAt: Date.now() }, ...current]);
    setValue('');
  }

  function toggleTask(id: string) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task));
  }

  function deleteTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  function clearCompleted() {
    setTasks((current) => current.filter((task) => !task.completed));
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') setValue('');
  }

  const emptyTitle = query ? 'No matches just yet' : filter === 'completed' ? 'Nothing checked off yet' : 'A fresh page';
  const emptyCopy = query ? 'Try another search, or add a new task.' : filter === 'completed' ? 'Complete a task and it’ll find its way here.' : 'Add a task above. Small steps count.';

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#top" aria-label="Daylist home">
          <span className="brand-mark"><Icon name="spark" /></span>
          <span>daylist<span className="brand-period">.</span></span>
        </a>
        <div className="side-label">YOUR SPACE</div>
        <nav className="side-nav" aria-label="Task filters">
          <button className={`nav-item ${filter === 'all' ? 'selected' : ''}`} onClick={() => setFilter('all')}>
            <span className="nav-icon"><Icon name="sun" /></span><span>My day</span><span className="nav-count">{remaining}</span>
          </button>
          <button className={`nav-item ${filter === 'active' ? 'selected' : ''}`} onClick={() => setFilter('active')}>
            <span className="nav-icon"><span className="circle-icon" /></span><span>Upcoming</span>
          </button>
          <button className={`nav-item ${filter === 'completed' ? 'selected' : ''}`} onClick={() => setFilter('completed')}>
            <span className="nav-icon"><Icon name="check" /></span><span>Completed</span><span className="nav-count">{completed}</span>
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="quote-mark">“</div>
          <p className="sidebar-quote">You don’t have to see the whole staircase, just take the first step.</p>
          <span className="quote-author">— MARTIN LUTHER KING JR.</span>
          <div className="profile-row"><div className="avatar">Y</div><div><div className="profile-name">Your space</div><div className="profile-caption">Just for you</div></div><span className="profile-dots">···</span></div>
        </div>
      </aside>

      <section className="main-area" id="top">
        <header className="topbar"><div className="breadcrumbs">My workspace <span>/</span> <strong>{filter === 'all' ? 'My day' : filter === 'active' ? 'Upcoming' : 'Completed'}</strong></div><div className="topbar-right"><span className="date-small">{formatDate()}</span><div className="avatar avatar-small">Y</div></div></header>
        <div className="content-wrap">
          <div className="greeting-row"><div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR PERSONAL SPACE</div><h1>{getGreeting()}<span className="greeting-comma">,</span><br />let’s make today <em>count.</em></h1><p className="date-line">{formatDate()} <span>·</span> You’ve got this.</p></div><div className="sun-illustration" aria-hidden="true"><div className="sun-halo"><div className="sun-core"/><i className="ray ray-one"/><i className="ray ray-two"/><i className="ray ray-three"/><i className="ray ray-four"/></div><span className="sun-cloud cloud-one"/><span className="sun-cloud cloud-two"/></div></div>

          <section className="task-panel" aria-label="Your tasks">
            <div className="task-heading"><div><h2>{filter === 'all' ? 'Today’s focus' : filter === 'active' ? 'Coming up' : 'Done & dusted'}</h2><p>{remaining === 0 ? 'A little breathing room for you.' : `You have ${remaining} ${remaining === 1 ? 'thing' : 'things'} on your plate.`}</p></div><div className="progress-ring" style={{ '--progress': `${tasks.length ? (completed / tasks.length) * 100 : 0}%` } as React.CSSProperties}><span>{tasks.length ? Math.round((completed / tasks.length) * 100) : 0}<small>%</small></span></div></div>

            <form className="add-form" onSubmit={addTask}><span className="add-symbol"><Icon name="plus" /></span><input ref={inputRef} value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={handleInputKeyDown} placeholder="What would you like to get done?" aria-label="New task" maxLength={140} /><button className="add-button" type="submit" disabled={!value.trim()}>Add task <span>↵</span></button></form>

            <div className="list-toolbar"><div className="filter-tabs" role="tablist" aria-label="Filter tasks">{(['all', 'active', 'completed'] as Filter[]).map((item) => <button key={item} role="tab" aria-selected={filter === item} className={filter === item ? 'tab active-tab' : 'tab'} onClick={() => setFilter(item)}>{item === 'all' ? 'All' : item === 'active' ? 'To do' : 'Completed'}{item === 'all' && <span className="tab-count">{tasks.length}</span>}</button>)}</div><label className="search-box"><Icon name="search" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks" aria-label="Search tasks" /></label></div>

            <div className="task-list" aria-live="polite">{visibleTasks.length > 0 ? visibleTasks.map((task) => <article key={task.id} className={`task-row ${task.completed ? 'is-completed' : ''}`}><button className="task-check" onClick={() => toggleTask(task.id)} aria-label={task.completed ? `Mark ${task.title} as not done` : `Complete ${task.title}`}><Icon name="check" /></button><span className="task-title">{task.title}</span><span className="task-created">{new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(task.createdAt)}</span><button className="delete-button" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}><Icon name="trash" /></button></article>) : <div className="empty-state"><div className="empty-art"><span className="empty-sun"/><span className="empty-hill hill-back"/><span className="empty-hill hill-front"/><span className="empty-star">✳</span></div><h3>{emptyTitle}</h3><p>{emptyCopy}</p>{!query && filter !== 'completed' && tasks.length === 0 && <button className="empty-cta" onClick={() => inputRef.current?.focus()}>Add your first task <Icon name="arrow" /></button>}</div>}</div>

            {completed > 0 && <div className="list-footer"><span><span className="tiny-check"><Icon name="check" /></span>{completed} completed</span><button onClick={clearCompleted}>Clear completed</button></div>}
          </section>
          <footer className="page-footer"><span>Made for a more mindful day <span className="heart">♥</span></span><span>{remaining === 0 && tasks.length > 0 ? 'All done. Go enjoy your day.' : 'One thing at a time.'}</span></footer>
        </div>
      </section>
    </main>
  );
}
