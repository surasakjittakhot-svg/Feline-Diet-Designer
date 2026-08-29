"use client"

import React, { useState, useEffect } from "react";
import { type Ingredient } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

interface IngredientEditorModalProps {
  ingredient: Ingredient | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (ingredient: Ingredient) => void;
}

const nutrientGroups = {
    "Energy & Macronutrients": [
      { key: "ME_kcal", label: "ME Energy (kcal/100g as fed)", unit: "" }, { key: "moisture_pct", label: "Moisture", unit: "%" }, { key: "protein_pct", label: "Protein", unit: "%" }, { key: "fat_pct", label: "Fat", unit: "%" }, { key: "ash_pct", label: "Ash", unit: "%" }, { key: "fiber_pct", label: "Fiber", unit: "%" }, { key: "carb_pct", label: "Carbohydrate", unit: "%" },
    ],
    "Amino Acids": [
      { key: "Arginine_g", label: "Arginine", unit: "g" }, { key: "Histidine_g", label: "Histidine", unit: "g" }, { key: "Isoleucine_g", label: "Isoleucine", unit: "g" }, { key: "Leucine_g", label: "Leucine", unit: "g" }, { key: "Lysine_g", label: "Lysine", unit: "g" }, { key: "Methionine_g", label: "Methionine", unit: "g" }, { key: "MethionineCystine_g", label: "Methionine + Cystine", unit: "g" }, { key: "Phenylalanine_g", label: "Phenylalanine", unit: "g" }, { key: "PhenylalanineTyrosine_g", label: "Phenylalanine + Tyrosine", unit: "g" }, { key: "Threonine_g", label: "Threonine", unit: "g" }, { key: "Tryptophan_g", label: "Tryptophan", unit: "g" }, { key: "Valine_g", label: "Valine", unit: "g" }, { key: "Taurine_g", label: "Taurine", unit: "g" },
    ],
    "Minerals": [
      { key: "Calcium_pct", label: "Calcium", unit: "%" }, { key: "Phosphorus_pct", label: "Phosphorus", unit: "%" }, { key: "Sodium_pct", label: "Sodium", unit: "%" }, { key: "Potassium_pct", label: "Potassium", unit: "%" }, { key: "Chloride_pct", label: "Chloride", unit: "%" }, { key: "Magnesium_pct", label: "Magnesium", unit: "%" }, { key: "Zinc_mg", label: "Zinc", unit: "mg" }, { key: "Iron_mg", label: "Iron", unit: "mg" }, { key: "Copper_mg", label: "Copper", unit: "mg" }, { key: "Iodine_mg", label: "Iodine", unit: "mg" }, { key: "Manganese_mg", label: "Manganese", unit: "mg" }, { key: "Selenium_ug", label: "Selenium", unit: "µg" },
    ],
    "Vitamins": [
      { key: "VitaminA_IU", label: "Vitamin A", unit: "IU" }, { key: "VitaminD_IU", label: "Vitamin D", unit: "IU" }, { key: "VitaminE_IU", label: "Vitamin E", unit: "IU" }, { key: "Thiamine_mg", label: "Thiamine", unit: "mg" }, { key: "Riboflavin_mg", label: "Riboflavin", unit: "mg" }, { key: "Niacin_mg", label: "Niacin", unit: "mg" }, { key: "Pantothenic_mg", label: "Pantothenic acid", unit: "mg" }, { key: "Pyridoxine_mg", label: "Pyridoxine (B6)", unit: "mg" }, { key: "Biotin_ug", label: "Biotin", unit: "µg" }, { key: "Folate_ug", label: "Folate", unit: "µg" }, { key: "Cobalamin_ug", label: "Cobalamin (B12)", unit: "µg" }, { key: "Choline_mg", label: "Choline", unit: "mg" }, { key: "VitaminK_ug", label: "Vitamin K", unit: "µg" },
    ],
    "Fatty Acids": [
      { key: "LinoleicAcid_g", label: "Linoleic acid (ω-6)", unit: "g" }, { key: "ArachidonicAcid_g", label: "Arachidonic Acid (ω-6)", unit: "g" }, { key: "AlphaLinolenicAcid_g", label: "Alpha-linolenic acid (ω-3)", unit: "g" }, { key: "EPADHA_g", label: "EPA+DHA (ω-3)", unit: "g" },
    ],
};

const IngredientEditorModal: React.FC<IngredientEditorModalProps> = ({ ingredient, isOpen, onClose, onSave }) => {
  const [editedIngredient, setEditedIngredient] = useState<Ingredient | null>(ingredient);

  useEffect(() => {
    setEditedIngredient(ingredient);
  }, [ingredient]);

  if (!isOpen || !editedIngredient) return null;

  const handleNutrientChange = (nutrientKey: string, value: string) => {
    setEditedIngredient(prev => {
        if (!prev) return null;
        return {
            ...prev,
            asFedPer100g: {
                ...prev.asFedPer100g,
                [nutrientKey]: parseFloat(value) || 0
            }
        };
    });
  };

  const handleNameChange = (name: string) => {
    setEditedIngredient(prev => prev ? { ...prev, name } : null);
  };

  const handleSave = () => {
    if (editedIngredient) {
      onSave(editedIngredient);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0">
            <DialogHeader className="p-6 pb-4 border-b">
                <DialogTitle>Edit Ingredient Data</DialogTitle>
            </DialogHeader>
            <ScrollArea className="flex-1">
              <div className="p-6 space-y-6">
                <div>
                  <Label htmlFor="ingredient-name" className="text-base">Ingredient Name</Label>
                  <Input
                    id="ingredient-name"
                    type="text"
                    value={editedIngredient.name || ''}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full mt-2"
                  />
                </div>
                <Accordion type="multiple" defaultValue={["item-0"]} className="w-full">
                    {Object.entries(nutrientGroups).map(([groupName, nutrients], index) => (
                         <AccordionItem value={`item-${index}`} key={groupName}>
                            <AccordionTrigger className="text-base font-semibold">{groupName}</AccordionTrigger>
                            <AccordionContent>
                               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                                  {nutrients.map(({ key, label, unit }) => (
                                    <div key={key} className="space-y-1">
                                      <Label htmlFor={key} className="text-sm">
                                        {label}{unit && ` (${unit})`}
                                      </Label>
                                      <Input
                                        id={key}
                                        type="number"
                                        step="any"
                                        value={editedIngredient.asFedPer100g?.[key] ?? 0}
                                        onChange={(e) => handleNutrientChange(key, e.target.value)}
                                        className="w-full text-sm text-center"
                                        placeholder="0"
                                      />
                                    </div>
                                  ))}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
              </div>
            </ScrollArea>
            <DialogFooter className="p-6 pt-4 border-t bg-muted/50">
                <Button onClick={onClose} variant="outline">Cancel</Button>
                <Button onClick={handleSave}>Save</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
  );
}

export default IngredientEditorModal;
