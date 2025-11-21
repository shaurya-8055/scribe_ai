import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f6f7f8] dark:bg-[#101922]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="flex items-center justify-between py-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8">
              <svg fill="currentColor" viewBox="0 0 48 48" className="text-slate-800 dark:text-slate-200">
                <path fillRule="evenodd" clipRule="evenodd" d="M12.0799 24L4 19.2479L9.95537 8.75216L18.04 13.4961L18.0446 4H29.9554L29.96 13.4961L38.0446 8.75216L44 19.2479L35.92 24L44 28.7521L38.0446 39.2479L29.96 34.5039L29.9554 44H18.0446L18.04 34.5039L9.95537 39.2479L4 28.7521L12.0799 24Z" />
              </svg>
            </div>
            <h2 className="text-slate-800 dark:text-slate-200 text-xl font-bold">ScribeAI</h2>
          </div>
          <div className="flex gap-2">
            <Link
              href="/auth/signin"
              className="px-4 h-10 flex items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 text-sm font-bold transition-colors"
            >
              Log In
            </Link>
            <Link
              href="/auth/signup"
              className="px-4 h-10 flex items-center justify-center rounded-lg bg-[#137fec] text-white hover:bg-[#137fec]/90 text-sm font-bold transition-colors"
            >
              Sign Up
            </Link>
          </div>
        </header>

        <main className="flex flex-col gap-16 py-8">
          {/* Hero Section */}
          <section className="mt-4">
            <div className="flex min-h-[480px] flex-col gap-6 bg-cover bg-center rounded-xl items-center justify-center p-6 text-center" 
                 style={{backgroundImage: 'linear-gradient(rgba(16, 25, 34, 0.7) 0%, rgba(16, 25, 34, 0.8) 100%), url("https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=1200")'}}>
              <div className="flex flex-col gap-4 max-w-3xl">
                <h1 className="text-white text-5xl font-black leading-tight">
                  Real-Time Transcription, Instantly and Accurately
                </h1>
                <h2 className="text-slate-300 text-lg font-normal">
                  Capture every word from your meetings, lectures, and live streams without lifting a finger.
                </h2>
              </div>
              <Link
                href="/auth/signup"
                className="px-6 h-12 flex items-center justify-center rounded-lg bg-[#137fec] text-white hover:bg-[#137fec]/90 text-base font-bold transition-colors"
              >
                Start Your Free Trial
              </Link>
            </div>
          </section>

          {/* Supported Platforms */}
          <section>
            <h2 className="text-slate-800 dark:text-slate-200 text-center text-3xl font-bold pb-8">Works Where You Do</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6 items-center text-center">
                <span className="text-[#137fec] text-4xl">📹</span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-slate-800 dark:text-slate-200 text-lg font-bold">Google Meet</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">Transcribe your virtual meetings seamlessly.</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6 items-center text-center">
                <span className="text-[#137fec] text-4xl">🎥</span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-slate-800 dark:text-slate-200 text-lg font-bold">Zoom</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">Capture every detail from your Zoom calls.</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6 items-center text-center">
                <span className="text-[#137fec] text-4xl">📺</span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-slate-800 dark:text-slate-200 text-lg font-bold">YouTube</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">Get live captions for any YouTube stream.</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6 items-center text-center">
                <span className="text-[#137fec] text-4xl">🎤</span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-slate-800 dark:text-slate-200 text-lg font-bold">Microphone</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">Record and transcribe audio directly from your mic.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Features */}
          <section>
            <div className="flex flex-col gap-4 text-center items-center mb-10">
              <h2 className="text-slate-800 dark:text-slate-200 text-4xl font-bold max-w-2xl">
                Powerful Features Designed for Clarity
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-base max-w-2xl">
                Our advanced transcription service provides everything you need to capture and organize your audio content with precision.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6">
                <span className="text-[#137fec] text-3xl">✓</span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-slate-800 dark:text-slate-200 text-lg font-bold">99% Accuracy</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">Our best-in-class AI delivers highly accurate transcriptions.</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6">
                <span className="text-[#137fec] text-3xl">🌐</span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-slate-800 dark:text-slate-200 text-lg font-bold">Multi-Language Support</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">Transcribe in over 30 languages and dialects.</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6">
                <span className="text-[#137fec] text-3xl">👥</span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-slate-800 dark:text-slate-200 text-lg font-bold">Speaker Identification</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">Automatically detect and label different speakers.</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-6">
                <span className="text-[#137fec] text-3xl">📥</span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-slate-800 dark:text-slate-200 text-lg font-bold">Easy Export</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">Export transcripts in various formats, including TXT.</p>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="mt-12 py-8 border-t border-slate-200 dark:border-slate-700">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <span className="text-sm">© 2024 ScribeAI. All rights reserved.</span>
            </div>
            <div className="flex gap-6">
              <a className="text-slate-600 dark:text-slate-400 hover:text-[#137fec] dark:hover:text-[#137fec] text-sm" href="#">Terms of Service</a>
              <a className="text-slate-600 dark:text-slate-400 hover:text-[#137fec] dark:hover:text-[#137fec] text-sm" href="#">Privacy Policy</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
