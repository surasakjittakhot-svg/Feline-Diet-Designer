
export type NutrientData = {
  ME_kcal: number;
  moisture_pct: number;
  protein_pct: number;
  fat_pct: number;
  ash_pct: number;
  fiber_pct: number;
  carb_pct: number;
  [key: string]: number;
};

export interface IngredientData {
  id: string;
  name: string;
  asFedPer100g: NutrientData;
}

export interface Ingredient extends IngredientData {
  amount_g: number;
}

export type LifeStage = 'adult' | 'growth' | 'gestation' | 'lactation' | 'senior';
export type RequirementLifeStage = 'adult' | 'growth' | 'repro';
export type ActivityLevel = 'obese_prone' |'low_activity' | 'moderate_low_impact' | 'moderate_high_impact' | 'high_activity' | 'extreme_activity';
export type UnitSystem = 'per1000kcal' | 'per100gDM';
export type BreedSize = 'small' | 'medium' | 'large_giant'; // Kept for type compatibility, not used for cats

export type NutrientRequirements = {
  [key: string]: {
    adult: number;
    growth: number;
    repro: number;
    unit: string;
    source: string;
    max?: number;
  };
};

export type FediafData = {
  per100gDM: NutrientRequirements;
  per1000kcal: NutrientRequirements;
};

export type NutrientRole = {
  [key: string]: string;
};

export type Totals = {
  mass_g: number;
  moisture_pct: number;
  protein_pct: number;
  fat_pct: number;
  ash_pct: number;
  fiber_pct: number;
  carb_pct: number;
  ME_kcal: number;
  Amino: { [key: string]: number };
  Minerals: { [key: string]: number };
  Vitamins: { [key: string]: number };
  FattyAcids: { [key: string]: number };
};

    