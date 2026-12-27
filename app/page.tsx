"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { AlertCircle, CheckCircle2, Copy, ExternalLink, RefreshCw, AlertTriangle, ArrowRight, ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { WizardStep } from "@/components/oauth-wizard/wizard-step"
import { FaqSection } from "@/components/oauth-wizard/faq-section"
import { SupportSection } from "@/components/oauth-wizard/support-section"
import {
    generateRandomString,
    generateCodeChallenge,
    generateAuthUrl,
    extractAuthCodeFromUrl,
    generateScenarioJson
} from "@/lib/twitter-oauth"

export default function OAuthWizardPage() {
    const [currentStep, setCurrentStep] = useState(1)
    const [progress, setProgress] = useState(25)

    // Form State
    const [clientId, setClientId] = useState("")
    const [clientSecret, setClientSecret] = useState("")
    const [redirectUrlInput, setRedirectUrlInput] = useState("")

    // Generated State
    const [codeVerifier, setCodeVerifier] = useState("")
    const [codeChallenge, setCodeChallenge] = useState("")
    const [state, setState] = useState("")
    const [authUrl, setAuthUrl] = useState("")

    // Result State
    const [authCode, setAuthCode] = useState<string | null>(null)
    const [resultState, setResultState] = useState<string | null>(null)
    const [extractedsuccess, setExtractedSuccess] = useState(false)

    // Step Navigation Logic
    const nextStep = () => {
        if (currentStep < 4) {
            const next = currentStep + 1
            setCurrentStep(next)
            setProgress(next * 25)
        }
    }

    const prevStep = () => {
        if (currentStep > 1) {
            const prev = currentStep - 1
            setCurrentStep(prev)
            setProgress(prev * 25)
        }
    }

    // Handlers
    const handleGenerateValues = async () => {
        if (!clientId || !clientSecret) {
            alert("Please fill in both Client ID and Client Secret")
            return
        }

        const verifier = generateRandomString(43)
        const challenge = await generateCodeChallenge(verifier)
        const newState = generateRandomString(32, true)

        setCodeVerifier(verifier)
        setCodeChallenge(challenge)
        setState(newState)

        nextStep()
    }

    const handleCreateAuthUrl = () => {
        const url = generateAuthUrl(clientId, state, codeChallenge)
        setAuthUrl(url)
        nextStep()
    }

    const handleOpenTwitterAuth = () => {
        window.open(authUrl, '_blank', 'noopener')
        nextStep()
    }

    const handleExtractCode = (redirectUrl: string) => {
        const { code, state: extractedState } = extractAuthCodeFromUrl(redirectUrl)

        if (code && extractedState && extractedState !== state) {
            alert("The state in this URL does not match this session. Please authorize again from Step 3 and paste the new URL.")
            setExtractedSuccess(false)
        } else if (code && extractedState) {
            setAuthCode(code)
            setResultState(extractedState)
            setExtractedSuccess(true)

            // Auto download
            const scenario = generateScenarioJson(code, clientId, clientSecret, codeVerifier)
            const json = JSON.stringify(scenario, null, 2)
            const blob = new Blob([json], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const link = document.createElement('a')
            link.href = url
            link.download = 'twitter-oauth-make-scenario.json'
            link.click()
            URL.revokeObjectURL(url)
        } else {
            alert("Could not extract code from the URL. Please make sure the URL is correct.")
            setExtractedSuccess(false)
        }
    }

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text)
        // Could add toast here
    }

    const resetWizard = () => {
        if (confirm("Are you sure you want to start over?")) {
            setCurrentStep(1)
            setProgress(25)
            setClientId("")
            setClientSecret("")
            setRedirectUrlInput("")
            setCodeVerifier("")
            setCodeChallenge("")
            setState("")
            setAuthUrl("")
            setAuthCode(null)
            setResultState(null)
            setExtractedSuccess(false)
        }
    }

    return (
        <div className="min-h-screen bg-background p-4 md:p-8 font-sans">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="text-center space-y-4 pt-8">
                    <h1 className="text-3xl md:text-4xl font-bold drop-shadow-sm text-foreground">
                        🔐 Fix Twitter/X OAuth Connection Issues with Make.com
                    </h1>
                    <p className="text-sm opacity-90 text-muted-foreground">
                        Connect your Twitter/X app with Make.com in 4 easy steps using PKCE authentication
                    </p>
                </div>

                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            "@context": "https://schema.org",
                            "@graph": [
                                {
                                    "@type": "HowTo",
                                    "name": "Connect Twitter to Make.com with PKCE OAuth 2.0",
                                    "step": [
                                        {
                                            "@type": "HowToStep",
                                            "name": "Enter Twitter Credentials",
                                            "text": "Input your Twitter/X App Client ID and Client Secret."
                                        },
                                        {
                                            "@type": "HowToStep",
                                            "name": "Generate Scenario",
                                            "text": "Automatically generate the PKCE Code Verifier and Challenge."
                                        },
                                        {
                                            "@type": "HowToStep",
                                            "name": "Authorize with Twitter",
                                            "text": "Log in to Twitter and authorize the app to get the callback URL."
                                        },
                                        {
                                            "@type": "HowToStep",
                                            "name": "Extract Code",
                                            "text": "Paste the callback URL to extract the authorization code and download the formatted Make.com scenario JSON."
                                        }
                                    ]
                                },
                                {
                                    "@type": "FAQPage",
                                    "mainEntity": [
                                        {
                                            "@type": "Question",
                                            "name": "Why am I getting a 401 Unauthorized error with Make.com Twitter integration?",
                                            "acceptedAnswer": {
                                                "@type": "Answer",
                                                "text": "The 401 error occurs when Make.com cannot authenticate with Twitter's API. This typically happens because your Twitter app credentials are incorrect, the OAuth 2.0 flow wasn't completed properly with PKCE authentication, the authorization code has expired, or Make.com's built-in Twitter connection doesn't support PKCE which Twitter requires. Use this wizard to generate a PKCE-secured OAuth 2.0 connection that Twitter accepts."
                                            }
                                        },
                                        {
                                            "@type": "Question",
                                            "name": "How do I fix \"403 Forbidden\" error when connecting Twitter to Make.com?",
                                            "acceptedAnswer": {
                                                "@type": "Answer",
                                                "text": "The 403 Forbidden error means Twitter is rejecting your authentication request. Common causes include incorrect app permissions, mismatched redirect URLs, account type limitations, or missing PKCE authentication. This wizard automatically handles PKCE and uses the correct redirect URL: https://www.make.com/oauth/cb/oauth2"
                                            }
                                        },
                                        {
                                            "@type": "Question",
                                            "name": "Why is my Make.com Twitter connection not working anymore?",
                                            "acceptedAnswer": {
                                                "@type": "Answer",
                                                "text": "Make.com has decommissioned their native Twitter/X integration. You now need to use OAuth 2.0 with PKCE authentication manually. This wizard solves that problem by generating a working Make.com scenario with proper OAuth 2.0 PKCE authentication that Twitter requires."
                                            }
                                        },
                                        {
                                            "@type": "Question",
                                            "name": "What is PKCE and why do I need it for Twitter OAuth?",
                                            "acceptedAnswer": {
                                                "@type": "Answer",
                                                "text": "PKCE (Proof Key for Code Exchange) is a security extension for OAuth 2.0 that Twitter requires. It prevents authorization code interception attacks. Make.com's HTTP OAuth 2.0 module doesn't natively support PKCE, which is why direct Twitter connections fail. This wizard generates the required Code Verifier and Code Challenge automatically."
                                            }
                                        }
                                    ]
                                }
                            ]
                        })
                    }}
                />

                {/* Wizard Card Container */}
                <div className="rounded-2xl p-6 md:p-0 space-y-6">
                    <Progress value={progress} className="h-2 w-full" />

                    <AnimatePresence mode="wait">

                        {/* STEP 1 */}
                        {currentStep === 1 && (
                            <WizardStep key="step1" stepNumber={1} title="Enter Twitter App Credentials" isActive={currentStep === 1}>
                                <div className="space-y-6">
                                    <Alert className="bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/30 dark:border-blue-900/50 dark:text-blue-200">
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertTitle>Before you start</AlertTitle>
                                        <AlertDescription>
                                            Make sure you have created a Twitter App in the{" "}
                                            <a href="https://developer.twitter.com/en/portal/dashboard" target="_blank" className="font-bold underline hover:text-blue-600">
                                                Twitter Developer Portal
                                            </a>. You will need the Client ID and Client Secret.
                                        </AlertDescription>
                                    </Alert>

                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="clientId">Twitter Client ID</Label>
                                            <Input
                                                id="clientId"
                                                placeholder="Enter your Twitter Client ID"
                                                value={clientId}
                                                onChange={(e) => setClientId(e.target.value)}
                                                className="font-mono"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="clientSecret">Twitter Client Secret</Label>
                                            <Input
                                                id="clientSecret"
                                                type="password"
                                                placeholder="Enter your Twitter Client Secret"
                                                value={clientSecret}
                                                onChange={(e) => setClientSecret(e.target.value)}
                                                className="font-mono"
                                            />
                                        </div>
                                    </div>

                                    <Card className="bg-primary/5 border-primary/20">
                                        <CardContent className="pt-6">
                                            <h3 className="flex items-center gap-2 font-semibold text-primary mb-2">
                                                <AlertTriangle className="h-4 w-4" />
                                                Important Information
                                            </h3>
                                            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                                                <li>The redirect URL for your Twitter app must be: <span className="font-mono bg-muted px-1 py-0.5 rounded">https://www.make.com/oauth/cb/oauth2</span></li>
                                                <li>Add this URL in your Twitter App OAuth 2.0 settings</li>
                                                <li>Both Client ID and Client Secret are required</li>
                                            </ul>
                                        </CardContent>
                                    </Card>

                                    <div className="flex justify-end">
                                        <Button onClick={handleGenerateValues} className="w-full sm:w-auto">
                                            Continue to Generate Scenario
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </WizardStep>
                        )}

                        {/* STEP 2 */}
                        {currentStep === 2 && (
                            <WizardStep key="step2" stepNumber={2} title="Generate Make.com Scenario" isActive={currentStep === 2}>
                                <div className="space-y-6">
                                    <Alert className="bg-green-50 border-green-200 text-green-800 dark:bg-green-950/30 dark:border-green-900/50 dark:text-green-200">
                                        <CheckCircle2 className="h-4 w-4" />
                                        <AlertDescription>
                                            Now let&apos;s generate your Make.com scenario configuration.
                                        </AlertDescription>
                                    </Alert>

                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label>Code Verifier (Auto-generated)</Label>
                                            <div className="flex gap-2">
                                                <Input readOnly value={codeVerifier} className="bg-muted font-mono" />
                                                <Button variant="outline" size="icon" onClick={() => handleCopy(codeVerifier)}>
                                                    <Copy className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Code Challenge (Auto-generated)</Label>
                                            <div className="flex gap-2">
                                                <Input readOnly value={codeChallenge} className="bg-muted font-mono" />
                                                <Button variant="outline" size="icon" onClick={() => handleCopy(codeChallenge)}>
                                                    <Copy className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    <Card className="bg-primary/5 border-primary/20">
                                        <CardContent className="pt-6">
                                            <h3 className="font-semibold text-primary mb-2">📥 PKCE Parameters Generated</h3>
                                            <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                                                <li>Code Verifier and Code Challenge have been automatically generated</li>
                                                <li>These will be used for secure OAuth 2.0 authentication</li>
                                                <li>Continue to the next step to authorize with Twitter</li>
                                            </ul>
                                        </CardContent>
                                    </Card>

                                    <div className="flex flex-col sm:flex-row justify-between gap-4">
                                        <Button variant="secondary" onClick={prevStep}>
                                            <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                        </Button>
                                        <Button onClick={handleCreateAuthUrl}>
                                            Continue to Authorization
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </WizardStep>
                        )}

                        {/* STEP 3 */}
                        {currentStep === 3 && (
                            <WizardStep key="step3" stepNumber={3} title="Authorize with Twitter" isActive={currentStep === 3}>
                                <div className="space-y-6">
                                    <Card className="bg-primary/5 border-primary/20">
                                        <CardContent className="pt-6 text-sm">
                                            <h3 className="font-semibold text-primary text-base mb-3">🔐 Authorization Process:</h3>
                                            <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                                                <li>Click the button below to open Twitter authorization in a new tab</li>
                                                <li>Log in with your Twitter account in the new tab and authorize the app</li>
                                                <li>You will be redirected and see a <strong>&quot;Resource not found&quot;</strong> error</li>
                                                <li><span className="text-primary font-bold">This is normal!</span> Don&apos;t worry about the error message</li>
                                                <li>Copy the <strong>entire URL</strong> from the address bar (even with the error page)</li>
                                                <li>Return to this tab and paste the URL in Step 4</li>
                                            </ol>
                                        </CardContent>
                                    </Card>

                                    <div className="space-y-2">
                                        <Label>Authorization URL</Label>
                                        <div className="p-4 bg-muted rounded-md break-all font-mono text-xs border">
                                            {authUrl}
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        <Button
                                            className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black border-none font-bold text-lg h-12"
                                            onClick={handleOpenTwitterAuth}
                                        >
                                            <ExternalLink className="mr-2 h-5 w-5" />
                                            Open Twitter Authorization
                                        </Button>
                                    </div>

                                    <div className="flex flex-col sm:flex-row justify-between gap-4 pt-4">
                                        <Button variant="secondary" onClick={prevStep}>
                                            <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                        </Button>
                                        <Button onClick={nextStep}>
                                            I Have the Redirect URL
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </WizardStep>
                        )}

                        {/* STEP 4 */}
                        {currentStep === 4 && (
                            <WizardStep key="step4" stepNumber={4} title="Extract Authorization Code" isActive={currentStep === 4}>
                                <div className="space-y-6">
                                    <Alert variant="destructive" className="border-red-500/50 bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-200">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle>CRITICAL TIME LIMIT</AlertTitle>
                                        <AlertDescription>
                                            The authorization code expires in <strong>30 SECONDS</strong> after you paste the URL below!
                                            You must import the scenario to Make.com and run it immediately!
                                        </AlertDescription>
                                    </Alert>

                                    <div className="space-y-2">
                                        <Label htmlFor="redirectUrl">Paste the Redirect URL from Make.com</Label>
                                        <Input
                                            id="redirectUrl"
                                            placeholder="https://www.make.com/oauth/cb/oauth2?code=...&state=..."
                                            value={redirectUrlInput}
                                            onChange={(e) => {
                                                const value = e.target.value
                                                setRedirectUrlInput(value)
                                                // Auto-extract once the URL is complete and belongs to this session
                                                const extracted = extractAuthCodeFromUrl(value)
                                                if (extracted.code && extracted.state === state) {
                                                    handleExtractCode(value)
                                                }
                                            }}
                                        />
                                        <Button onClick={() => handleExtractCode(redirectUrlInput)} className="w-full mt-2" variant="outline">
                                            Extract Code Manually
                                        </Button>
                                    </div>

                                    {extractedsuccess && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            className="space-y-6"
                                        >
                                            <Alert className="bg-green-50 border-green-200 text-green-800 dark:bg-green-950/30">
                                                <CheckCircle2 className="h-4 w-4" />
                                                <AlertTitle>Authorization code extracted successfully!</AlertTitle>
                                                <AlertDescription>
                                                    The scenario JSON file has been automatically downloaded.
                                                </AlertDescription>
                                            </Alert>

                                            <div className="grid gap-4">
                                                <div className="p-3 bg-muted rounded-md flex justify-between items-center">
                                                    <div className="overflow-hidden">
                                                        <Label className="text-xs text-muted-foreground">Auth Code</Label>
                                                        <div className="font-mono text-sm truncate">{authCode}</div>
                                                    </div>
                                                    <Button size="icon" variant="ghost" onClick={() => handleCopy(authCode || "")}>
                                                        <Copy className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                                <div className="p-3 bg-muted rounded-md flex justify-between items-center">
                                                    <div className="overflow-hidden">
                                                        <Label className="text-xs text-muted-foreground">State</Label>
                                                        <div className="font-mono text-sm truncate">{resultState}</div>
                                                    </div>
                                                    <Button size="icon" variant="ghost" onClick={() => handleCopy(resultState || "")}>
                                                        <Copy className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
                                                <CardHeader className="pb-2">
                                                    <CardTitle className="text-orange-700 dark:text-orange-400 flex items-center gap-2">
                                                        ⚡ QUICK ACTIONS - 30 SECONDS!
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    <ol className="list-decimal list-inside space-y-2 text-sm text-orange-800 dark:text-orange-300 font-medium">
                                                        <li>Go to <a href="https://www.make.com" target="_blank" className="underline">Make.com</a> immediately</li>
                                                        <li>Click <strong>&quot;Create new scenario&quot;</strong> → <strong>&quot;Import Blueprint&quot;</strong></li>
                                                        <li>Upload the downloaded <strong>twitter-oauth-make-scenario.json</strong> file</li>
                                                        <li>Click <strong>&quot;Run once&quot;</strong> immediately</li>
                                                    </ol>
                                                </CardContent>
                                            </Card>
                                        </motion.div>
                                    )}

                                    <div className="flex flex-col sm:flex-row justify-between gap-4 pt-4">
                                        <Button variant="secondary" onClick={prevStep}>
                                            <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                        </Button>
                                        <Button variant="destructive" onClick={resetWizard}>
                                            <RefreshCw className="mr-2 h-4 w-4" /> Start Over
                                        </Button>
                                    </div>
                                </div>
                            </WizardStep>
                        )}
                    </AnimatePresence>
                </div>

                {/* Footer Sections */}
                <FaqSection />
                <SupportSection />
            </div>
        </div>
    )
}
