import PageMeta from '../components/PageMeta';
import AppHeader from '../components/AppHeader';
import PhoneShell from '../components/PhoneShell';
import { brand } from '../brand';

const features = [
  {
    title: 'Dial it like a phone',
    body: 'Use a keypad for the short code, then answer each menu in the same dialog a subscriber sees.',
  },
  {
    title: 'One stable session',
    body: 'Every request is a form post with the session id, service code, and phone number. text starts empty, then collects each reply.',
  },
  {
    title: 'Continue or finish',
    body: 'Start the reply with CON to keep the menu open, or END to show the final message and close the session.',
  },
];

const steps = [
  ['Add your API', 'Paste the endpoint, a phone number, and a service code such as *123#.'],
  ['Start the call', 'The first POST sends sessionId, serviceCode, phoneNumber, and an empty text.'],
  ['Answer the menu', 'Reply to each prompt until your service closes the session.'],
  ['Check the history', 'The inputs for this call stay listed beside the phone.'],
];

const previewKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

const HomePage = ({ navigateTo }) => (
  <>
    <PageMeta title={`${brand.name} — USSD tester`} />
    <AppHeader navigateTo={navigateTo} current="home" />

    <main>
      <section className="mx-auto flex max-w-5xl flex-col items-center gap-12 px-5 py-16 lg:flex-row lg:items-center lg:justify-between lg:py-20">
        <div>
          <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-ink sm:text-5xl sm:leading-[1.1]">
            Test USSD menus without a phone.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-zinc-600">
            {brand.description} Dial a code, walk the menus, and see exactly what your API returns.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => navigateTo('emulator')}
              className="rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white hover:bg-black"
            >
              Start testing
            </button>
            <button
              onClick={() => navigateTo('documentation')}
              className="rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold hover:bg-zinc-50"
            >
              API reference
            </button>
          </div>
        </div>

        <PhoneShell>
          <div className="flex h-[250px] items-center justify-center px-6">
            <p className="font-mono text-3xl tracking-wide">*123#</p>
          </div>
          <div className="grid grid-cols-3 justify-items-center gap-y-3 px-6 pb-4">
            {previewKeys.map((key) => (
              <div key={key} className="grid h-14 w-14 place-items-center rounded-full bg-[#f2f2f7] text-xl">
                {key}
              </div>
            ))}
          </div>
          <div className="flex justify-center pb-4">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-emerald-500 text-sm font-semibold text-white">
              Send
            </div>
          </div>
        </PhoneShell>
      </section>

      <section className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-px bg-line sm:grid-cols-3">
          {features.map((feature) => (
            <article key={feature.title} className="bg-white px-6 py-10">
              <h2 className="text-lg font-semibold">{feature.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{feature.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-2xl font-semibold tracking-tight">How a test runs</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, body], index) => (
            <li key={title} className="rounded-2xl border border-line bg-white p-5">
              <p className="text-sm font-semibold text-zinc-400">0{index + 1}</p>
              <h3 className="mt-2 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{body}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>

    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 text-sm text-zinc-500">
        <p>{brand.name}</p>
        <p>© {new Date().getFullYear()}</p>
      </div>
    </footer>
  </>
);

export default HomePage;
