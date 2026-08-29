
"use client"

import React from 'react';
import { BarChart3 } from "lucide-react";
import { type RequirementLifeStage, type Totals } from "@/lib/types";
import { format } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from '@/lib/utils';

interface NutrientRatiosProps {
    life: RequirementLifeStage;
    totals: Totals;
    me100g: number;
}

const NutrientRatios: React.FC<NutrientRatiosProps> = ({ life, totals, me100g }) => {
    const ratios = React.useMemo(() => {
        const proteinPerME = me100g > 0 ? (totals.protein_pct * 1000) / me100g : 0;
        const argininePerProtein = totals.protein_pct > 0 ? (totals.Amino.Arginine_g / totals.protein_pct) * 100 : 0;
        const caPRatio = totals.Minerals.Phosphorus_pct > 0 ? totals.Minerals.Calcium_pct / totals.Minerals.Phosphorus_pct : 0;
        const omega6 = totals.FattyAcids.LinoleicAcid_g + totals.FattyAcids.ArachidonicAcid_g;
        const omega3 = totals.FattyAcids.AlphaLinolenicAcid_g + totals.FattyAcids.EPADHA_g;
        const omega6to3 = omega3 > 0 ? omega6 / omega3 : 0;

        return [
          { name: "Protein/ME", value: proteinPerME, unit: "g/1000 kcal", optimal: life === "adult" ? "≥65" : "≥75", min: life === "adult" ? 65 : 75, max: 999, note: "Appropriate protein to energy ratio (cats need more than dogs)" },
          { name: "Protein/Arginine", value: argininePerProtein, unit: "g/100g protein", optimal: "≥4.1", min: 4.1, max: 999, note: "Arginine proportion in protein" },
          { name: "Ca/P Ratio", value: caPRatio, unit: "ratio", optimal: "1:1 - 2:1", min: 1.0, max: 2.0, note: "Crucial for bone and kidney health" },
          { name: "Omega-6/Omega-3", value: omega6to3, unit: "ratio", optimal: "2-10", min: 2, max: 10, note: "3-5: Excellent, 5-7: Good, 7-10: Fair, >10: Needs Adjustment" }
        ];
    }, [life, totals, me100g]);
    
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <div className="bg-accent/20 p-2 rounded-lg text-accent-foreground">
                        <BarChart3 className="w-5 h-5" />
                    </div>
                    <span>Key Nutrient Ratios</span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                    Check nutrient ratios to ensure the diet is well-balanced for your cat.
                </p>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Ratio</TableHead>
                                <TableHead>Calculated Value</TableHead>
                                <TableHead>Recommended Range</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Notes</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {ratios.map((ratio) => {
                                let statusVariant: "default" | "destructive" | "secondary" | "outline" = "destructive";
                                let statusText = "Needs Adj.";
                                
                                if (ratio.value > 0) {
                                    if (ratio.name === "Omega-6/Omega-3") {
                                        if (ratio.value >= 3 && ratio.value <= 5) { statusVariant = "default"; statusText = "Excellent"; }
                                        else if (ratio.value > 5 && ratio.value <= 7) { statusVariant = "outline"; statusText = "Good"; }
                                        else if (ratio.value > 7 && ratio.value <= 10) { statusVariant = "secondary"; statusText = "Fair"; }
                                        else { statusVariant = "destructive"; statusText = "Needs Adj."; }
                                    } else {
                                        const isOutOfRange = ratio.value < ratio.min || ratio.value > ratio.max;
                                        statusVariant = isOutOfRange ? "destructive" : "default";
                                        statusText = isOutOfRange ? "Needs Adj." : "Optimal";
                                    }
                                } else {
                                    statusVariant = "secondary";
                                    statusText = "No Data";
                                }


                                const valueColor = statusVariant === "destructive" ? "text-destructive font-bold" : "font-semibold";

                                return (
                                    <TableRow key={ratio.name}>
                                        <TableCell className="font-medium">{ratio.name}</TableCell>
                                        <TableCell className={valueColor}>
                                            {ratio.value > 0 ? `${format(ratio.value, 2)} ${ratio.unit}` : "-"}
                                        </TableCell>
                                        <TableCell>{ratio.optimal}</TableCell>
                                        <TableCell>
                                            <Badge variant={statusVariant} className={cn(statusVariant === 'default' && "bg-green-100 text-green-800 border-green-200", statusVariant === 'destructive' && "bg-red-100 text-red-800 border-red-200", statusVariant === 'secondary' && "bg-yellow-100 text-yellow-800 border-yellow-200", statusVariant === 'outline' && "bg-blue-100 text-blue-800 border-blue-200")}>
                                                {statusText}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">{ratio.note}</TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
                <div className="mt-4 p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-lg border border-blue-200/50 dark:border-blue-900/20">
                    <div className="text-sm text-blue-800 dark:text-blue-300">
                        <div className="font-medium mb-2">💡 Tips on Cat Ratios:</div>
                        <ul className="text-xs space-y-1 ml-4 list-disc">
                            <li><strong>Protein/ME:</strong> Adult cats need ≥65 g/1000 kcal, kittens/gestating cats need ≥75 g/1000 kcal.</li>
                            <li><strong>Protein/Arginine:</strong> Arginine to protein ratio should be >4.1g/100g of protein to effectively eliminate nitrogen waste.</li>
                            <li><strong>Ca/P Ratio:</strong> Crucial for bones and kidneys, should be 1:1 to 2:1.</li>
                            <li><strong>Omega-6/Omega-3:</strong> Helps reduce inflammation, supports skin & joints - ideal range 2:1 to 10:1.</li>
                            <li><strong>Warning:</strong> Senior cats or cats with kidney disease need restricted phosphorus. Consult your vet.</li>
                        </ul>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default NutrientRatios;
