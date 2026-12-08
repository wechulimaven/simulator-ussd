import parseUssdResponse from './parseUssdResponse';

const sendUSSDRequest = async (apiUrl, payload) => {
    // Flag to track if we need to use CORS proxy after a failed attempt
    let useCorsProxy = false;
    let corsProxyUrl = null;
    let attempts = 0;
    const maxAttempts = 2; // Try original URL, then with CORS proxy

    while (attempts < maxAttempts) {
        try {
            attempts++;

            // If this is the second attempt, use a CORS proxy
            if (useCorsProxy && !apiUrl.includes('corsproxy.io')) {
                corsProxyUrl = `https://corsproxy.io/?url=${apiUrl}`;
            }

            const urlToUse = corsProxyUrl || apiUrl;

            // Add request timeout after 15 seconds
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000);

            const response = await fetch(urlToUse, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Accept': '*/*',
                },
                body: new URLSearchParams({
                    sessionId: payload.sessionId,
                    serviceCode: payload.serviceCode,
                    phoneNumber: payload.phoneNumber,
                    text: payload.text ?? '',
                }).toString(),
                signal: controller.signal,
                credentials: 'same-origin',
            });

            // Clear the timeout
            clearTimeout(timeoutId);

            const responseText = await response.text();

            if (!response.ok) {
                console.warn(`HTTP error! status: ${response.status}`);
                return {
                    message: `Error: Server returned ${response.status} ${response.statusText}\n\n${responseText || 'No response details'}`,
                    session: 'END',
                };
            }

            return parseUssdResponse(responseText);
        } catch (error) {
            console.error('USSD Request Error:', error);

            // If this is the first attempt and it failed, try with CORS proxy
            if (attempts === 1) {
                useCorsProxy = true;
                continue;
            }

            // Handle specific error types
            if (error.name === 'AbortError') {
                return {
                    message: 'Request timed out. Please check your API URL and try again.',
                    session: 'END' // End session on timeout
                };
            }

            if (error.name === 'TypeError' && error.message.includes('NetworkError')) {
                return {
                    message: 'The API is not allowing this host.\n\n1. Allow your origin on the API\n2. Turn on the CORS proxy in setup\n3. Or prefix the endpoint with https://corsproxy.io/?url=',
                    session: 'END'
                };
            }

            if (error.message && error.message.includes('Failed to fetch')) {
                return {
                    message: 'Network error: Could not connect to the API. Please check your URL and ensure CORS is enabled on your server.',
                    session: 'END'
                };
            }

            return {
                message: error instanceof Error
                    ? `Error: ${error.message}`
                    : 'An unexpected error occurred while connecting to the service',
                session: 'END' // End session on error
            };
        }
    }

    // If we've tried all options and still failed
    return {
        message: 'Failed to connect to the API after multiple attempts. Please check the API URL and ensure the server is running and properly configured for CORS.',
        session: 'END'
    };
};

export default sendUSSDRequest;
