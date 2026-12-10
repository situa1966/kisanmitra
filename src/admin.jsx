import React from 'preact/compat';
import { useEffect, useRef, useState } from 'preact/hooks';
import { formatters, translations } from './content';
import { VoiceFaqManager } from './voice-admin';
import { checked, contentTables, leadTables, orderedContent, photoPath, removePhoto, supabase, uploadPhoto, youtubeVideo } from './supabase';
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

const leadSections = {
  orders: {
    title: 'Pre-Book Orders',
    fields: [['phone', 'Phone'], ['village_city', 'Village / city'], ['product_type', 'Product'],
      ['quantity', 'Qty'], ['estimated_total', 'Total (₹)']],
  },
  waitlist: { title: 'Waitlist', fields: [['phone', 'Phone'], ['language_pref', 'Language']] },
  creators: {
    title: 'Women Creators',
    fields: [['village_district', 'Village / district'], ['shg_name', 'SHG name'], ['phone', 'Phone']],
  },
};
const statuses = ['new', 'contacted', 'confirmed'];
const leadPageSize = 25;
const dateInIndia = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
const leadFormats = formatters('en');
const greeting = 'Hello! This is the KisanMitra.store team. Thank you for your interest. May we follow up with you?';
const greetingOdia = 'ନମସ୍କାର! ଆମେ KisanMitra.store ଟିମ୍‌ରୁ କହୁଛୁ। ଆପଣଙ୍କ ଆଗ୍ରହ ପାଇଁ ଧନ୍ୟବାଦ। ଆମେ ଆପଣଙ୍କ ସହ କଥା ହୋଇପାରିବୁ କି?';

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

function useLeadCounts(revision) {
  const [counts, setCounts] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    async function count(kind, table) {
      let total = null;
      try {
        const result = await supabase.from(table).select('id', { count: 'exact', head: true }).abortSignal(controller.signal);
        checked(result);
        total = result.count;
      } catch {
        // A failed count is displayed as unavailable, never as zero.
      }
      if (!controller.signal.aborted) setCounts(previous => ({ ...previous, [kind]: total }));
    }
    for (const [kind, table] of Object.entries(leadTables)) count(kind, table);
    return () => controller.abort();
  }, [revision]);
  return counts;
}

function leadQuery(kind, fields, count) {
  const columns = ['id', ...fields.map(([field]) => field), 'status'].join(',');
  return supabase.from(leadTables[kind]).select(columns, count ? { count: 'exact' } : {})
    .order('created_at', { ascending: false, nullsFirst: false }).order('id', { ascending: false });
}

function displayLeadValue(field, value) {
  if (value == null || value === '') return '';
  if (field === 'created_at') {
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? `${dateInIndia.format(date)} IST` : '';
  }
  if (field === 'language_pref') return String(value).toUpperCase();
  if (field === 'product_type' && Object.hasOwn(translations.en.productNames, value)) {
    return translations.en.productNames[value].join(' · ');
  }
  return value;
}

function indiaPhone(value) {
  if (!value) return null;
  const digits = value.replace(/[୦-୯]/g, digit => String(digit.charCodeAt(0) - 0x0b66)).replace(/\D/g, '');
  const match = /^(?:0091|91|0)?([1-9]\d{9})$/.exec(digits);
  return match ? `91${match[1]}` : null;
}

