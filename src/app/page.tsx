
"use client";

import React, { useMemo, useState } from "react";
import { Cat, Mail, Sparkles } from "lucide-react";

import { type Ingredient, type IngredientData, type LifeStage, type ActivityLevel, type UnitSystem, type Totals } from "@/lib/types";
import { INITIAL_INGREDIENTS, INGREDIENT_LIBRARY, FEDIAF_CAT_2025 } from "@/lib/cat-data";
import { computeTotals, estimateMEkcalPer100gAF, calcMERkcalPerDayCat } from "@/lib/calculations";
import { format } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import SettingsPanel from "@/components/cat-diet/settings-panel";
import IngredientManagement from "@/components/cat-diet/ingredient-management";
import AnalysisSummary from "@/components/cat-diet/analysis-summary";
import NutritionalAnalysis from "@/components/cat-diet/nutritional-analysis";
import NutrientRatios from "@/components/cat-diet/nutrient-ratios";
import SafetyCheck from "@/components/cat-diet/safety-check";
import Instructions from "@/components/cat-diet/instructions";
import IngredientEditorModal from "@/components/cat-diet/ingredient-editor-modal";
import DrFeliniChat from "@/components/cat-diet/dr-felini-chat";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export default function KattyDietDesignerPage() {
  const [ingredients, setIngredients] = useState<Ingredient[]>(INITIAL_INGREDIENTS);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("per100gDM");
  const [life, setLife] = useState<LifeStage>("adult");
  const [activity, setActivity] = useState<ActivityLevel>("low_activity");
  const [ageMonths, setAgeMonths] = useState(6);
  const [catBW, setCatBW] = useState(4.0);
  const [numKittens, setNumKittens] = useState(4);
  
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const { toast } = useToast();

  const totals = useMemo(() => computeTotals(ingredients), [ingredients]);
  const me100g = useMemo(() => estimateMEkcalPer100gAF(ingredients), [ingredients]);
  const MER = useMemo(() => calcMERkcalPerDayCat({ 
    bodyWeightKg: catBW, 
    activity, 
    life, 
    age_months: ageMonths,
    num_kittens: numKittens,
  }), [catBW, activity, life, ageMonths, numKittens]);
  const gramsPerDay = useMemo(() => {
    if (!me100g) return 0;
    return (MER / me100g) * 100;
  }, [MER, me100g]);

  const reqLife = useMemo(() => {
    if (life === "gestation" || life === "lactation") return "repro";
    if (life === "senior") return "adult";
    if (life === "growth") return "growth";
    return "adult";
  }, [life]);

  const updateAmount = (id: string, value: string) => {
    setIngredients(prev => prev.map(it => it.id === id ? { ...it, amount_g: Number(value) } : it));
  };

  const addIngredientFromLibrary = (libraryItem: IngredientData) => {
    const newId = `${libraryItem.id}_${Date.now()}`;
    setIngredients(prev => ([...prev, { ...libraryItem, id: newId, amount_g: 0 }]));
  };

  const addCustomIngredient = () => {
    const id = `custom_${Date.now()}`;
    const newIngredient: Ingredient = {
      id, 
      name: "New Ingredient (Custom)", 
      amount_g: 0,
      asFedPer100g: {
        ME_kcal: 0, moisture_pct: 70, protein_pct: 0, fat_pct: 0, ash_pct: 0, fiber_pct: 0, carb_pct: 0,
        Arginine_g: 0, Histidine_g: 0, Isoleucine_g: 0, Leucine_g: 0, Lysine_g: 0, Methionine_g: 0, MethionineCystine_g: 0, Phenylalanine_g: 0, PhenylalanineTyrosine_g: 0, Threonine_g: 0, Tryptophan_g: 0, Valine_g: 0, Taurine_g: 0,
        Calcium_pct: 0, Phosphorus_pct: 0, Sodium_pct: 0, Potassium_pct: 0, Chloride_pct: 0, Magnesium_pct: 0,
        Zinc_mg: 0, Iron_mg: 0, Copper_mg: 0, Iodine_mg: 0, Manganese_mg: 0, Selenium_ug: 0,
        VitaminA_IU: 0, VitaminD_IU: 0, VitaminE_IU: 0, VitaminK_ug: 0, Thiamine_mg: 0, Riboflavin_mg: 0, Niacin_mg: 0, Pantothenic_mg: 0, Pyridoxine_mg: 0, Biotin_ug: 0, Folate_ug: 0, Cobalamin_ug: 0, Choline_mg: 0,
        LinoleicAcid_g: 0, AlphaLinolenicAcid_g: 0, EPADHA_g: 0, ArachidonicAcid_g: 0,
      }
    };
    setIngredients(prev => ([...prev, newIngredient]));
  };

  const removeIngredient = (id: string) => {
    setIngredients(prev => prev.filter(it => it.id !== id));
  };

  const editIngredient = (ingredient: Ingredient) => {
    setEditingIngredient(ingredient);
    setIsEditorOpen(true);
  };

  const saveIngredient = (editedIngredient: Ingredient) => {
    setIngredients(prev => prev.map(it => it.id === editedIngredient.id ? editedIngredient : it));
    setIsEditorOpen(false);
    setEditingIngredient(null);
  };

  const generateReportText = () => {
    // Helper function to create a table string
    const createTable = (headers: string[], rows: (string|number)[][]) => {
        let table = headers.join("\t") + "\n";
        table += rows.map(row => row.map(cell => (cell ?? '-')).join("\t")).join("\n");
        return table;
    };
    
    // 1. Cat Info
    const catInfo = `
KATTY DIET DESIGNER RECIPE REPORT
=================================
Cat Profile
- Life Stage: ${life}
- Body Weight: ${catBW} kg
- Activity Level: ${activity}
- Daily Energy Needs (MER): ${format(MER, 0)} kcal/day
- Estimated Food Intake: ${format(gramsPerDay, 0)} g/day (as-fed)
`;

    // 2. Ingredients
    const ingredientsHeader = ["Ingredient", "Amount (g)"];
    const ingredientsRows = ingredients.map(i => [i.name, i.amount_g]);
    const ingredientsTable = createTable(ingredientsHeader, ingredientsRows);
    const ingredientsSection = `
Ingredients (As-Fed)
--------------------
${ingredientsTable}
Total Weight: ${format(totals.mass_g, 1)} g
`;

    // 3. Macronutrients
    const macros = `
Guaranteed Analysis (As-Fed)
----------------------------
- Moisture: ${format(totals.moisture_pct, 1)}%
- Protein: ${format(totals.protein_pct, 1)}%
- Fat: ${format(totals.fat_pct, 1)}%
- Fiber: ${format(totals.fiber_pct, 1)}%
- Ash: ${format(totals.ash_pct, 1)}%
- Carbohydrates: ${format(totals.carb_pct, 1)}%
- ME (Metabolizable Energy): ${format(me100g, 1)} kcal/100g
`;

    // 4. Nutrient Ratios
    const proteinPerME = me100g > 0 ? (totals.protein_pct * 1000) / me100g : 0;
    const caPRatio = totals.Minerals.Phosphorus_pct > 0 ? totals.Minerals.Calcium_pct / totals.Minerals.Phosphorus_pct : 0;
    const omega6 = totals.FattyAcids.LinoleicAcid_g + totals.FattyAcids.ArachidonicAcid_g;
    const omega3 = totals.FattyAcids.AlphaLinolenicAcid_g + totals.FattyAcids.EPADHA_g;
    const omega6to3 = omega3 > 0 ? omega6 / omega3 : 0;

    const ratioData = [
      { name: "Protein/ME", value: proteinPerME, unit: "g/1000 kcal", optimal: reqLife === "adult" ? "≥52" : "≥62.5" },
      { name: "Ca/P Ratio", value: caPRatio, unit: "ratio", optimal: "1:1 - 2:1"},
      { name: "Omega-6/Omega-3", value: omega6to3, unit: "ratio", optimal: "2-10" }
    ];
    const ratiosHeader = ["Ratio", "Value", "Optimal Range"];
    const ratiosRows = ratioData.map(r => [r.name, `${format(r.value, 2)} ${r.unit}`, r.optimal]);
    const ratiosTable = createTable(ratiosHeader, ratiosRows);
    const ratiosSection = `
Key Nutrient Ratios
-------------------
${ratiosTable}
`;

    // 5. Nutritional Analysis
    const dmPct = 100 - totals.moisture_pct;
    const per100gDM_factor = dmPct > 0 ? (100 / dmPct) : 0;
    const reqTable = FEDIAF_CAT_2025.per100gDM;

    const allNutrients = Object.keys(reqTable).map(nutr => {
      const nutrientKeyMap: { [key:string]: keyof Totals['Amino'|'Minerals'|'Vitamins'|'FattyAcids'] | 'protein_pct' | 'fat_pct' } = {
          "Protein": "protein_pct", "Fat": "fat_pct",
          "Arginine": "Arginine_g", "Histidine": "Histidine_g", "Isoleucine": "Isoleucine_g", "Leucine": "Leucine_g", "Lysine": "Lysine_g", "Methionine": "Methionine_g", "Methionine + Cystine": "MethionineCystine_g", "Phenylalanine": "Phenylalanine_g", "Phenylalanine + Tyrosine": "PhenylalanineTyrosine_g", "Threonine": "Threonine_g", "Tryptophan": "Tryptophan_g", "Valine": "Valine_g", "Taurine": "Taurine_g",
          "Calcium": "Calcium_pct", "Phosphorus": "Phosphorus_pct", "Potassium": "Potassium_pct", "Sodium": "Sodium_pct", "Chloride": "Chloride_pct", "Magnesium": "Magnesium_pct",
          "Copper": "Copper_mg", "Iodine": "Iodine_mg", "Iron": "Iron_mg", "Manganese": "Manganese_mg", "Selenium": "Selenium_ug", "Zinc": "Zinc_mg",
          "Vitamin A": "VitaminA_IU", "Vitamin D": "VitaminD_IU", "Vitamin E": "VitaminE_IU", "Vitamin K": "VitaminK_ug", "Thiamine": "Thiamine_mg", "Riboflavin": "Riboflavin_mg", "Niacin": "Niacin_mg", "Pantothenic acid": "Pantothenic_mg", "Pyridoxine": "Pyridoxine_mg", "Biotin": "Biotin_ug", "Folate": "Folate_ug", "Cobalamin": "Cobalamin_ug", "Choline": "Choline_mg",
          "Linoleic acid (ω-6)": "LinoleicAcid_g", "Arachidonic acid (ω-6)": "ArachidonicAcid_g", "Alpha-linolenic acid (ω-3)": "AlphaLinolenicAcid_g", "EPA+DHA (ω-3)": "EPADHA_g",
      };
      
      let providedVal = 0;
      const key = nutrientKeyMap[nutr];
      if (key) {
        if (key in totals && (key === 'protein_pct' || key === 'fat_pct')) providedVal = totals[key] as number;
        else if ('Amino' in totals && key in totals.Amino) providedVal = totals.Amino[key as keyof Totals['Amino']];
        else if ('Minerals' in totals && key in totals.Minerals) providedVal = totals.Minerals[key as keyof Totals['Minerals']];
        else if ('Vitamins' in totals && key in totals.Vitamins) providedVal = totals.Vitamins[key as keyof Totals['Vitamins']];
        else if ('FattyAcids' in totals && key in totals.FattyAcids) providedVal = totals.FattyAcids[key as keyof Totals['FattyAcids']];
      }
      
      const providedDM = providedVal * per100gDM_factor;
      const required = reqTable[nutr][reqLife];
      const status = providedDM >= required ? "OK" : "LOW";
      return [nutr, `${format(providedDM, 2)} ${reqTable[nutr].unit}`, `${format(required, 2)} ${reqTable[nutr].unit}`, status];
    });

    const analysisHeader = ["Nutrient", "Provided (per 100g DM)", "Minimum (per 100g DM)", "Status"];
    const analysisTable = createTable(analysisHeader, allNutrients.filter(row => row !== null) as (string|number)[][]);
    const analysisSection = `
Nutritional Analysis (vs. FEDIAF Minimum per 100g DM)
------------------------------------------------------
${analysisTable}
`;

    // Combine all sections
    return `${catInfo}${ingredientsSection}${macros}${ratiosSection}${analysisSection}
Disclaimer: This report is a computational tool and not a substitute for professional veterinary or nutritional advice.`;
  };

  const handleEmailReport = () => {
    const reportBody = generateReportText();
    navigator.clipboard.writeText(reportBody).then(() => {
      toast({
        title: "Report copied to clipboard",
        description: "You can paste it in an email or other application.",
      });
    }).catch(err => {
      console.error('Failed to copy report: ', err);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to copy report to clipboard",
      });
    });
  };

  return (
    <div className="min-h-screen w-full bg-background">
      <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-sm border-b no-print">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 text-blue-800 p-2 rounded-lg">
                <Cat className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Katty Diet Designer</h1>
              <p className="text-muted-foreground text-sm">Create cat food recipes based on AAFCO &amp; FEDIAF standards</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handleEmailReport} variant="outline">
              <Mail className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid lg:grid-cols-3 gap-6">
        <aside className="lg:col-span-1 flex flex-col gap-6 no-print">
          <SettingsPanel
            catBW={catBW} setCatBW={setCatBW}
            life={life} setLife={setLife}
            ageMonths={ageMonths} setAgeMonths={setAgeMonths}
            numKittens={numKittens} setNumKittens={setNumKittens}
            activity={activity} setActivity={setActivity}
            unitSystem={unitSystem} setUnitSystem={setUnitSystem}
            mer={MER}
            gramsPerDay={gramsPerDay}
            me100g={me100g}
          />
        </aside>

        <div id="print-area" className="lg:col-span-2 flex flex-col gap-6">
          <IngredientManagement 
            ingredients={ingredients}
            totals={totals}
            me100g={me100g}
            updateAmount={updateAmount}
            addIngredientFromLibrary={addIngredientFromLibrary}
            addCustomIngredient={addCustomIngredient}
            removeIngredient={removeIngredient}
            editIngredient={editIngredient}
          />
          <AnalysisSummary 
            life={reqLife}
            totals={totals}
            me100g={me100g}
          />
          <NutritionalAnalysis 
            life={reqLife}
            totals={totals}
            me100g={me100g}
            unitSystem={unitSystem}
          />
          <NutrientRatios 
            life={reqLife}
            totals={totals}
            me100g={me100g}
          />
          <SafetyCheck
            life={reqLife}
            totals={totals}
          />
          <Instructions />
        </div>
      </main>

      {isEditorOpen && editingIngredient && (
        <IngredientEditorModal 
          ingredient={editingIngredient} 
          isOpen={isEditorOpen} 
          onClose={() => setIsEditorOpen(false)} 
          onSave={saveIngredient} 
        />
      )}

      <footer className="max-w-7xl mx-auto px-4 py-8 text-xs text-muted-foreground text-center no-print">
        <div className="max-w-4xl mx-auto mt-4">
          <Alert variant="destructive" className="bg-amber-50/50 border-amber-200/80 text-amber-900">
              <Info className="h-4 w-4 !text-amber-700" />
              <AlertTitle className="font-semibold">Disclaimer</AlertTitle>
              <AlertDescription className="text-xs leading-relaxed">
                  This application is for basic calculation purposes only and is <strong>not medical advice</strong>. Creating a diet should be done in consultation with a <strong>veterinarian</strong> or <strong>animal nutritionist</strong>, especially for cats with health issues, kittens, or for commercial production.
              </AlertDescription>
          </Alert>
        </div>
        <p className="mt-8">
          © 2025 Katty Diet Designer - AAFCO &amp; FEDIAF Standards
        </p>
      </footer>
      <DrFeliniChat ingredients={ingredients} />
    </div>
  );
}
