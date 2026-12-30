import { useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { ANDROID_SOURCE_FILES, MODULE_GRAPH } from '../data/liquidData';

export function ArchitectureExplorer() {
  const [selectedPath, setSelectedPath] = useState(ANDROID_SOURCE_FILES[0].path);
  const [copied, setCopied] = useState(false);
  const [moduleFilter, setModuleFilter] = useState<'all' | 'implemented' | 'planned'>('all');

  const activeFile =
    ANDROID_SOURCE_FILES.find((f) => f.path === selectedPath) ?? ANDROID_SOURCE_FILES[0];

  const visibleModules = MODULE_GRAPH.filter((m) => {
    if (moduleFilter === 'implemented') return m.status === 'Implemented';
    if (moduleFilter === 'planned') return m.status === 'Planned';
    return true;
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="mx-auto max-w-[1240px] px-5 sm:px-8 py-8 lg:py-10 space-y-10">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Modular Architecture · Gradle Kotlin DSL · Jetpack Compose
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-slate-900 dark:text-slate-100">
          Kotlin Project Foundation
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
          Four active Gradle modules form the Milestone 1 foundation inside <code className="font-mono text-sm">/android</code>, with clean dependency boundaries prepared for future system experiences.
        </p>
      </div>

      {/* Modular Architecture List */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Module Dependency Map
          </h2>
          <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1 self-start sm:self-auto">
            {([
              { id: 'all', label: 'All Modules' },
              { id: 'implemented', label: 'Milestone 1' },
              { id: 'planned', label: 'Planned' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setModuleFilter(tab.id)}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  moduleFilter === tab.id
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleModules.map((mod) => (
            <div
              key={mod.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-mono font-medium text-slate-900 dark:text-slate-100">
                    {mod.name}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {mod.status}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {mod.responsibility}
                </p>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                {mod.milestone}
                {mod.dependsOn.length > 0 ? ` · Depends on ${mod.dependsOn.join(', ')}` : ' · Base layer'}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive File Explorer */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* File list */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 p-4 space-y-1">
            <p className="px-2 pb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              Milestone 1 Source Files
            </p>
            {ANDROID_SOURCE_FILES.map((file) => {
              const active = file.path === selectedPath;
              const shortName = file.path.split('/').pop();
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <FileCode2 className="h-4 w-4 shrink-0 mt-0.5 opacity-70" />
                  <div className="min-w-0">
                    <p className="text-xs font-mono font-medium truncate">{shortName}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {file.module}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Code view */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0">
                <p className="text-xs font-mono font-medium text-slate-900 dark:text-slate-100 truncate">
                  {activeFile.path}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {activeFile.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="flex-1 overflow-x-auto bg-slate-950 p-5 text-[12.5px] leading-relaxed font-mono text-slate-200">
              <code>{activeFile.code}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
