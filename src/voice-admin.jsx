import React from 'preact/compat';
import { useEffect, useRef, useState } from 'preact/hooks';
import { checked, supabase, supabasePublicObjectPath } from './supabase';

const fields = [
  ['question_en', 'English question', 160], ['question_or', 'Odia question', 160],
  ['answer_en', 'English answer', 800], ['answer_or', 'Odia answer', 800],
];
const types = { mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg' };
const bucket = 'voice-notes';
const maxBytes = 5 * 1024 * 1024;

function VoiceFaqEditor({ slot, busy, save }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [problem, setProblem] = useState('');
  const [order, setOrder] = useState(slot.display_order);
  const fileInput = useRef(null);

  useEffect(() => setOrder(slot.display_order), [slot.display_order]);
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function choose(event) {
    const input = event.currentTarget;
    const selected = input.files[0];
    const extension = selected?.name.split('.').pop().toLowerCase();
    if (selected && (!Object.hasOwn(types, extension) || selected.size > maxBytes || !selected.size)) {
      setProblem('Choose a non-empty MP3, M4A, WAV, or OGG file up to 5 MB.');
      input.value = '';
      setFile(null);
      return;
    }
    setFile(selected || null);
    setProblem('');
  }

  return <form className="admin-panel" onSubmit={async event => {
    event.preventDefault();
    if (await save(slot, new FormData(event.currentTarget), file)) {
      setFile(null);
      if (fileInput.current) fileInput.current.value = '';
    }
  }}>
    <h2>FAQ {slot.id}</h2>
    <fieldset className="admin-fields" disabled={busy}>
      {fields.map(([name, label, max]) => <label key={name} className={max === 800 ? 'admin-field-wide' : undefined}>{label}
        {max === 800
          ? <textarea rows={3} name={name} defaultValue={slot[name]} maxLength={max} lang={name.endsWith('_or') ? 'or' : 'en'} required />
          : <input name={name} defaultValue={slot[name]} maxLength={max} lang={name.endsWith('_or') ? 'or' : 'en'} required />}
      </label>)}
      <label>Display order<select name="order" value={order} onChange={event => setOrder(Number(event.currentTarget.value))}>
        {[1, 2, 3, 4].map(value => <option key={value} value={value}>{value}</option>)}
      </select></label>
      <label>{slot.audio_url ? 'Replace MP3' : 'Upload MP3'}
        <input ref={fileInput} name="audio" type="file" accept=".mp3,.m4a,.wav,.ogg" onChange={choose} />
      </label>
      {problem && <p className="admin-field-wide form-error" role="alert">{problem}</p>}
      {(preview || slot.audio_url) && <div className="admin-field-wide voice-admin-preview">
        <small>{preview ? 'Preview before saving' : 'Published audio'}</small>
        <audio controls preload="metadata" src={preview || slot.audio_url} />
      </div>}
      <button className="admin-field-wide button green">{busy ? 'Saving…' : 'Save FAQ'}</button>
    </fieldset>
  </form>;
}

export function VoiceFaqManager({ act, revision, refresh, busy }) {
  const [slots, setSlots] = useState(null);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setError('');
      try {
        const result = checked(await supabase.from('voice_faqs').select('*').order('id').abortSignal(controller.signal));
        if (!controller.signal.aborted) setSlots(result);
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure.message);
      }
    }
    load();
    return () => controller.abort();
  }, [revision]);

  function save(slot, form, file) {
    setWarning('');
    return act(async () => {
      const [qEn, qOr, aEn, aOr] = fields.map(([field]) => form.get(field).trim());
      if (![qEn, qOr, aEn, aOr].every(Boolean)) throw Error('Fill in both questions and both answers.');
      const storage = supabase.storage.from(bucket);
      let path;
      let publicUrl = null;
      if (file) {
        const extension = file.name.split('.').pop().toLowerCase();
        path = `faq-${slot.id}/${crypto.randomUUID()}.${extension}`;
        checked(await storage.upload(path, file, { contentType: types[extension], cacheControl: '300' }));
        publicUrl = storage.getPublicUrl(path).data.publicUrl;
      }
      const result = await supabase.rpc('save_voice_faq', {
        slot_id: slot.id, new_order: Number(form.get('order')), q_en: qEn, q_or: qOr, a_en: aEn, a_or: aOr, new_audio: publicUrl,
      });
      if (result.error && path && result.status >= 400 && result.status < 500) {
        const cleanup = await storage.remove([path]);
        if (cleanup.error) setWarning('The failed upload could not be cleaned up in Storage.');
      }
      const previousUrl = checked(result);
      const previous = path && supabasePublicObjectPath(previousUrl, bucket, `faq-${slot.id}`);
      if (previous) {
        const cleanup = await storage.remove([previous]);
        if (cleanup.error) setWarning('The FAQ was saved. The previous upload is still in Storage.');
      }
    }, 'Voice FAQ saved');
  }

  return <>
    <h2 className="voice-admin-heading">Voice FAQs (Sonakhi MP3)</h2>
    {warning && <p className="form-error" role="status">{warning}</p>}
    {error && <div className="admin-panel"><p className="form-error" role="alert">{error}</p>
      <button type="button" className="button admin-secondary" onClick={refresh}>Retry</button></div>}
    {!slots && !error && <p role="status">Loading voice FAQs…</p>}
    {slots?.length === 0 && <p>Run supabase_voice_faqs.sql to add the four FAQ slots.</p>}
    {slots?.map(slot => <VoiceFaqEditor key={slot.id} slot={slot} busy={busy} save={save} />)}
  </>;
}
