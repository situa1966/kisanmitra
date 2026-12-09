import React from 'preact/compat';
import { useEffect, useRef, useState } from 'preact/hooks';
import { checked, contentTables, orderedContent, photoPath, removePhoto, supabase, uploadPhoto, youtubeVideo } from './supabase';
import './admin.css';

const sections = {
  shorts: {
    title: 'YouTube Shorts',
    fields: [['title_en', 'English title'], ['title_or', 'Odia title']],
  },
  farmers: {
    title: 'Farmers Gallery',
    fields: [['name', 'Farmer name'], ['village', 'Village / district'], ['crop_en', 'Crop (English)'],
      ['crop_or', 'Crop (Odia)'], ['quote_en', 'Feedback (English)', true], ['quote_or', 'Feedback (Odia)', true]],
  },
  women: {
    title: 'Women Creators',
    fields: [['name', 'Name / SHG'], ['village', 'Village'], ['role_en', 'Role (English)'],
      ['role_or', 'Role (Odia)'], ['story_en', 'Story (English)', true], ['story_or', 'Story (Odia)', true]],
  },
};

const counters = {
  women_trained: 'Women trained in pilot',
  trial_boxes: 'Trial boxes crafted',
  waste_recycled_kg: 'Fruit waste recycled (kg)',
};

const intMax = 2147483647;
const isAdmin = session => session?.user.app_metadata?.kisanmitra_admin === true;
const message = error => error?.message || String(error);

function Busy({ children }) {
  return <span className="admin-busy" role="status"><span aria-hidden="true" />{children}</span>;
}

function Login({ blocked }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      checked(await supabase.auth.signInWithPassword({
        email: form.get('email').trim(),
        password: form.get('password'),
      }));
    } catch (failure) {
      setError(message(failure));
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  if (blocked) return <p role="alert" className="admin-panel">This account doesn’t have KisanMitra admin access. Sign out to use another account.</p>;
  return <form className="admin-panel admin-login" onSubmit={submit}>
    <h2>Sign in</h2>
    <label>Email<input name="email" type="email" autoComplete="username" required /></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button green" disabled={loading}>{loading ? <Busy>Signing in…</Busy> : 'Sign in'}</button>
  </form>;
}

function EntryForm({ kind, busy, onSave }) {
  const [url, setUrl] = useState('');
  const video = youtubeVideo(url);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (await onSave(new FormData(form))) {
      form.reset();
      setUrl('');
    }
  }

  return <form className="admin-panel" onSubmit={submit}>
    <h2>{kind === 'shorts' ? 'Add a Short' : 'Add a story'}</h2>
    <fieldset disabled={busy} className="admin-fields">
      {kind === 'shorts'
        ? <div className="admin-field-wide">
            <label>Unlisted YouTube URL or video ID<input name="video" value={url} onInput={event => setUrl(event.currentTarget.value)}
              maxLength={2048} autoCapitalize="none" spellcheck={false} required /></label>
            {video && <img className="admin-preview" src={video.thumbnail} alt="YouTube thumbnail preview" />}
            {url.trim() && !video && <p className="form-error">Enter a YouTube link or an 11-character video ID.</p>}
          </div>
        : <label className="admin-field-wide">Photo<input name="photo" type="file" accept="image/*" required /></label>}
      {sections[kind].fields.map(([name, label, multiline]) => <label key={name} className={multiline ? 'admin-field-wide' : undefined}>
        {label}
        {multiline ? <textarea name={name} rows={3} maxLength={3000} lang={name.endsWith('_or') ? 'or' : undefined} required />
          : <input name={name} maxLength={160} lang={name.endsWith('_or') ? 'or' : undefined} required />}
      </label>)}
      <label>Display order<input name="display_order" type="number" step={1} min={-intMax - 1} max={intMax} defaultValue="0" required /></label>
      <button className="button green admin-field-wide" disabled={kind === 'shorts' && !video}>{busy ? <Busy>Working…</Busy> : 'Publish'}</button>
    </fieldset>
  </form>;
}

