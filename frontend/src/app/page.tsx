import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileText,
  Link2,
  MousePointerClick,
  PenLine,
  Rocket,
  Sparkles,
  UploadCloud,
  Wand2,
} from 'lucide-react';

import { buttonVariants } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { cn } from '@/lib/utils';

const FOCUS =
  'rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#templates', label: 'Templates' },
  { href: '#faq', label: 'FAQ' },
];

const TRUST_SIGNALS = [
  { icon: MousePointerClick, label: 'No-code visual editor' },
  { icon: Link2, label: 'Your own custom URL' },
  { icon: BarChart3, label: 'Built-in view analytics' },
  { icon: Wand2, label: 'AI writing copilot' },
];

const STEPS = [
  {
    icon: UploadCloud,
    title: 'Upload your PDF',
    description:
      'Drop in the resume you already have. AI reads it and pulls out your experience, education, skills and projects.',
  },
  {
    icon: PenLine,
    title: 'Review and edit',
    description:
      'Check every extracted field in the visual editor, fix anything it missed and polish wording with the AI copilot.',
  },
  {
    icon: Rocket,
    title: 'Publish',
    description:
      'Pick a template, choose your link and go live. Your portfolio stays private until you decide to publish it.',
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI resume extraction',
    description:
      'Turns a PDF resume into structured sections: contact details, roles, achievements, education, projects and certifications.',
  },
  {
    icon: FileText,
    title: '3 portfolio templates',
    description:
      'Minimal, Professional and Modern Developer layouts. Switch between them at any time without losing your content.',
  },
  {
    icon: MousePointerClick,
    title: 'Visual editor',
    description:
      'Edit text, reorder and hide sections, and see every change in a live preview before it goes public.',
  },
  {
    icon: Wand2,
    title: 'AI writing copilot',
    description:
      'Rewrite a summary or tighten a bullet point. The copilot works only from facts already in your resume.',
  },
  {
    icon: BarChart3,
    title: 'Portfolio analytics',
    description:
      'See how many people view your portfolio over time, right from your dashboard.',
  },
  {
    icon: Link2,
    title: 'Shareable link',
    description:
      'Every published portfolio gets a clean /p/your-name link to put on your resume, LinkedIn or email signature.',
  },
];

const TEMPLATES = [
  {
    name: 'Minimal',
    description: 'Clean typography and plenty of white space. Lets your work speak for itself.',
    preview: (
      <div className="h-full bg-white p-4 flex flex-col gap-2">
        <div className="h-3 w-24 rounded bg-[#172033]" />
        <div className="h-2 w-32 rounded bg-[#D0D5DD]" />
        <div className="mt-3 space-y-1.5">
          <div className="h-1.5 w-full rounded bg-[#EAECF0]" />
          <div className="h-1.5 w-5/6 rounded bg-[#EAECF0]" />
          <div className="h-1.5 w-4/6 rounded bg-[#EAECF0]" />
        </div>
        <div className="mt-auto flex gap-1.5">
          <div className="h-4 w-10 rounded-full border border-[#D0D5DD]" />
          <div className="h-4 w-12 rounded-full border border-[#D0D5DD]" />
          <div className="h-4 w-8 rounded-full border border-[#D0D5DD]" />
        </div>
      </div>
    ),
  },
  {
    name: 'Professional',
    description: 'A structured layout with a timeline, suited to experienced candidates.',
    preview: (
      <div className="h-full bg-[#F8FAFC] flex">
        <div className="w-1/3 bg-[#1E293B] p-3 flex flex-col gap-2">
          <div className="h-6 w-6 rounded-full bg-[#64748B]" />
          <div className="h-2 w-full rounded bg-[#94A3B8]" />
          <div className="h-1.5 w-3/4 rounded bg-[#475569]" />
          <div className="h-1.5 w-2/3 rounded bg-[#475569]" />
        </div>
        <div className="flex-1 p-3 space-y-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-2">
              <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-[#4F46E5]" />
              <div className="flex-1 space-y-1">
                <div className="h-1.5 w-3/4 rounded bg-[#CBD5E1]" />
                <div className="h-1.5 w-1/2 rounded bg-[#E2E8F0]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    name: 'Modern Developer',
    description: 'A dark, code-inspired theme with project cards up front, built for engineers.',
    preview: (
      <div className="h-full bg-[#0B1120] p-4 flex flex-col gap-2 font-mono">
        <div className="text-[9px] text-[#34D399]">~/portfolio $ whoami</div>
        <div className="h-2.5 w-24 rounded bg-[#E2E8F0]" />
        <div className="mt-2 grid grid-cols-2 gap-1.5 flex-1">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded border border-[#1E293B] bg-[#111827] p-1.5 space-y-1">
              <div className="h-1.5 w-2/3 rounded bg-[#818CF8]" />
              <div className="h-1 w-full rounded bg-[#334155]" />
            </div>
          ))}
        </div>
      </div>
    ),
  },
];

