import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-lg text-white">
              P
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              PortfolioForge <span className="text-indigo-400">AI</span>
            </span>
          </div>
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center space-x-4">
            <Link href="/dashboard" className="text-sm font-medium text-slate-300 hover:text-white transition-colors px-4 py-2">
              Dashboard
            </Link>
            <Link href="/dashboard" className="text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors px-4 py-2 rounded-lg shadow-lg shadow-indigo-500/20">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative py-24 px-6 max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-8">
            <span>✨ Powered by Advanced Resume AI</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
            Turn Your Resume into an <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">Interactive Portfolio</span> in Seconds
          </h1>
          <p className="mt-6 text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
            Upload your PDF resume, let AI extract your career milestones, and publish a modern, high-converting portfolio website instantly.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard" className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-xl shadow-indigo-500/25 transition-all text-lg inline-block">
              Upload Your Resume
            </Link>
            <Link href="/dashboard/portfolios" className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold rounded-xl transition-all text-lg inline-block">
              View Portfolios
            </Link>
          </div>

          {/* Feature Highlights Grid */}
          <div id="features" className="mt-28 grid md:grid-cols-3 gap-8 text-left">
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center text-xl mb-4 font-bold">
                ⚡
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Instant Parsing</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Smart LLM-powered extraction converts raw PDF text into structured experience, skills, and project data.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center text-xl mb-4 font-bold">
                🎨
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Sleek Themes</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Render your structured portfolio with beautifully styled templates designed for tech professionals and creatives.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm">
              <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center text-xl mb-4 font-bold">
                🌐
              </div>
              <h3 className="text-xl font-bold text-white mb-2">One-Click Publish</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Get a clean public URL to share with recruiters, clients, and your professional network.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            &copy; {new Date().getFullYear()} PortfolioForge AI. All rights reserved.
          </div>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-slate-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-400 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-400 transition-colors">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

