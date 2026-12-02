import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileText,
  Globe,
  LayoutTemplate,
  Lock,
  Sparkles,
  UploadCloud,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Structured AI Extraction',
    description:
      'Upload a PDF resume and automatically extract experience, education, skills, and project highlights into structured data.',
  },
  {
    icon: LayoutTemplate,
    title: 'Executive-Grade Themes',
    description:
      'Switch effortlessly between clean, high-contrast templates crafted for engineers, designers, and product leaders.',
  },
  {
    icon: Globe,
    title: 'Controlled Publishing',
    description:
      'Every portfolio stays private by default. Publish to a clean custom slug only when you are ready to share.',
  },
  {
    icon: Lock,
    title: 'Private File Storage',
    description:
      'Resumes are stored in user-isolated cloud storage with strict ownership verification and time-limited access.',
  },
  {
    icon: BarChart3,
    title: 'Portfolio Analytics',
    description:
      'Track profile views and engagement over time from a unified workspace without third-party clutter.',
  },
  {
    icon: FileText,
    title: 'Live Content Editor',
    description:
      'Refine AI-parsed sections, reorder milestones, and preview every change in real time before publishing.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Upload your PDF resume',
    description:
      'Drop your existing resume PDF into your private workspace. Your source file remains encrypted and accessible only to you.',
  },
  {
    step: '02',
    title: 'Review AI-extracted structure',
    description:
      'Our parser structures your roles, achievements, skills, and links into a clean schema you can edit at any time.',
  },
  {
    step: '03',
    title: 'Choose a theme & publish',
    description:
      'Preview your portfolio across minimal and modern layouts, then toggle public visibility with one click.',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FBFCFE] text-[#172033] font-sans flex flex-col">
      {/* Header */}
      <header className="border-b border-[#E7EAF0] bg-white/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded bg-[#172033] flex items-center justify-center font-black text-xs text-white">
              P
            </div>
            <span className="text-[16px] font-semibold tracking-tight text-[#172033]">
              PortfolioForge
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#667085]">
            <a href="#features" className="hover:text-[#172033] transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#172033] transition-colors">
              How It Works
            </a>
            <a href="#security" className="hover:text-[#172033] transition-colors">
              Privacy &amp; Security
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-[13px] font-medium text-[#667085] hover:text-[#172033] transition-colors px-3 py-2"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="text-[13px] font-medium bg-[#172033] hover:bg-[#243049] text-white transition-colors px-4 py-2 rounded-lg shadow-xs"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="pt-20 pb-16 px-6 max-w-[1200px] mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF2FF] border border-[#E0E7FF] text-[#4F46E5] text-[12px] font-medium mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Powered Resume to Portfolio Workspace</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-[56px] font-bold tracking-tight text-[#172033] max-w-3xl mx-auto leading-[1.12]">
            Turn your resume into a{' '}
            <span className="text-[#4F46E5]">polished portfolio</span> in seconds.
          </h1>

          <p className="mt-5 text-[16px] md:text-[18px] text-[#667085] max-w-2xl mx-auto leading-relaxed">
            Upload your PDF resume, let AI structure your career milestones, and manage
            private or public portfolio sites from one clean dashboard.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[14px] font-medium rounded-lg shadow-xs transition-colors"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Your Resume</span>
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-[#F7F8FA] border border-[#E7EAF0] text-[#172033] text-[14px] font-medium rounded-lg shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition-colors"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="w-4 h-4 text-[#667085]" />
            </Link>
          </div>

          {/* Dashboard Preview Mockup */}
          <div className="mt-14 max-w-4xl mx-auto text-left">
            <div className="rounded-2xl border border-[#E7EAF0] bg-white shadow-[0_12px_32px_rgba(16,24,40,0.05)] overflow-hidden">
              {/* Mock Window Bar */}
              <div className="px-5 py-3 border-b border-[#E7EAF0] bg-[#F7F8FA] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E2E8F0]" />
                </div>
                <span className="text-[11px] font-medium text-[#667085]">
                  portfolioforge.sarathy.me/dashboard
                </span>
                <div className="w-12" />
              </div>

              {/* Mock Dashboard Body */}
              <div className="p-6 md:p-8 bg-[#FBFCFE] space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-[18px] font-semibold text-[#172033] tracking-tight">
                      Workspace Overview
                    </h2>
                    <p className="text-[13px] text-[#667085]">
                      Build something worth sharing.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#172033] text-white text-[12px] font-medium self-start sm:self-auto">
                    + New Portfolio
                  </span>
                </div>

                {/* Stats Strip matching Dashboard */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 px-5 bg-white border border-[#E7EAF0] rounded-xl shadow-[0_1px_3px_rgba(16,24,40,0.02)]">
                  <div>
                    <div className="text-xl font-semibold text-[#172033] tracking-tight">03</div>
                    <div className="text-[11px] font-medium text-[#667085] uppercase tracking-wide mt-0.5">
                      Portfolios
                    </div>
                  </div>
                  <div>
                    <div className="text-xl font-semibold text-[#172033] tracking-tight">01</div>
                    <div className="text-[11px] font-medium text-[#667085] uppercase tracking-wide mt-0.5">
                      Published
                    </div>
                  </div>
                  <div>
                    <div className="text-xl font-semibold text-[#172033] tracking-tight">02</div>
                    <div className="text-[11px] font-medium text-[#667085] uppercase tracking-wide mt-0.5">
                      Resumes
                    </div>
                  </div>
                  <div>
                    <div className="text-xl font-semibold text-[#4F46E5] tracking-tight">142</div>
                    <div className="text-[11px] font-medium text-[#667085] uppercase tracking-wide mt-0.5">
                      Total Views
                    </div>
                  </div>
                </div>

                {/* Sample Portfolio Cards */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-white border border-[#E7EAF0] rounded-xl flex items-center justify-between">
                    <div>
                      <div className="text-[14px] font-semibold text-[#172033]">
                        Senior Product Engineer
                      </div>
                      <div className="text-[12px] text-[#667085] mt-0.5">
                        /p/alex-rivera · Minimal Theme
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-medium">
                      Published
                    </span>
                  </div>
                  <div className="p-4 bg-white border border-[#E7EAF0] rounded-xl flex items-center justify-between">
                    <div>
                      <div className="text-[14px] font-semibold text-[#172033]">
                        Staff Systems Architect
                      </div>
                      <div className="text-[12px] text-[#667085] mt-0.5">
                        /p/alex-systems · Executive Theme
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F7F8FA] border border-[#E7EAF0] text-[#667085] text-[11px] font-medium">
                      Private
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 px-6 border-t border-[#E7EAF0] bg-white">
          <div className="max-w-[1200px] mx-auto">
            <div className="max-w-2xl mb-12">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#4F46E5] mb-2">
                Capabilities
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Everything you need to go from PDF to live portfolio.
              </h2>
              <p className="mt-3 text-[15px] text-[#667085]">
                Designed with the same calm, focused clarity as your workspace.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="p-6 rounded-xl bg-[#FBFCFE] border border-[#E7EAF0] shadow-[0_1px_3px_rgba(16,24,40,0.02)]"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#EEF2FF] border border-[#E0E7FF] text-[#4F46E5] flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-[15px] font-semibold text-[#172033] mb-1.5">
                      {feature.title}
                    </h3>
                    <p className="text-[13px] text-[#667085] leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20 px-6 border-t border-[#E7EAF0] bg-[#FBFCFE]">
          <div className="max-w-[1200px] mx-auto">
            <div className="max-w-2xl mb-12">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#4F46E5] mb-2">
                Workflow
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                Three steps from static document to interactive site.
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-6 rounded-xl bg-white border border-[#E7EAF0] shadow-[0_1px_3px_rgba(16,24,40,0.02)]"
                >
                  <span className="inline-block text-[12px] font-semibold text-[#4F46E5] bg-[#EEF2FF] px-2.5 py-0.5 rounded-md mb-4">
                    Step {item.step}
                  </span>
                  <h3 className="text-[16px] font-semibold text-[#172033] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-[13px] text-[#667085] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Security & CTA Section */}
        <section id="security" className="py-20 px-6 border-t border-[#E7EAF0] bg-white">
          <div className="max-w-[1200px] mx-auto">
            <div className="rounded-2xl bg-[#F7F8FA] border border-[#E7EAF0] p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#172033] mb-3">
                  <CheckCircle2 className="w-4 h-4 text-[#4F46E5]" />
                  <span>Private by Default</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
                  Your career data stays under your control.
                </h2>
                <p className="mt-2 text-[14px] text-[#667085] leading-relaxed">
                  Authenticated with Neon Auth, backed by PostgreSQL row-ownership checks,
                  and stored in user-scoped S3 prefixes. Nothing goes public until you
                  explicitly publish it.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 shrink-0">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[13px] font-medium transition-colors"
                >
                  Create Free Account
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-white hover:bg-[#FBFCFE] border border-[#E7EAF0] text-[#172033] text-[13px] font-medium transition-colors"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E7EAF0] bg-[#FBFCFE] py-8 px-6 text-[12px] text-[#667085]">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-[#172033] flex items-center justify-center font-black text-[10px] text-white">
              P
            </div>
            <span>&copy; {new Date().getFullYear()} PortfolioForge. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-[#172033] transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-[#172033] transition-colors">
              How It Works
            </a>
            <Link href="/login" className="hover:text-[#172033] transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
