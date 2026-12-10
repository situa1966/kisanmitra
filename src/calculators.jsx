import React from 'preact/compat';
import { useState } from 'preact/hooks';
import { interpolate, products } from './content';

const fieldIsabgolGrams = 100;
const boxIsabgolGrams = 15;
const isabgolCostPerGram = 0.8; // Exhibition estimate of ₹80 per 100 g.
const fieldCosts = [
  ['fieldPeels', 0], ['fieldSoil', 0], ['fieldCow', 0], ['fieldNeem', 0],
  ['fieldOtherCosts', 159], ['isabgolCost', fieldIsabgolGrams * isabgolCostPerGram],
];
const fieldCost = fieldCosts.reduce((sum, [, cost]) => sum + cost, 0);
const commercialGel = 2000;
const fieldSavings = commercialGel - fieldCost;
const boxBaseMaterials = 25;
const boxIsabgolCost = boxIsabgolGrams * isabgolCostPerGram;
const boxMaterialsCost = boxBaseMaterials + boxIsabgolCost;
const boxPrice = products.find(product => product.id === 'rooftop').price;
const boxPackaging = 64; // Overhead implied by the previous ₹249 sale, ₹25 making cost and ₹160 earnings.
const boxProfit = boxPrice - boxMaterialsCost - boxPackaging;

const field = {
  id: 'field',
  min: 0.5,
  max: 20,
  step: 0.5,
  presets: [0.5, 1, 2, 5],
  unit: ['acre', 'acres'],
  materials: [
    ['cropSeeds', 10000, 'g'],
    ['banana', 6500, 'g'],
    ['citrus', 3500, 'g'],
    ['tamarind', 400, 'g'],
    ['lemonAcid', 250, 'g'],
    ['chuna', 150, 'g', 'inWater', { volume: [1500, 'ml'] }],
    ['freshBeejamrit', 3000, 'ml', 'below40'],
    ['turmeric', 100, 'g'],
    ['neem', 250, 'g', 'orJuice', { volume: [500, 'ml'] }],
    ['isabgolField', fieldIsabgolGrams, 'g', 'isabgolFieldNote'],
  ],
  totals: [['fieldCost', fieldCost], ['gelCost', commercialGel], ['savings', fieldSavings], ['waste', 10000, 'g']],
  highlight: 'savings',
};

const box = {
  id: 'box',
  min: 1,
  max: 500,
  step: 1,
  presets: [1, 10, 50, 100],
  unit: ['box', 'boxes'],
  materials: [
    ['banana', 200, 'g', 'peelAmount', { min: 5, max: 6 }],
    ['citrus', 100, 'g', 'peelAmount', { min: 2, max: 3 }],
    ['tamarind', 30, 'g'],
    ['lemon', 30, 'ml', 'lemonAmount', { count: 2 }],
    ['limewater', 5, 'g', 'inWater', { volume: [30, 'ml'] }],
    ['strainedBeejamrit', 50, 'ml'],
    ['turmeric', 5, 'g', 'yellowPods', { count: 6 }],
    ['neemJuice', 15, 'ml', 'greenPods', { count: 6 }],
    ['gerua', 5, 'g', 'orangePods', { count: 6 }],
    ['cardboard', 1, 'sheet', 'cells', { count: 18 }],
    ['seeds', 36, 'seeds', 'seedsPerPod', { count: 2 }],
    ['isabgolBox', boxIsabgolGrams, 'g'],
  ],
  totals: [['makingCost', boxMaterialsCost], ['packaging', boxPackaging], ['retail', boxPrice], ['earnings', boxProfit]],
  highlight: 'earnings',
};

const largerUnits = { g: 'kg', ml: 'l' };

function formatMaterial(value, unit, units, number, formatKg = number) {
  if (largerUnits[unit] && value >= 1000) {
    const format = unit === 'g' ? formatKg : number;
    return `${format(value / 1000)} ${units[largerUnits[unit]]}`;
  }
  return `${number(value)} ${units[unit === 'sheet' && value !== 1 ? 'sheets' : unit]}`;
}

