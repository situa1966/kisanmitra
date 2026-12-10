import React from 'preact/compat';
import { useEffect, useRef, useState } from 'preact/hooks';
import { interpolate } from './content';
import { checked, supabase } from './supabase';
import { defaultVoiceFaqs } from './voice-content';
import { encodeVoice, recordingSeconds, voiceRecorder } from './voice-recording';
import './voice.css';

const projectUrl = import.meta.env.VITE_SUPABASE_URL;
const endpoint = import.meta.env.VITE_VOICE_API_URL || (import.meta.env.DEV ? '/api/kisan-voice'
  : projectUrl && `${projectUrl.replace(/\/$/, '')}/functions/v1/kisan-voice`);
const whatsAppGroup = 'https://chat.whatsapp.com/E9IDrjOM9Ts5kTBZZOJhlZ';

function Mic({ size = 22 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <rect x="9" y="2" width="6" height="13" rx="3" /><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6" />
  </svg>;
}

function VoiceBadge() {
  return <svg aria-hidden="true" viewBox="0 0 62 62" className="voice-portrait">
    <circle cx="31" cy="31" r="29" fill="#ffedac" stroke="#1a1a1a" strokeWidth="2" />
    <path d="M11 46q2-9 12-9t13 9v6H11Z" fill="#1e7f43" stroke="#1a1a1a" strokeWidth="1.6" />
    <path d="M28 49q1-9 12-10 11 0 13 9v4H28Z" fill="#e76d40" stroke="#1a1a1a" strokeWidth="1.6" />
    <path d="M32 34q-2-17 8-17 10 0 11 18l-4 8-9-1Z" fill="#e76d40" stroke="#1a1a1a" strokeWidth="1.6" />
    <path d="M34 29q4 0 9-6 1 4 4 7v4a7 7 0 0 1-14 0Z" fill="#e7a76a" stroke="#1a1a1a" strokeWidth="1.6" />
    <path d="M16 23h14v10a7 7 0 0 1-14 0Z" fill="#c68450" stroke="#1a1a1a" strokeWidth="1.6" />
    <path d="M13 25q-1-12 10-12 8 0 11 8l-4 4Z" fill="#fff8d9" stroke="#1a1a1a" strokeWidth="1.6" />
    <path d="M14 22q8-6 17-4m-11 15q3-4 6 0m-6 3q3 2 6 0m11 1q3 2 5-1" fill="none" stroke="#1a1a1a" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M20 28h.1m5-.2h.1m12 3h.1m5 0h.1" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" />
    <circle cx="40" cy="27.5" r="1" fill="#ac321b" />
  </svg>;
}

function stopCapture(job) {
  if (!job) return;
  clearInterval(job.clock);
  clearTimeout(job.timer);
  if (job.recorder?.state === 'recording') job.recorder.stop();
  job.stream?.getTracks().forEach(track => track.stop());
}

export function VoiceSahayak({ language, t, number, onAction }) {
  const [opened, setOpened] = useState(false);
  const [faqs, setFaqs] = useState(null);
  const [reply, setReply] = useState(null);
  const [stage, setStage] = useState('idle');
  const [seconds, setSeconds] = useState(recordingSeconds);
  const [error, setError] = useState(null);
  const [audioError, setAudioError] = useState(false);
  const [speech, setSpeech] = useState('idle');
  const [text, setText] = useState('');
  const current = useRef(null);
  const audio = useRef(null);
  const speechRequest = useRef(null);
  const speechUrl = useRef(null);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const answer = useRef(null);

  useEffect(() => {
    if (!opened) return;
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, [opened]);

  useEffect(() => {
    if (!opened || faqs || !supabase) return;
    const controller = new AbortController();
    async function load() {
      try {
        const rows = checked(await supabase.from('voice_faqs').select('*').order('display_order').limit(4).abortSignal(controller.signal));
        if (!controller.signal.aborted) setFaqs(rows.length ? rows : defaultVoiceFaqs);
      } catch {
        // Built-in answers stay available when Supabase cannot be reached.
      }
    }
    load();
    return () => controller.abort();
  }, [opened, faqs]);

  useEffect(() => {
    if (reply) answer.current?.scrollIntoView?.({ block: 'nearest', behavior: 'instant' });
  }, [reply]);

  useEffect(() => () => {
    const job = current.current;
    current.current = null;
    if (job) {
      job.controller.abort();
      stopCapture(job);
    }
    speechRequest.current?.abort();
    if (speechUrl.current) URL.revokeObjectURL(speechUrl.current);
    window.speechSynthesis?.cancel();
  }, []);

  function cancel() {
    const job = current.current;
    current.current = null;
    if (job) {
      job.controller.abort();
      stopCapture(job);
    }
    if (audio.current?.hasAttribute('src')) {
      audio.current.pause();
      audio.current.removeAttribute('src');
      audio.current.load();
    }
    speechRequest.current?.abort();
    speechRequest.current = null;
    if (speechUrl.current) {
      URL.revokeObjectURL(speechUrl.current);
      speechUrl.current = null;
    }
    setSpeech('idle');
    window.speechSynthesis?.cancel();
    setStage('idle');
  }

  function close(action) {
    cancel();
    setOpened(false);
    setReply(null);
    setError(null);
    if (action) onAction(action);
    else requestAnimationFrame(() => trigger.current?.focus());
  }

  function showFaq(faq) {
    cancel();
    setError(null);
    setAudioError(false);
    setReply({ faq });
    if (faq.audio_url && audio.current) {
      audio.current.src = faq.audio_url;
      audio.current.play().catch(() => {});
    }
  }

  function beginJob() {
    cancel();
    setReply(null);
    setError(null);
    const job = { controller: new AbortController() };
    current.current = job;
    return job;
  }

  async function send(job, payload) {
    setStage('sending');
    try {
      if (!endpoint) throw Error('Missing endpoint');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: job.controller.signal,
      });
      if (!response.ok) throw Error('Voice endpoint unavailable');
      const result = await response.json();
      if (typeof result?.replyText !== 'string') throw Error('Missing reply');
      if (current.current === job) setReply(result);
    } catch {
      if (current.current === job) setReply({ fallback: true });
    } finally {
      if (current.current === job) {
        current.current = null;
        setStage('idle');
      }
    }
  }

  async function record() {
    if (stage === 'recording') {
      setStage('sending');
      stopCapture(current.current);
      return;
    }
    const job = beginJob();
    setStage('permission');
    try {
      job.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (current.current !== job) {
        stopCapture(job);
        return;
      }
      job.recorder = voiceRecorder(job.stream);
      const chunks = [];
      job.recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      job.recorder.onerror = () => {
        if (current.current !== job) return;
        cancel();
        setError('voiceRecordError');
      };
      job.recorder.onstop = async () => {
        stopCapture(job);
        if (current.current !== job) return;
        setStage('sending');
        try {
          const audio = await encodeVoice(new Blob(chunks, { type: job.recorder.mimeType }));
          if (current.current === job) await send(job, { audio });
        } catch {
          if (current.current === job) {
            cancel();
            setError('voiceRecordError');
          }
        }
      };
      job.recorder.start();
      setSeconds(recordingSeconds);
      setStage('recording');
      const expires = performance.now() + recordingSeconds * 1000;
      job.clock = setInterval(() => setSeconds(Math.max(0, Math.ceil((expires - performance.now()) / 1000))), 250);
      job.timer = setTimeout(() => stopCapture(job), recordingSeconds * 1000);
    } catch {
      if (current.current === job) {
        cancel();
        setError('voiceMicError');
      }
    }
  }

  const replyText = reply?.faq?.[`answer_${language}`] ?? (reply?.fallback ? t.voiceFallback : reply?.replyText);
  const speakingLanguage = reply?.faq || reply?.fallback ? language : /[\u0B00-\u0B7F]/u.test(replyText || '') ? 'or' : 'en';
  const action = reply?.suggestedAction;
  const busy = stage === 'permission' || stage === 'sending';

  function listenOnDevice() {
    setError(null);
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setError('voiceSpeechError');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(replyText);
    utterance.lang = `${speakingLanguage}-IN`;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(item => item.lang.toLowerCase() === utterance.lang.toLowerCase())
      || voices.find(item => item.lang.toLowerCase().split(/[-_]/)[0] === speakingLanguage);
    if (voice) utterance.voice = voice;
    else if (voices.length && speakingLanguage === 'or') {
      setError('voiceSpeechError');
      return;
    }
    utterance.onerror = event => {
      if (!['canceled', 'interrupted'].includes(event.error)) setError('voiceSpeechError');
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  async function listen() {
    if (reply?.faq || reply?.fallback) {
      listenOnDevice();
      return;
    }
    if (speechRequest.current || speechUrl.current) return;
    const request = new AbortController();
    speechRequest.current = request;
    setError(null);
    setSpeech('loading');
    try {
      if (!endpoint) throw Error('Missing endpoint');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ speech: { text: replyText, language: speakingLanguage } }),
        signal: request.signal,
      });
      if (!response.ok || !response.headers.get('content-type')?.startsWith('audio/wav')) throw Error('Audio unavailable');
      const blob = await response.blob();
      if (speechRequest.current !== request) return;
      const player = audio.current;
      const url = URL.createObjectURL(blob);
      speechUrl.current = url;
      player.src = url;
      setSpeech('ready');
      player.play().catch(() => {
        if (speechUrl.current === url) setSpeech('needs-play');
      });
    } catch {
      if (speechRequest.current === request) {
        setSpeech('idle');
        setError('voiceAudioError');
      }
    } finally {
      if (speechRequest.current === request) speechRequest.current = null;
    }
  }

  const generatedAudio = speech === 'ready' || speech === 'needs-play';

  return <>
    <button ref={trigger} className="voice-launch" type="button" aria-haspopup="dialog" aria-expanded={opened}
      onClick={() => setOpened(true)}>
      <span className="voice-mark"><VoiceBadge /><span className="voice-pulse"><Mic size={15} /></span></span>
      <span><strong>{t.voiceLabel}</strong><small>{t.voiceSubtitle}</small></span>
    </button>
    {opened && <dialog className="voice-drawer" ref={dialog} aria-labelledby="voice-title"
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="voice-shell">
        <header className="voice-header">
          <h2 id="voice-title">{t.voiceTitle}</h2>
          <button className="icon-button" type="button" aria-label={t.close} onClick={() => close()}>×</button>
        </header>
        <div className="voice-scroll">
          <h3>{t.instantVoice}</h3>
          <div className="voice-questions">
            {(faqs || defaultVoiceFaqs).map(faq => <button type="button" key={faq.id} onClick={() => showFaq(faq)}>
              {faq[`question_${language}`]}
            </button>)}
          </div>
          <section className="voice-reply" ref={answer} hidden={!replyText}>
            <p role="status" lang={speakingLanguage}>{replyText}</p>
            <div hidden={!generatedAudio && (!reply?.faq?.audio_url || audioError)}>
              <audio ref={audio} controls preload="none" onPlay={() => setSpeech(old => old === 'needs-play' ? 'ready' : old)}
                onError={() => {
                  if (speechUrl.current) {
                    URL.revokeObjectURL(speechUrl.current);
                    speechUrl.current = null;
                    setSpeech('idle');
                    setError('voiceAudioError');
                  } else setAudioError(true);
                }} />
            </div>
            {speech === 'needs-play' && <p role="status">{t.voiceAudioReady}</p>}
            <div className="voice-reply-actions">
              {!generatedAudio && (!reply?.faq?.audio_url || audioError) && <button type="button" onClick={listen}
                disabled={speech === 'loading'} aria-busy={speech === 'loading'}>{speech === 'loading' ? t.voiceGeneratingAudio : t.voiceListen}</button>}
              {Object.hasOwn(t.voiceActions, action) && <button type="button" onClick={() => close(action)}>{t.voiceActions[action]}</button>}
            </div>
          </section>
        </div>
        <div className="voice-composer">
          <button className="voice-mic" type="button" disabled={busy} data-recording={stage === 'recording'}
            onClick={record} aria-label={stage === 'recording' ? t.voiceRecording : t.voiceSpeak}><Mic size={30} /></button>
          <strong role="status">{stage === 'recording' ? t.voiceRecording : stage === 'permission'
            ? t.voiceOpening : stage === 'sending' ? t.voiceThinking : t.voiceSpeak}</strong>
          {stage === 'recording' && <span>{interpolate(t.voiceSeconds, { count: number(seconds) })}</span>}
          {error && <p className="form-error" role="alert">{t[error]}</p>}
          <form onSubmit={event => {
            event.preventDefault();
            if (busy || stage === 'recording' || !text.trim()) return;
            send(beginJob(), { text: text.trim() });
            setText('');
          }}>
            <input value={text} onInput={event => setText(event.currentTarget.value)}
              aria-label={t.voiceType} placeholder={t.voiceType} maxLength={600} />
            <button className="button green" disabled={busy || stage === 'recording' || !text.trim()}>{t.voiceSend}</button>
          </form>
          <a className="voice-whatsapp" href={whatsAppGroup} target="_blank" rel="noopener noreferrer">
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 18 3 21l5-1.3A9 9 0 1 0 5 18Z" />
              <path d="m8 8 1-1 2 2-1 1a7 7 0 0 0 4 4l1-1 2 2-1 1c-2 2-10-5-8-8Z" />
            </svg>
            <span><strong>{t.voiceWhatsApp}</strong><small>{t.voiceWhatsAppNote}</small></span>
          </a>
        </div>
      </div>
    </dialog>}
  </>;
}
