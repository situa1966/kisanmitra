import React from 'preact/compat';
import { render } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { creatorSteps, ingredients, journey, products } from './content';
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
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
const nav = [['Amrit-Hive', 'amrit-hive'], ['Science', 'science'], ['Her Journey', 'journey'], ['Founder', 'founder']];

function readState() {
  const initial = { launchAt: Date.now() + 30 * day, waitlist: [], orders: [], creators: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    for (const key of ['waitlist', 'orders', 'creators']) {
      if (Array.isArray(saved?.[key])) initial[key] = saved[key];
    }
    if (Number.isFinite(saved?.launchAt)) initial.launchAt = saved.launchAt;
    localStorage.setItem(storageKey, JSON.stringify(initial));
  } catch {
    // The page can still be explored when browser storage is unavailable.
  }
  return initial;
}

function Countdown({ target }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const seconds = Math.max(0, Math.ceil((target - now) / 1000));
  const parts = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  return <span className="countdown" role="timer" aria-label="Time until the planned launch">
    {seconds ? <><span>{parts[0]} days</span><span>{parts.slice(1).map(n => String(n).padStart(2, '0')).join(' : ')}</span></> : 'Research countdown complete'}
  </span>;
}

function Photo({ image, fallback, alt, eager = false }) {
  const [attempt, setAttempt] = useState(0);
  const filename = attempt ? fallback : image;
  return <div className="photo">
    {filename && attempt < 2 ? <img src={`${import.meta.env.BASE_URL}images/${filename}`} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setAttempt(n => n + 1)} /> :
      <div className="photo-placeholder"><Icon name="hive" size={54} /><strong>{alt}</strong><small>{image}</small></div>}
  </div>;
}

function Modal({ title, children, close }) {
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
      <button type="button" className="icon-button modal-close" aria-label="Close dialog" onClick={close}><Icon name="close" /></button>
      <h2 id="modal-title">{title}</h2>
      {children}
    </div>
  </dialog>;
}

function Calculator() {
  const [mode, setMode] = useState('acres');
  const [acres, setAcres] = useState(1);
  const [trees, setTrees] = useState(50);
  const acreMode = mode === 'acres';
  const amount = acreMode ? acres : trees;
  const cost = amount * (acreMode ? 239 : 0.6);
  return <div className="calculator">
    <div>
      <p className="eyebrow"><Icon name="leaf" size={16} /> Farm & garden estimates</p>
      <h3>Impact & Savings Calculator</h3>
      <div className="segmented" aria-label="Calculator unit">
        <button type="button" aria-pressed={acreMode} onClick={() => setMode('acres')}>Acres of moong</button>
        <button type="button" aria-pressed={!acreMode} onClick={() => setMode('trees')}>Tree saplings</button>
      </div>
      <label className="range-label" htmlFor="area">{acreMode ? 'Growing area' : 'Number of saplings'} <strong>{amount} {acreMode ? (amount === 1 ? 'acre' : 'acres') : 'trees'}</strong></label>
      <input id="area" type="range" min={acreMode ? 1 : 10} max={acreMode ? 10 : 500} value={amount} onInput={event => (acreMode ? setAcres : setTrees)(Number(event.target.value))} />
      <div className="range-ends"><span>{acreMode ? '1 acre' : '10 trees'}</span><span>{acreMode ? '10 acres' : '500 trees'}</span></div>
    </div>
    <div className="calculator-results" aria-live="polite">
      <div><span>Amrit-Sponge cost</span><strong>{money.format(cost)}</strong></div>
      <div><span>Synthetic hydrogel</span><strong>{acreMode ? money.format(amount * 2000) : '—'}</strong></div>
      <div><span>Estimated savings</span><strong>{acreMode ? money.format(amount * 1761) : '—'}</strong></div>
      <div><span>Fruit waste recycled</span><strong>{acreMode ? `${amount * 10} kg` : '—'}</strong></div>
      {!acreMode && <p>Per-tree estimates cover Amrit-Sponge at ₹0.60 per sapling. The comparison and recycling figures use per-acre rates.</p>}
    </div>
  </div>;
}