function MaterialCalculator({ config, t, formats }) {
  const { id, min, max, step, presets, unit, materials, totals, highlight } = config;
  const { number, decimal, money } = formats;
  const [amount, setAmount] = useState(1);
  const [draft, setDraft] = useState(null);
  const fieldCalculator = id === 'field';
  const label = fieldCalculator ? t.fieldInput : t.boxInput;
  const labelAmount = value => `${number(value)} ${t[unit[value <= 1 ? 0 : 1]]}`;
  const material = (value, measure, formatKg) => formatMaterial(value * amount, measure, t.units, number, formatKg);

  function select(value) {
    setAmount(value);
    setDraft(null);
  }

  function edit(event) {
    const input = event.currentTarget;
    setDraft(input.value);
    if (input.value !== '' && input.validity.valid) setAmount(input.valueAsNumber);
  }

  function commit(event) {
    const value = event.currentTarget.valueAsNumber;
    if (!Number.isFinite(value)) {
      setDraft(null);
      return;
    }
    const bounded = Math.min(max, Math.max(min, value));
    select(min + Math.round((bounded - min) / step) * step);
  }

  function materialNote(key, values) {
    if (!values) return t[key];
    const formatted = Object.fromEntries(Object.entries(values).map(([name, value]) => [
      name,
      Array.isArray(value) ? material(...value) : number(value * (key === 'seedsPerPod' ? 1 : amount)),
    ]));
    return interpolate(t[key], formatted);
  }

  return <section className={`calculator ${id}-calculator`} id={`${id}-calculator`} aria-labelledby={`${id}-calculator-title`}>
    <h3 id={`${id}-calculator-title`}>{fieldCalculator ? t.fieldTitle : t.boxTitle}</h3>
    <div className="ratio-card">
      <strong>{fieldCalculator ? t.fieldRatioTitle : t.boxRatioTitle}</strong>
      <p>{fieldCalculator ? t.fieldRatio : t.boxRatio}</p>
      {fieldCalculator && <small>{t.fieldRatioNote}</small>}
    </div>
    <div className="calculator-controls">
      <label htmlFor={`${id}-quantity`}>{label}</label>
      <input id={`${id}-quantity`} className="calculator-number" type="number" inputMode={fieldCalculator ? 'decimal' : 'numeric'}
        min={min} max={max} step={step} value={draft ?? amount} onInput={edit} onBlur={commit}
        onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }} />
      <div className="calculator-slider">
        <input type="range" min={min} max={max} step={step} value={amount}
          aria-label={interpolate(t.slider, { label })} aria-valuetext={labelAmount(amount)}
          onInput={event => select(event.currentTarget.valueAsNumber)} />
        <div className="range-ends"><span>{labelAmount(min)}</span><span>{labelAmount(max)}</span></div>
      </div>
      <div className="calculator-presets">
        {presets.map(value => <button type="button" key={value} aria-pressed={value === amount} onClick={() => select(value)}>{labelAmount(value)}</button>)}
      </div>
    </div>
    <dl className="material-grid">
      {materials.map(([key, value, measure, note, details]) => <div key={key}>
        <dt>{t[key]}</dt>
        <dd>{material(value, measure, key.startsWith('isabgol') ? decimal : undefined)}</dd>
        {note && <dd className={note === 'below40' ? 'material-badge' : 'material-note'}>{materialNote(note, details)}</dd>}
      </div>)}
    </dl>
    {fieldCalculator ? <details className="formula-costs">
      <summary>{t.fieldCostBreakdown}</summary>
      <p>{t.fieldCostNote}</p>
      <dl>
        {fieldCosts.map(([key, cost]) => <div key={key}><dt>{t[key]}</dt><dd>{money(cost * amount)}</dd></div>)}
      </dl>
    </details> : <p className="formula-tip">{t.isabgolBoxTip}</p>}
    <dl className="calculator-totals" aria-live="polite">
      {totals.map(([key, value, measure]) => <div key={key} className={key === highlight ? 'highlight' : undefined}>
        <dt>{key === 'retail' ? interpolate(t.retail, { price: money(boxPrice) }) : t[key]}</dt>
        <dd>{measure ? material(value, measure) : money(value * amount)}</dd>
        {key === 'savings' && <dd className="material-note">{interpolate(t.savingsNote, {
          percent: number(Math.round(fieldSavings / commercialGel * 100)),
        })}</dd>}
        {key === 'makingCost' && <dd className="material-note">{interpolate(t.boxCostsNote, {
          base: money(boxBaseMaterials * amount), isabgol: money(boxIsabgolCost * amount),
        })}</dd>}
        {key === 'earnings' && <dd className="material-note">{interpolate(t.earningsNote, { profit: money(boxProfit) })}</dd>}
      </div>)}
    </dl>
  </section>;
}

export function FieldCalculator(props) {
  return <MaterialCalculator config={field} {...props} />;
}

export function BoxCalculator(props) {
  return <MaterialCalculator config={box} {...props} />;
}
