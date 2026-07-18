/**
 * Cloudflare Pages Function for IPTV Account Verification
 * 
 * This serverless function acts as a proxy to verify Xtream Codes credentials
 * while handling CORS and mixed content issues.
 */

export async function onRequest(context) {
    const { request, env } = context;

    // Set CORS headers
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle preflight requests
    if (request.method === 'OPTIONS') {
        return new Response(null, {
            status: 204,
            headers: corsHeaders,
        });
    }

    // Only accept POST requests
    if (request.method !== 'POST') {
        return new Response(
            JSON.stringify({ error: 'Method not allowed' }),
            {
                status: 405,
                headers: {
                    ...corsHeaders,
                    'Content-Type': 'application/json',
                },
            }
        );
    }

    try {
        // Parse request body
        const body = await request.json();
        const { host, username, password } = body;

        // Input validation
        if (!host || !username || !password) {
            return new Response(
                JSON.stringify({ error: 'Missing required fields' }),
                {
                    status: 400,
                    headers: {
                        ...corsHeaders,
                        'Content-Type': 'application/json',
                    },
                }
            );
        }

        // Sanitize host URL
        let sanitizedHost = host.trim();
        if (!sanitizedHost.startsWith('http://') && !sanitizedHost.startsWith('https://')) {
            sanitizedHost = `http://${sanitizedHost}`;
        }

        // Remove trailing slash
        sanitizedHost = sanitizedHost.replace(/\/$/, '');

        // Construct Xtream Codes API URL
        const apiUrl = `${sanitizedHost}/player_api.php?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;

        // Fetch from IPTV server with timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

        let response;
        let data;

        try {
            response = await fetch(apiUrl, {
                signal: controller.signal,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                },
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            data = await response.json();

        } catch (fetchError) {
            clearTimeout(timeoutId);

            if (fetchError.name === 'AbortError') {
                return new Response(
                    JSON.stringify({ error: 'Request timeout - IPTV server did not respond' }),
                    {
                        status: 504,
                        headers: {
                            ...corsHeaders,
                            'Content-Type': 'application/json',
                        },
                    }
                );
            }

            return new Response(
                JSON.stringify({ error: `Failed to connect to IPTV server: ${fetchError.message}` }),
                {
                    status: 502,
                    headers: {
                        ...corsHeaders,
                        'Content-Type': 'application/json',
                    },
                }
            );
        }

        // Validate response structure
        if (!data || typeof data !== 'object') {
            return new Response(
                JSON.stringify({ error: 'Invalid response from IPTV server' }),
                {
                    status: 502,
                    headers: {
                        ...corsHeaders,
                        'Content-Type': 'application/json',
                    },
                }
            );
        }

        // Check for user_info in response
        if (!data.user_info) {
            return new Response(
                JSON.stringify({ error: 'Invalid credentials or server response' }),
                {
                    status: 401,
                    headers: {
                        ...corsHeaders,
                        'Content-Type': 'application/json',
                    },
                }
            );
        }

        const userInfo = data.user_info;

        // Check authentication status
        if (userInfo.auth !== 1) {
            return new Response(
                JSON.stringify({
                    success: false,
                    error: 'Authentication failed - invalid credentials',
                    data: {
                        auth: userInfo.auth,
                        status: userInfo.status || 'Unknown',
                    }
                }),
                {
                    status: 200,
                    headers: {
                        ...corsHeaders,
                        'Content-Type': 'application/json',
                    },
                }
            );
        }

        // Account is valid - return user info
        return new Response(
            JSON.stringify({
                success: true,
                data: {
                    auth: userInfo.auth,
                    status: userInfo.status,
                    exp_date: userInfo.exp_date,
                    max_connections: userInfo.max_connections,
                    active_cons: userInfo.active_cons,
                    created_at: userInfo.created_at,
                    max_connections: userInfo.max_connections,
                    is_trial: userInfo.is_trial || false,
                }
            }),
            {
                status: 200,
                headers: {
                    ...corsHeaders,
                    'Content-Type': 'application/json',
                },
            }
        );

    } catch (error) {
        // Handle any unexpected errors
        return new Response(
            JSON.stringify({ error: `Internal server error: ${error.message}` }),
            {
                status: 500,
                headers: {
                    ...corsHeaders,
                    'Content-Type': 'application/json',
                },
            }
        );
    }
}
