export type TwitterOAuthConfig = {
    clientId: string;
    clientSecret: string;
    codeVerifier: string;
    codeChallenge: string;
    state: string;
    authUrl: string;
};

// Generate random string for PKCE and state
export function generateRandomString(length: number, useUrlSafe: boolean = false): string {
    // URL-safe: only alphanumeric (no encoding needed)
    // PKCE: includes -._~ as per RFC 7636
    const chars = useUrlSafe
        ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
        : 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    let result = '';
    const randomValues = new Uint8Array(length);
    crypto.getRandomValues(randomValues);
    for (let i = 0; i < length; i++) {
        result += chars[randomValues[i] % chars.length];
    }
    return result;
}

// Generate SHA256 hash and base64url encode
export async function generateCodeChallenge(verifier: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const hash = await crypto.subtle.digest('SHA-256', data);
    const base64 = btoa(String.fromCharCode(...new Uint8Array(hash)));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

export function generateAuthUrl(clientId: string, state: string, codeChallenge: string): string {
    // Build URL manually with proper encoding for spaces
    // Twitter requires %20 encoding for spaces in scope parameter
    const baseUrl = 'https://twitter.com/i/oauth2/authorize';

    // Build each parameter properly encoded
    // Match the working URL scope exactly (4 scopes only)
    const params = {
        response_type: 'code',
        client_id: clientId,
        redirect_uri: 'https://www.make.com/oauth/cb/oauth2',
        scope: 'tweet.read tweet.write users.read offline.access',
        state: state,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256'
    };

    // Manually build query string to ensure proper encoding
    const queryParts = [];
    for (const [key, value] of Object.entries(params)) {
        queryParts.push(`${key}=${encodeURIComponent(value)}`);
    }

    return `${baseUrl}?${queryParts.join('&')}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function generateScenarioJson(authCode: string, clientId: string, clientSecret: string, codeVerifier: string): any {
    const scenario = {
        name: "Twitter OAuth - Token Exchange & Post Tweet",
        flow: [
            // Node 1: Set Variable - Store auth_code
            {
                id: 1,
                module: "util:SetVariable2",
                version: 1,
                parameters: {},
                mapper: {
                    name: "auth_code",
                    scope: "roundtrip",
                    value: authCode || "PASTE_AUTH_CODE_HERE"
                },
                metadata: {
                    designer: {
                        x: 0,
                        y: 0
                    },
                    restore: {
                        expect: {
                            scope: {
                                label: "One cycle"
                            }
                        }
                    }
                }
            },
            // Node 2: HTTP Request - Exchange code for tokens
            {
                id: 2,
                module: "http:ActionSendData",
                version: 3,
                parameters: {
                    handleErrors: false
                },
                mapper: {
                    url: "https://api.twitter.com/2/oauth2/token",
                    serializeUrl: false,
                    method: "post",
                    headers: [
                        {
                            name: "Content-Type",
                            value: "application/x-www-form-urlencoded"
                        },
                        {
                            name: "Authorization",
                            value: `Basic {{base64("${clientId}:${clientSecret}")}}`
                        }
                    ],
                    qs: [],
                    bodyType: "raw",
                    parseResponse: true,
                    shareCookies: false,
                    rejectUnauthorized: true,
                    followRedirect: true,
                    useQuerystring: false,
                    gzip: true,
                    useMtls: false,
                    followAllRedirects: false,
                    data: `grant_type=authorization_code&code={{1.auth_code}}&redirect_uri=https%3A%2F%2Fwww.make.com%2Foauth%2Fcb%2Foauth2&code_verifier=${codeVerifier}`
                },
                metadata: {
                    designer: {
                        x: 300,
                        y: 0
                    }
                }
            },
            // Node 3: Twitter Post - Create test tweet
            {
                id: 3,
                module: "http:ActionSendData",
                version: 3,
                parameters: {
                    handleErrors: false
                },
                mapper: {
                    url: "https://api.twitter.com/2/tweets",
                    serializeUrl: false,
                    method: "post",
                    headers: [
                        {
                            name: "Content-Type",
                            value: "application/json"
                        },
                        {
                            name: "Authorization",
                            value: "Bearer {{2.data.access_token}}"
                        }
                    ],
                    qs: [],
                    bodyType: "raw",
                    parseResponse: true,
                    shareCookies: false,
                    rejectUnauthorized: true,
                    followRedirect: true,
                    useQuerystring: false,
                    gzip: true,
                    useMtls: false,
                    followAllRedirects: false,
                    data: JSON.stringify({
                        text: "Testing Twitter API integration with Make.com! 🚀"
                    })
                },
                metadata: {
                    designer: {
                        x: 600,
                        y: 0
                    }
                }
            }
        ],
        metadata: {
            version: 1,
            scenario: {
                roundtrips: 1,
                maxErrors: 3,
                autoCommit: false,
                sequential: false
            }
        }
    };

    return scenario;
}

export function extractAuthCodeFromUrl(redirectUrl: string): { code: string | null, state: string | null } {
    try {
        const url = new URL(redirectUrl);
        const code = url.searchParams.get('code');
        const state = url.searchParams.get('state');
        return { code, state };
    } catch {
        return { code: null, state: null };
    }
}
