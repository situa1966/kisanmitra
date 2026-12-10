import React, { lazy, Suspense } from 'preact/compat';
import { render } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { FieldCalculator, BoxCalculator } from './calculators';
import { FarmersSection, ShortsSection, WomenPilot, useLiveContent } from './live-content';
import { formatters, ingredientIcons, interpolate, journeyPhotos, languages, languageKey, nav, products, translations } from './content';
import { checked, leadTables, supabase } from './supabase';
import { VoiceSahayak } from './voice';
import './styles.css';

const paths = {
  hive: 'M12 2l9 5v10l-9 5-9-5V7z M12 7v11m0-6c-4 0-5-2-5-4 3 0 5 1 5 4Zm0 2c4 0 5-2 5-4-3 0-5 1-5 4Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  diagonal: 'M6 18 18 6M8 6h10v10',
  flip: 'M20 7H5m3-3L5 7l3 3m-4 7h15m-3-3 3 3-3 3',
  drop: 'M12 2c3 5 8 9 8 14a8 8 0 0 1-16 0c0-5 5-9 8-14Zm-4 14a4 4 0 0 0 4 4',
  leaf: 'M20 4C7 4 4 9 5 15c1 5 13 6 15-11ZM3 21l11-11',
  check: 'm5 12 5 5L20 7',
  plus: 'M12 5v14M5 12h14',
  close: 'm6 6 12 12M6 18 18 6',
  peel: 'M3 16c6 3 13 0 15-10l3 1c-1 12-12 17-18 12zm15-10 1-3',
  seed: 'M20 5c-8-2-15 2-15 9a5 5 0 0 0 5 5c7 0 11-6 10-14ZM5 20l9-9',
  husk: 'M12 21V5m0 12c-4 0-6-2-7-5 4-1 7 1 7 5Zm0-4c4 0 6-2 7-5-4-1-7 1-7 5Zm0-5C9 6 9 3 12 2c3 1 3 4 0 6Z',
  lime: 'm12 3 8 5v9l-8 4-8-4V8Zm-8 5 8 5 8-5m-8 5v8',
  lemon: 'M19 4c3 1 2 8-2 12s-11 5-12 2c-3-1-2-8 2-12s11-5 12-2Z',
  microbe: 'M7 17a5 5 0 0 1 0-7l4-4a5 5 0 0 1 7 7l-4 4a5 5 0 0 1-7 0Zm0 0-3 3m2-9-3-2m9-4-1-3m7 5 3-3m-3 10 3 1m-9 4 1 3M10 12h.01M14 9h.01',
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm3-4a4 4 0 0 1 0 8',
  pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
};

function Icon({ name, size = 20 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

const storageKey = 'kisanmitra-mvp-v1';
const day = 86400000;

function readLanguage() {
  try {
    return localStorage.getItem(languageKey) === 'or' ? 'or' : 'en';
  } catch {
    return 'en';
  }
}

function withEmphasis(template, key, value) {
  const [before, after] = template.split(`{${key}}`);
  return <>{before}<strong>{value}</strong>{after}</>;
}

function readLaunchAt() {
  const launchAt = Date.now() + 30 * day;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Number.isFinite(saved?.launchAt)) return saved.launchAt;
    localStorage.setItem(storageKey, JSON.stringify({ ...saved, launchAt }));
  } catch {
    // The page can still be explored when browser storage is unavailable.
  }
  return launchAt;
}

function Countdown({ target, t, formats }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((target - now) / 1000));
  const parts = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return <span className="countdown" role="timer" aria-label={t.timer}>
    {seconds ? <><span>{formats.number(parts[0])} {parts[0] === 1 ? t.day : t.days}</span><span>{parts.slice(1).map(formats.padded).join(' : ')}</span></> : t.countdownDone}
  </span>;
}

function Photo({ image, fallback, alt, unavailable, eager = false }) {
  const [attempt, setAttempt] = useState(0);
  const filename = attempt ? fallback : image;
  return <div className="photo">
    {filename && attempt < 2 ? <img src={`${import.meta.env.BASE_URL}images/${filename}`} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setAttempt(n => n + 1)} /> :
      <div className="photo-placeholder"><Icon name="hive" size={54} /><strong>{alt}</strong><small>{unavailable}</small></div>}
  </div>;
}

