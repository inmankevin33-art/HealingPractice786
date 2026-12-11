'use client';

import { useId, useState } from 'react';
import styles from './PenileGirthEstimator.module.css';

type Unit = 'cm' | 'in';
type Volume = 10 | 15 | 20;
type Props = { consultationHref?: string };
const VOLUMES = [10, 15, 20] as const;
const INITIAL_LENGTH = 14;
const INITIAL_GIRTH = 11.7;
const INCH = 2.54;

// Geometry only. No clinical calibration, hydration factor or outcome prediction.
// L is the hypothetical length over which volume is uniformly distributed.
export function modelCircumference(girthCm: number, lengthCm: number, volumeMl: number) {
  if (![girthCm, lengthCm, volumeMl].every(Number.isFinite) || girthCm <= 0 || lengthCm <= 0 || volumeMl < 0) {
    throw new RangeError('Invalid geometric model inputs');
  }
  return Math.sqrt(girthCm ** 2 + (4 * Math.PI * volumeMl) / lengthCm);
}

export default function PenileGirthEstimator({ consultationHref }: Props) {
  const uid = useId();
  const [unit, setUnit] = useState<Unit>('cm');
  const [length, setLength] = useState(INITIAL_LENGTH);
  const [girth, setGirth] = useState(INITIAL_GIRTH);
  const [volume, setVolume] = useState<Volume | null>(null);
  const modelled = volume === null ? null : modelCircumference(girth, length, volume);
  const gain = modelled === null ? null : modelled - girth;
  const format = (cm: number) => (unit === 'cm' ? cm.toFixed(1) : (cm / INCH).toFixed(2));
  const unitLabel = unit === 'cm' ? 'cm' : 'in';
  // Fixed common scale for both circles, so changes remain proportional.
  const scale = 3.4;
  const r0 = girth * scale;
  const r1 = (modelled ?? girth) * scale;
  const reset = () => {
    setUnit('cm'); setLength(INITIAL_LENGTH); setGirth(INITIAL_GIRTH); setVolume(null);
  };

  return (
    <section id="girth-estimator" className={styles.section} aria-labelledby={`${uid}-heading`}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>Healing PRP Clinics · Patient education</p>
        <h2 id={`${uid}-heading`}>Penis Filler Girth Estimator</h2>
        <p>Explore how volume and shaft dimensions relate in a simplified geometric model.</p>
      </header>
      <div className={styles.notice} role="note">
        <strong>Illustrative model only — not a prediction of treatment results.</strong>
        <p>These figures assume a circular shaft and uniform volume distribution. Actual results may differ substantially. This tool cannot determine whether filler is suitable or how much should be used.</p>
      </div>
      <div className={styles.layout}>
        <div className={styles.controls}>
          <div className={styles.line}>
            <span className={styles.label} id={`${uid}-units`}>Measurement units</span>
            <div className={styles.units} role="group" aria-labelledby={`${uid}-units`}>
              <button type="button" aria-pressed={unit === 'cm'} onClick={() => setUnit('cm')}>cm</button>
              <button type="button" aria-pressed={unit === 'in'} onClick={() => setUnit('in')}>Inches</button>
            </div>
          </div>
          <p className={styles.help}>The starting dimensions are examples. Adjust them to explore the model.</p>
          <div className={styles.field}>
            <div className={styles.line}>
              <label htmlFor={`${uid}-length`}>Illustrative treated shaft length</label>
              <output htmlFor={`${uid}-length`}>{format(length)} {unitLabel}</output>
            </div>
            <input id={`${uid}-length`} type="range" min={7} max={20} step={0.1} value={length}
              aria-valuetext={`${format(length)} ${unitLabel}`} aria-describedby={`${uid}-length-help`}
              onChange={(e) => setLength(Number(e.currentTarget.value))} />
            <div className={styles.bounds}><span>{format(7)} {unitLabel}</span><span>{format(20)} {unitLabel}</span></div>
            <p id={`${uid}-length-help`} className={styles.help}>The hypothetical length over which filler is distributed, not necessarily total erect length.</p>
          </div>
          <div className={styles.field}>
            <div className={styles.line}>
              <label htmlFor={`${uid}-girth`}>Current erect mid-shaft girth</label>
              <output htmlFor={`${uid}-girth`}>{format(girth)} {unitLabel}</output>
            </div>
            <input id={`${uid}-girth`} type="range" min={8} max={17} step={0.1} value={girth}
              aria-valuetext={`${format(girth)} ${unitLabel}`} aria-describedby={`${uid}-girth-help`}
              onChange={(e) => setGirth(Number(e.currentTarget.value))} />
            <div className={styles.bounds}><span>{format(8)} {unitLabel}</span><span>{format(17)} {unitLabel}</span></div>
            <p id={`${uid}-girth-help`} className={styles.help}>Girth means circumference, not diameter. Measure around the mid-shaft with a flexible tape without compressing the tissue.</p>
          </div>
          <fieldset className={styles.fieldset}>
            <legend>Explore a hypothetical filler volume</legend>
            <div className={styles.volumes}>
              {VOLUMES.map((v) => <button key={v} type="button" aria-pressed={volume === v} onClick={() => setVolume(v)}>{v} ml</button>)}
            </div>
            <p className={styles.help}>These are model inputs, not recommended doses. More filler is not necessarily appropriate.</p>
          </fieldset>
          <button type="button" className={styles.reset} onClick={reset}>Reset estimator</button>
        </div>
        <div className={styles.results}>
          <p className={styles.resultsTitle}>Illustrative cross-section</p>
          <svg className={styles.diagram} viewBox="0 0 340 170" role="img" aria-label="Two circular cross-sections drawn to the same scale, showing starting and hypothetical modelled circumference">
            <circle cx="85" cy="78" r={r0} fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
            {modelled !== null ? <>
              <circle cx="255" cy="78" r={r1} fill="#b9e7df" stroke="#0f766e" strokeWidth="1.8" />
              <circle cx="255" cy="78" r={r0} fill="#e2e8f0" stroke="#64748b" strokeDasharray="4 3" strokeWidth="1.5" />
              <path d="M153 78 H187 M181 72 L187 78 L181 84" fill="none" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </> : <circle cx="255" cy="78" r={r0} fill="none" stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1.5" />}
            <text x="85" y="162" textAnchor="middle" fill="#475569" fontSize="12">Starting girth</text>
            <text x="255" y="162" textAnchor="middle" fill="#475569" fontSize="12">Modelled girth</text>
          </svg>
          <div className={styles.values}>
            <div><span>Starting circumference</span><strong>{format(girth)} <small>{unitLabel}</small></strong></div>
            <div><span>Modelled circumference</span><strong>{modelled === null ? '—' : <>{format(modelled)} <small>{unitLabel}</small></>}</strong></div>
          </div>
          <div className={styles.gain} aria-live="polite" aria-atomic="true">
            {gain === null ? <p>Select a volume to explore the model.</p> : <>
              <span>Geometric difference</span>
              <strong>+{format(gain)} {unitLabel}</strong>
              <p>Not an expected clinical gain.</p>
            </>}
          </div>
          <p className={styles.help}>Diagram is a mathematical illustration, not an anatomical before-and-after image.</p>
        </div>
      </div>
      <details className={styles.details}>
        <summary>How does the calculation work?</summary>
        <p>The model calculates the circumference of a circle after adding a specified volume uniformly along a hypothetical cylinder. It uses C₂ = √(C₁² + 4πV/L), with length and circumference in centimetres and volume in millilitres.</p>
        <p>It does not account for tissue shape, elasticity, filler characteristics, hydration, swelling, healing, previous filler or changes over time. It has not been clinically validated and must not be used to select a treatment volume.</p>
        <p>Published clinical studies report different results over time and between erect and flaccid measurements. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9809476/" target="_blank" rel="noopener noreferrer">Read an example clinical study (Zhang et al., 2022).</a></p>
      </details>
      <footer className={styles.footer}>
        <div><h3>Discuss your options with a doctor</h3><p>Suitability, risks, alternatives and realistic expectations should be discussed in a private consultation. For adults aged 18 and over.</p></div>
        {consultationHref && <a className={styles.cta} href={consultationHref}>Discuss your options</a>}
      </footer>
    </section>
  );
}
