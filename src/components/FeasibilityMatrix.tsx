import { useState } from 'react';
import { FEASIBILITY_MATRIX } from '../data/liquidData';

export function FeasibilityMatrix() {
  const [tierFilter, setTierFilter] = useState<'all' | 'Tier A' | 'Tier B' | 'Tier C'>('all');

  const filtered = FEASIBILITY_MATRIX.filter((item) =>
    tierFilter === 'all' ? true : item.tier === tierFilter
  );

  return (
    <section className="mx-auto max-w-[1240px] px-5 sm:px-8 py-8 lg:py-10 space-y-10">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Environment Audit · Android Non-Root Security Boundaries
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-slate-900 dark:text-slate-100">
          Android Feasibility & Scope
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
          Every LUMENOS module is classified honestly by whether it runs with ordinary Android APIs, requires user-approved special permissions, or needs privileged AOSP access.
        </p>
      </div>

      {/* Environment Inspection Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Android SDK / Gradle</p>
          <p className="mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-100">
            Not Installed Here
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Open <code className="font-mono">/android</code> in Android Studio to compile APK targets.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Target Toolchain</p>
          <p className="mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            AGP 8.7.3 · API 35
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Kotlin 2.0.21 · Compose BOM 2024.12.01 · minSdk 26.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Web Preview Runtime</p>
          <p className="mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
            Node v22.24.0
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Interactive Milestone 1 studio compiled with Vite and React 19.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Current Milestone</p>
          <p className="mt-1.5 text-lg font-semibold text-slate-900 dark:text-slate-100">
            Milestone 1 Only
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Awaiting approval before implementing Launcher or System overlays.
          </p>
        </div>
      </div>

      {/* Filterable Capability Tier Matrix */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              System Capability Classification
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tier A runs out of the box · Tier B needs user grants · Tier C requires AOSP or custom ROM
            </p>
          </div>
          <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1 self-start sm:self-auto">
            {(['all', 'Tier A', 'Tier B', 'Tier C'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  tierFilter === tier
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tier === 'all' ? 'All Tiers' : tier}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3.5 pl-6 pr-4">Feature</th>
                <th className="py-3.5 px-4">Tier</th>
                <th className="py-3.5 px-4">Android API Basis</th>
                <th className="py-3.5 px-4">Non-Root Strategy</th>
                <th className="py-3.5 pl-4 pr-6 text-right">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filtered.map((row) => (
                <tr key={row.feature} className="align-top">
                  <td className="py-4 pl-6 pr-4">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{row.feature}</p>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {row.module}
                    </p>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {row.tier}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{row.tierLabel}</p>
                  </td>
                  <td className="py-4 px-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {row.apiBasis}
                  </td>
                  <td className="py-4 px-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {row.nonRootPath}
                  </td>
                  <td className="py-4 pl-4 pr-6 text-right text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap tabular-nums">
                    {row.milestone}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Milestone 1 Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Completed in Milestone 1
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li>Environment audited (Node.js active; Android SDK/Gradle absence documented).</li>
            <li>Modular Gradle Kotlin DSL project created under <code className="font-mono text-xs">/android</code>.</li>
            <li>Active modules: <code className="font-mono text-xs">:core</code>, <code className="font-mono text-xs">:theme</code>, <code className="font-mono text-xs">:designsystem</code>, <code className="font-mono text-xs">:app</code>.</li>
            <li>Reusable Compose Liquid Glass surfaces, buttons, panels, toggles, and sliders.</li>
            <li>Interactive web preview matching the Light, Dark, and Dynamic wallpaper themes.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Deferred Until Approval
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li>APK compilation & device verification (requires local Android Studio SDK).</li>
            <li>Milestone 2: Home Screen Launcher, app grid, liquid dock, and widget host.</li>
            <li>Milestone 3: Notification Center and Control Center (Tier B permissions).</li>
            <li>Milestone 4: Dynamic Island floating capsule and recent apps view.</li>
            <li>Milestone 5: Settings application and ambient lock screen companion.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
