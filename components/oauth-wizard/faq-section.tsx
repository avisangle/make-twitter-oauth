import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function FaqSection() {
    const faqs = [
        {
            question: "Why am I getting a 401 Unauthorized error with Make.com Twitter integration?",
            answer: "The 401 error occurs when Make.com cannot authenticate with Twitter's API. This typically happens because your Twitter app credentials are incorrect, the OAuth 2.0 flow wasn't completed properly with PKCE authentication, the authorization code has expired, or Make.com's built-in Twitter connection doesn't support PKCE which Twitter requires. Use this wizard to generate a PKCE-secured OAuth 2.0 connection that Twitter accepts."
        },
        {
            question: "How do I fix \"403 Forbidden\" error when connecting Twitter to Make.com?",
            answer: "The 403 Forbidden error means Twitter is rejecting your authentication request. Common causes include incorrect app permissions, mismatched redirect URLs, account type limitations, or missing PKCE authentication. This wizard automatically handles PKCE and uses the correct redirect URL: https://www.make.com/oauth/cb/oauth2"
        },
        {
            question: "Why is my Make.com Twitter connection not working anymore?",
            answer: "Make.com has decommissioned their native Twitter/X integration. You now need to use OAuth 2.0 with PKCE authentication manually. This wizard solves that problem by generating a working Make.com scenario with proper OAuth 2.0 PKCE authentication that Twitter requires."
        },
        {
            question: "What is PKCE and why do I need it for Twitter OAuth?",
            answer: "PKCE (Proof Key for Code Exchange) is a security extension for OAuth 2.0 that Twitter requires. It prevents authorization code interception attacks. Make.com's HTTP OAuth 2.0 module doesn't natively support PKCE, which is why direct Twitter connections fail. This wizard generates the required Code Verifier and Code Challenge automatically."
        },
        {
            question: "How long does the authorization code last?",
            answer: "Twitter authorization codes expire in 30 seconds. You must import the downloaded scenario to Make.com and run it immediately after pasting the redirect URL. The wizard generates a ready-to-use scenario file with the auth code pre-filled to make this process as fast as possible."
        },
        {
            question: "Can I use this with X (formerly Twitter)?",
            answer: "Yes! This wizard works with both Twitter and X (the platform's new name). The API endpoints and OAuth authentication process are the same. Whether you call it Twitter or X, this tool will help you connect it to Make.com."
        },
        {
            question: "I'm getting \"Unable to connect Twitter with Make.com via HTTP OAuth 2.0\" - what should I do?",
            answer: "This error happens because Make's standard HTTP OAuth 2.0 connection doesn't support PKCE authentication that Twitter requires. Instead of trying to manually configure HTTP OAuth 2.0 in Make.com, use this wizard which automatically generates a complete working scenario with PKCE authentication included."
        }
    ]

    return (
        <Card className="w-full mt-8 border-border/50">
            <CardHeader>
                <CardTitle className="text-2xl text-center">❓ Frequently Asked Questions</CardTitle>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible className="w-full">
                    {faqs.map((faq, index) => (
                        <AccordionItem key={index} value={`item-${index}`}>
                            <AccordionTrigger className="text-left font-medium text-primary hover:text-primary/80">
                                {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground leading-relaxed">
                                {faq.answer}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </CardContent>
        </Card>
    )
}