function StatsForm({ stats, busy, onSave }) {
  if (!stats) return null;
  return <form className="admin-panel" onSubmit={event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSave(Object.fromEntries(Object.keys(counters).map(key => [key, Number(form.get(key))])));
  }}>
    <h2>Pilot stats</h2>
    <fieldset disabled={busy} className="admin-fields">
      {Object.entries(counters).map(([key, label]) => <label key={key}>{label}
        <input name={key} type="number" inputMode="numeric" min={0} max={intMax} step={1} defaultValue={stats[key] ?? 0} required />
      </label>)}
      <button className="button green admin-field-wide">{busy ? <Busy>Working…</Busy> : 'Save Stats'}</button>
    </fieldset>
  </form>;
}

function EntryList({ rows, state, busy, onToggle, onDelete, onRefresh }) {
  return <section className="admin-panel">
    <h2>Published and hidden items</h2>
    {state.loading && <Busy>Loading items…</Busy>}
    {state.error && <div className="admin-inline"><p className="form-error" role="alert">{state.error}</p>
      <button type="button" className="button admin-secondary" onClick={onRefresh} disabled={busy}>Retry</button></div>}
    {rows && rows.length === 0 && <p>No items yet.</p>}
    <ul className="admin-list">
      {rows?.map(row => {
        const photo = row.photo_url || youtubeVideo(row.video_id || '')?.thumbnail;
        const title = row.name || row.title_en;
        return <li key={row.id}>
          {photo && <img src={photo} alt="" loading="lazy" />}
          <div><strong>{title}</strong><small>{row.village || row.title_or} · {row.is_active ? 'Live' : 'Hidden'}</small></div>
          <div className="admin-inline">
            <button className="button admin-secondary" type="button" disabled={busy} onClick={() => onToggle(row)}>
              {row.is_active ? 'Hide' : 'Show'}</button>
            <button className="button admin-delete" type="button" disabled={busy} onClick={() => onDelete(row)}>Delete</button>
          </div>
        </li>;
      })}
    </ul>
  </section>;
}

