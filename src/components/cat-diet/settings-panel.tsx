
"use client"

import React from "react";
import { Settings2 } from "lucide-react";
import { type LifeStage, type ActivityLevel, type UnitSystem } from "@/lib/types";
import { format } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

interface SettingsPanelProps {
    catBW: number;
    setCatBW: (value: number) => void;
    life: LifeStage;
    setLife: (value: LifeStage) => void;
    ageMonths: number;
    setAgeMonths: (value: number) => void;
    numKittens: number;
    setNumKittens: (value: number) => void;
    activity: ActivityLevel;
    setActivity: (value: ActivityLevel) => void;
    unitSystem: UnitSystem;
    setUnitSystem: (value: UnitSystem) => void;
    mer: number;
    gramsPerDay: number;
    me100g: number;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({
    catBW, setCatBW, life, setLife, ageMonths, setAgeMonths, numKittens, setNumKittens, activity, setActivity, unitSystem, setUnitSystem, mer, gramsPerDay, me100g
}) => {

    const rer = catBW > 0 ? 70 * Math.pow(catBW, 0.67) : 0;

    const renderMERCalculation = () => {
        const bw067 = Math.pow(catBW, 0.67);
        if (life === "adult" || life === "senior") {
             switch (activity) {
                case "low_activity": return (<><div>MER = 1.0 × RER</div><div>= 1.0 × {format(rer, 1)} = <strong>{format(mer, 0)} kcal/day</strong></div></>);
                case "moderate_low_impact": return (<><div>MER = 1.2 × RER</div><div>= 1.2 × {format(rer, 1)} = <strong>{format(mer, 0)} kcal/day</strong></div></>);
                case "moderate_high_impact": return (<><div>MER = 1.4 × RER</div><div>= 1.4 × {format(rer, 1)} = <strong>{format(mer, 0)} kcal/day</strong></div></>);
                default: return (<><div>MER = 1.2 × RER</div><div>= 1.2 × {format(rer, 1)} = <strong>{format(mer, 0)} kcal/day</strong></div></>);
            }
        } else if (life === "growth") {
            return (<><div>MER = 2.5 × RER</div><div>= 2.5 × {format(rer, 1)} = <strong>{format(mer, 0)} kcal/day</strong></div></>);
        } else if (life === "gestation") {
            const gestationMultiplier = 1.6;
            return (<><div>MER = {gestationMultiplier} × RER</div><div>= {gestationMultiplier} × {format(rer, 1)} = <strong>{format(mer, 0)} kcal/day</strong></div></>);
        } else if (life === "lactation") {
            const lactationMultiplier = 2 + (numKittens * 0.5);
            return (<><div>MER = (2 + (n * 0.5)) × RER</div><div>= {lactationMultiplier} × {format(rer, 1)} = <strong>{format(mer, 0)} kcal/day</strong></div></>);
        }
        return null;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <div className="bg-primary/20 p-2 rounded-lg text-primary">
                        <Settings2 className="w-5 h-5" />
                    </div>
                    <span>Calculation Settings</span>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="bg-blue-50/50 dark:bg-blue-900/10 rounded-xl p-3 space-y-3 border border-blue-200/50 dark:border-blue-900/20">
                    <h3 className="text-sm font-medium text-blue-800 dark:text-blue-300">Basic Cat Information</h3>
                    <div className="grid grid-cols-1 gap-3">
                        <div className="space-y-1">
                            <Label htmlFor="cat-life">Life Stage</Label>
                            <Select value={life} onValueChange={(v) => setLife(v as LifeStage)}>
                                <SelectTrigger id="cat-life">
                                    <SelectValue placeholder="Select life stage" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="growth">Kitten (Growth)</SelectItem>
                                    <SelectItem value="adult">Adult</SelectItem>
                                    <SelectItem value="gestation">Gestation</SelectItem>
                                    <SelectItem value="lactation">Lactation</SelectItem>
                                    <SelectItem value="senior">Senior</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                         <div className="space-y-1">
                            <Label htmlFor="cat-bw">Body Weight (kg)</Label>
                            <Input id="cat-bw" type="number" step="0.1" min={0.5} max={20} value={catBW} onChange={e => setCatBW(Number(e.target.value))} className="text-center font-semibold" placeholder="e.g., 4.0"/>
                            <p className="text-xs text-muted-foreground">Enter current body weight (kg)</p>
                        </div>

                        {life === "growth" && (
                            <div className="space-y-1">
                                <Label htmlFor="cat-age">Kitten's Age (months)</Label>
                                <Input id="cat-age" type="number" min={1} max={12} value={ageMonths} onChange={e => setAgeMonths(Number(e.target.value))} className="text-center" placeholder="e.g. 6"/>
                            </div>
                        )}
                        {life === "lactation" && (
                             <div className="space-y-1">
                                <Label htmlFor="cat-kittens">Number of Kittens</Label>
                                <Input id="cat-kittens" type="number" min={1} max={10} value={numKittens} onChange={e => setNumKittens(Number(e.target.value))} className="text-center font-semibold" placeholder="e.g. 4"/>
                            </div>
                        )}
                         <div className="space-y-1">
                            <Label htmlFor="cat-activity">Activity Level (Adult/Senior)</Label>
                            <Select value={activity} onValueChange={(v) => setActivity(v as ActivityLevel)} disabled={life !== 'adult' && life !== 'senior'}>
                                <SelectTrigger id="cat-activity">
                                    <SelectValue placeholder="Select activity level" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="low_activity">Neutered/Indoor</SelectItem>
                                    <SelectItem value="moderate_low_impact">Intact/Normal</SelectItem>
                                    <SelectItem value="moderate_high_impact">Active</SelectItem>
                                </SelectContent>
                            </Select>
                             <p className="text-xs text-muted-foreground pt-1">
                                <strong>Indoor:</strong> Indoor cats, neutered, or low activity.<br/>
                                <strong>Normal:</strong> Intact cats or normal activity.<br/>
                                <strong>Active:</strong> Cats that play outdoors regularly or are highly active.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-green-50/30 dark:bg-green-900/10 rounded-xl p-3 space-y-2 border border-green-200/30 dark:border-green-900/20">
                    <h3 className="text-sm font-medium text-green-800 dark:text-green-300">Standards and Display Units</h3>
                    <div className="space-y-1">
                        <Label htmlFor="unit-system">Requirement Display Unit</Label>
                         <Select value={unitSystem} onValueChange={(v) => setUnitSystem(v as UnitSystem)}>
                            <SelectTrigger id="unit-system">
                                <SelectValue placeholder="Select unit" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="per100gDM">Unit/100g DM</SelectItem>
                                <SelectItem value="per1000kcal">Unit/1000 kcal ME</SelectItem>
                            </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground pt-1">
                            <strong>/100g DM:</strong> Compare nutrients per 100g of dry matter (excluding moisture) - good for comparing diets with different moisture contents.<br />
                            <strong>/1000 kcal:</strong> Compare nutrients per 1000 kcal of Metabolizable Energy (ME) - good for checking nutrient balance against energy.
                        </p>
                    </div>
                </div>

                <Separator />

                <div>
                    <h3 className="text-base font-semibold text-foreground mb-2">Energy Requirement Calculation Results</h3>
                     <div className="p-3 bg-purple-50/50 dark:bg-purple-900/10 rounded-lg border border-purple-200/50 dark:border-purple-900/20 space-y-2">
                        <div className="text-sm text-purple-800 dark:text-purple-300">
                           <div className="font-medium">🧮 RER (Resting Energy Requirement)</div>
                           <p className="text-xs mt-1">The energy needed for basic bodily functions at rest.</p>
                        </div>
                        <div className="text-sm text-purple-700 dark:text-purple-400">
                           70 × ({catBW})^0.67 = <strong className="text-purple-900 dark:text-purple-200">{format(rer, 1)} kcal/day</strong>
                        </div>
                    </div>
                    <div className="p-3 mt-2 bg-green-50/50 dark:bg-green-900/10 rounded-lg border-2 border-green-200/80 dark:border-green-900/30">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="text-sm text-green-700 dark:text-green-300 font-medium">Daily MER</div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Total daily energy needed<br/>including all activities (Maintenance Energy Requirement).
                                </p>
                            </div>
                            <span className="text-2xl font-bold text-green-600 dark:text-green-400">{format(mer, 0)} kcal</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-2 p-2 bg-background/50 rounded">
                            {renderMERCalculation() ?? <p>Select life stage and activity level to see the calculation.</p>}
                        </div>
                    </div>
                    <div className="p-3 mt-2 bg-blue-50/50 dark:bg-blue-900/10 rounded-lg border-2 border-blue-200/80 dark:border-blue-900/30">
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="text-sm text-blue-700 dark:text-blue-300 font-medium">Food Amount (As Fed) per day</div>
                                 <p className="text-xs text-muted-foreground mt-1">
                                    The weight of food to give (including moisture) to provide<br/>the calculated MER energy.
                                 </p>
                            </div>
                            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">{format(gramsPerDay, 0)} g</span>
                        </div>
                         <div className="text-xs text-muted-foreground mt-2 p-2 bg-background/50 rounded">
                            ({format(mer, 0)} kcal ÷ {format(me100g, 2)} kcal/100g) × 100 = <strong>{format(gramsPerDay, 0)} g/day</strong>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

export default SettingsPanel;



    