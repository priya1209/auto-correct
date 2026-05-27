import { CorrectorPanel } from "@/components/CorrectorPanel";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-indigo-300/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-32 h-80 w-80 rounded-full bg-violet-300/25 blur-3xl" />

      <main className="relative mx-auto flex w-full max-w-6xl flex-col px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <header className="mb-8 rounded-3xl border border-white/60 bg-white/70 p-6 shadow-lg shadow-indigo-100/50 backdrop-blur-md sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="mb-3 inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
                Writing Assistant
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Write better, faster.
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
                Polish emails, docs, and messages with instant grammar and spelling
                suggestions. Edits appear as you type—no refresh, no copy-paste loops.
              </p>
            </div>
          </div>
        </header>

        <CorrectorPanel />

        <footer className="mt-8 text-center text-sm text-slate-500">
          Crafted by Priya Trivedi · Powered by LanguageTool · Built for daily writing
        </footer>
      </main>
    </div>
  );
}
