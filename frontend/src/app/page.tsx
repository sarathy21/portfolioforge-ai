import Link from 'next/link';
import { Check } from 'lucide-react';

import { buttonVariants } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { cn } from '@/lib/utils';
import LandingShowcase from '@/components/templates/LandingShowcase';
import { PREMIUM_PRICE, PREMIUM_TEMPLATE_IDS, TEMPLATE_IDS } from '@/lib/template-ids';
import { billingEnabled } from '@/lib/server/billing';

const FOCUS =
  'rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]';

const NAV_LINKS = [
  { href: '#templates', label: 'Templates' },
  { href: '#product', label: 'Product' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'FAQ' },
];

const STEPS = [
  {
    title: 'Upload your resume',
    description: 'A text-based PDF up to 4 MB. AI pulls out your experience, education, skills and projects.',
  },
  {
    title: 'Check it and pick a design',
    description: `Correct anything the AI missed. It suggests one of ${TEMPLATE_IDS.length} templates based on your work and career stage.`,
  },
  {
    title: 'Publish your link',
    description: 'Your portfolio goes live at /p/your-name. It stays private until you publish.',
  },
];

const PRODUCT = [
  {
    title: 'Edit everything in a live preview',
    text: 'The visual editor covers every section of your portfolio, with the result beside you as you type.',
    points: [
      'Profile, about, experience, projects, skills, education, certifications and contact',
      'Reorder or hide any section',
      'Upload your photo and project images',
      'Light or dark mode, accent colour and background',
    ],
  },
  {
    title: 'See who is looking',
    text: 'Each published portfolio has its own analytics in your dashboard.',
    points: [
      'Views over the last 7, 30 or 90 days',
      'Which projects people click',
      'Where your visitors come from',
    ],
  },
];

const PLAN = [
  billingEnabled() ? `${TEMPLATE_IDS.length - PREMIUM_TEMPLATE_IDS.length} free templates` : `All ${TEMPLATE_IDS.length} templates`,
  'AI resume extraction',
  'Visual editor with live preview',
  'Public link and analytics',
];

const FAQS = [
  {
    q: 'Is PortfolioForge AI free to use?',
    a: billingEnabled()
      ? `Yes, with a free template. Previewing premium templates is free; building a portfolio with one costs ${PREMIUM_PRICE}.`
      : 'Yes. You can create an account, upload your resume, build a portfolio and publish it without paying.',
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
    a: 'Yes. Switch between all the templates whenever you like; your content carries over.',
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
      <span className="hidden min-[400px]:inline text-[15px] font-semibold tracking-tight text-[#172033] whitespace-nowrap">
        PortfolioForge AI
      </span>
    </span>
  );
}

function SectionHeading({ title, text }: { title: string; text?: string }) {
  return (
    <div className="mb-10 max-w-2xl">
      <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#172033]">{title}</h2>
      {text && <p className="mt-3 text-base text-[#475467] leading-relaxed">{text}</p>}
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
                'text-[14px] font-medium text-[#475467] hover:text-[#172033] transition-colors px-2 sm:px-3 py-2 whitespace-nowrap',
                FOCUS
              )}
            >
              Log in
            </Link>
            <Link href="/sign-up" className={cn(buttonVariants(), 'h-9 px-3 sm:px-4 text-[14px]')}>
              Get started free
            </Link>
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <section id="templates" className="scroll-mt-16 px-4 sm:px-6 pt-14 sm:pt-20 pb-20">
          <div className="max-w-[1200px] mx-auto">
            <div className="mb-10 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <h1 className="text-[40px] leading-[1.05] md:text-[64px] font-semibold tracking-[-0.035em] text-[#172033]">
                Your resume, published as a website
              </h1>
              <div>
                <p className="text-base md:text-lg text-[#475467] leading-relaxed">
                  Upload a PDF. AI fills in your portfolio, you edit it, and you share one link. Try the{' '}
                  {TEMPLATE_IDS.length} templates below.
                </p>
                <Link href="/sign-up" className={cn(buttonVariants(), 'mt-5 w-full sm:w-auto h-11 px-6 text-[15px]')}>
                  Build my portfolio free
                </Link>
              </div>
            </div>
            <LandingShowcase />
          </div>
        </section>

        <section id="how-it-works" className="border-t border-[#E7EAF0] bg-white px-4 sm:px-6 py-20">
          <div className="max-w-[1200px] mx-auto">
            <SectionHeading title="From PDF to published" />
            <ol className="grid md:grid-cols-3 gap-8">
              {STEPS.map(({ title, description }, i) => (
                <li key={title} className="border-t-2 border-[#172033] pt-4">
                  <h3 className="text-lg font-semibold mb-2">
                    {i + 1}. {title}
                  </h3>
                  <p className="text-[15px] text-[#475467] leading-relaxed">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="product" className="scroll-mt-16 border-t border-[#E7EAF0] px-4 sm:px-6 py-20">
          <div className="max-w-[1200px] mx-auto divide-y divide-[#E7EAF0]">
            {PRODUCT.map(({ title, text, points }) => (
              <div key={title} className="grid gap-8 py-12 first:pt-0 last:pb-0 md:grid-cols-2">
                <div>
                  <h2 className="text-3xl font-semibold tracking-tight">{title}</h2>
                  <p className="mt-3 text-base text-[#475467] leading-relaxed">{text}</p>
                </div>
                <ul className="space-y-3">
                  {points.map((point) => (
                    <li key={point} className="flex gap-3 text-[15px] text-[#344054]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5]" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="pricing" className="scroll-mt-16 border-t border-[#E7EAF0] bg-[#172033] px-4 sm:px-6 py-20">
          <div className="max-w-[1200px] mx-auto grid gap-10 md:grid-cols-2 md:items-center text-white">
            <div>
              <h2 className="text-6xl font-semibold tracking-tight">Free</h2>
              <p className="mt-3 text-base text-[#D0D5DD]">
                Create, publish and share without paying.
                {billingEnabled() && ` Premium templates: ${PREMIUM_PRICE}.`}
              </p>
            </div>
            <div className="rounded-xl bg-white p-6 text-[#172033]">
              <ul className="space-y-3">
                {PLAN.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5]" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/sign-up" className={cn(buttonVariants(), 'mt-6 w-full h-11 text-[15px]')}>
                Create my account
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-16 border-t border-[#E7EAF0] bg-white px-4 sm:px-6 py-20 md:py-24">
          <div className="max-w-3xl mx-auto">
            <SectionHeading title="Questions" />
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
                <Link href="/sign-up" className={cn('hover:text-[#172033] transition-colors', FOCUS)}>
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
