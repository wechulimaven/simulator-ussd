import { useState } from 'react';
import PageMeta from '../components/PageMeta';
import AppHeader from '../components/AppHeader';
import { brand } from '../brand';

const DocumentationPage = ({ navigateTo }) => {
    const [activeSection, setActiveSection] = useState('overview');

    // Handle section navigation
    const scrollToSection = (sectionId) => {
        setActiveSection(sectionId);
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <>
            {/* SEO Meta Tags */}
            <PageMeta title={`API reference — ${brand.name}`} />

            <div className="min-h-screen bg-canvas">
                <AppHeader navigateTo={navigateTo} current="documentation" />

                <div className="flex container mx-auto px-4 pt-6 pb-12">
                    {/* Sidebar navigation */}
                    <div className="hidden md:block w-64 pr-8">
                        <div className="sticky top-24">
                            <h3 className="mb-3 text-sm font-semibold text-zinc-400">On this page</h3>
                            <nav className="space-y-1">
                                {[
                                    { id: 'overview', label: 'Overview' },
                                    { id: 'request-format', label: 'Request' },
                                    { id: 'response-format', label: 'Response' },
                                    { id: 'example-flow', label: 'Flask example' },
                                    { id: 'implementation', label: 'A full turn' },
                                    { id: 'error-handling', label: 'Errors' }
                                ].map(section => (
                                    <button
                                        key={section.id}
                                        onClick={() => scrollToSection(section.id)}
                                        className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${activeSection === section.id
                                            ? 'bg-white font-medium text-ink shadow-sm'
                                            : 'text-zinc-500 hover:text-ink'
                                            }`}
                                    >
                                        {section.label}
                                    </button>
                                ))}
                            </nav>
                        </div>
                    </div>

                    {/* Main content */}
                    <div className="flex-1 max-w-3xl mx-auto">
                        <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
                            <h1 className="mb-8 border-b border-line pb-4 text-3xl font-semibold tracking-tight">API reference</h1>

                            <div className="space-y-12">
                                <section id="overview" className="scroll-mt-24 animate-fadeIn">
                                    <h2 className="text-2xl font-semibold mb-4 text-gray-800">Overview</h2>
                                    <p className="text-gray-600 leading-relaxed">
                                        Fathom posts each turn to the endpoint you configure. This page is the contract your service should meet.
                                    </p>
                                    <div className="mt-6 rounded-xl bg-canvas p-4 text-sm text-zinc-700">
                                        <p>
                                            Use these field names as they are. Fathom does not rename them.
                                        </p>
                                    </div>
                                </section>

                                <section id="request-format">
                                    <h2 className="text-xl font-semibold mb-3 border-b pb-2">Request Format</h2>
                                    <p className="mb-2">The first POST, sent when the session starts, has this JSON body:</p>
                                    <div className="codeblock">
                                        {`{
  "phone_number": "254712345678",
  "service_code": "*123#"
}`}
                                    </div>
                                    <p className="mb-2 mt-4">Each later reply is a POST with this JSON body:</p>
                                    <div className="codeblock">
                                        {`{
  "input": "1",
  "sessionId": "fth-abc123"
}`}
                                    </div>

                                    <div className="mt-4">
                                        <h3 className="font-semibold">Notes:</h3>
                                        <ul className="list-disc pl-5 mt-2 space-y-1">
                                            <li>The opening request sends only <code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">phone_number</code> and <code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">service_code</code></li>
                                            <li>The <code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">sessionId</code> remains consistent throughout the replies in a single USSD session</li>
                                            <li>A new <code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">sessionId</code> is generated when a session ends or is canceled</li>
                                            <li>For replies, <code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">input</code> contains the user's response to the previous prompt</li>
                                        </ul>
                                    </div>
                                </section>

                                <section id="response-format">
                                    <h2 className="text-xl font-semibold mb-3 border-b pb-2">Response Format</h2>
                                    <p className="mb-2">Your API should respond with the following:</p>

                                    <p className="mb-2">Respond with <code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">text/plain</code>. The first word is <code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">CON</code> or <code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">END</code>. Everything after it is shown on the phone.</p>
                                    <div className="codeblock">
                                        {`CON Welcome to USSD Service
1. Check Balance
2. Transfer Money
3. Buy Airtime`}
                                    </div>

                                    <div className="mt-4">
                                        <h3 className="font-semibold">Notes:</h3>
                                        <ul className="list-disc pl-5 mt-2 space-y-1">
                                            <li><code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">CON</code> keeps the session open and asks for a reply</li>
                                            <li><code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">END</code> shows the message and closes the session</li>
                                            <li>The keyword is not shown on the phone</li>
                                            <li>A body that does not start with either keyword is treated as <code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">END</code></li>
                                            <li>Real line breaks, or the two characters <code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">\n</code>, start a new line on the screen</li>
                                        </ul>
                                    </div>
                                </section>

                                <section id="example-flow">
                                    <h2 className="text-xl font-semibold mb-3 border-b border-line pb-2">Flask example</h2>
                                    <p className="mb-2">A minimal service. The opening request returns a menu. Choosing 1 ends the session.</p>
                                    <div className="codeblock">
                                        {`from flask import Flask, request

app = Flask(__name__)

@app.after_request
def allow_tester(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
    return response

@app.route("/ussd", methods=["POST", "OPTIONS"])
def ussd():
    if request.method == "OPTIONS":
        return "", 204

    data = request.get_json(force=True)
    text = data.get("input", "")
    phone = data.get("phone_number", "")
    code = data.get("service_code", "")

    if text == "1":
        body = "END Your current balance is $100.00"
    elif phone and code:
        body = """CON Welcome
1. Check Balance
2. Exit"""
    else:
        body = "END Unknown request"

    return body, 200, {"Content-Type": "text/plain"}

if __name__ == "__main__":
    app.run(port=5000)`}
                                    </div>
                                    <p className="mt-4 text-sm text-zinc-600">Point the tester at <code className="rounded bg-zinc-100 px-1 py-0.5 text-[0.92em]">http://127.0.0.1:5000/ussd</code>.</p>
                                </section>

                                <section id="implementation">
                                    <h2 className="text-xl font-semibold mb-3 border-b border-line pb-2">A full turn</h2>

                                    <div className="border-l-4 border-zinc-300 pl-4 mb-4">
                                        <p className="font-semibold">Initial request:</p>
                                        <div className="codeblock mt-2">
                                            {`POST /your-api-endpoint
{
  "phone_number": "254712345678",
  "service_code": "*123#"
}`}
                                        </div>
                                    </div>

                                    <div className="border-l-4 border-green-500 pl-4 mb-4">
                                        <p className="font-semibold">Response (Menu options):</p>
                                        <div className="codeblock mt-2">
                                            {`HTTP/1.1 200 OK
Content-Type: text/plain

CON Welcome to USSD Service
1. Check Balance
2. Transfer Money
3. Buy Airtime`}
                                        </div>
                                    </div>

                                    <div className="border-l-4 border-zinc-300 pl-4 mb-4">
                                        <p className="font-semibold">Next Request (User selects option 1):</p>
                                        <div className="codeblock mt-2">
                                            {`POST /your-api-endpoint
{
  "input": "1",
  "sessionId": "fth-abc123"
}`}
                                        </div>
                                    </div>

                                    <div className="border-l-4 border-green-500 pl-4">
                                        <p className="font-semibold">Final Response (Session ending):</p>
                                        <div className="codeblock mt-2">
                                            {`HTTP/1.1 200 OK
Content-Type: text/plain

END Your current balance is $100.00`}
                                        </div>
                                    </div>
                                </section>

                                <section id="error-handling" className="scroll-mt-24 animate-fadeIn">
                                    <h2 className="text-2xl font-semibold mb-4 text-gray-800">Error Handling</h2>
                                    <p className="text-gray-600 leading-relaxed mb-4">
                                        When a request fails, the handset shows the reason and closes the line.
                                    </p>

                                    <h3 className="text-xl font-semibold mb-3 text-gray-800">Common Errors</h3>

                                    <div className="space-y-4">
                                        <div className="p-4 bg-gray-50 rounded-lg border-l-4 border-red-500">
                                            <h4 className="font-semibold text-gray-800 mb-2">CORS Errors</h4>
                                            <p className="text-gray-600">
                                                These appear when the API does not allow the host where Fathom is running.
                                            </p>
                                            <pre className="codeblock mt-2">
                                                Access to fetch at 'https://api.example.com/session' from origin 'https://your-host' has been blocked by CORS policy
                                            </pre>

                                            <h5 className="font-semibold mt-4 mb-2">Solutions:</h5>
                                            <ol className="list-decimal list-inside space-y-2 text-gray-600">
                                                <li>
                                                    <span className="font-medium">Enable CORS on your server:</span> Configure your API to include these headers:
                                                    <pre className="codeblock mt-1">
                                                        Access-Control-Allow-Origin: *  // Or your specific domain
                                                        Access-Control-Allow-Methods: POST, OPTIONS
                                                        Access-Control-Allow-Headers: Content-Type
                                                    </pre>
                                                </li>
                                                <li>
                                                    <span className="font-medium">Use the built-in proxy:</span> On the setup screen, turn on the CORS proxy.
                                                </li>
                                                <li>
                                                    <span className="font-medium">Manually use a CORS proxy in your API URL:</span>
                                                    <pre className="codeblock mt-1">
                                                        https://corsproxy.io/?url=https://your-api.com/ussd
                                                    </pre>
                                                </li>
                                                <li>
                                                    <span className="font-medium">Run Fathom on the same machine as the API:</span> A local origin is easier to allow.
                                                </li>
                                            </ol>
                                        </div>

                                        <div className="p-4 bg-gray-50 rounded-lg border-l-4 border-yellow-500">
                                            <h4 className="font-semibold text-gray-800 mb-2">Timeout Errors</h4>
                                            <p className="text-gray-600">
                                                If your API doesn't respond within 15 seconds, the request will time out. Ensure your API responds promptly to USSD requests.
                                            </p>
                                        </div>

                                        <div className="p-4 bg-gray-50 rounded-lg border-l-4 border-zinc-300">
                                            <h4 className="font-semibold text-gray-800 mb-2">Network Errors</h4>
                                            <p className="text-gray-600">
                                                These can occur if your API URL is incorrect or the server is down. Double-check your API URL and ensure your server is running.
                                            </p>
                                        </div>
                                    </div>
                                </section>

                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <footer className="border-t border-line">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 text-sm text-zinc-500">
                        <p>{brand.name}</p>
                        <button onClick={() => navigateTo('emulator')} className="font-medium text-ink">Start testing</button>
                    </div>
                </footer>
            </div>
        </>
    );
};

export default DocumentationPage;
