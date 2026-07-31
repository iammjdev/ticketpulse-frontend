import { Mail, ArrowRight } from "lucide-react";

export default function Newsletter() {
  return (
    <section className="bg-surface-alt border-y border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="rounded-3xl bg-gradient-to-br from-primary via-primary to-accent px-6 sm:px-12 py-10 sm:py-14 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-2xl shadow-accent/10">
          <div className="max-w-lg text-center lg:text-left">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Never miss an on-sale again
            </h2>
            <p className="mt-2 text-sm text-white/65 leading-relaxed">
              Get early access alerts the moment your favourite artists announce Thailand
              tour dates — before general on-sale opens.
            </p>
          </div>

          <form className="w-full lg:w-auto flex flex-col sm:flex-row gap-3">
            <label className="relative flex-1 lg:w-72">
              <Mail className="h-4 w-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="you@example.com"
                className="w-full rounded-xl bg-white/10 pl-10 pr-3 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/30"
              />
            </label>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-white text-primary text-sm font-bold hover:bg-white/90 transition-colors"
            >
              Notify me
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