function Modal({ title, children, close, closeLabel, busy }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);
  return <dialog ref={ref} className="modal" aria-labelledby="modal-title" onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="modal-body">
      <button type="button" className="icon-button modal-close" aria-label={closeLabel} onClick={close} disabled={busy}><Icon name="close" /></button>
      <h2 id="modal-title">{title}</h2>
      {children}
    </div>
  </dialog>;
}

function App() {
  const [launchAt] = useState(readLaunchAt);
  const [waitlistCount, setWaitlistCount] = useState(undefined);
  const [language, setLanguage] = useState(readLanguage);
  const [mode, setMode] = useState('shop');
  const [flipped, setFlipped] = useState(false);
  const [backLoaded, setBackLoaded] = useState(false);
  const [modal, setModal] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [productId, setProductId] = useState(products[0].id);
  const [quantity, setQuantity] = useState('1');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(null);
  const pending = useRef(false);
  const countRequest = useRef(0);
  const header = useRef(null);
  const live = useLiveContent();
  const t = translations[language];
  const formats = formatters(language);
  const { number, money } = formats;
  const product = products.find(item => item.id === productId);
  const errorFor = kind => error?.kind === kind ? t[error.key] : null;

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t.pageTitle;
    document.querySelector('meta[name="description"]').content = t.description;
    try {
      localStorage.setItem(languageKey, language);
    } catch {
      // The selected language still applies for the current visit.
    }
  }, [language]);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--header-offset', `${header.current.offsetHeight + 12}px`);
    });
    observer.observe(header.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    refreshWaitlist();
    return () => { countRequest.current += 1; };
  }, []);

  async function refreshWaitlist() {
    const request = ++countRequest.current;
    let count = null;
    try {
      const result = supabase && checked(await supabase.rpc('get_waitlist_count'));
      if (result != null && Number.isSafeInteger(Number(result)) && Number(result) >= 0) count = Number(result);
    } catch {
      // A failed count request does not undo a successful signup.
    }
    if (request === countRequest.current) setWaitlistCount(count);
  }

  function open(kind, step) {
    if (pending.current) return;
    setReceipt(null);
    setError(null);
    if (kind === 'order') {
      setProductId(products[0].id);
      setQuantity('1');
    }
    setModal({ kind, step });
  }

  function voiceAction(action) {
    const women = action === 'women';
    setMode(women ? 'creators' : 'shop');
    if (action === 'prebook') open('order');
    else {
      const id = women ? 'creators' : 'field-calculator';
      if (window.location.hash === `#${id}`) document.getElementById(id)?.scrollIntoView();
      else window.location.hash = id;
    }
  }

  function handleInvalid(event, kind) {
    event.preventDefault();
    if (event.currentTarget.querySelector(':invalid') === event.target) event.target.focus();
    setError({ kind, key: 'invalidError' });
  }

  async function submit(event, kind) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    if (!values.name || (kind === 'orders' && (!values.village_city || !values.phone)) || (kind === 'creators' && !values.village_district)) {
      setError({ kind, key: 'requiredError' });
      return;
    }
    const phone = values.phone || null;
    let entry = { name: values.name, phone };
    let reservation;
    if (kind === 'waitlist') entry.language_pref = language;
    if (kind === 'creators') Object.assign(entry, { village_district: values.village_district, shg_name: values.shg_name || null });
    if (kind === 'orders') {
      const count = Number(values.quantity);
      const pack = products.find(item => item.id === values.pack);
      if (!pack || !Number.isInteger(count) || count < 1 || count > 999) {
        setError({ kind, key: 'invalidError' });
        return;
      }
      const total = count * pack.price;
      entry = { ...entry, village_city: values.village_city, product_type: pack.id, quantity: count, estimated_total: total };
      reservation = { id: `KM-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, pack: pack.id, quantity: count, total };
    }
    pending.current = true;
    setSaving(kind);
    setError(null);
    try {
      if (!supabase) throw Error('Supabase is unavailable');
      checked(await supabase.from(leadTables[kind]).insert(entry));
    } catch {
      setError({ kind, key: 'submissionError' });
      return;
    } finally {
      pending.current = false;
      setSaving(null);
    }
    setReceipt({ ...reservation, name: entry.name, kind });
    if (kind === 'creators') form.reset();
    setModal({ kind: 'confirmation' });
    if (kind === 'waitlist') refreshWaitlist();
  }

  function submitButton(kind, label) {
    return <button className="button green" disabled={Boolean(saving)} aria-busy={saving === kind}>
      {saving === kind ? t.submitting : label} <Icon name="arrow" size={18} />
    </button>;
  }

  const journeyStep = t.journey[modal?.step];
  const titles = { waitlist: t.waitTitle, order: t.orderTitle, confirmation: t.confirmation[receipt?.kind], journey: journeyStep?.[0] };

  return <>
    <a className="skip-link" href="#main">{t.skip}</a>
    <div className="announcement"><span><strong>{t.researchPhase}</strong> · {t.launch}<span className="announcement-detail">{t.launchDetail}</span></span><Countdown target={launchAt} t={t} formats={formats} /></div>
    <header className="header" ref={header}>
      <div className="header-inner">
        <a className="brand" href="#amrit-hive" onClick={() => setMode('shop')}>
          <span className="brand-mark"><Icon name="hive" size={36} /></span>
          <span><strong>{t.brand}<span>{t.brandSuffix}</span></strong><small>{t.seedBrand}</small></span>
        </a>
        <div className="header-switches">
          <nav className="mode-switch" aria-label={t.storeMode}>
            <a href="#amrit-hive" aria-label={t.shopLabel} aria-current={mode === 'shop' ? 'location' : undefined} onClick={() => setMode('shop')}><Icon name="leaf" size={15} /> {t.shop}</a>
            <a href="#creators" aria-label={t.creatorModeLabel} aria-current={mode === 'creators' ? 'location' : undefined} onClick={() => setMode('creators')}><Icon name="people" size={15} /> {t.creatorMode}</a>
          </nav>
          <div className="language-switch" role="group" aria-label={t.language}>
            {Object.entries(languages).map(([id, label]) => <button type="button" key={id} lang={id} aria-pressed={id === language} onClick={() => setLanguage(id)}>{label}</button>)}
          </div>
        </div>
        <nav className="main-nav" aria-label={t.mainNav}>{nav.map(([label, id]) => <a href={`#${id}`} key={id} onClick={() => setMode('shop')}>{t[label]}</a>)}</nav>
        <button className="button green header-button" onClick={() => open('waitlist')}>{t.join} <Icon name="arrow" size={16} /></button>
      </div>
    </header>
    <main id="main">
      <section className="hero" id="amrit-hive">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="badge research-badge"><span /> {t.researchBadge}</p>
            <h1>{t.hero[0]}{' '}<br /><em>{t.hero[1]}</em>{' '}<br />{t.hero[2]}</h1>
            <p className="hero-description">{withEmphasis(t.heroText, 'brand', t.boxBrand)}</p>
            <div className="hero-actions">
              <button className="button green" onClick={() => open('order')}>{t.preBook} <Icon name="arrow" size={18} /></button>
              <button className="button gold" onClick={() => open('waitlist')}>{t.joinResearch}</button>
            </div>
            <p className="waitlist-count" aria-live="polite"><Icon name="people" size={18} /><span>{
              waitlistCount === undefined ? t.waitCountLoading : waitlistCount === null ? t.waitCountUnavailable
                : withEmphasis(t.waitCount[Number(waitlistCount === 1)], 'count', number(waitlistCount))
            }</span></p>
          </div>
          <div className="showcase">
            <div className="showcase-top"><span><Icon name="hive" size={18} /> {t.boxBrand}</span><span>{t.podCount}</span></div>
            <div className="flip-stage">
              <div className={`flip-box${flipped ? ' flipped' : ''}`}>
                <div className="flip-face front" aria-hidden={flipped}><Photo image="amrit-hive-front.png" alt={t.frontAlt} unavailable={t.imageUnavailable} eager /></div>
                <div className="flip-face back" aria-hidden={!flipped}>{backLoaded && <Photo image="amrit-hive-back.png" alt={t.backAlt} unavailable={t.imageUnavailable} eager />}</div>
              </div>
            </div>
            <button className="button flip-button" onPointerEnter={() => setBackLoaded(true)} onClick={() => { setBackLoaded(true); setFlipped(value => !value); }} aria-pressed={flipped}><Icon name="flip" size={19} /> {flipped ? t.flipFront : t.flipBack}</button>
          </div>
        </div>
        <div className="container trust">
          <span className="trust-label">{t.targets}</span>
          <span><Icon name="drop" /> {t.retention}</span>
          <span><Icon name="leaf" /> {t.biodegradable}</span>
          <span><Icon name="check" /> {t.microplastics}</span>
        </div>
      </section>
      <section className="section science" id="science">
        <div className="container">
          <div className="section-heading"><p className="eyebrow"><Icon name="hive" size={19} /> {t.inside}</p><h2>{t.scienceTitle}</h2>
            <span className="badge formula-upgrade">{t.formulaUpgrade}</span><p>{t.scienceText}</p>
          </div>
          <div className="ingredient-grid">{t.ingredients.map(([name, compound, detail, isNew], index) => <details className="ingredient" key={ingredientIcons[index]}>
            <summary><span className="ingredient-icon"><Icon name={ingredientIcons[index]} size={25} /></span>
              <span><strong>{name}</strong>{isNew && <span className="badge formula-new">{t.newFormula}</span>}<small>{compound}</small></span>
              <span className="expand-icon"><Icon name="plus" size={18} /></span></summary><p>{detail}</p>
          </details>)}</div>
          <FieldCalculator t={t} formats={formats} />
          <div className="research-strip">
            <div><strong>{t.foundations}</strong><p>{t.foundationsText}</p></div>
            <div><strong>{t.swelling}</strong><p>{t.swellingText}</p></div>
            <div><strong>{t.drought}</strong><p>{t.droughtText}</p></div>
          </div>
          <p className="research-note">{t.researchNote}</p>
        </div>
      </section>
      <section className="section journey" id="journey">
        <div className="container">
          <div className="section-heading"><p className="eyebrow"><Icon name="leaf" size={18} /> {t.journeyNav}</p><h2>{t.journeyTitle}</h2><p>{t.journeyText}</p></div>
          <div className="journey-grid">{journeyPhotos.map((photo, index) => <button className="journey-card" key={photo.image} onClick={() => open('journey', index)}>
            <div className="journey-photo"><Photo {...photo} alt={t.journey[index][0]} unavailable={t.imageUnavailable} /><span>{interpolate(t.step, { count: number(index + 1) })}</span></div>
            <span className="journey-caption"><strong>{t.journey[index][0]}</strong><Icon name="diagonal" size={18} /></span>
          </button>)}</div>
        </div>
      </section>
      <ShortsSection result={live.shorts} language={language} t={t} />
      <FarmersSection result={live.farmers} language={language} t={t} />
      <section className="section founder" id="founder">
        <div className="container founder-card">
          <div className="portrait-frame"><Photo image="founder-sonakhi.jpg" fallback="founder-sonakhi.jpeg" alt={t.founderAlt} unavailable={t.imageUnavailable} /></div>
          <div><p className="eyebrow">{t.meetFounder}</p><h2>{t.founderTitle}</h2><p className="founder-role">{t.founderRole}</p><p className="founder-location"><Icon name="pin" size={17} /> {t.founderLocation}</p>
          <p>{t.founderStory}</p>
          <blockquote>{t.founderVision}</blockquote></div>
        </div>
      </section>
      <section className="section creators" id="creators">
        <div className="container creator-grid">
          <div><p className="eyebrow"><Icon name="people" size={20} /> {t.creatorEyebrow}</p><h2>{t.creatorTitle}</h2><p className="creator-intro">{t.creatorIntro}</p>
            <ol className="creator-steps">{t.creatorSteps.map(([title, description], i) => <li key={i}><span>{number(i + 1)}</span><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol>
          </div>
          <form className="creator-form" onInvalidCapture={event => handleInvalid(event, 'creators')} onSubmit={event => submit(event, 'creators')}>
            <h3>{t.creatorForm}</h3>
            <p>{t.creatorFormText}</p>
            <label>{t.yourName}<input name="name" autoComplete="name" required maxLength={100} /></label>
            <label>{t.district}<input name="village_district" autoComplete="address-level2" required maxLength={100} /></label>
            <label><span>{t.phone} <small>{t.optional}</small></span><input name="phone" type="tel" autoComplete="tel" maxLength={24} /></label>
            <label><span>{t.group} <small>{t.optional}</small></span><input name="shg_name" maxLength={100} /></label>
            {submitButton('creators', t.register)}
            {errorFor('creators') && <p role="alert" className="form-error">{errorFor('creators')}</p>}
          </form>
          <WomenPilot stats={live.stats} result={live.women} language={language} t={t} number={number} />
          <BoxCalculator t={t} formats={formats} />
        </div>
      </section>
    </main>
    <footer className="footer">
      <div className="container footer-grid">
        <div><a href="#amrit-hive" onClick={() => setMode('shop')} className="footer-brand"><Icon name="hive" size={30} /> {t.domain}</a><p>{t.tagline}</p></div>
        <nav aria-label={t.footerNav}>{nav.map(([label, id]) => <a href={`#${id}`} key={id} onClick={() => setMode('shop')}>{t[label]}</a>)}<a href="#creators" onClick={() => setMode('creators')}>{t.creators}</a></nav>
        <div><p>{t.footerLaunch}</p><span className="footer-badge"><Icon name="pin" size={17} /> {t.footerBadge}</span></div>
      </div>
    </footer>
    <VoiceSahayak language={language} t={t} number={number} onAction={voiceAction} />
    {modal && <Modal key={modal.kind} title={titles[modal.kind]} closeLabel={t.close} busy={Boolean(saving)} close={() => {
      if (pending.current) return;
      setModal(null);
      setError(null);
    }}>
      {modal.kind === 'waitlist' && <form onInvalidCapture={event => handleInvalid(event, 'waitlist')} onSubmit={event => submit(event, 'waitlist')}>
        <p>{t.waitText}</p>
        <label>{t.yourName}<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label><span>{t.phone} <small>{t.optional}</small></span><input name="phone" type="tel" autoComplete="tel" maxLength={24} /></label>
        {errorFor('waitlist') && <p role="alert" className="form-error">{errorFor('waitlist')}</p>}
        {submitButton('waitlist', t.join)}
      </form>}
      {modal.kind === 'order' && <form onInvalidCapture={event => handleInvalid(event, 'orders')} onSubmit={event => submit(event, 'orders')}>
        <p>{t.orderText}</p>
        <label>{t.pack}<select name="pack" value={productId} onChange={event => setProductId(event.target.value)}>{products.map(item => {
          const [name, detail] = t.productNames[item.id];
          return <option key={item.id} value={item.id}>{name} ({detail} · {money(item.price)})</option>;
        })}</select></label>
        <label>{t.fullName}<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label>{t.phone}<input name="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={24} /></label>
        <div className="form-row"><label>{t.city}<input name="village_city" autoComplete="address-level2" required maxLength={100} /></label><label>{t.quantity}<input name="quantity" type="number" min="1" max="999" value={quantity} onInput={event => setQuantity(event.target.value)} required /></label></div>
        <p className="order-total"><span>{t.pay}</span><strong>{money(product.price * Number(quantity))}</strong></p>
        {errorFor('orders') && <p role="alert" className="form-error">{errorFor('orders')}</p>}
        {submitButton('orders', t.reserve)}
      </form>}
      {journeyStep && <div className="journey-detail"><Photo {...journeyPhotos[modal.step]} alt={journeyStep[0]} unavailable={t.imageUnavailable} eager /><h3>{t.did}</h3><p>{journeyStep[1]}</p><h3>{t.found}</h3><p>{journeyStep[2]}</p></div>}
      {modal.kind === 'confirmation' && <div className="confirmation">
        <span className="success-mark"><Icon name="check" size={32} /></span>
        {receipt.kind === 'waitlist' && <p>{interpolate(t.waitConfirm, { name: receipt.name })}</p>}
        {receipt.kind === 'creators' && <p>{interpolate(t.creatorConfirm, { name: receipt.name })}</p>}
        {receipt.kind === 'orders' && <><p>{t.orderConfirm}</p><div className="token"><span>{t.token}</span><strong>{receipt.id}</strong><p>{number(receipt.quantity)} × {t.productNames[receipt.pack][0]}</p><b>{interpolate(t.due, { total: money(receipt.total) })}</b></div></>}
        <button className="button green" onClick={() => setModal(null)}>{t.done} <Icon name="check" size={18} /></button>
      </div>}
    </Modal>}
  </>;
}

const Admin = lazy(() => import('./admin'));
const isAdminRoute = () => /^\/admin\/?$/.test(location.pathname) || location.hash === '#admin';

function Root() {
  const [admin, setAdmin] = useState(isAdminRoute);
  useEffect(() => {
    const navigate = () => setAdmin(isAdminRoute());
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  if (!admin) return <App />;
  return <Suspense fallback={<p className="container" role="status">Loading dashboard…</p>}><Admin /></Suspense>;
}

render(<Root />, document.getElementById('root'));
