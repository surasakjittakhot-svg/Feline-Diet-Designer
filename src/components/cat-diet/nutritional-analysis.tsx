
"use client"

import React, { useEffect } from 'react';
import { FileSpreadsheet } from "lucide-react";
import { type RequirementLifeStage, type Totals, type UnitSystem } from "@/lib/types";
import { FEDIAF_CAT_2025, NUTRIENT_ROLES } from "@/lib/cat-data";
import { format } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from '@/lib/utils';

interface NutritionalAnalysisProps {
    life: RequirementLifeStage;
    totals: Totals;
    me100g: number;
    unitSystem: UnitSystem;
}

const NutritionalAnalysis: React.FC<NutritionalAnalysisProps> = ({ life, totals, me100g, unitSystem }) => {
    
    useEffect(() => {
        // Helper style for truncating text
        const style = document.createElement('style');
        style.innerHTML = `
        .truncate-2-lines {
            overflow: hidden;
            text-overflow: ellipsis;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
        }
        `;
        document.head.appendChild(style);

        return () => {
            document.head.removeChild(style);
        }
    }, [])

    const comparison = React.useMemo(() => {
        const dmPct = 100 - totals.moisture_pct;
        const per100gDM_factor = dmPct > 0 ? (100 / dmPct) : 0;
        const per1000kcal_factor = me100g > 0 ? (1000 / (me100g / per100gDM_factor)) : 0; // ME per 100g DM

        const providedPer100gDM: { [key: string]: number } = {
            Protein: totals.protein_pct * per100gDM_factor,
            Fat: totals.fat_pct * per100gDM_factor,
            Arginine: totals.Amino.Arginine_g * per100gDM_factor,
            Histidine: totals.Amino.Histidine_g * per100gDM_factor,
            Isoleucine: totals.Amino.Isoleucine_g * per100gDM_factor,
            Leucine: totals.Amino.Leucine_g * per100gDM_factor,
            Lysine: totals.Amino.Lysine_g * per100gDM_factor,
            Methionine: totals.Amino.Methionine_g * per100gDM_factor,
            "Methionine + Cystine": totals.Amino.MethionineCystine_g * per100gDM_factor,
            Phenylalanine: totals.Amino.Phenylalanine_g * per100gDM_factor,
            "Phenylalanine + Tyrosine": totals.Amino.PhenylalanineTyrosine_g * per100gDM_factor,
            Threonine: totals.Amino.Threonine_g * per100gDM_factor,
            Tryptophan: totals.Amino.Tryptophan_g * per100gDM_factor,
            Valine: totals.Amino.Valine_g * per100gDM_factor,
            Taurine: totals.Amino.Taurine_g * per100gDM_factor,
            "Linoleic acid (ω-6)": totals.FattyAcids.LinoleicAcid_g * per100gDM_factor,
            "Arachidonic acid (ω-6)": totals.FattyAcids.ArachidonicAcid_g * per100gDM_factor,
            "Alpha-linolenic acid (ω-3)": totals.FattyAcids.AlphaLinolenicAcid_g * per100gDM_factor,
            "EPA+DHA (ω-3)": totals.FattyAcids.EPADHA_g * per100gDM_factor,
            Calcium: totals.Minerals.Calcium_pct * per100gDM_factor,
            Phosphorus: totals.Minerals.Phosphorus_pct * per100gDM_factor,
            Potassium: totals.Minerals.Potassium_pct * per100gDM_factor,
            Sodium: totals.Minerals.Sodium_pct * per100gDM_factor,
            Chloride: totals.Minerals.Chloride_pct * per100gDM_factor,
            Magnesium: totals.Minerals.Magnesium_pct * per100gDM_factor,
            Iron: totals.Minerals.Iron_mg * per100gDM_factor,
            Copper: totals.Minerals.Copper_mg * per100gDM_factor,
            Manganese: totals.Minerals.Manganese_mg * per100gDM_factor,
            Zinc: totals.Minerals.Zinc_mg * per100gDM_factor,
            Iodine: totals.Minerals.Iodine_mg * per100gDM_factor,
            Selenium: totals.Minerals.Selenium_ug * per100gDM_factor,
            "Vitamin A": totals.Vitamins.VitaminA_IU * per100gDM_factor,
            "Vitamin D": totals.Vitamins.VitaminD_IU * per100gDM_factor,
            "Vitamin E": totals.Vitamins.VitaminE_IU * per100gDM_factor,
            "Vitamin K": totals.Vitamins.VitaminK_ug * per100gDM_factor,
            Thiamine: totals.Vitamins.Thiamine_mg * per100gDM_factor,
            Riboflavin: totals.Vitamins.Riboflavin_mg * per100gDM_factor,
            "Pantothenic acid": totals.Vitamins.Pantothenic_mg * per100gDM_factor,
            Niacin: totals.Vitamins.Niacin_mg * per100gDM_factor,
            Pyridoxine: totals.Vitamins.Pyridoxine_mg * per100gDM_factor,
            Folate: totals.Vitamins.Folate_ug * per100gDM_factor,
            Biotin: totals.Vitamins.Biotin_ug * per100gDM_factor,
            Cobalamin: totals.Vitamins.Cobalamin_ug * per100gDM_factor,
            Choline: totals.Vitamins.Choline_mg * per100gDM_factor,
        };
        
        const providedPer1000kcal = Object.fromEntries(
            Object.entries(providedPer100gDM).map(([key, value]) => [key, value * per1000kcal_factor])
        );

        return unitSystem === 'per1000kcal' ? providedPer1000kcal : providedPer100gDM;
    }, [totals, me100g, unitSystem]);

    const nutrientCategories = [
      { name: "Macronutrients", nutrients: ["Protein", "Fat"] },
      { name: "Essential Fatty Acids", nutrients: ["Linoleic acid (ω-6)", "Arachidonic acid (ω-6)", "Alpha-linolenic acid (ω-3)", "EPA+DHA (ω-3)"] },
      { name: "Essential Amino Acids", nutrients: ["Arginine", "Histidine", "Isoleucine", "Leucine", "Lysine", "Methionine", "Methionine + Cystine", "Phenylalanine", "Phenylalanine + Tyrosine", "Threonine", "Tryptophan", "Valine", "Taurine"] },
      { name: "Major Minerals", nutrients: ["Calcium", "Phosphorus", "Potassium", "Sodium", "Chloride", "Magnesium"] },
      { name: "Trace Elements", nutrients: ["Copper", "Iodine", "Iron", "Manganese", "Selenium", "Zinc"] },
      { name: "Vitamins", nutrients: ["Vitamin A", "Vitamin D", "Vitamin E", "Vitamin K", "Thiamine", "Riboflavin", "Niacin", "Pantothenic acid", "Pyridoxine", "Biotin", "Folate", "Cobalamin", "Choline"] }
    ];

    const reqTable = FEDIAF_CAT_2025[unitSystem];

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <div className="bg-primary/20 p-2 rounded-lg text-primary">
                        <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <span>Nutrient Balance vs Requirements</span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <TooltipProvider>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[15%]">Nutrient</TableHead>
                                <TableHead className="w-[10%]">Provided</TableHead>
                                <TableHead className="w-[10%]">Minimum</TableHead>
                                <TableHead className="w-[10%]">Standard</TableHead>
                                <TableHead className="w-[15%]">Status</TableHead>
                                <TableHead className="w-[40%]">Primary Role</TableHead>
                            </TableRow>
                        </TableHeader>
                        {nutrientCategories.map((category, index) => (
                            <React.Fragment key={category.name}>
                                <TableBody>
                                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                                        <TableCell colSpan={6} className="py-2 px-3 font-semibold text-foreground">
                                            {category.name}
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                                <TableBody>
                                {category.nutrients.map((nutr) => {
                                    if (!reqTable[nutr] || !reqTable[nutr][life]) return null;
                                    const rows = reqTable[nutr];
                                    const need = rows[life];
                                    const provided = comparison[nutr] ?? null;
                                    const source = rows.source || "AAFCO/FEDIAF";
                                    const noteText = NUTRIENT_ROLES[nutr] || "No Data";

                                    let statusVariant: "default" | "destructive" | "secondary" = "destructive";
                                    let statusText = "Below Minimum";
                                    if (provided !== null && provided >= need * 0.999) {
                                        statusVariant = "default";
                                        statusText = "Adequate";
                                    } else if (provided === null || provided <= 0 || isNaN(provided)) {
                                        statusVariant = "secondary";
                                        statusText = "No Data";
                                    }
                                    
                                    const isDeficient = provided !== null && provided > 0 && !isNaN(provided) && provided < need * 0.999;
                                    const valueClass = isDeficient ? "text-destructive font-bold" : "font-semibold";

                                    return (
                                        <TableRow key={nutr}>
                                            <TableCell>
                                                <div className="font-medium">{nutr}</div>
                                                <div className="text-xs text-muted-foreground">{rows.unit}</div>
                                            </TableCell>
                                            <TableCell className={cn(valueClass)}>
                                                {provided !== null && provided > 0 && !isNaN(provided) ? format(provided, provided > 5 ? 2 : 3) : "-"}
                                            </TableCell>
                                            <TableCell>{format(need, need > 5 ? 2 : 3)}</TableCell>
                                            <TableCell>
                                                <Badge variant={source === 'AAFCO' ? 'outline' : 'secondary'} className={source === 'FEDIAF' ? 'bg-purple-100 text-purple-800 border-purple-200' : 'bg-blue-100 text-blue-800 border-blue-200'}>{source}</Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={statusVariant} className={cn(statusVariant === 'default' && "bg-green-100 text-green-800 border-green-200", statusVariant === 'destructive' && "bg-red-100 text-red-800 border-red-200")}>
                                                    {statusText}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground">
                                                <Tooltip delayDuration={100}>
                                                    <TooltipTrigger>
                                                        <p className="truncate-2-lines text-left">{noteText}</p>
                                                    </TooltipTrigger>
                                                    <TooltipContent className="max-w-xs">
                                                        <p>{noteText}</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                                </TableBody>
                            </React.Fragment>
                        ))}
                    </Table>
                    </TooltipProvider>
                </div>
                 <div className="mt-4 p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-lg border border-blue-200/50 dark:border-blue-900/20">
                    <div className="text-sm text-blue-800 dark:text-blue-300">
                        <div className="font-medium mb-1">💡 Essential Info for Cats (vs Dogs):</div>
                        <ul className="text-xs space-y-1 list-disc list-inside">
                            <li><strong>Requires Taurine</strong>: Cats cannot synthesize it, must get it from food.</li>
                            <li><strong>Requires Arachidonic acid</strong>: Cats cannot synthesize it, must get it from food.</li>
                            <li><strong>Requires Pre-formed Vitamin A</strong>: Cats cannot convert beta-carotene into Vitamin A.</li>
                            <li><strong>Higher Protein Needs</strong>: Cats are obligate carnivores.</li>
                        </ul>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default NutritionalAnalysis;
    