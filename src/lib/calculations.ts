
import { type Ingredient, type LifeStage, type ActivityLevel, type Totals } from './types';

export function estimateMEkcalPer100gAF(ingredients: Ingredient[]): number {
  const totalG = ingredients.reduce((s, it) => s + (it.amount_g || 0), 0);
  if (!totalG) return 0;
  const totalME = ingredients.reduce((s, it) => s + ((it.amount_g || 0) / 100) * (it.asFedPer100g?.ME_kcal || 0), 0);
  return (totalME / totalG) * 100;
}

export function computeTotals(ingredients: Ingredient[]): Totals {
  const totalG = ingredients.reduce((s, it) => s + (it.amount_g || 0), 0);
  const blended: Totals = {
    mass_g: totalG,
    moisture_pct: 0, protein_pct: 0, fat_pct: 0, ash_pct: 0, fiber_pct: 0, carb_pct: 0, ME_kcal: 0,
    Amino: {}, Minerals: {}, Vitamins: {}, FattyAcids: {},
  };
  if (!totalG) return blended;

  const macroKeys: (keyof Totals)[] = ["moisture_pct", "protein_pct", "fat_pct", "ash_pct", "fiber_pct", "carb_pct"];
  for (const k of macroKeys) {
    blended[k] = ingredients.reduce((s, it) => s + ((it.amount_g || 0) / totalG) * (it.asFedPer100g?.[k] ?? 0), 0);
  }

  blended.ME_kcal = ingredients.reduce((s, it) => s + (it.amount_g || 0) * (it.asFedPer100g?.ME_kcal || 0) / 100, 0);

  const aakeys = ["Arginine_g", "Histidine_g", "Isoleucine_g", "Leucine_g", "Lysine_g", "Methionine_g", "MethionineCystine_g", "Phenylalanine_g", "PhenylalanineTyrosine_g", "Threonine_g", "Tryptophan_g", "Valine_g", "Taurine_g"];
  blended.Amino = Object.fromEntries(aakeys.map(k => [k, ingredients.reduce((s, it) => s + ((it.amount_g || 0) / totalG) * (it.asFedPer100g?.[k] ?? 0), 0)]));

  const mkeys = ["Calcium_pct", "Phosphorus_pct", "Sodium_pct", "Potassium_pct", "Chloride_pct", "Magnesium_pct", "Zinc_mg", "Iron_mg", "Copper_mg", "Iodine_mg", "Manganese_mg", "Selenium_ug"];
  blended.Minerals = Object.fromEntries(mkeys.map(k => [k, ingredients.reduce((s, it) => s + ((it.amount_g || 0) / totalG) * (it.asFedPer100g?.[k] ?? 0), 0)]));

  const vkeys = ["VitaminA_IU", "VitaminD_IU", "VitaminE_IU", "VitaminK_ug", "Thiamine_mg", "Riboflavin_mg", "Niacin_mg", "Pantothenic_mg", "Pyridoxine_mg", "Biotin_ug", "Folate_ug", "Cobalamin_ug", "Choline_mg"];
  blended.Vitamins = Object.fromEntries(vkeys.map(k => [k, ingredients.reduce((s, it) => s + ((it.amount_g || 0) / totalG) * (it.asFedPer100g?.[k] ?? 0), 0)]));

  const fakeys = ["LinoleicAcid_g", "ArachidonicAcid_g", "AlphaLinolenicAcid_g", "EPADHA_g"];
  blended.FattyAcids = Object.fromEntries(fakeys.map(k => [k, ingredients.reduce((s, it) => s + ((it.amount_g || 0) / totalG) * (it.asFedPer100g?.[k] ?? 0), 0)]));

  blended.Minerals.Selenium_mg = blended.Minerals.Selenium_ug / 1000;

  return blended;
}

interface CalcMERCatParams {
    bodyWeightKg: number;
    activity: ActivityLevel;
    life: LifeStage;
    age_months: number;
    num_kittens: number;
}

