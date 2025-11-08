import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";

const navLinks = [
  { label: "Product", href: "#product" },
  { label: "Platform", href: "#platform" },
  { label: "Roadmap", href: "#roadmap" },
  { label: "Pricing", href: "#pricing" },
];

const metrics = [
  {
    label: "Calls captured",
    value: "98%",
    detail: "Average answer rate with full automation",
  },
  {
    label: "Booked jobs",
    value: "65%",
    detail: "Conversion from first-time callers",
  },
  {
    label: "Revenue lift",
    value: "$5.2k",
    detail: "Average monthly uplift for Perth betas",
  },
];

const featureTiles = [
  {
    title: "Perth-native voice intelligence",
    description:
      "Understands 300+ suburbs, local slang and license requirements for sparkies, plumbers, HVAC and pool techs.",
    icon: Sparkles,
    tag: "Local context",
  },
  {
    title: "Smart call triage",
    description:
      "Distinguishes emergencies, warranty jobs and quotes&mdash;escalating to the owner only when it matters.",
    icon: PhoneCall,
    tag: "Always-on",
  },
  {
    title: "Instant scheduling",
    description:
      "Books into two-hour windows, checks travel time and prevents double bookings in real time.",
    icon: CalendarClock,
    tag: "Scheduling",
  },
  {
    title: "Dynamic pricing",
    description:
      "Applies zone-based rates, after-hours premiums and emergency multipliers with full transparency.",
    icon: BarChart3,
    tag: "Revenue",
  },
  {
    title: "Customer follow-through",
    description:
      "Automated SMS confirmations, reminders and reschedule flows in clean Australian templates.",
    icon: MessageCircle,
    tag: "Comms",
  },
  {
    title: "Owner control",
    description:
      "Escalation rules, blocked callers, custom phrases and compliance settings in one dashboard.",
    icon: ShieldCheck,
    tag: "Control",
  },
];

const workflow = [
  {
    step: "Answer & qualify",
    detail:
      "VoiceRoo answers in 2.2s, greets in a natural Aussie tone and captures the reason for calling.",
  },
  {
    step: "Local intelligence",
    detail:
      "Confirms suburb, travel time and serviceability against your live roster and pricing zones.",
  },
  {
    step: "Secure the booking",
    detail:
      "Offers the next best slot, locks it into the calendar and records full call context.",
  },
  {
    step: "Keep customers warm",
    detail:
      "Sends branded confirmations, reminders and feedback prompts&mdash;fully automated.",
  },
];

