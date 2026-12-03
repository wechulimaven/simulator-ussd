/**
 * A reply starts with CON to keep the session open, or END to close it.
 * The rest of the body is the text shown on the phone.
 */
const parseUssdResponse = (raw) => {
    const text = String(raw ?? '').replace(/\\n/g, '\n').trim();
    const match = text.match(/^(CON|END)\b\s*([\s\S]*)$/i);

    if (!match) {
        return {
            message: text || 'No response from server',
            session: 'END',
        };
    }

    const session = match[1].toUpperCase();
    return {
        message: match[2].trim() || (session === 'CON' ? '' : 'Session ended'),
        session,
    };
};

export default parseUssdResponse;