function csvCell(value, field) {
  let text = String(value ?? '');
  // Treat phone numbers and user input that resembles a spreadsheet formula as text.
  if (text && (field === 'phone' || /^[=+\-@＝＋－＠]/u.test(text.trimStart()) || /^[\t\r\n]/.test(text))) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

async function downloadLeads(kind, fields) {
  const columns = [...fields, ['status', 'Status']];
  const lines = [columns.map(([, label]) => csvCell(label)).join(',')];
  const batchSize = 250;
  let offset = 0;
  let total;
  while (true) {
    const response = await leadQuery(kind, fields, offset === 0).range(offset, offset + batchSize - 1);
    if (offset > 0 && response.status === 416) break;
    const rows = checked(response);
    if (offset === 0) total = response.count;
    if (!rows.length) break;
    for (const row of rows) lines.push(columns.map(([field]) => csvCell(displayLeadValue(field, row[field]), field)).join(','));
    offset += rows.length;
    if (total != null && offset >= total) break;
  }
  const file = new Blob(['\uFEFF', lines.join('\r\n'), '\r\n'], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = `kisanmitra-${leadTables[kind].replaceAll('_', '-')}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function LeadActions({ row, busy, onDelete }) {
  const phone = indiaPhone(row.phone);
  const text = row.language_pref?.toLowerCase() === 'or' ? greetingOdia : greeting;
  return <div className="admin-inline lead-actions">
    {phone && <>
      <a className="button admin-secondary" href={`tel:+${phone}`}>Call</a>
      <a className="button admin-secondary" href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`}
        target="_blank" rel="noopener noreferrer">WhatsApp</a>
    </>}
    <button className="button admin-delete" type="button" onClick={() => onDelete(row)} disabled={busy}>Delete</button>
  </div>;
}

