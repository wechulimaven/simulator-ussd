import { useEffect, useState } from 'react';
import PageMeta from '../components/PageMeta';
import AppHeader from '../components/AppHeader';
import PhoneShell from '../components/PhoneShell';
import sendUSSDRequest from '../components/SendUssdRequest';
import { brand } from '../brand';
import { v4 as uuidv4 } from 'uuid';

const KEYS = [
  ['1', ''],
  ['2', 'ABC'],
  ['3', 'DEF'],
  ['4', 'GHI'],
  ['5', 'JKL'],
  ['6', 'MNO'],
  ['7', 'PQRS'],
  ['8', 'TUV'],
  ['9', 'WXYZ'],
  ['*', ''],
  ['0', '+'],
  ['#', ''],
];

const fieldClass = (invalid) =>
  `mt-1.5 w-full rounded-xl border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ink/10 ${invalid ? 'border-red-400' : 'border-line focus:border-ink'}`;

const USSDEmulator = ({ navigateTo }) => {
  const [apiUrl, setApiUrl] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [serviceCode, setServiceCode] = useState('');
  const [isConfigured, setIsConfigured] = useState(false);
  const [isInitial, setIsInitial] = useState(true);
  const [dialInput, setDialInput] = useState('');
  const [reply, setReply] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [ussdText, setUssdText] = useState('');
  const [notice, setNotice] = useState('');
  const [lineState, setLineState] = useState('idle');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionHistory, setSessionHistory] = useState([]);
  const [urlError, setUrlError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [serviceError, setServiceError] = useState('');
  const [useCorsProxy, setUseCorsProxy] = useState(false);
  const [pressedKey, setPressedKey] = useState(null);

  const newSessionId = () => `ATUid_${uuidv4().substring(0, 8)}`;

  useEffect(() => {
    setSessionId(newSessionId());
  }, []);

  const endpointWithProxy = (url) => (
    useCorsProxy && !url.includes('corsproxy.io') ? `https://corsproxy.io/?url=${url}` : url
  );

  const validateUrl = (url) => {
    try {
      new URL(url);
      setUrlError('');
      return true;
    } catch {
      setUrlError('Enter a full URL, including https://');
      return false;
    }
  };

  const validatePhone = (value) => {
    const phone = value.trim().replace(/[\s-]/g, '');
    if (!phone) {
      setPhoneError('A phone number is required.');
      return '';
    }
    if (!/^\+?[0-9]{8,15}$/.test(phone)) {
      setPhoneError('Use 8 to 15 digits, with an optional leading +.');
      return '';
    }
    setPhoneError('');
    return phone;
  };

  const validateServiceCode = (value) => {
    const code = value.trim();
    if (!code) {
      setServiceError('A service code is required.');
      return '';
    }
    if (!/^\*[0-9*]+#$/.test(code)) {
      setServiceError('Enter a code such as *123#.');
      return '';
    }
    setServiceError('');
    return code;
  };

  const sendInitial = async (url, phone, code, id) => {
    setIsLoading(true);
    setIsInitial(false);
    try {
      setSessionHistory([code]);
      setUssdText('');
      const response = await sendUSSDRequest(endpointWithProxy(url), {
        sessionId: id,
        serviceCode: code,
        phoneNumber: phone,
        text: '',
      });
      setNotice(response.message || 'The server returned an empty response.');
      setLineState(response.session === 'CON' ? 'open' : 'closed');
      setReply('');
      setDialInput('');
    } catch {
      setNotice('Could not reach the API. Check the URL, then try again.');
      setLineState('closed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetup = () => {
    const url = apiUrl.trim();
    if (!url) {
      setUrlError('An API URL is required.');
      return;
    }
    if (!validateUrl(url)) return;

    const phone = validatePhone(phoneNumber);
    const code = validateServiceCode(serviceCode);
    if (!phone || !code) return;

    const id = newSessionId();
    setApiUrl(url);
    setPhoneNumber(phone);
    setServiceCode(code);
    setSessionId(id);
    setDialInput(code);
    setIsConfigured(true);
    sendInitial(url, phone, code, id);
  };

  const pressKey = (value) => {
    if (isLoading || notice) return;
    setPressedKey(value);
    setTimeout(() => setPressedKey(null), 120);
    setDialInput((current) => current + value);
  };

  const sendInput = async (input) => {
    setIsLoading(true);
    try {
      setSessionHistory((current) => (
        current.length === 0 || input.startsWith('*') ? [input] : [...current, input]
      ));
      const nextText = ussdText ? `${ussdText}*${input}` : input;
      setUssdText(nextText);
      const response = await sendUSSDRequest(endpointWithProxy(apiUrl), {
        sessionId,
        serviceCode,
        phoneNumber,
        text: nextText,
      });
      setNotice(response.message || 'The server returned an empty response.');
      setLineState(response.session === 'CON' ? 'open' : 'closed');
      setReply('');
    } catch {
      setNotice('Could not reach the API. Check the URL, then try again.');
      setLineState('closed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDial = () => {
    if (!dialInput || isLoading || notice) return;
    const input = dialInput.trim();
    if (isInitial) {
      const code = validateServiceCode(input);
      if (!code) return;
      setServiceCode(code);
      sendInitial(apiUrl, phoneNumber, code, sessionId);
      return;
    }
    setDialInput('');
    sendInput(input);
  };

  const handleReply = () => {
    if (!reply || isLoading) return;
    const input = reply;
    setReply('');
    setNotice('');
    sendInput(input);
  };

  const handleReset = () => {
    setNotice('');
    setReply('');
    setDialInput(serviceCode);
    setSessionHistory([]);
    setLineState('idle');
    setIsInitial(true);
    setUssdText('');
    setSessionId(newSessionId());
  };

  useEffect(() => {
    if (!isConfigured) return undefined;
    const onKeyDown = (event) => {
      const tag = event.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (notice) return;
      if (KEYS.some(([key]) => key === event.key)) {
        event.preventDefault();
        pressKey(event.key);
      } else if (event.key === 'Backspace') {
        setDialInput((current) => current.slice(0, -1));
      } else if (event.key === 'Enter') {
        handleDial();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const hostLabel = (() => {
    try {
      return new URL(apiUrl).host;
    } catch {
      return '';
    }
  })();

  return (
    <>
      <PageMeta title={`Tester — ${brand.name}`} />
      <AppHeader navigateTo={navigateTo} current="emulator" />

      <main className="mx-auto flex w-full max-w-5xl flex-col items-center gap-8 px-5 py-10 lg:flex-row lg:items-start lg:justify-center lg:gap-14 lg:py-16">
        <section className="w-full max-w-sm rounded-2xl border border-line bg-white p-5">
          {!isConfigured ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                handleSetup();
              }}
            >
              <h1 className="text-xl font-semibold tracking-tight">Start a session</h1>
              <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                The first request sends the phone number, service code, and an empty text field. Replies fill in text.
              </p>

              <label htmlFor="api-url" className="mt-5 block text-sm font-medium">API URL</label>
              <input
                id="api-url"
                type="url"
                value={apiUrl}
                onChange={(event) => {
                  setApiUrl(event.target.value);
                  if (event.target.value) validateUrl(event.target.value);
                  else setUrlError('');
                }}
                placeholder="https://api.example.com/ussd"
                className={fieldClass(Boolean(urlError))}
                aria-describedby="url-error"
              />
              {urlError && <p id="url-error" className="mt-1.5 text-sm text-red-600">{urlError}</p>}

              <label htmlFor="phone-number" className="mt-4 block text-sm font-medium">Phone number</label>
              <input
                id="phone-number"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phoneNumber}
                onChange={(event) => {
                  setPhoneNumber(event.target.value);
                  setPhoneError('');
                }}
                placeholder="254712345678"
                className={fieldClass(Boolean(phoneError))}
                aria-describedby="phone-error"
              />
              {phoneError && <p id="phone-error" className="mt-1.5 text-sm text-red-600">{phoneError}</p>}

              <label htmlFor="service-code" className="mt-4 block text-sm font-medium">Service code</label>
              <input
                id="service-code"
                type="text"
                value={serviceCode}
                onChange={(event) => {
                  setServiceCode(event.target.value);
                  setServiceError('');
                }}
                placeholder="*123#"
                className={fieldClass(Boolean(serviceError))}
                aria-describedby="service-error"
              />
              {serviceError && <p id="service-error" className="mt-1.5 text-sm text-red-600">{serviceError}</p>}

              <label className="mt-4 flex items-start gap-2.5 text-sm text-zinc-600">
                <input
                  type="checkbox"
                  checked={useCorsProxy}
                  onChange={(event) => setUseCorsProxy(event.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-ink"
                />
                Use a CORS proxy if the API does not allow this site.
              </label>

              <button type="submit" className="mt-5 w-full rounded-xl bg-ink py-2.5 text-sm font-semibold text-white hover:bg-black">
                Open phone
              </button>
            </form>
          ) : (
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">Session</p>
                  <p className="mt-1 font-mono text-sm">{sessionId}</p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${lineState === 'open' ? 'bg-emerald-50 text-emerald-700' : lineState === 'closed' ? 'bg-zinc-100 text-zinc-600' : 'bg-zinc-100 text-zinc-600'}`}>
                  {lineState === 'open' ? 'Waiting for reply' : lineState === 'closed' ? 'Ended' : 'Ready'}
                </span>
              </div>
              <dl className="mt-5 space-y-3 text-sm">
                <div>
                  <dt className="text-zinc-400">Phone number</dt>
                  <dd className="font-medium">{phoneNumber}</dd>
                </div>
                <div>
                  <dt className="text-zinc-400">Service code</dt>
                  <dd className="font-mono font-medium">{serviceCode}</dd>
                </div>
                <div>
                  <dt className="text-zinc-400">API</dt>
                  <dd className="truncate font-medium">{hostLabel}</dd>
                </div>
              </dl>
              <div className="mt-5">
                <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">This call</p>
                {sessionHistory.length === 0 ? (
                  <p className="mt-2 text-sm text-zinc-500">Nothing sent yet.</p>
                ) : (
                  <ol className="mt-2 space-y-1 font-mono text-sm">
                    {sessionHistory.map((turn, index) => (
                      <li key={`${turn}-${index}`} className="truncate">{turn}</li>
                    ))}
                  </ol>
                )}
              </div>
              <div className="mt-6 flex gap-4 text-sm">
                <button onClick={() => setIsConfigured(false)} className="font-medium text-zinc-600 hover:text-ink">
                  Edit setup
                </button>
                <button onClick={handleReset} className="font-medium text-zinc-600 hover:text-ink">
                  New session
                </button>
              </div>
            </div>
          )}
        </section>

        <div className={isConfigured ? '' : 'pointer-events-none opacity-60'}>
          <PhoneShell>
            <div className="relative flex min-h-[560px] flex-col">
              <div className="flex h-[148px] items-center justify-center px-6" aria-live="polite">
                <p className="break-all text-center font-mono text-3xl tracking-wide">
                  {dialInput || <span className="text-xl text-zinc-300">Enter a code</span>}
                </p>
              </div>

              <div className="grid grid-cols-3 justify-items-center gap-y-3 px-6" role="group" aria-label="Keypad">
                {KEYS.map(([key, hint]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => pressKey(key)}
                    disabled={!isConfigured || isLoading || Boolean(notice)}
                    aria-label={`Key ${key}`}
                    className={`flex h-16 w-16 flex-col items-center justify-center rounded-full disabled:opacity-100 ${pressedKey === key ? 'bg-zinc-200' : 'bg-[#f2f2f7] hover:bg-[#e9e9ee]'}`}
                  >
                    <span className="text-[26px] leading-none">{key}</span>
                    <span className="mt-0.5 h-3 text-[9px] font-medium tracking-[0.16em] text-zinc-400">{hint}</span>
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-3 items-center px-6 pb-3">
                <span />
                <button
                  type="button"
                  onClick={handleDial}
                  disabled={!isConfigured || !dialInput || isLoading || Boolean(notice)}
                  className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-500 text-sm font-semibold text-white disabled:bg-emerald-200"
                  aria-label="Send"
                >
                  Send
                </button>
                <button
                  type="button"
                  onClick={() => setDialInput((current) => current.slice(0, -1))}
                  disabled={!dialInput || Boolean(notice)}
                  className="justify-self-center text-sm font-medium text-zinc-400 disabled:opacity-0"
                  aria-label="Delete"
                >
                  Delete
                </button>
              </div>

              {(notice || isLoading) && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/45 px-5" role="dialog" aria-modal="true" aria-labelledby="ussd-message">
                  <div className="w-full rounded-2xl bg-white p-4 shadow-xl">
                    {isLoading ? (
                      <p className="py-6 text-center text-sm text-zinc-500">Contacting API…</p>
                    ) : (
                      <>
                        <p id="ussd-message" className="max-h-52 overflow-y-auto whitespace-pre-wrap text-[15px] leading-6">
                          {notice}
                        </p>
                        {lineState === 'open' ? (
                          <>
                            <input
                              value={reply}
                              onChange={(event) => setReply(event.target.value)}
                              onKeyDown={(event) => {
                                if (event.key === 'Enter') handleReply();
                              }}
                              autoFocus
                              placeholder="Your reply"
                              aria-label="Your reply"
                              className="mt-3 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-ink"
                            />
                            <div className="mt-3 grid grid-cols-2 gap-2">
                              <button type="button" onClick={handleReset} className="rounded-lg py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={handleReply}
                                disabled={!reply}
                                className="rounded-lg bg-emerald-500 py-2 text-sm font-semibold text-white disabled:bg-emerald-200"
                              >
                                Send
                              </button>
                            </div>
                          </>
                        ) : (
                          <button type="button" onClick={handleReset} className="mt-4 w-full rounded-lg bg-ink py-2.5 text-sm font-semibold text-white">
                            OK
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </PhoneShell>
          {!isConfigured && (
            <p className="mt-4 text-center text-sm text-zinc-500">The phone unlocks after you start a session.</p>
          )}
        </div>
      </main>
    </>
  );
};

export default USSDEmulator;
