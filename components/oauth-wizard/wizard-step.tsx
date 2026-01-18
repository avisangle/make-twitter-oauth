"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface WizardStepProps {
    stepNumber: number
    title: string
    isActive: boolean
    children: React.ReactNode
}

export function WizardStep({ stepNumber, title, isActive, children }: WizardStepProps) {
    if (!isActive) return null

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full"
        >
            <Card className="w-full border-border shadow-lg overflow-hidden relative bg-card">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 to-purple-600/50 opacity-20" />
                <CardHeader className="pb-2 border-b border-border/50">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-linear-to-br from-primary to-purple-600 text-white shadow-md shadow-primary/20 shrink-0">
                            <span className="text-xl font-bold">{stepNumber}</span>
                        </div>
                        <CardTitle className="text-2xl text-foreground font-bold tracking-tight">
                            {title}
                        </CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="pt-2">
                    {children}
                </CardContent>
            </Card>
        </motion.div>
    )
}