function LeadManager({ counts, revision, busy, refresh, act }) {
  const [kind, setKind] = useState('orders');
  const [page, setPage] = useState(0);
  const [result, setResult] = useState({});
  const fields = [['created_at', 'Date / time (IST)'], ['name', 'Name'], ...leadSections[kind].fields];
  const current = result.kind === kind && result.page === page && result.revision === revision ? result : {};
  const { rows, total, error } = current;
  const loading = !rows && !error;

  useEffect(() => {
    const controller = new AbortController();
    const start = page * leadPageSize;
    async function load() {
      try {
        const response = await leadQuery(kind, fields, true).range(start, start + leadPageSize - 1).abortSignal(controller.signal);
        // PostgREST responds with 416 if deletions emptied the last page.
        const lastPage = Math.max(0, Math.ceil((response.count ?? 0) / leadPageSize) - 1);
        if (controller.signal.aborted) return;
        if (page > lastPage && (response.status === 416 || !response.error)) {
          setPage(lastPage);
          return;
        }
        setResult({ kind, page, revision, rows: checked(response), total: response.count });
      } catch (failure) {
        if (!controller.signal.aborted) setResult({ kind, page, revision, error: message(failure) });
      }
    }
    load();
    return () => controller.abort();
  }, [kind, page, revision]);

  function setStatus(row, status) {
    return act(async () => {
      checked(await supabase.from(leadTables[kind]).update({ status }).eq('id', row.id).select('id').single());
    }, 'Status updated');
  }

  function deleteRow(row) {
    if (!window.confirm(`Delete the submission from “${row.name}”?`)) return;
    return act(async () => {
      checked(await supabase.from(leadTables[kind]).delete().eq('id', row.id).select('id').single());
    }, 'Submission deleted');
  }

  return <section className="admin-panel lead-panel">
    <h2>Leads &amp; Orders</h2>
    <dl className="pilot-stats lead-stats">
      {['waitlist', 'orders', 'creators'].map(id => <div key={id}>
        <dt>{leadSections[id].title}</dt>
        <dd>{counts[id] === undefined ? '…' : counts[id] === null ? '—' : leadFormats.number(counts[id])}</dd>
      </div>)}
    </dl>
    <div className="lead-toolbar">
      <nav className="admin-tabs" aria-label="Lead categories">
        {Object.entries(leadSections).map(([id, { title }]) => <button type="button" className="button admin-secondary"
          key={id} aria-pressed={id === kind} disabled={busy} onClick={() => { setKind(id); setPage(0); }}>{title}</button>)}
      </nav>
      <div className="admin-inline">
        <button type="button" className="button admin-secondary" onClick={refresh} disabled={busy || loading}>Refresh</button>
        <button type="button" className="button green" disabled={busy || !rows?.length}
          onClick={() => act(() => downloadLeads(kind, fields), 'CSV downloaded', false)}>Download CSV</button>
      </div>
    </div>
    {loading && <Busy>Loading submissions…</Busy>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {rows?.length === 0 && <p>No submissions yet.</p>}
    {rows?.length > 0 && <>
      <table className="lead-table" aria-label={leadSections[kind].title}>
        <thead><tr>{fields.map(([field, label]) => <th scope="col" key={field}>{label}</th>)}
          <th scope="col">Status</th><th scope="col">Actions</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.id}>
          {fields.map(([field, label]) => <td key={field}>
            <span className="lead-cell-label" aria-hidden="true">{label}</span>
            <span>{field === 'estimated_total' && row[field] != null
              ? leadFormats.money(Number(row[field])) : displayLeadValue(field, row[field]) || '—'}</span>
          </td>)}
          <td><span className="lead-cell-label" aria-hidden="true">Status</span>
            <select aria-label={`Status for ${row.name}`} value={row.status || 'new'} disabled={busy}
              onChange={event => setStatus(row, event.currentTarget.value)}>
              {row.status && !statuses.includes(row.status) && <option value={row.status}>{row.status}</option>}
              {statuses.map(status => <option value={status} key={status}>{status}</option>)}
            </select>
          </td>
          <td className="lead-actions-cell"><LeadActions row={row} busy={busy} onDelete={deleteRow} /></td>
        </tr>)}</tbody>
      </table>
      {total > leadPageSize && <div className="admin-inline lead-pagination" aria-label="Lead pages">
        <button type="button" className="button admin-secondary" disabled={busy || page === 0} onClick={() => setPage(page - 1)}>Previous</button>
        <span>{page * leadPageSize + 1}–{page * leadPageSize + rows.length} of {total}</span>
        <button type="button" className="button admin-secondary" disabled={busy || (page + 1) * leadPageSize >= total} onClick={() => setPage(page + 1)}>Next</button>
      </div>}
    </>}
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
  const leadCounts = useLeadCounts(revision);
  const counts = Object.keys(leadTables).map(id => leadCounts[id]);
  const totalLeads = counts.every(value => value != null) ? leadFormats.number(counts.reduce((a, b) => a + b, 0)) : '—';

  function refresh() {
    setRevision(value => value + 1);
  }

  useEffect(() => {
    if (kind === 'leads' || kind === 'voice') return;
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
      <button className="button admin-secondary" type="button" aria-pressed={kind === 'leads'}
        onClick={() => setKind('leads')} disabled={busy}>Leads &amp; Orders <span className="lead-count-badge">{totalLeads}</span></button>
      <button className="button admin-secondary" type="button" aria-pressed={kind === 'voice'}
        onClick={() => setKind('voice')} disabled={busy}>Voice FAQs (Sonakhi MP3)</button>
    </nav>
    {toast && <div className={`admin-toast${toast.error ? ' admin-toast-error' : ''}`} role={toast.error ? 'alert' : 'status'}>
      <span>{toast.text}</span>
      <button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>×</button>
    </div>}
    {cleanup.length > 0 && <button className="button admin-secondary" disabled={busy} onClick={() => act(async () => {
      for (const path of cleanup) await removeOrQueue(path);
    }, 'Photos removed', false)}>Retry photo cleanup</button>}
    {kind === 'voice' && <VoiceFaqManager act={act} revision={revision} refresh={refresh} busy={busy} />}
    {kind === 'leads' && <LeadManager counts={leadCounts} revision={revision} busy={busy} refresh={refresh} act={act} />}
    {Object.hasOwn(sections, kind) && <>
      {kind === 'women' && (stats
        ? <StatsForm key={stats.updated_at} stats={stats} busy={busy} onSave={saveStats} />
        : <button className="button admin-secondary" type="button" onClick={refresh} disabled={busy}>Reload pilot stats</button>)}
      <EntryForm key={kind} kind={kind} busy={busy} onSave={save} />
      <EntryList rows={state.rows} state={state} busy={busy} onToggle={toggle} onDelete={drop} onRefresh={refresh} />
    </>}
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
