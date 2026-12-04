
'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Shell from '../components/Shell';
import { bots } from '../lib/bots';
import { getToken } from '../lib/api';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
    }
  }, [router]);

  return (
    <Shell>
      <section className="relative mb-10 overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#29205b] via-[#171b3c] to-[#101827] p-7 md:p-10">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative max-w-2xl">
          <span className="rounded-full border border-violet-300/30 bg-violet-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-violet-200">
            ✦ YOUR PERSONAL AI WORKSPACE
          </span>

          <h1 className="mt-7 text-3xl font-bold leading-tight md:text-5xl">
            One workspace.
            <br />
            <span className="bg-gradient-to-r from-violet-300 to-blue-300 bg-clip-text text-transparent">
              Six intelligent minds.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 md:text-base">
            Get focused answers from specialist AI assistants designed
            to help you learn, work, create and grow.
          </p>

          <a
            href="#assistants"
            className="mt-7 inline-flex rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-violet-100"
          >
            Explore assistants →
          </a>
        </div>
      </section>

      <div
        id="assistants"
        className="mb-6 flex flex-wrap items-end justify-between gap-3"
      >
        <div>
          <p className="text-sm font-medium text-violet-400">
            YOUR SPECIALISTS
          </p>

          <h2 className="mt-1 text-2xl font-bold">
            Choose your assistant
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Each assistant focuses on its own area of expertise.
          </p>
        </div>

        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-400">
          {bots.length} assistants available
        </span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {bots.map((bot, index) => (
          <Link
            key={bot.id}
            href={`/bots/${bot.id}`}
            className="group rounded-2xl border border-white/10 bg-[#111728] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-400/50 hover:bg-[#171e33] hover:shadow-xl hover:shadow-violet-950/30"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 text-3xl ring-1 ring-white/10">
                {bot.icon}
              </div>

              <span className="text-xs text-slate-500">
                0{index + 1}
              </span>
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-violet-400">
              {bot.category}
            </p>

            <h3 className="mt-2 text-xl font-bold group-hover:text-violet-300">
              {bot.name}
            </h3>

            <p className="mt-3 min-h-12 text-sm leading-6 text-slate-400">
              {bot.description}
            </p>

            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-sm font-medium text-slate-300">
                Start conversation
              </span>

              <span className="text-lg text-violet-400 transition group-hover:translate-x-1">
                →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </Shell>
  );
}
