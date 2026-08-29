
"use client"

import React from 'react';
import { Info } from "lucide-react";
import { type RequirementLifeStage, type Totals } from "@/lib/types";
import { format } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from '@/lib/utils';
import { FEDIAF_CAT_2025 } from '@/lib/cat-data';

interface SafetyCheckProps {
    life: RequirementLifeStage;
    totals: Totals;
}

const SafetyCheck: React.FC<SafetyCheckProps> = ({ life, totals }) => {
    const safetyChecks = React.useMemo(() => {
        const dmPct = 100 - totals.moisture_pct;
        const per100gDM_factor = dmPct > 0 ? (100 / dmPct) : 0;
        const reqs = FEDIAF_CAT_2025.per100gDM;

        const allNutrientsWithMax = Object.keys(reqs).filter(key => reqs[key].max);

        const checks = allNutrientsWithMax.map(nutrientName => {
            const nutrientInfo = reqs[nutrientName];
            let value = 0;
            let risk = "";

            const keyMappings: { [key: string]: { obj: keyof Totals, key: string, unit: 'g'|'pct'|'mg'|'ug'|'IU' } } = {
                'Arginine': { obj: 'Amino', key: 'Arginine_g', unit: 'g' },
                'Methionine': { obj: 'Amino', key: 'Methionine_g', unit: 'g' },
                'Tryptophan': { obj: 'Amino', key: 'Tryptophan_g', unit: 'g' },
                'Calcium': { obj: 'Minerals', key: 'Calcium_pct', unit: 'pct' },
                'Phosphorus': { obj: 'Minerals', key: 'Phosphorus_pct', unit: 'pct' },
                'Magnesium': { obj: 'Minerals', key: 'Magnesium_pct', unit: 'pct' },
                'Sodium': { obj: 'Minerals', key: 'Sodium_pct', unit: 'pct' },
                'Copper': { obj: 'Minerals', key: 'Copper_mg', unit: 'mg' },
                'Iodine': { obj: 'Minerals', key: 'Iodine_mg', unit: 'mg' },
                'Iron': { obj: 'Minerals', key: 'Iron_mg', unit: 'mg' },
                'Manganese': { obj: 'Minerals', key: 'Manganese_mg', unit: 'mg' },
                'Selenium': { obj: 'Minerals', key: 'Selenium_ug', unit: 'ug' },
                'Zinc': { obj: 'Minerals', key: 'Zinc_mg', unit: 'mg' },
                'Vitamin A': { obj: 'Vitamins', key: 'VitaminA_IU', unit: 'IU' },
                'Vitamin D': { obj: 'Vitamins', key: 'VitaminD_IU', unit: 'IU' },
            };

            const mapping = keyMappings[nutrientName];
            if (mapping) {
                const sourceObject = totals[mapping.obj] as { [key: string]: number };
                if (sourceObject && typeof sourceObject[mapping.key] !== 'undefined') {
                    value = sourceObject[mapping.key] * per100gDM_factor;
                }
            }
            
            // Define risks
            const riskMap: { [key: string]: string } = {
                "Arginine": "May affect growth when in excess.",
                "Methionine": "May negatively affect growth.",
                "Tryptophan": "May affect protein metabolism.",
                "Calcium": "Excess calcium: Risk of bone abnormalities and stones.",
                "Phosphorus": "Excess phosphorus: Harmful to kidneys, especially in older cats.",
                "Magnesium": "Excess magnesium: Increases risk of struvite stones.",
                "Sodium": "Excess sodium: May cause hypertension and burden kidneys.",
                "Copper": "Excess copper: May cause liver toxicity.",
                "Iodine": "Excess iodine: May affect thyroid function.",
                "Iron": "Excess iron: Can be toxic and damage internal organs.",
                "Manganese": "Excess manganese: May affect the nervous system and reproduction.",
                "Selenium": "Excess selenium: Easily toxic even in small amounts.",
                "Zinc": "Excess zinc: May interfere with absorption of copper and other minerals.",
                "Vitamin A": "Vitamin A toxicity: Causes abnormal bone growth, lethargy.",
                "Vitamin D": "Vitamin D toxicity: Abnormal calcium deposits, kidney failure, fatal.",
            };
            risk = riskMap[nutrientName] || "Excess levels may be harmful.";

            return {
                name: nutrientName,
                value: value,
                limit: nutrientInfo.max,
                risk: risk,
                unit: nutrientInfo.unit + "/100g DM"
            };
        });

        return checks.filter(c => c.limit);

    }, [life, totals]);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <div className="bg-destructive/10 p-2 rounded-lg text-destructive">
                        <Info className="w-5 h-5" />
                    </div>
                    <span>Safety Check (Maximum Levels)</span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nutrient</TableHead>
                                <TableHead>Calculated Value</TableHead>
                                <TableHead>Safe Maximum</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Risk</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {safetyChecks.map((check) => {
                                if(!check.limit) return null;
                                const isOverLimit = check.value > check.limit;
                                const statusVariant = isOverLimit ? "destructive" : "default";
                                const statusText = isOverLimit ? "Over Limit" : "Safe";
                                const valueColor = isOverLimit ? "text-destructive font-bold" : "font-semibold";

                                return (
                                    <TableRow key={check.name}>
                                        <TableCell className="font-medium">{check.name}</TableCell>
                                        <TableCell className={valueColor}>
                                            {check.value > 0 ? `${format(check.value, 3)}` : "-"}
                                            <span className="text-xs text-muted-foreground ml-1">{check.unit}</span>
                                        </TableCell>
                                        <TableCell>&lt;{format(check.limit, 3)} <span className="text-xs text-muted-foreground">{check.unit}</span></TableCell>
                                        <TableCell>
                                            <Badge variant={statusVariant} className={cn(statusVariant === 'default' && "bg-green-100 text-green-800 border-green-200", statusVariant === 'destructive' && "bg-red-100 text-red-800 border-red-200")}>
                                                {statusText}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{check.risk}</TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
                 <div className="mt-4 p-3 bg-red-50/50 dark:bg-red-900/10 rounded-lg border border-red-200/50 dark:border-red-900/20">
                    <div className="text-sm text-red-800 dark:text-red-300">
                        <div className="font-medium mb-2">⚠️ Cat Safety Warnings (FEDIAF 2024 Standards):</div>
                        <ul className="text-xs space-y-1 ml-4 list-disc">
                            <li><strong>Nutrients over maximum limit</strong>: Can cause toxicity. Adjust recipe immediately.</li>
                            <li><strong>Vitamin A & D</strong>: Easily toxic in cats, especially from excessive liver or fish oil.</li>
                            <li><strong>Phosphorus and Magnesium</strong>: High levels are associated with kidney disease and Feline Lower Urinary Tract Disease (FLUTD).</li>
                            <li><strong>Taurine</strong>: Although there is no maximum limit, deficiency is extremely dangerous to the heart and vision.</li>
                        </ul>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default SafetyCheck;

    