const roadmap = [
  {
    quarter: "Week 4",
    focus: "Emergency mastery",
    detail:
      "Deeper escalation logic, weather triggers and live ETA adjustments for peak-season surges.",
  },
  {
    quarter: "Week 6",
    focus: "Dashboard launch",
    detail:
      "Real-time call console, booking calendar sync and revenue intelligence for every trade.",
  },
  {
    quarter: "Week 8",
    focus: "Premier integrations",
    detail:
      "ServiceM8 + Simpro pipelines, photo-based quoting and voice cloning for owner follow-ups.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-6 z-40 mx-auto w-[min(100%,1120px)] rounded-full border border-white/10 bg-white/[0.03] px-6 py-4 shadow-[0_18px_80px_rgba(8,22,48,0.45)] backdrop-blur-xl">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm font-medium text-slate-200">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-500/20 text-sky-300">
              <PhoneCall size={18} strokeWidth={1.75} />
            </div>
            <span className="tracking-[0.18em] text-xs uppercase text-slate-400">
              VoiceRoo beta
            </span>
          </div>
          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="#demo"
              className="hidden text-sm font-medium text-slate-300 transition-colors hover:text-white sm:block"
            >
              View demo deck
            </Link>
            <Link
              href="#pricing"
              className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_20px_45px_rgba(37,99,235,0.35)] transition-all hover:-translate-y-0.5 hover:shadow-[0_25px_60px_rgba(37,99,235,0.45)]"
            >
              Join the beta
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </header>

      <main className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col gap-24 px-6 pb-28 pt-16 sm:px-8 lg:px-12">
        <section className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
          <div className="space-y-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.28em] text-slate-300">
              Perth trades only
            </div>
            <div className="space-y-6">
              <h1 className="text-4xl font-semibold leading-tight text-slate-50 sm:text-5xl lg:text-6xl">
                Never miss another high-value job call in Perth.
              </h1>
              <p className="text-lg text-slate-300 sm:text-xl">
                VoiceRoo blends human-quality Australian voice AI, suburb-level knowledge and dynamic pricing to convert missed calls into booked revenue for electricians, plumbers, HVAC and pool services.
              </p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="#pricing"
                className="group flex w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-sky-400 to-indigo-500 px-6 py-3 text-base font-semibold text-white shadow-[0_20px_45px_rgba(37,99,235,0.35)] transition-all hover:-translate-y-0.5 hover:shadow-[0_25px_60px_rgba(37,99,235,0.45)] sm:w-auto"
              >
                Book a discovery call
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="#platform"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-base font-medium text-slate-200 transition hover:border-white/25 hover:text-white sm:w-auto"
              >
                Explore the platform
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-3">
              {metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 shadow-[0_20px_45px_rgba(15,23,42,0.45)]"
                >
                  <div className="text-3xl font-semibold text-white sm:text-4xl">
                    {metric.value}
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-400">
                    {metric.label}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">{metric.detail}</p>
                </div>
              ))}
            </div>
          </div>
          <aside className="relative rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-[0_30px_70px_rgba(15,23,42,0.55)] backdrop-blur-xl">
            <div className="absolute inset-0 rounded-3xl border border-sky-400/30" />
            <div className="relative space-y-5">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.35em] text-slate-500">
                <span>Live call</span>
                <span>2:17 pm</span>
              </div>
              <div className="rounded-2xl bg-slate-900/80 p-4">
                <p className="text-sm text-slate-300">
                  &ldquo;G&apos;day, this is Sam from VoiceRoo on behalf of Perth Metro Electrics. I can see you&apos;re in Como&mdash;would you like the last emergency slot at 3:30pm?&rdquo;
                </p>
              </div>
              <div className="grid gap-4 rounded-2xl bg-slate-900/70 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Service type</span>
                  <span className="font-medium text-white">Switchboard fault</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Pricing</span>
                  <span className="font-medium text-sky-300">$420 + call-out</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Travel time</span>
                  <span className="font-medium text-white">17 minutes</span>
                </div>
              </div>
              <div className="rounded-2xl border border-sky-300/30 bg-sky-500/10 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-sky-200">
                  Booking confirmed
                </p>
                <p className="mt-3 text-sm text-slate-50">
                  SMS sent to customer with ETA, licence number and after-hours rates.
                </p>
              </div>
            </div>
          </aside>
        </section>

        <section id="product" className="space-y-8">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                Built for field teams
              </p>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">
                The call handling stack that feels like your best dispatcher.
              </h2>
            </div>
            <div className="hidden text-sm text-slate-400 lg:block">
              Fully managed voice assistant, optimised weekly with Perth market data.
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {featureTiles.map((feature) => (
              <div
                key={feature.title}
                className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-[0_25px_60px_rgba(7,19,46,0.5)] transition hover:border-sky-400/30 hover:bg-white/[0.07]"
              >
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-sky-200">
                  {feature.tag}
                </div>
                <feature.icon className="mb-4 h-10 w-10 text-sky-300" strokeWidth={1.6} />
                <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
                <p className="mt-3 text-sm text-slate-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="platform"
          className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.03] p-10 shadow-[0_35px_90px_rgba(8,22,48,0.55)]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.12),transparent_60%)]" />
          <div className="relative grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-slate-200">
                Ops cockpit
              </div>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">
                Command centre for every call, booking and customer experience.
              </h2>
              <p className="text-base text-slate-300">
                Monitor live calls, review transcripts, adjust pricing or routes and push updates to the assistant instantly. Designed for mobiles on-site and widescreen in the office.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-4">
                  <h3 className="text-sm font-semibold text-white">Live radar</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Real-time queue, escalation triggers and emergency statuses with instant tap-to-call.
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-4">
                  <h3 className="text-sm font-semibold text-white">Smart ledger</h3>
                  <p className="mt-2 text-sm text-slate-400">
                    Revenue attribution, missed opportunity breakdowns and seasonality insights per suburb.
                  </p>
                </div>
              </div>
            </div>
            <div className="relative rounded-[28px] border border-slate-700/50 bg-slate-900/70 p-6 shadow-[0_45px_90px_rgba(7,19,46,0.6)]">
              <div className="mb-6 flex items-center justify-between text-xs uppercase tracking-[0.3em] text-slate-500">
                <span>Today</span>
                <span>Perth Metro Electrics</span>
              </div>
              <div className="space-y-4">
                {workflow.map((item, index) => (
                  <div key={item.step} className="group flex items-start gap-4 rounded-2xl border border-white/5 bg-white/[0.04] p-4 transition hover:border-sky-400/30 hover:bg-white/[0.06]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-400/10 text-sm font-semibold text-sky-200">
                      {String(index + 1).padStart(2, "0")}
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-white">{item.step}</h3>
                      <p className="text-xs text-slate-400">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="roadmap" className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
              10-week MVP plan
            </div>
            <h2 className="text-3xl font-semibold text-white sm:text-4xl">
              From first call to market launch in record time.
            </h2>
            <p className="text-sm text-slate-400">
              Structured pathways to production, aligned to Perth trade seasonality and compliance windows.
            </p>
            <Link
              href="#pricing"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-sky-300 transition hover:text-sky-200"
            >
              View detailed rollout
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="space-y-5">
            {roadmap.map((phase) => (
              <div
                key={phase.quarter}
                className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-[0_30px_70px_rgba(7,19,46,0.5)]"
              >
                <div className="mb-4 flex items-center justify-between text-xs uppercase tracking-[0.3em] text-slate-400">
                  <span>{phase.quarter}</span>
                  <span className="text-slate-500">Focus</span>
                </div>
                <h3 className="text-xl font-semibold text-white">{phase.focus}</h3>
                <p className="mt-3 text-sm text-slate-400">{phase.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="pricing"
          className="rounded-[32px] border border-sky-400/30 bg-gradient-to-br from-sky-500/15 via-indigo-500/10 to-transparent p-10 shadow-[0_40px_120px_rgba(37,99,235,0.35)]"
        >
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
            <div className="space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-200">
                Pricing designed for small crews
              </p>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">
                Starter to enterprise tiers that scale with every van you add.
              </h2>
              <p className="text-base text-slate-200">
                Plans begin at $495/month with transparent usage, Australian support and guaranteed ROI&mdash;or we work for free.
              </p>
              <div className="flex flex-col gap-4 text-sm text-slate-200 sm:flex-row">
                <div className="flex-1 rounded-2xl border border-white/15 bg-white/10 p-4">
                  <p className="font-semibold text-white">Starter &middot; $495/m</p>
                  <p className="mt-2 text-slate-100">300 calls, business hours, booking automations.</p>
                </div>
                <div className="flex-1 rounded-2xl border border-sky-300/40 bg-sky-500/15 p-4">
                  <p className="font-semibold text-white">Professional &middot; $795/m</p>
                  <p className="mt-2 text-slate-100">750 calls, 24/7 handling, analytics, priority support.</p>
                </div>
                <div className="flex-1 rounded-2xl border border-white/15 bg-white/10 p-4">
                  <p className="font-semibold text-white">Enterprise &middot; $1,295/m</p>
                  <p className="mt-2 text-slate-100">Unlimited calls, voice cloning, custom integrations.</p>
                </div>
              </div>
            </div>
            <div className="space-y-5 rounded-3xl border border-white/10 bg-white/[0.08] p-6 shadow-[0_35px_80px_rgba(8,22,48,0.5)]">
              <div className="flex items-start gap-4">
                <div className="rounded-2xl border border-sky-300/40 bg-sky-500/15 p-3">
                  <Workflow className="h-6 w-6 text-sky-200" strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">Beta access perks</h3>
                  <p className="mt-2 text-sm text-slate-200">
                    Lock founding customer rates, influence the product roadmap and receive white-glove onboarding for your crew.
                  </p>
                </div>
              </div>
              <div className="grid gap-3 text-sm text-slate-200">
                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <span>Go-live in 10 weeks</span>
                  <span className="text-sky-200">Guaranteed</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <span>Per-call cost</span>
                  <span className="text-sky-200">From $0.06</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <span>Support</span>
                  <span className="text-sky-200">Local WA team</span>
                </div>
              </div>
              <Link
                href="mailto:hello@voiceroo.au"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-100"
              >
                Secure your beta spot
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-white/[0.02] py-10">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-slate-300">&copy; {new Date().getFullYear()} VoiceRoo. Crafted in Perth.</p>
          <div className="flex items-center gap-6">
            <Link href="#">Privacy</Link>
            <Link href="#">Terms</Link>
            <Link href="mailto:hello@voiceroo.au">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}





