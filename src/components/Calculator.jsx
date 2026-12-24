import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { calculateDraw } from '../calculations/concentration.js';

const show = (v, digits = 2) => Number(v).toLocaleString(undefined, { maximumFractionDigits: digits });

export default function CalculatorPage({ vials }) {
  const [form, setForm] = useState({ vialMg: '', waterMl: '', dose: '', doseUnit: 'mg', unitsPerMl: 100 });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const result = calculateDraw(form);
  const usable = vials.filter(v => Number(v.compoundMg) > 0 && Number(v.diluentMl) > 0 && Number(v.remainingMg) > 0);
  const number = (key, label, placeholder) => <label className="field"><span>{label}</span>
    <input type="number" inputMode="decimal" min="0" step="any" value={form[key]} placeholder={placeholder}
      onChange={e => set(key, e.target.value)} /></label>;

  return <div className="page-content narrow-page">
    <div className="welcome-row"><div><h2>Reconstitution calculator</h2><p>Enter your own numbers to convert an amount into volume and syringe units.</p></div></div>
    <section className="panel form-panel"><div className="form-grid">
      {usable.length > 0 && <label className="field"><span>Fill from a prepared vial (optional)</span>
        <select value="" onChange={e => {
          const v = usable.find(x => x.id === e.target.value);
          if (v) setForm(f => ({ ...f, vialMg: String(v.compoundMg), waterMl: String(v.diluentMl) }));
        }}><option value="">Choose a vial</option>{usable.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}</select></label>}
      {number('vialMg', 'Amount in vial (mg)', 'Total mg')}
      {number('waterMl', 'Liquid added (mL)', 'Total mL')}
      {number('dose', 'Amount to draw', 'Your amount')}
      <label className="field"><span>Amount is in</span><select value={form.doseUnit} onChange={e => set('doseUnit', e.target.value)}><option value="mg">mg</option><option value="mcg">mcg</option></select></label>
      <label className="field"><span>Syringe type</span><select value={form.unitsPerMl} onChange={e => set('unitsPerMl', Number(e.target.value))}><option value={100}>U-100 (100 units = 1 mL)</option><option value={40}>U-40 (40 units = 1 mL)</option></select></label>
      <div className="calculation-card" aria-live="polite">
        <span>Draw to</span>
        <strong>{result ? `${show(result.units)} units` : '— units'}</strong>
        {result ? <>
          <small>{show(result.volumeMl, 4)} mL at {show(result.concentration, 4)} mg/mL</small>
          <small>{show(result.doseMg, 4)} mg per draw · {show(result.dosesPerVial, 1)} draws per vial</small>
        </> : <small>Fill in the vial amount, liquid and amount to draw.</small>}
      </div>
    </div>
    {result && result.doseMg > Number(form.vialMg) && <p className="calc-warning"><AlertTriangle size={16} /> That amount is more than the whole vial. Check mg versus mcg.</p>}
    {result && result.volumeMl > 1 && <p className="calc-warning"><AlertTriangle size={16} /> This is over 1 mL. Recheck every number before using it.</p>}
    {result && result.units < 2 && <p className="calc-warning"><AlertTriangle size={16} /> Under 2 units is hard to measure accurately. Recheck your numbers.</p>}
    </section>
    <div className="inline-note"><AlertTriangle size={16} /> Arithmetic only, not dosing advice. Match the syringe type to the one in your hand and confirm amounts with a qualified professional.</div>
  </div>;
}