function App() {
  const [state, setState] = useState(readState);
  const [mode, setMode] = useState('shop');
  const [flipped, setFlipped] = useState(false);
  const [backLoaded, setBackLoaded] = useState(false);
  const [modal, setModal] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [productId, setProductId] = useState(products[0].id);
  const [quantity, setQuantity] = useState('1');
  const [error, setError] = useState('');
  const product = products.find(item => item.id === productId);

  useEffect(() => {
    function sync(event) {
      if (event.key === storageKey) {
        try {
          const incoming = JSON.parse(event.newValue);
          if (incoming) setState(incoming);
        } catch {
          // Ignore malformed data from another tab.
        }
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  function open(kind, step) {
    setReceipt(null);
    setError('');
    if (kind === 'order') {
      setProductId(products[0].id);
      setQuantity('1');
    }
    setModal({ kind, step });
  }

  function submit(event, kind) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
    if (!values.name || (kind === 'orders' && (!values.city || !values.phone)) || (kind === 'creators' && !values.district)) {
      setError('Please fill in the required fields.');
      return;
    }
    const id = `KM-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const entry = { ...values, id, createdAt: new Date().toISOString() };
    if (kind === 'orders') Object.assign(entry, { product: product.name, quantity: Number(quantity), total: Number(quantity) * product.price });
    try {
      const latest = JSON.parse(localStorage.getItem(storageKey)) || state;
      const next = { ...latest, [kind]: [...(latest[kind] || []), entry] };
      localStorage.setItem(storageKey, JSON.stringify(next));
      setState(next);
    } catch {
      setError('This browser could not save your details. Check whether browser storage is available and try again.');
      return;
    }
    setError('');
    setReceipt({ ...entry, kind });
    if (kind === 'creators') form.reset();
    setModal({ kind: 'confirmation' });
  }

  const titles = { waitlist: 'Join the 30-day research waitlist', order: 'Reserve early access', confirmation: {
    waitlist: 'You’re on the waitlist!',
    orders: 'Pre-Order Reserved!',
    creators: 'Welcome to the KisanMitra Creator Family!',
  }[receipt?.kind], journey: modal?.step?.title };

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <div className="announcement"><span><strong>Research Phase MVP</strong> · Launch in 30 days<span className="announcement-detail">! Join the Waitlist or Pre-Book Early Access.</span></span><Countdown target={state.launchAt} /></div>
    <header className="header">
      <div className="header-inner">
        <a className="brand" href="#amrit-hive" onClick={() => setMode('shop')}>
          <span className="brand-mark"><Icon name="hive" size={36} /></span>
          <span><strong>KisanMitra<span>.store</span></strong><small>AMRITSEED</small></span>
        </a>
        <nav className="mode-switch" aria-label="Store mode">
          <a href="#amrit-hive" aria-label="Buy & Explore (Customer / Kisan)" aria-current={mode === 'shop' ? 'location' : undefined} onClick={() => setMode('shop')}><Icon name="leaf" size={15} /> Buy & Explore</a>
          <a href="#creators" aria-label="Women Creators (Earn From Home)" aria-current={mode === 'creators' ? 'location' : undefined} onClick={() => setMode('creators')}><Icon name="people" size={15} /> Women Creators</a>
        </nav>
        <nav className="main-nav" aria-label="Main navigation">{nav.map(([label, id]) => <a href={`#${id}`} key={id} onClick={() => setMode('shop')}>{label}</a>)}</nav>
        <button className="button green header-button" onClick={() => open('waitlist')}>Join Waitlist <Icon name="arrow" size={16} /></button>
      </div>
    </header>
    <main id="main">
      <section className="hero" id="amrit-hive">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="badge research-badge"><span /> Bal Vaigyanik 2026–27 · Research MVP</p>
            <h1>One Honeycomb Pod.<br /><em>14 Days of Water.</em><br />Zero Plastic.</h1>
            <p className="hero-description">Meet <strong>AMRIT-HIVE</strong>. 18 biodegradable fruit-peel bio-hydrogel seed pods infused with living Beejamrit microbes. Built for India’s farmers and rooftop gardeners.</p>
            <div className="hero-actions">
              <button className="button green" onClick={() => open('order')}>Pre-Book / Buy Upfront (₹249) <Icon name="arrow" size={18} /></button>
              <button className="button gold" onClick={() => open('waitlist')}>Join 30-Day Research Waitlist</button>
            </div>
            <p className="waitlist-count" aria-live="polite"><Icon name="people" size={18} /><strong>{state.waitlist.length.toLocaleString('en-IN')}</strong> {state.waitlist.length === 1 ? 'Kisan or gardener' : 'Kisans & gardeners'} on this device’s waitlist</p>
          </div>
          <div className="showcase">
            <div className="showcase-top"><span><Icon name="hive" size={18} /> AMRIT-HIVE</span><span>18 SEED PODS</span></div>
            <div className="flip-stage">
              <div className={`flip-box${flipped ? ' flipped' : ''}`}>
                <div className="flip-face front" aria-hidden={flipped}><Photo image="amrit-hive-front.png" alt="Front of the Amrit-Hive comic box" eager /></div>
                <div className="flip-face back" aria-hidden={!flipped}>{backLoaded && <Photo image="amrit-hive-back.png" alt="Back of the Amrit-Hive box showing ingredients and vision" eager />}</div>
              </div>
            </div>
            <button className="button flip-button" onPointerEnter={() => setBackLoaded(true)} onClick={() => { setBackLoaded(true); setFlipped(value => !value); }} aria-pressed={flipped}><Icon name="flip" size={19} /> {flipped ? 'Flip Box: See Front Cover' : 'Flip Box: See Ingredients & Vision'}</button>
          </div>
        </div>
        <div className="container trust">
          <span className="trust-label">RESEARCH<br />TARGETS</span>
          <span><Icon name="drop" /> 40×–60× Water Retention</span>
          <span><Icon name="leaf" /> 100% Biodegradable in 45 Days</span>
          <span><Icon name="check" /> Zero Microplastics</span>
        </div>
      </section>
      <section className="section science" id="science">
        <div className="container">
          <div className="section-heading"><p className="eyebrow"><Icon name="hive" size={19} /> Inside Amrit Sponge</p><h2>Not Magic. Pure Indigenous Science.</h2><p>Combining ancient Indian Vrikshayurveda (Beejamrit) with 2026 bio-polymer hydrogel research.</p></div>
          <div className="ingredient-grid">{ingredients.map(([icon, name, compound, detail]) => <details className="ingredient" key={name}>
            <summary><span className="ingredient-icon"><Icon name={icon} size={25} /></span><span><strong>{name}</strong><small>{compound}</small></span><span className="expand-icon"><Icon name="plus" size={18} /></span></summary><p>{detail}</p>
          </details>)}</div>
          <Calculator />
          <div className="research-strip">
            <div><strong>Research foundations</strong><p>Inspired by 2026 biomass atmospheric-moisture hydrogel research and agricultural research on Beejamrit microbes, including work at ICAR and agricultural universities.</p></div>
            <div><strong>10 g → 400–500 g</strong><p>Five dry pods weighed 10 g. The student project recorded 400–500 g after swelling.</p></div>
            <div><strong>14 days vs. 5 days</strong><p>In the student drought trial, treated plants lasted 14 days. Untreated plants wilted by day five.</p></div>
          </div>
          <p className="research-note">Student project observations and research targets. Full product testing is planned.</p>
        </div>
      </section>
      <section className="section journey" id="journey">
        <div className="container">
          <div className="section-heading"><p className="eyebrow"><Icon name="leaf" size={18} /> Her Journey</p><h2>From a Village Backyard to a National Innovation</h2><p>Follow Sonakhi’s experiments from gathering materials to testing the first pods.</p></div>
          <div className="journey-grid">{journey.map((step, index) => <button className="journey-card" key={step.image} onClick={() => open('journey', step)}>
            <div className="journey-photo"><Photo {...step} alt={step.title} /><span>Step {index + 1}</span></div>
            <span className="journey-caption"><strong>{step.title}</strong><Icon name="diagonal" size={18} /></span>
          </button>)}</div>
        </div>
      </section>
      <section className="section founder" id="founder">
        <div className="container founder-card">
          <div className="portrait-frame"><Photo image="founder-sonakhi.jpg" fallback="founder-sonakhi.jpeg" alt="Portrait of Sonakhi Malik" /></div>
          <div><p className="eyebrow">Meet the Young Founder</p><h2>Sonakhi Malik</h2><p className="founder-role">Young Innovator & Founder, Amrit-Seed / KisanMitra.store</p><p className="founder-location"><Icon name="pin" size={17} /> Class 8 student, Odisha · Bal Vaigyanik Pradarshani 2026–27</p>
          <p>When a dry spell hit rainfed Odisha, Sonakhi saw farmers lose newly sown moong. At the same time, fruit peels were piling up outside juice stalls. She brought her grandmother’s Beejamrit tradition together with bio-hydrogel chemistry to see if those peels could help seedlings survive.</p>
          <blockquote>Sonakhi’s vision is to give farmers a homegrown option at a price they can afford, with commercial gels priced at ₹2,000 an acre in the project’s comparison.</blockquote></div>
        </div>
      </section>
      <section className="section creators" id="creators">
        <div className="container creator-grid">
          <div><p className="eyebrow"><Icon name="people" size={20} /> Women Creators · Earn From Home</p><h2>Turn Kitchen Waste Into Income.</h2><p className="creator-intro">Empowering rural women and self-help groups to make and sell Amrit-Hive from home.</p>
            <ol className="creator-steps">{creatorSteps.map(([title, description], i) => <li key={title}><span>{i + 1}</span><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol>
          </div>
          <form className="creator-form" onSubmit={event => submit(event, 'creators')}>
            <h3>Become a Home Creator</h3>
            <p>Register your interest in the starter guide.</p>
            <label>Your name<input name="name" autoComplete="name" required maxLength={100} /></label>
            <label>Village or district<input name="district" autoComplete="address-level2" required maxLength={100} /></label>
            <label><span>Phone <small>(optional)</small></span><input name="phone" type="tel" autoComplete="tel" maxLength={24} /></label>
            <label><span>Self-help group name <small>(optional)</small></span><input name="group" maxLength={100} /></label>
            <button className="button green">Register Interest <Icon name="arrow" size={18} /></button>
            {error && !modal && <p role="alert" className="form-error">{error}</p>}
            <small>{state.creators.length} {state.creators.length === 1 ? 'signup' : 'signups'} saved on this device</small>
          </form>
        </div>
      </section>
    </main>
    <footer className="footer">
      <div className="container footer-grid">
        <div><a href="#amrit-hive" onClick={() => setMode('shop')} className="footer-brand"><Icon name="hive" size={30} /> www.kisanmitra.store</a><p>Ancient Indian Wisdom. Modern Moisture Science.</p></div>
        <nav aria-label="Footer navigation">{nav.map(([label, id]) => <a href={`#${id}`} key={id} onClick={() => setMode('shop')}>{label}</a>)}<a href="#creators" onClick={() => setMode('creators')}>Women Creators</a></nav>
        <div><p>Research Phase MVP · Launching Full Store in 30 Days</p><span className="footer-badge"><Icon name="pin" size={17} /> Innovated in Odisha for a Sustainable & Viksit Bharat.</span></div>
      </div>
    </footer>
    {modal && <Modal key={modal.kind} title={titles[modal.kind]} close={() => { setModal(null); setError(''); }}>
      {modal.kind === 'waitlist' && <form onSubmit={event => submit(event, 'waitlist')}>
        <p>Sign up for the research waitlist on this device.</p>
        <label>Your name<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label><span>Phone <small>(optional)</small></span><input name="phone" type="tel" autoComplete="tel" maxLength={24} /></label>
        {error && <p role="alert" className="form-error">{error}</p>}
        <button className="button green">Join Waitlist <Icon name="arrow" size={18} /></button>
      </form>}
      {modal.kind === 'order' && <form onSubmit={event => submit(event, 'orders')}>
        <p>Reserve on this device and choose pay on delivery after the planned research launch.</p>
        <label>Choose your pack<select name="pack" value={productId} onChange={event => setProductId(event.target.value)}>{products.map(item => <option key={item.id} value={item.id}>{item.name} ({item.detail} · {money.format(item.price)})</option>)}</select></label>
        <label>Full name<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label>Phone<input name="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={24} /></label>
        <div className="form-row"><label>Village or city<input name="city" autoComplete="address-level2" required maxLength={100} /></label><label>Quantity<input name="quantity" type="number" min="1" max="999" value={quantity} onInput={event => setQuantity(event.target.value)} required /></label></div>
        <p className="order-total"><span>Pay on delivery</span><strong>{money.format(product.price * Number(quantity))}</strong></p>
        {error && <p role="alert" className="form-error">{error}</p>}
        <button className="button green">Reserve Pre-Order <Icon name="arrow" size={18} /></button>
      </form>}
      {modal.kind === 'journey' && <div className="journey-detail"><Photo {...modal.step} alt={modal.step.title} eager /><h3>What she did</h3><p>{modal.step.action}</p><h3>What she discovered</h3><p>{modal.step.finding}</p></div>}
      {modal.kind === 'confirmation' && <div className="confirmation">
        <span className="success-mark"><Icon name="check" size={32} /></span>
        {receipt.kind === 'waitlist' && <p>Welcome, {receipt.name}! You’re one of <strong>{state.waitlist.length}</strong> on this device’s research waitlist.</p>}
        {receipt.kind === 'creators' && <p>Thanks, {receipt.name}! Your interest in a free starter guide is saved on this device. The team plans to share guides when the creator program opens.</p>}
        {receipt.kind === 'orders' && <><p>Pay on delivery after the planned 30-day research launch. Your reservation is saved on this device.</p><div className="token"><span>RESERVATION TOKEN</span><strong>{receipt.id}</strong><p>{receipt.quantity} × {receipt.product}</p><b>{money.format(receipt.total)} due on delivery</b></div><small>{state.orders.length} {state.orders.length === 1 ? 'reservation' : 'reservations'} saved on this device</small></>}
        <button className="button green" onClick={() => setModal(null)}>Done <Icon name="check" size={18} /></button>
      </div>}
    </Modal>}
  </>;
}

render(<App />, document.getElementById('root'));
