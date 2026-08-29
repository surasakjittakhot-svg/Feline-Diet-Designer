
"use client"

import React, { useState } from 'react';
import { Calculator, Plus, Trash2, Edit3, ChevronDown } from "lucide-react";
import { type Ingredient, type IngredientData, type Totals } from "@/lib/types";
import { INGREDIENT_LIBRARY } from "@/lib/cat-data";
import { format } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface IngredientManagementProps {
    ingredients: Ingredient[];
    totals: Totals;
    me100g: number;
    updateAmount: (id: string, value: string) => void;
    addIngredientFromLibrary: (item: IngredientData) => void;
    addCustomIngredient: () => void;
    removeIngredient: (id: string) => void;
    editIngredient: (ingredient: Ingredient) => void;
}

const IngredientManagement: React.FC<IngredientManagementProps> = ({
    ingredients, totals, me100g, updateAmount, addIngredientFromLibrary, addCustomIngredient, removeIngredient, editIngredient
}) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);

    const handleAddFromLibrary = (item: IngredientData) => {
        addIngredientFromLibrary(item);
        setIsPopoverOpen(false);
    }
    
    const handleAddCustom = () => {
        addCustomIngredient();
        setIsPopoverOpen(false);
    }

    return (
        <Card>
            <CardHeader className="flex-row items-start justify-between">
                <div>
                    <CardTitle className="flex items-center gap-2">
                        <div className="bg-primary/20 p-2 rounded-lg text-primary">
                            <Calculator className="w-5 h-5" />
                        </div>
                        <span>Recipe Ingredients (As Fed)</span>
                    </CardTitle>
                    <CardDescription className="mt-2 ml-1">
                        Add ingredients and set amounts (fresh weight) for the recipe. Calculated based on raw weight before cooking.
                    </CardDescription>
                </div>
                <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                    <PopoverTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Ingredient
                            <ChevronDown className={cn("w-4 h-4 ml-2 transition-transform", isPopoverOpen && "rotate-180")} />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-0" align="end">
                        <div className="p-3 border-b">
                            <h4 className="font-medium">Select Ingredient</h4>
                            <p className="text-sm text-muted-foreground">{INGREDIENT_LIBRARY.length} items available</p>
                        </div>
                        <ScrollArea className="h-80">
                            {INGREDIENT_LIBRARY.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => handleAddFromLibrary(item)}
                                    className="w-full text-left px-4 py-3 hover:bg-muted active:bg-muted/80 text-sm border-b transition-colors"
                                >
                                    <div className="font-semibold">{item.name}</div>
                                    <div className="text-xs text-muted-foreground mt-1">
                                        🔥 {format(item.asFedPer100g.ME_kcal)} kcal/100g &bull; 💪 P: {format(item.asFedPer100g.protein_pct)}% &bull; 🥑 F: {format(item.asFedPer100g.fat_pct)}%
                                    </div>
                                </button>
                            ))}
                        </ScrollArea>
                         <div className="p-2 border-t">
                            <Button onClick={handleAddCustom} className="w-full">
                                <Plus className="w-4 h-4 mr-2" />
                                Create New Ingredient
                            </Button>
                        </div>
                    </PopoverContent>
                </Popover>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[30%]">Ingredient</TableHead>
                                <TableHead>Amount (g)</TableHead>
                                <TableHead>ME kcal/100g</TableHead>
                                <TableHead>Protein %</TableHead>
                                <TableHead>Fat %</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {ingredients.map((it) => (
                                <TableRow key={it.id}>
                                    <TableCell>
                                        <div className="font-medium">{it.name}</div>
                                        <div className="text-xs text-muted-foreground">
                                            Moisture {format(it.asFedPer100g.moisture_pct, 1)}%
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            type="number" step="0.1" min={0}
                                            value={it.amount_g}
                                            onChange={(e) => updateAmount(it.id, e.target.value)}
                                            className="w-24 text-center"
                                            placeholder="0"
                                        />
                                    </TableCell>
                                    <TableCell>{format(it.asFedPer100g.ME_kcal)}</TableCell>
                                    <TableCell>{format(it.asFedPer100g.protein_pct)}%</TableCell>
                                    <TableCell>{format(it.asFedPer100g.fat_pct)}%</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex gap-1 justify-end">
                                            <Button variant="ghost" size="icon" onClick={() => editIngredient(it)}>
                                                <Edit3 className="w-4 h-4" />
                                                <span className="sr-only">Edit</span>
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removeIngredient(it.id)}>
                                                <Trash2 className="w-4 h-4" />
                                                 <span className="sr-only">Remove</span>
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                         <TableFooter>
                            <TableRow className="bg-primary/10 hover:bg-primary/20">
                                <TableHead>Total Amount</TableHead>
                                <TableHead>
                                    <span className="text-lg font-bold text-primary-foreground">{format(totals.mass_g, 1)} g</span>
                                </TableHead>
                                <TableCell colSpan={4}>
                                    Total ME Energy: <span className="font-bold text-primary-foreground">{format((totals.mass_g / 100) * me100g, 0)} kcal</span>
                                </TableCell>
                            </TableRow>
                        </TableFooter>
                    </Table>
                </div>
                <div className="mt-6 bg-muted/50 rounded-xl p-4">
                    <h3 className="text-lg font-semibold mb-3">Macronutrients</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                            <div className="text-muted-foreground">Moisture</div>
                            <div className="font-semibold text-foreground">{format(totals.moisture_pct, 1)}%</div>
                        </div>
                        <div>
                            <div className="text-muted-foreground">Dry Matter</div>
                            <div className="font-semibold text-foreground">{format(100 - totals.moisture_pct, 1)}%</div>
                        </div>
                        <div>
                            <div className="text-muted-foreground">ME (kcal/100g)</div>
                            <div className="font-semibold text-foreground">{format(me100g, 1)}</div>
                        </div>
                        <div>
                            <div className="text-muted-foreground">Protein</div>
                            <div className="font-semibold text-foreground">{format(totals.protein_pct, 1)}%</div>
                        </div>
                        <div>
                            <div className="text-muted-foreground">Fat</div>
                            <div className="font-semibold text-foreground">{format(totals.fat_pct, 1)}%</div>
                        </div>
                        <div>
                            <div className="text-muted-foreground">Carbohydrates</div>
                            <div className="font-semibold text-foreground">{format(totals.carb_pct, 1)}%</div>
                        </div>
                        <div>
                            <div className="text-muted-foreground">Fiber</div>
                            <div className="font-semibold text-foreground">{format(totals.fiber_pct, 1)}%</div>
                        </div>
                        <div>
                            <div className="text-muted-foreground">Ash</div>
                            <div className="font-semibold text-foreground">{format(totals.ash_pct, 1)}%</div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export default IngredientManagement;

    

    