"use client"

import React from 'react';
import { Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const Instructions: React.FC = () => {
    const instructionItems = [
        {
            title: "1. Enter Cat's Basic Info",
            content: <ul className="text-sm space-y-2 ml-4 text-muted-foreground list-disc">
                    <li><strong>Body Weight</strong>: Enter current weight in kg (measure accurately with a scale)</li>
                    <li>
                        <strong>Life Stage</strong>:
                        <ul className="list-disc ml-5 mt-1 space-y-1">
                            <li>Adult: Fully grown cat (&gt;12 months)</li>
                            <li>Kitten: From weaning to adult (requires age in months)</li>
                            <li>Gestation: Pregnant cat (~9 weeks duration)</li>
                            <li>Lactation: Nursing cat (requires number of kittens)</li>
                            <li>Senior: Older cat (&gt;7-10 years)</li>
                        </ul>
                    </li>
                    <li><strong>Activity Level</strong>: Choose based on actual lifestyle (Neutered/Indoor, Active)</li>
                </ul>
        },
        {
            title: "2. Add and Adjust Ingredients",
            content: <ul className="text-sm space-y-2 ml-4 text-muted-foreground list-disc">
                    <li>Click <strong>"Add Ingredient"</strong> to select from the database</li>
                    <li>Type the <strong>Amount (grams)</strong> in the designated box - use actual weighed amounts (as fed basis)</li>
                    <li>
                        <strong>Starting Tips (for cats)</strong>:
                        <ul className="list-disc ml-5 mt-1 space-y-1">
                            <li>Protein (Meat/Fish): 50-70% of total recipe</li>
                            <li>Fat (Fish oil/Chicken fat): 15-30%</li>
                            <li>Carbohydrates (if any): &lt;10%</li>
                            <li>Vegetables/Fruits (if any): &lt;5%</li>
                        </ul>
                    </li>
                    <li>Use the <strong>Edit (✏️)</strong> button to adjust an ingredient's nutritional values, and the <strong>Delete (🗑️)</strong> button to remove it</li>
                    <li>You can create a <strong>"New Ingredient"</strong> and define all its nutritional values manually</li>
                </ul>
        },
        {
            title: "3. Review Analysis Results",
            content: <ul className="text-sm space-y-2 ml-4 text-muted-foreground list-disc">
                    <li><strong>Quality Analysis</strong>: See the number of nutrients meeting the minimum requirements</li>
                    <li><strong>Nutrient Balance</strong>: Check each nutrient against AAFCO/FEDIAF requirements</li>
                    <li><strong>Nutrient Ratios</strong>: Check Ca:P ratio, Protein/ME, Omega-6:3, and the necessity of Taurine and Arachidonic Acid</li>
                    <li><strong>Safety Check</strong>: Ensure no nutrients exceed dangerous maximum limits, especially Vitamin A and D</li>
                </ul>
        },
        {
            title: "4. Refine the Recipe",
            content: <ul className="text-sm space-y-2 ml-4 text-muted-foreground list-disc">
                    <li><strong>Deficient Nutrients</strong>: Add ingredients rich in the missing nutrients (e.g., low protein → add meat, low taurine → add chicken heart/mussels)</li>
                    <li><strong>Excess Nutrients</strong>: Reduce ingredients high in that nutrient or adjust proportions</li>
                    <li><strong>Iterative Testing</strong>: Adjust ingredient amounts gradually until the recipe is balanced</li>
                </ul>
        },
    ];

    return (
        <Card className="bg-gradient-to-br from-blue-50/20 to-indigo-50/20">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200">
                    <div className="bg-indigo-600/10 p-2 rounded-lg text-indigo-600">
                        <Info className="w-5 h-5" />
                    </div>
                    <span>Instructions & Precautions</span>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible defaultValue="item-0" className="w-full">
                    {instructionItems.map((item, index) => (
                        <AccordionItem value={`item-${index}`} key={index}>
                            <AccordionTrigger className="font-semibold text-foreground hover:no-underline">
                                {item.title}
                            </AccordionTrigger>
                            <AccordionContent>{item.content}</AccordionContent>
                        </AccordionItem>
                    ))}
                    <AccordionItem value="item-5">
                        <AccordionTrigger className="font-semibold text-destructive/80 hover:no-underline">⚠️ Important Precautions for Cats</AccordionTrigger>
                        <AccordionContent>
                             <ul className="text-sm space-y-2 ml-4 text-muted-foreground list-disc">
                                <li><strong>Taurine is absolutely essential</strong>: Cats cannot synthesize it. Deficiency leads to blindness and heart disease. → Good sources: heart, liver, mussels.</li>
                                <li><strong>Arachidonic Acid is essential</strong>: Cats cannot synthesize it from linoleic acid. → Good sources: animal fat, liver, egg yolk.</li>
                                <li><strong>Plant-based Vitamin A is useless</strong>: Cats cannot convert Beta-carotene to Vitamin A. It must come from animal sources (e.g., liver).</li>
                                <li><strong>Phosphorus Toxicity</strong>: Cats (especially seniors) are prone to kidney disease. Phosphorus levels should be carefully controlled.</li>
                                <li><strong>Low Carbohydrates</strong>: Cats are obligate carnivores with no nutritional requirement for carbohydrates. Keep them to an absolute minimum.</li>
                            </ul>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </CardContent>
        </Card>
    );
}

export default Instructions;
