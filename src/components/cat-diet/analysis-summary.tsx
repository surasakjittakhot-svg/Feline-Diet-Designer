
"use client"

import React, { useMemo } from 'react';
import { BarChart3 } from "lucide-react";
import { type RequirementLifeStage, type Totals } from "@/lib/types";
import { FEDIAF_CAT_2025 } from "@/lib/cat-data";
import { format } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface AnalysisSummaryProps {
    life: RequirementLifeStage;
    totals: Totals;
    me100g: number;
}

const AnalysisSummary: React.FC<AnalysisSummaryProps> = ({ life, totals, me100g }) => {
    
    const summary = useMemo(() => {
        const reqTable = FEDIAF_CAT_2025.per100gDM;
        const dmPct = 100 - totals.moisture_pct;
        const per100gDM_factor = dmPct > 0 ? (100 / dmPct) : 0;
        
        let totalNutrients = 0;
        let adequateNutrients = 0;
        let hasDataNutrients = 0;

        const providedDM: { [key: string]: number } = {
            Protein: totals.protein_pct * per100gDM_factor,
            Fat: totals.fat_pct * per100gDM_factor,
            ...Object.fromEntries(Object.entries(totals.Amino).map(([k, v]) => [k.replace(/_g$/, ''), v * per100gDM_factor])),
            ...Object.fromEntries(Object.entries(totals.Minerals).map(([k, v]) => [k.replace(/_pct|_mg|_ug$/, ''), v * per100gDM_factor])),
            ...Object.fromEntries(Object.entries(totals.Vitamins).map(([k, v]) => [k.replace(/_IU|_mg|_ug$/, ''), v * per100gDM_factor])),
            ...Object.fromEntries(Object.entries(totals.FattyAcids).map(([k, v]) => [k.replace(/_g$/, ''), v * per100gDM_factor])),
        };
        
        // Manual name mapping for complex keys
        providedDM["Linoleic acid (ω-6)"] = providedDM["LinoleicAcid"]
        providedDM["Arachidonic acid (ω-6)"] = providedDM["ArachidonicAcid"]
        providedDM["Alpha-linolenic acid (ω-3)"] = providedDM["AlphaLinolenicAcid"]
        providedDM["EPA+DHA (ω-3)"] = providedDM["EPADHA"]
        providedDM["Methionine + Cystine"] = providedDM["MethionineCystine"]
        providedDM["Phenylalanine + Tyrosine"] = providedDM["PhenylalanineTyrosine"]
        
        Object.entries(reqTable).forEach(([nutr, rows]) => {
            if(!rows[life]) return;
            totalNutrients++;
            const provided = providedDM[nutr];
            const need = rows[life];

            if (provided !== null && provided !== undefined && !isNaN(provided) && provided > 0) {
                hasDataNutrients++;
                if (provided >= need * 0.999) {
                    adequateNutrients++;
                }
            }
        });
        const adequacyPercent = hasDataNutrients > 0 ? (adequateNutrients / hasDataNutrients * 100) : 0;
        return {
            totalNutrients,
            hasDataNutrients,
            adequateNutrients,
            inadequateNutrients: hasDataNutrients - adequateNutrients,
            adequacyPercent,
        };
    }, [life, totals]);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <div className="bg-primary/20 p-2 rounded-lg text-primary">
                        <BarChart3 className="w-5 h-5" />
                    </div>
                    <span>Nutritional Quality Analysis</span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-muted/50 rounded-xl p-3">
                        <div className="text-muted-foreground text-sm">Total Nutrients</div>
                        <div className="text-2xl font-bold">{summary.totalNutrients}</div>
                    </div>
                    <div className="bg-muted/50 rounded-xl p-3">
                        <div className="text-muted-foreground text-sm">Data Available</div>
                        <div className="text-2xl font-bold">{summary.hasDataNutrients}</div>
                    </div>
                    <div className="bg-green-100/60 dark:bg-green-900/20 rounded-xl p-3">
                        <div className="text-green-600 dark:text-green-400 text-sm">Meets Minimum</div>
                        <div className="text-2xl font-bold text-green-600 dark:text-green-300">{summary.adequateNutrients}</div>
                        <div className="text-xs text-green-500 dark:text-green-500">{format(summary.adequacyPercent, 1)}%</div>
                    </div>
                    <div className="bg-red-100/60 dark:bg-red-900/20 rounded-xl p-3">
                        <div className="text-red-600 dark:text-red-400 text-sm">Needs Improvement</div>
                        <div className={`text-2xl font-bold ${summary.inadequateNutrients > 0 ? 'text-red-600 dark:text-red-300' : 'text-gray-400'}`}>
                            {summary.inadequateNutrients}
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

export default AnalysisSummary;

    