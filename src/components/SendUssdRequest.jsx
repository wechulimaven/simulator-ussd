import parseUssdResponse from './parseUssdResponse';

const sendUSSDRequest = async (apiUrl, payload) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
        const response = await fetch(apiUrl, {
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

        const responseText = await response.text();

        if (responseText.includes('corsproxy.io') && responseText.includes('A valid API key is required')) {
            return {
                message: 'This URL goes through corsproxy.io, which requires an API key. Point the tester at your API and allow this site with Access-Control-Allow-Origin.',
                session: 'END',
            };
        }

        if (!response.ok) {
            return {
                message: `Error: Server returned ${response.status} ${response.statusText}\n\n${responseText || 'No response details'}`,
                session: 'END',
            };
        }

        return parseUssdResponse(responseText);
    } catch (error) {
        if (error.name === 'AbortError') {
            return {
                message: 'Request timed out. Please check your API URL and try again.',
                session: 'END',
            };
        }

        if (error instanceof TypeError) {
            return {
                message: 'Could not read the API response. Allow this site on the API with Access-Control-Allow-Origin, and allow POST.',
                session: 'END',
            };
        }

        return {
            message: error instanceof Error
                ? `Error: ${error.message}`
                : 'An unexpected error occurred while connecting to the service',
            session: 'END',
        };
    } finally {
        clearTimeout(timeoutId);
    }
};

export default sendUSSDRequest;
