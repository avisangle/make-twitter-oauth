import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Coffee } from "lucide-react"

export function SupportSection() {
    return (
        <Card className="w-full mt-8 text-center border-none bg-gradient-to-br from-card to-secondary/30 shadow-lg relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-purple-500/5 to-primary/5 z-0" />
            <CardContent className="pt-10 pb-10 relative z-10 flex flex-col items-center gap-6">
                <div className="space-y-4 max-w-2xl mx-auto">
                    <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">
                        💜 Support This Project
                    </h2>
                    <p className="text-muted-foreground text-lg leading-relaxed">
                        If this tool helped you save time and simplify your Twitter OAuth setup,<br />
                        consider supporting its development with a coffee!
                    </p>
                </div>

                <a href="https://buymeacoffee.com/avinashs" target="_blank" rel="noopener noreferrer">
                    <Button
                        className="h-auto py-4 px-8 text-lg font-bold bg-[#FFDD00] hover:bg-[#FFDD00]/90 text-black border-none shadow-md hover:shadow-lg transition-all transform hover:-translate-y-1"
                    >
                        <Coffee className="mr-3 h-6 w-6" />
                        Buy Me a Coffee
                    </Button>
                </a>

                <p className="text-sm text-muted-foreground/70 font-medium">
                    Made with ❤️ for the developer community
                </p>
            </CardContent>
        </Card>
    )
}