const FAQS = [
  {
    q: 'Is PortfolioForge AI free to use?',
    a: 'Yes. You can create an account, upload your resume, build a portfolio and publish it without paying.',
  },
  {
    q: 'What kind of resume can I upload?',
    a: 'A text-based PDF works best. Scanned images of a resume cannot be read, so export your resume to PDF from Word, Google Docs or a similar tool first.',
  },
  {
    q: 'What if the AI gets something wrong?',
    a: 'Every extracted field opens in the visual editor, where you can correct, add or remove anything before publishing. The AI only uses information found in your resume.',
  },
  {
    q: 'Who can see my portfolio?',
    a: 'Nobody, until you publish it. Your resume file is stored privately, and a portfolio only appears at its public link after you switch it to published.',
  },
  {
    q: 'Can I change the template later?',
    a: 'Yes. Switch between Minimal, Professional and Modern Developer whenever you like; your content carries over.',
  },
  {
    q: 'Do I need to know how to code?',
    a: 'No. Everything, from editing to publishing, happens in the browser with point-and-click tools.',
  },
];

function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="w-7 h-7 rounded-md bg-[#172033] flex items-center justify-center font-black text-xs text-white"
      >
        P
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-[#172033]">
        PortfolioForge AI
      </span>
    </span>
  );
}

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="max-w-2xl mx-auto text-center mb-12">
      <p className="text-[12px] font-semibold uppercase tracking-wider text-[#4F46E5] mb-2">{eyebrow}</p>
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#172033]">{title}</h2>
      {text && <p className="mt-3 text-[15px] md:text-base text-[#475467] leading-relaxed">{text}</p>}
    </div>
  );
}

