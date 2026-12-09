import React from 'preact/compat';
import { useEffect, useRef, useState } from 'preact/hooks';
import { interpolate } from './content';
import { checked, contentTables, orderedContent, supabase, youtubeVideo } from './supabase';

const columns = {
  shorts: 'id,video_id,title_en,title_or',
  farmers: 'id,name,village,crop_en,crop_or,quote_en,quote_or,photo_url',
  women: 'id,name,village,role_en,role_or,story_en,story_or,photo_url',
  stats: 'women_trained,trial_boxes,waste_recycled_kg',
};

export function useLiveContent() {
  const [content, setContent] = useState({});
  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    async function load(kind, fields) {
      try {
        const query = kind === 'stats'
          ? supabase.from(contentTables.stats).select(fields).eq('id', 1).abortSignal(controller.signal).maybeSingle()
          : orderedContent(kind, fields).eq('is_active', true).abortSignal(controller.signal);
        const data = checked(await query);
        if (!stopped) setContent(current => ({ ...current, [kind]: { data } }));
      } catch {
        if (!stopped) setContent(current => ({ ...current, [kind]: { failed: true } }));
      }
    }
    let stopped = false;
    Promise.all(Object.entries(columns).map(([kind, fields]) => load(kind, fields))).finally(() => clearTimeout(timeout));
    return () => {
      stopped = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);
  return content;
}

function availability(result, emptyText, t) {
  if (!supabase) return emptyText;
  if (!result) return t.contentLoading;
  return result.failed ? t.contentOffline : emptyText;
}

function Carousel({ id, title, t, children }) {
  const track = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  useEffect(() => {
    const observer = new ResizeObserver(updateEdges);
    observer.observe(track.current);
    updateEdges();
    return () => observer.disconnect();
  }, [children.length]);

  function updateEdges() {
    const node = track.current;
    const start = node.scrollLeft <= 2;
    const end = node.scrollLeft + node.clientWidth >= node.scrollWidth - 2;
    setEdges(old => old.start === start && old.end === end ? old : { start, end });
  }

  function move(direction) {
    const node = track.current;
    const step = node.children[1].offsetLeft - node.children[0].offsetLeft;
    node.scrollBy({ left: direction * step });
  }

  return <>
    <div className="live-heading">
      <h2 id={`${id}-title`}>{title}</h2>
      {children.length > 1 && <div className="carousel-controls">
        <button type="button" aria-label={t.previousCard} aria-controls={id} disabled={edges.start}
          onClick={() => move(-1)}>←</button>
        <button type="button" aria-label={t.nextCard} aria-controls={id} disabled={edges.end}
          onClick={() => move(1)}>→</button>
      </div>}
    </div>
    <ul className={`live-track ${id}-track`} id={id} ref={track} onScroll={updateEdges}
      aria-labelledby={`${id}-title`} tabIndex={children.length > 1 ? 0 : undefined}>{children}</ul>
  </>;
}

function Placeholder({ children }) {
  return <li className="live-placeholder"><p role="status">{children}</p></li>;
}

function localValue(row, field, language) {
  return row[`${field}_${language}`] || row[`${field}_en`] || row[`${field}_or`];
}

export function ShortsSection({ result, language, t }) {
  const [playing, setPlaying] = useState(null);
  const cards = (result?.data || []).flatMap(row => {
    const video = youtubeVideo(row.video_id);
    if (!video) return [];
    const title = localValue(row, 'title', language);
    const isPlaying = row.id === playing;
    return <li className="live-card clip-card" key={row.id}>
      <div className="clip-media">
        {isPlaying
          ? <iframe src={video.embed} title={title} allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          : <button type="button" className="clip-play" aria-label={interpolate(t.playClip, { title })} onClick={() => setPlaying(row.id)}>
              <img src={video.thumbnail} alt="" loading="lazy" /><span aria-hidden="true">▶</span>
            </button>}
      </div>
      <h3>{title}</h3>
      {isPlaying && <button type="button" className="clip-stop" onClick={() => setPlaying(null)}>{t.stopClip}</button>}
    </li>;
  });
  return <section className="section live-section" aria-labelledby="shorts-title">
    <div className="container"><Carousel id="shorts" title={t.shortsTitle} t={t}>
      {cards.length ? cards : [<Placeholder key="placeholder">{availability(result, t.shortsEmpty, t)}</Placeholder>]}
    </Carousel></div>
  </section>;
}

function StoryCarousel({ kind, title, result, language, t }) {
  const farmers = kind === 'farmers';
  const cards = (result?.data || []).map(row => <li className="live-card story-card" key={row.id}>
    <img src={row.photo_url} alt="" loading="lazy" decoding="async" />
    <div className="story-copy">
      <h3>{row.name}</h3>
      <p>{row.village}</p>
      <span className="story-badge">{localValue(row, farmers ? 'crop' : 'role', language)}</span>
      {farmers
        ? <blockquote>{localValue(row, 'quote', language)}</blockquote>
        : <p>{localValue(row, 'story', language)}</p>}
    </div>
  </li>);
  return <Carousel id={kind} title={title} t={t}>
    {cards.length ? cards : [<Placeholder key="placeholder">{availability(result, farmers ? t.farmersEmpty : t.womenEmpty, t)}</Placeholder>]}
  </Carousel>;
}

export function FarmersSection(props) {
  return <section className="section live-section farmer-section" aria-labelledby="farmers-title">
    <div className="container"><StoryCarousel {...props} kind="farmers" title={props.t.farmersTitle} /></div>
  </section>;
}

export function WomenPilot({ stats, result, language, t, number }) {
  return <section className="women-pilot" aria-labelledby="pilot-title">
    <h2 id="pilot-title">{t.pilotTitle}</h2>
    <dl className="pilot-stats">
      {columns.stats.split(',').map(key => <div key={key}>
        <dt>{t[key]}</dt><dd>{stats?.data?.[key] == null ? '—' : number(stats.data[key])}</dd>
      </div>)}
    </dl>
    {!stats?.data && <p className="research-note" role="status">{availability(stats, t.statsEmpty, t)}</p>}
    <StoryCarousel kind="women" title={t.pilotStoriesTitle} t={t} language={language} result={result} />
  </section>;
}