export function calcMERkcalPerDayCat({ bodyWeightKg, activity, life, age_months, num_kittens }: CalcMERCatParams): number {
  if (!bodyWeightKg || bodyWeightKg <= 0) return 0;
  
  const bw = bodyWeightKg;
  const rer = 70 * Math.pow(bw, 0.67);
  
  let mer = rer; // Default to RER
  
  if (life === "adult" || life === "senior") {
    let multiplier = 1.2; // Default for intact adult
    if (activity === 'low_activity') multiplier = 1.0; // Neutered/indoor
    if (activity === 'moderate_high_impact') multiplier = 1.4; // Active
    if (life === 'senior' && activity === 'low_activity') multiplier = 0.8;
    if (life === 'senior' && activity !== 'low_activity') multiplier = 1.0;
    
    mer = rer * multiplier;

  } else if (life === "growth") {
    // Simplified growth factor based on AAFCO, which is generally 2.5 x RER
    mer = rer * 2.5;
  } else if (life === "gestation") {
    // Rises linearly throughout gestation, peaking at parturition
    // Using an average multiplier of 1.6 x RER
    mer = rer * 1.6; 
  } else if (life === "lactation") {
    const n = num_kittens || 4;
    // (2 - 6) x RER depending on number of kittens and week of lactation
    // Simplified to (2 + 0.5 * n)
    mer = rer * (2 + (0.5 * n));
  }
  
  return mer;
}

// Keep the dog calculation function for now in case it's needed elsewhere or for future features.
// It will be renamed or removed in a future cleanup.
interface CalcMERDogParams {
    bodyWeightKg: number;
    activity: ActivityLevel;
    life: LifeStage;
    age_months: number;
    num_puppies: number;
    breedSize: 'small' | 'medium' | 'large_giant';
}

export function calcMERkcalPerDayDog({ bodyWeightKg, activity, life, age_months, num_puppies, breedSize }: CalcMERDogParams): number {
  if (!bodyWeightKg || bodyWeightKg <= 0) return 0;
  
  const bw = bodyWeightKg;
  const bw075 = Math.pow(bodyWeightKg, 0.75);
  
  let baseMER = 110 * bw075; // Default to moderate activity (low impact)
  
  if (life === "adult") {
    // Based on FEDIAF 2024/2025 Table VII-7
    switch(activity) {
      case "obese_prone":
        baseMER = 90 * bw075;
        break;
      case "low_activity":
        baseMER = 95 * bw075;
        break;
      case "moderate_low_impact":
        baseMER = 110 * bw075;
        break;
      case "moderate_high_impact":
        baseMER = 125 * bw075;
        break;
      case "high_activity":
        baseMER = 162.5 * bw075; // Average of 150-175
        break;
      case "extreme_activity":
        baseMER = 1050 * bw075; // Average of 860-1240
        break;
      default:
        baseMER = 110 * bw075; // Fallback to moderate low impact
    }
  } else if (life === "growth") {
    // Based on FEDIAF 2024 Table VII-8b
    if (age_months <= 4) {
      baseMER = (breedSize === 'large_giant' ? 145 : 160) * bw075;
    } else if (age_months <= 12) {
      baseMER = (breedSize === 'large_giant' ? 110 : 125) * bw075;
    } else { // 12-24 months for large/giant breeds
      baseMER = 110 * bw075;
    }
  } else if (life === "gestation") {
    // Based on FEDIAF 2024 Table VII-8b
    baseMER = 132 * bw075 + 13 * bw; // Average of both phases
  } else if (life === "lactation") {
    // Based on FEDIAF 2024 Table VII-8b
    const n = num_puppies || 4;
    // L = lactation week (using average L = 1.0)
    const L = 1.0;
    
    if (n <= 4) {
      baseMER = 145 * bw075 + 24 * n * bw * L;
    } else {
      baseMER = 145 * bw075 + (96 + 12 * (n - 4)) * bw * L;
    }
  } else if (life === "senior") {
      baseMER = 95 * bw075; // Inactive / Senior
  }
  
  return baseMER;
}

    