function Dashboard({ onBusy }) {
  const [kind, setKind] = useState('shorts');
  const [revision, setRevision] = useState(0);
  const [list, setList] = useState({});
  const [stats, setStats] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [cleanup, setCleanup] = useState([]);
  const pending = useRef(false);
  const state = list.kind === kind ? list : { loading: true };

  function refresh() {
    setRevision(value => value + 1);
  }

  useEffect(() => {
    const controller = new AbortController();
    function report(result) {
      if (!controller.signal.aborted) setList({ kind, ...result });
    }
    async function load() {
      report({ loading: true });
      try {
        const rows = checked(await orderedContent(kind).abortSignal(controller.signal));
        report({ rows });
      } catch (error) {
        report({ error: message(error) });
      }
    }
    async function loadStats() {
      try {
        const stats = checked(await supabase.from(contentTables.stats).select('*').eq('id', 1)
          .abortSignal(controller.signal).single());
        if (!controller.signal.aborted) setStats(stats);
      } catch (error) {
        if (!controller.signal.aborted) setToast({ text: message(error), error: true });
      }
    }
    load();
    if (kind === 'women') loadStats();
    return () => controller.abort();
  }, [kind, revision]);

  async function act(task, success, reload = true) {
    if (pending.current) return false;
    pending.current = true;
    setBusy(true);
    onBusy(true);
    setToast(null);
    try {
      await task();
      setToast({ text: success });
      return true;
    } catch (error) {
      setToast({ text: message(error), error: true });
      return false;
    } finally {
      if (reload) refresh();
      pending.current = false;
      setBusy(false);
      onBusy(false);
    }
  }

  async function removeOrQueue(path) {
    if (!path) return;
    try {
      await removePhoto(path);
      setCleanup(paths => paths.filter(item => item !== path));
    } catch (error) {
      setCleanup(paths => paths.includes(path) ? paths : [...paths, path]);
      throw error;
    }
  }

  function save(form) {
    return act(async () => {
      const payload = { display_order: Number(form.get('display_order')), is_active: true };
      for (const [field, label] of sections[kind].fields) {
        payload[field] = form.get(field).trim();
        if (!payload[field]) throw Error(`Enter ${label.toLowerCase()}.`);
      }
      let photo;
      if (kind === 'shorts') {
        const video = youtubeVideo(form.get('video'));
        if (!video) throw Error('Enter a valid YouTube link or video ID.');
        Object.assign(payload, { youtube_url: video.url, video_id: video.id });
      } else {
        const file = form.get('photo');
        if (!file?.size) throw Error('Choose a photo to upload.');
        photo = await uploadPhoto(file, kind);
        payload.photo_url = photo.publicUrl;
      }
      const result = await supabase.from(contentTables[kind]).insert(payload);
      if (result.error && photo && result.status > 0 && result.status < 500) {
        try {
          await removeOrQueue(photo.path);
        } catch (error) {
          throw Error(`${message(result.error)} Photo cleanup failed: ${message(error)}`);
        }
      }
      checked(result);
    }, 'Uploaded & Live!');
  }

  function toggle(row) {
    return act(async () => {
      checked(await supabase.from(contentTables[kind]).update({ is_active: !row.is_active }).eq('id', row.id).select('id').single());
    }, row.is_active ? 'Hidden' : 'Live again');
  }

  function drop(row) {
    if (!window.confirm(`Delete “${row.name || row.title_en}”?`)) return;
    return act(async () => {
      const removed = checked(await supabase.from(contentTables[kind]).delete().eq('id', row.id).select('*').single());
      try {
        await removeOrQueue(photoPath(removed.photo_url, kind));
      } catch (error) {
        throw Error(`Item deleted. Photo cleanup failed: ${message(error)}`);
      }
    }, 'Deleted');
  }

  function saveStats(values) {
    return act(async () => {
      const updated = checked(await supabase.from(contentTables.stats)
        .update({ ...values, updated_at: new Date().toISOString() }).eq('id', 1).select('*').single());
      setStats(updated);
    }, 'Stats saved', false);
  }

  return <>
    <nav className="admin-tabs" aria-label="Content sections">
      {Object.entries(sections).map(([id, { title }]) => <button className="button admin-secondary" type="button"
        key={id} aria-pressed={kind === id} onClick={() => setKind(id)} disabled={busy}>{title}</button>)}
    </nav>
    {toast && <div className={`admin-toast${toast.error ? ' admin-toast-error' : ''}`} role={toast.error ? 'alert' : 'status'}>
      <span>{toast.text}</span>
      <button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>×</button>
    </div>}
    {cleanup.length > 0 && <button className="button admin-secondary" disabled={busy} onClick={() => act(async () => {
      for (const path of cleanup) await removeOrQueue(path);
    }, 'Photos removed', false)}>Retry photo cleanup</button>}
    {kind === 'women' && (stats
      ? <StatsForm key={stats.updated_at} stats={stats} busy={busy} onSave={saveStats} />
      : <button className="button admin-secondary" type="button" onClick={refresh} disabled={busy}>Reload pilot stats</button>)}
    <EntryForm key={kind} kind={kind} busy={busy} onSave={save} />
    <EntryList rows={state.rows} state={state} busy={busy} onToggle={toggle} onDelete={drop} onRefresh={refresh} />
  </>;
}

export default function Admin() {
  const [session, setSession] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    document.documentElement.lang = 'en';
    document.title = 'KisanMitra.store · Admin';
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSession(session));
    return () => data.subscription.unsubscribe();
  }, []);

  async function signOut() {
    setSigningOut(true);
    setError('');
    try {
      checked(await supabase.auth.signOut({ scope: 'local' }));
    } catch (error) {
      setError(message(error));
    } finally {
      setSigningOut(false);
    }
  }

  return <main className="admin-page">
    <div className="container admin-shell">
      <header className="admin-header">
        <a href="/" className="admin-back">← Back to Live Store</a>
        {session && <button className="button admin-secondary" disabled={busy || signingOut}
          type="button" onClick={signOut}>{signingOut ? 'Signing out…' : 'Sign Out'}</button>}
        <h1>KisanMitra Admin</h1>
      </header>
      {error && <p className="admin-toast admin-toast-error" role="alert">{error}</p>}
      {!supabase ? <p className="admin-panel" role="alert">Configure the Supabase project URL and publishable key to use the dashboard.</p>
        : session === undefined ? <Busy>Checking sign-in…</Busy>
          : isAdmin(session) ? <Dashboard onBusy={setBusy} /> : <Login blocked={Boolean(session)} />}
    </div>
  </main>;
}