function ProductMockup() {
  return (
    <div className="relative max-w-5xl mx-auto" aria-hidden="true">
      <div className="absolute -inset-x-8 -top-8 -bottom-8 rounded-[32px] bg-gradient-to-b from-[#EEF2FF] to-transparent" />
      <div className="relative grid md:grid-cols-[1fr_auto_1.6fr] items-center gap-4 md:gap-6">
        {/* Resume PDF */}
        <div className="rounded-xl border border-[#E7EAF0] bg-white p-5 shadow-[0_8px_24px_rgba(16,24,40,0.06)] text-left">
          <div className="flex items-center gap-2 mb-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-red-50 text-red-600">
              <FileText className="h-4 w-4" />
            </span>
            <span className="text-[12px] font-medium text-[#344054]">resume.pdf</span>
          </div>
          <div className="h-2.5 w-28 rounded bg-[#344054]" />
          <div className="mt-1.5 h-1.5 w-36 rounded bg-[#D0D5DD]" />
          {['Experience', 'Education', 'Skills'].map((label) => (
            <div key={label} className="mt-4">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-[#475467]">{label}</div>
              <div className="mt-1.5 space-y-1">
                <div className="h-1.5 w-full rounded bg-[#EAECF0]" />
                <div className="h-1.5 w-4/5 rounded bg-[#EAECF0]" />
              </div>
            </div>
          ))}
        </div>

        {/* Arrow */}
        <div className="flex md:flex-col items-center justify-center gap-2 text-[#4F46E5]">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4F46E5] text-white shadow-lg shadow-indigo-200">
            <Sparkles className="h-5 w-5" />
          </span>
          <ArrowRight className="h-4 w-4 rotate-90 md:rotate-0" />
        </div>

        {/* Live portfolio */}
        <div className="rounded-xl border border-[#E7EAF0] bg-white shadow-[0_16px_40px_rgba(16,24,40,0.08)] overflow-hidden text-left">
          <div className="px-4 py-2.5 border-b border-[#E7EAF0] bg-[#F7F8FA] flex items-center gap-3">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FDA29B]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FEC84B]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#6CE9A6]" />
            </div>
            <span className="flex-1 truncate rounded-md bg-white border border-[#E7EAF0] px-2.5 py-1 text-[11px] text-[#475467]">
              /p/your-name
            </span>
          </div>
          <div className="p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="h-11 w-11 shrink-0 rounded-full bg-gradient-to-br from-[#6366F1] to-[#A855F7]" />
              <div className="flex-1">
                <div className="h-3 w-32 rounded bg-[#172033]" />
                <div className="mt-1.5 h-2 w-44 max-w-full rounded bg-[#D0D5DD]" />
              </div>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                <CheckCircle2 className="h-3 w-3" /> Published
              </span>
            </div>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'AWS'].map((s) => (
                <span key={s} className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-medium text-[#4338CA]">
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[0, 1].map((i) => (
                <div key={i} className="rounded-lg border border-[#E7EAF0] p-3">
                  <div className="h-16 rounded-md bg-gradient-to-br from-[#F2F4F7] to-[#EAECF0]" />
                  <div className="mt-2 h-2 w-2/3 rounded bg-[#344054]" />
                  <div className="mt-1.5 h-1.5 w-full rounded bg-[#EAECF0]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-[#FBFCFE] text-[#172033] font-sans flex flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg focus:outline-2 focus:outline-[#4F46E5]"
      >
        Skip to content
      </a>

      <header className="border-b border-[#E7EAF0] bg-white/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className={FOCUS} aria-label="PortfolioForge AI home">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-8 text-[14px] font-medium text-[#475467]">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={cn('hover:text-[#172033] transition-colors', FOCUS)}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/login"
              className={cn(
                'text-[14px] font-medium text-[#475467] hover:text-[#172033] transition-colors px-2 sm:px-3 py-2',
                FOCUS
              )}
            >
              Log in
            </Link>
            <Link href="/signup" className={cn(buttonVariants(), 'h-9 px-3 sm:px-4 text-[14px]')}>
              Get started free
            </Link>
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        {/* Hero */}
        <section className="px-4 sm:px-6 pt-16 sm:pt-20 pb-20 overflow-hidden">
          <div className="max-w-[1200px] mx-auto text-center">
            <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF2FF] border border-[#E0E7FF] text-[#4338CA] text-[12px] font-medium mb-6">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              AI resume-to-portfolio builder
            </p>

            <h1 className="text-[36px] leading-[1.1] sm:text-5xl md:text-[60px] font-bold tracking-tight text-[#172033] max-w-4xl mx-auto">
              Turn your resume into a <span className="text-[#4F46E5]">live portfolio</span> in 60 seconds
            </h1>

            <p className="mt-5 text-base md:text-lg text-[#475467] max-w-2xl mx-auto leading-relaxed">
              Upload your PDF resume. AI turns it into a polished personal website you can edit
              visually and share with one link. No code, no design skills needed.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/signup"
                className={cn(buttonVariants(), 'w-full sm:w-auto h-11 px-6 text-[15px]')}
              >
                <UploadCloud aria-hidden="true" />
                Build my portfolio free
              </Link>
              <a
                href="#how-it-works"
                className={cn(buttonVariants({ variant: 'outline' }), 'w-full sm:w-auto h-11 px-6 text-[15px]')}
              >
                See how it works
                <ArrowRight aria-hidden="true" />
              </a>
            </div>

            <div className="mt-16">
              <ProductMockup />
            </div>
          </div>
        </section>

        {/* Trust signals */}
        <section aria-label="Included features" className="border-y border-[#E7EAF0] bg-white px-4 sm:px-6 py-6">
          <ul className="max-w-[1200px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {TRUST_SIGNALS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center justify-center gap-2 text-[13px] sm:text-[14px] font-medium text-[#344054]">
                <Icon className="h-4 w-4 shrink-0 text-[#4F46E5]" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-16 px-4 sm:px-6 py-20 md:py-24">
          <div className="max-w-[1200px] mx-auto">
            <SectionHeading
              eyebrow="How it works"
              title="From PDF to published in three steps"
              text="No templates to wrestle with and no website builder to learn."
            />
            <ol className="grid md:grid-cols-3 gap-6">
              {STEPS.map(({ icon: Icon, title, description }, i) => (
                <li
                  key={title}
                  className="relative rounded-2xl bg-white border border-[#E7EAF0] p-6 shadow-[0_1px_3px_rgba(16,24,40,0.04)]"
                >
                  <div className="flex items-center justify-between mb-5">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-[13px] font-semibold text-[#475467]">Step {i + 1}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#172033] mb-2">{title}</h3>
                  <p className="text-[14px] text-[#475467] leading-relaxed">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-16 border-t border-[#E7EAF0] bg-white px-4 sm:px-6 py-20 md:py-24">
          <div className="max-w-[1200px] mx-auto">
            <SectionHeading
              eyebrow="Features"
              title="Everything you need to stand out"
              text="A complete toolkit for turning a static resume into a portfolio people actually read."
            />
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <li
                  key={title}
                  className="rounded-2xl bg-[#FBFCFE] border border-[#E7EAF0] p-6 transition-shadow hover:shadow-[0_8px_24px_rgba(16,24,40,0.06)]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2FF] border border-[#E0E7FF] text-[#4F46E5] mb-4">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-[16px] font-semibold text-[#172033] mb-1.5">{title}</h3>
                  <p className="text-[14px] text-[#475467] leading-relaxed">{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Templates */}
        <section id="templates" className="scroll-mt-16 border-t border-[#E7EAF0] px-4 sm:px-6 py-20 md:py-24">
          <div className="max-w-[1200px] mx-auto">
            <SectionHeading
              eyebrow="Templates"
              title="Three designs, one click apart"
              text="Your content stays the same. Pick the look that fits the job you want."
            />
            <ul className="grid md:grid-cols-3 gap-6">
              {TEMPLATES.map((template) => (
                <li key={template.name} className="rounded-2xl border border-[#E7EAF0] bg-white overflow-hidden shadow-[0_1px_3px_rgba(16,24,40,0.04)]">
                  <div className="aspect-[4/3] border-b border-[#E7EAF0] p-4 bg-[#F2F4F7]" aria-hidden="true">
                    <div className="h-full overflow-hidden rounded-lg shadow-[0_4px_12px_rgba(16,24,40,0.08)]">
                      {template.preview}
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-[16px] font-semibold text-[#172033]">{template.name}</h3>
                    <p className="mt-1 text-[14px] text-[#475467] leading-relaxed">{template.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-16 border-t border-[#E7EAF0] bg-white px-4 sm:px-6 py-20 md:py-24">
          <div className="max-w-3xl mx-auto">
            <SectionHeading eyebrow="FAQ" title="Questions, answered" />
            <Accordion className="rounded-2xl border border-[#E7EAF0] bg-[#FBFCFE] px-5 sm:px-6">
              {FAQS.map((item) => (
                <AccordionItem key={item.q} value={item.q} className="border-[#E7EAF0]">
                  <AccordionTrigger className="py-4 text-[15px] font-semibold text-[#172033] hover:no-underline">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-[14px] text-[#475467] leading-relaxed">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-4 sm:px-6 py-20">
          <div className="max-w-[1200px] mx-auto rounded-3xl bg-[#172033] px-6 py-14 sm:px-12 text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white">
              Your next opportunity starts with a link
            </h2>
            <p className="mt-3 text-base text-[#D0D5DD] max-w-xl mx-auto">
              Upload your resume and have a portfolio ready to share in about a minute.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/signup"
                className={cn(
                  buttonVariants(),
                  'w-full sm:w-auto h-11 px-6 text-[15px] focus-visible:ring-white/70'
                )}
              >
                Get started free
                <ArrowRight aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className={cn(
                  'inline-flex w-full sm:w-auto h-11 items-center justify-center rounded-lg border border-white/25 px-6 text-[15px] font-medium text-white hover:bg-white/10 transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
                )}
              >
                Log in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E7EAF0] bg-white px-4 sm:px-6 py-10 text-[14px] text-[#475467]">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div className="max-w-xs">
            <Link href="/" className={cn('inline-block', FOCUS)} aria-label="PortfolioForge AI home">
              <Logo />
            </Link>
            <p className="mt-3 leading-relaxed">Turn your resume into a live portfolio, no code required.</p>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-[13px] font-semibold text-[#172033] mb-3">Product</h2>
            <ul className="grid grid-cols-2 gap-x-10 gap-y-2">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={cn('hover:text-[#172033] transition-colors', FOCUS)}>
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/login" className={cn('hover:text-[#172033] transition-colors', FOCUS)}>
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/signup" className={cn('hover:text-[#172033] transition-colors', FOCUS)}>
                  Sign up
                </Link>
              </li>
            </ul>
          </nav>
        </div>
        <div className="max-w-[1200px] mx-auto mt-10 pt-6 border-t border-[#E7EAF0] flex flex-col sm:flex-row items-center justify-between gap-2 text-[13px]">
          <p>&copy; {year} PortfolioForge AI</p>
          <p>
            Created by{' '}
            <a
              href="https://www.sarathy.me"
              target="_blank"
              rel="noopener noreferrer"
              className={cn('font-medium text-[#4338CA] underline underline-offset-2 hover:text-[#172033]', FOCUS)}
            >
              Sarathy
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
