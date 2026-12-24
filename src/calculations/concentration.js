export function calculateConcentration(compoundMg, diluentMl) {
  const mg = Number(compoundMg);
  const ml = Number(diluentMl);
  if (!Number.isFinite(mg) || !Number.isFinite(ml) || mg < 0 || ml <= 0) return null;
  return mg / ml;
}

export function calculateDiluentVolume(compoundMg, targetMgMl) {
  const mg = Number(compoundMg);
  const concentration = Number(targetMgMl);
  if (!Number.isFinite(mg) || !Number.isFinite(concentration) || mg < 0 || concentration <= 0) return null;
  return mg / concentration;
}

// Reconstitution arithmetic. unitsPerMl is 100 for a U-100 syringe, 40 for U-40.
export function calculateDraw({ vialMg, waterMl, dose, doseUnit = 'mg', unitsPerMl = 100 }) {
  const concentration = calculateConcentration(vialMg, waterMl);
  const doseMg = Number(dose) / (doseUnit === 'mcg' ? 1000 : 1);
  if (!concentration || !Number.isFinite(doseMg) || doseMg <= 0) return null;
  const volumeMl = doseMg / concentration;
  return {
    concentration,
    doseMg,
    volumeMl,
    units: volumeMl * unitsPerMl,
    dosesPerVial: Number(vialMg) / doseMg
  };
}
