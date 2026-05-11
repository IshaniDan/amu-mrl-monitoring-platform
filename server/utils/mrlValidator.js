// MRL Reference Data — Safe Maximum Residue Limits (in µg/kg or ppb)
const MRL_REFERENCE = {
  'Oxytetracycline': { milk: 100, meat: 200, eggs: 200, poultry_meat: 200, fish: 200, honey: 50 },
  'Tetracycline': { milk: 100, meat: 200, eggs: 200, poultry_meat: 200, fish: 200, honey: 50 },
  'Amoxicillin': { milk: 4, meat: 50, eggs: 50, poultry_meat: 50, fish: 50, honey: 20 },
  'Penicillin G': { milk: 4, meat: 50, eggs: 50, poultry_meat: 50, fish: 50, honey: 20 },
  'Enrofloxacin': { milk: 100, meat: 200, eggs: 100, poultry_meat: 200, fish: 100, honey: 50 },
  'Ciprofloxacin': { milk: 100, meat: 200, eggs: 100, poultry_meat: 200, fish: 100, honey: 50 },
  'Sulfadiazine': { milk: 100, meat: 100, eggs: 100, poultry_meat: 100, fish: 100, honey: 50 },
  'Sulfamethazine': { milk: 100, meat: 100, eggs: 100, poultry_meat: 100, fish: 100, honey: 50 },
  'Gentamicin': { milk: 200, meat: 100, eggs: 100, poultry_meat: 100, fish: 100, honey: 50 },
  'Streptomycin': { milk: 200, meat: 500, eggs: 500, poultry_meat: 500, fish: 500, honey: 200 },
  'Chloramphenicol': { milk: 0, meat: 0, eggs: 0, poultry_meat: 0, fish: 0, honey: 0 },
  'Colistin': { milk: 50, meat: 150, eggs: 150, poultry_meat: 150, fish: 150, honey: 50 },
  'Tylosin': { milk: 50, meat: 100, eggs: 100, poultry_meat: 100, fish: 100, honey: 50 },
  'Erythromycin': { milk: 40, meat: 200, eggs: 200, poultry_meat: 200, fish: 200, honey: 50 },
  'Florfenicol': { milk: 0, meat: 200, eggs: 0, poultry_meat: 200, fish: 1000, honey: 0 },
  'Doxycycline': { milk: 0, meat: 100, eggs: 100, poultry_meat: 100, fish: 100, honey: 50 },
  'Neomycin': { milk: 1500, meat: 500, eggs: 500, poultry_meat: 500, fish: 500, honey: 200 },
  'Trimethoprim': { milk: 50, meat: 100, eggs: 100, poultry_meat: 100, fish: 100, honey: 50 },
  'Ivermectin': { milk: 10, meat: 30, eggs: 0, poultry_meat: 0, fish: 0, honey: 0 },
  'Levamisole': { milk: 10, meat: 10, eggs: 10, poultry_meat: 10, fish: 10, honey: 10 }
};

/**
 * Get the safe MRL threshold for a given antimicrobial and product type.
 */
function getSafeMRL(antimicrobial, productType) {
  const entry = MRL_REFERENCE[antimicrobial];
  if (!entry) return null;
  return entry[productType] !== undefined ? entry[productType] : null;
}

/**
 * Validate a product's lab result against the safe MRL threshold.
 * Returns { status, safetyPercentage, isBlocked, message }
 */
function validateMRL(labResult, safeMRLThreshold) {
  if (labResult === null || labResult === undefined || safeMRLThreshold === null) {
    return {
      status: 'pending',
      safetyPercentage: null,
      isBlocked: false,
      message: 'Awaiting lab results'
    };
  }

  // Banned substance (MRL = 0) — any detection means unsafe
  if (safeMRLThreshold === 0) {
    if (labResult > 0) {
      return {
        status: 'unsafe',
        safetyPercentage: 0,
        isBlocked: true,
        message: `BLOCKED: Banned substance detected (${labResult} µg/kg). This product CANNOT enter the market.`
      };
    }
    return {
      status: 'safe',
      safetyPercentage: 100,
      isBlocked: false,
      message: 'SAFE FOR MARKET: No residue detected for banned substance.'
    };
  }

  const percentage = Math.min(Math.round((safeMRLThreshold / Math.max(labResult, 0.001)) * 100), 100);

  if (labResult <= safeMRLThreshold) {
    return {
      status: 'safe',
      safetyPercentage: percentage,
      isBlocked: false,
      message: `SAFE FOR MARKET: Residue level (${labResult} µg/kg) is within safe MRL threshold (${safeMRLThreshold} µg/kg). Safety: ${percentage}%`
    };
  } else {
    const exceedance = Math.round(((labResult - safeMRLThreshold) / safeMRLThreshold) * 100);
    return {
      status: 'unsafe',
      safetyPercentage: percentage,
      isBlocked: true,
      message: `BLOCKED / UNSAFE: Residue level (${labResult} µg/kg) exceeds safe MRL threshold (${safeMRLThreshold} µg/kg) by ${exceedance}%. This product CANNOT enter the market.`
    };
  }
}

/**
 * Get all antimicrobial names from the reference data.
 */
function getAntimicrobialList() {
  return Object.keys(MRL_REFERENCE);
}

/**
 * Get all MRL reference data.
 */
function getMRLReference() {
  return MRL_REFERENCE;
}

module.exports = { validateMRL, getSafeMRL, getAntimicrobialList, getMRLReference, MRL_REFERENCE };
