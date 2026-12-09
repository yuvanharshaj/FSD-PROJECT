import React, { useState, useEffect, useMemo } from 'react';
import {
  FolderKanban,
  GitBranch,
  GitCommit,
  Tag,
  Layers,
  ListChecks,
  Network,
  Calendar,
  Calculator,
  ShieldAlert,
  Wrench,
  FlaskConical,
  Users,
  GraduationCap,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Search
} from 'lucide-react';
import sepmData from '../../../docs/sepm/sepm-data.json';
import fig11Arch from '../../../docs/sepm/figures/fig-1-1-architecture.svg';
import fig12Er from '../../../docs/sepm/figures/fig-1-2-er-diagram.svg';
import fig31Model from '../../../docs/sepm/figures/fig-3-1-incremental-model.svg';
import fig41Increments from '../../../docs/sepm/figures/fig-4-1-increments.svg';
import fig51Wbs from '../../../docs/sepm/figures/fig-5-1-wbs.svg';
import fig52Gantt from '../../../docs/sepm/figures/fig-5-2-gantt.svg';

const TABS = [
  { id: 'overview', label: 'Overview', icon: FolderKanban },
  { id: 'process-model', label: 'Process Model', icon: Layers },
  { id: 'increments', label: 'Increments', icon: GitCommit },
  { id: 'requirements', label: 'Requirements & Traceability', icon: ListChecks },
  { id: 'wbs', label: 'WBS', icon: Network },
  { id: 'schedule', label: 'Schedule & Gantt', icon: Calendar },
  { id: 'effort', label: 'Effort', icon: Calculator },
  { id: 'risks', label: 'Risks', icon: ShieldAlert },
  { id: 'scm', label: 'Configuration Management', icon: GitBranch },
  { id: 'qa-tools', label: 'QA & Tools', icon: Wrench },
  { id: 'testing', label: 'Testing', icon: FlaskConical }
];

// Reusable status badge helper
function StatusBadge({ status }) {
  const norm = String(status || '').toUpperCase();
  if (norm === 'PASS' || norm === 'MITIGATED' || norm === 'VERIFIED' || norm === 'COMPLETED') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3" />
        <span>{status}</span>
      </span>
    );
  }
  if (norm === 'FAIL' || norm === 'HIGH' || norm === 'OPEN') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 whitespace-nowrap">
        <XCircle className="w-3 h-3" />
        <span>{status}</span>
      </span>
    );
  }
  if (norm.includes('CONFIRMED') || norm.includes('MONITOR') || norm.includes('PARTIAL') || norm === 'MEDIUM' || norm.includes('PENDING')) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 whitespace-nowrap">
        <AlertTriangle className="w-3 h-3" />
        <span>{status}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 whitespace-nowrap">
      {status}
    </span>
  );
}

// Read-only Software Engineering & Project Management (24CS51) portal driven by docs/sepm/sepm-data.json
export default function ProjectManagement() {
  const [activeTab, setActiveTab] = useState('overview');
  const [reqFilter, setReqFilter] = useState('all');
  const [testCatFilter, setTestCatFilter] = useState('all');
  const [testSearch, setTestSearch] = useState('');

  useEffect(() => {
    document.title = 'Project Management (24CS51) — SmartPark';
  }, []);

  const meta = sepmData.meta || {};
  const effort = sepmData.effort || {};
  const testing = sepmData.testing || {};
  const testSummary = testing.summary || {};

  // Live Basic COCOMO calculation directly from measured KLOC in sepm-data.json
  const liveCocomo = useMemo(() => {
    const kloc = Number(effort.totalKloc) || 0;
    const coeffs = (effort.table53Coefficients || []).map((row) => {
      const a = Number(row.a);
      const b = Number(row.b);
      const c = Number(row.c);
      const d = Number(row.d);
      const E = kloc > 0 ? a * Math.pow(kloc, b) : 0;
      const D = E > 0 ? c * Math.pow(E, d) : 0;
      const P = D > 0 ? E / D : 0;
      return {
        ...row,
        effortPM: Number(E.toFixed(2)),
        durationMonths: Number(D.toFixed(2)),
        staffingPersons: Number(P.toFixed(2))
      };
    });
    const selected = coeffs.find((m) => String(m.mode).toLowerCase().includes('organic')) || coeffs[0] || {
      mode: 'Organic',
      a: 2.4,
      b: 1.05,
      c: 2.5,
      d: 0.38,
      effortPM: 0,
      durationMonths: 0,
      staffingPersons: 0
    };
    return { kloc, selected, allModes: coeffs };
  }, [effort]);

  const filteredTraceability = useMemo(() => {
    const rows = sepmData.requirements?.traceabilityTable62 || [];
    if (reqFilter === 'fr') return rows.filter((r) => r.reqId.startsWith('FR'));
    if (reqFilter === 'nfr') return rows.filter((r) => r.reqId.startsWith('NFR'));
    return rows;
  }, [reqFilter]);

  const filteredTests = useMemo(() => {
    const list = testing.cases || [];
    return list.filter((tc) => {
      const catOk = testCatFilter === 'all' || tc.category.toLowerCase() === testCatFilter;
      const q = testSearch.toLowerCase().trim();
      const qOk = !q || tc.id.toLowerCase().includes(q) || tc.title.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [testing.cases, testCatFilter, testSearch]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-soft">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{meta.course}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {meta.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Product: <strong className="text-slate-800 dark:text-slate-200">{meta.productName}</strong> • Process Model:{' '}
              <strong className="text-indigo-600 dark:text-indigo-400">{sepmData.processModel?.selected}</strong> • Read-only metrics generated directly from repository evidence (<code className="text-[11px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">docs/sepm/sepm-data.json</code>).
            </p>
          </div>

          {/* Quick Verified Summary Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Source Size</span>
              <span className="text-base font-black text-indigo-600 dark:text-indigo-400">{liveCocomo.kloc.toFixed(3)} KLOC</span>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Tests Passed</span>
              <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                {testSummary.passed ?? 0}/{testSummary.totalAutomated ?? 0}
              </span>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Git Commits</span>
              <span className="text-base font-black text-slate-900 dark:text-white">{sepmData.scm?.totalCommits ?? 0}</span>
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Increments</span>
              <span className="text-base font-black text-slate-900 dark:text-white">{(sepmData.increments || []).length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Responsive Tab Navigation */}
      <div
        role="tablist"
        aria-label="Project Management Sections"
        className="flex flex-wrap gap-1.5 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-soft"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const isSelected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Project Identification Card (Table 1.1) */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Table 1.1: Project Profile & System Summary
                </h2>
                <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-lg">
                  {meta.courseCode}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(sepmData.overviewTable11 || []).map((row) => (
                      <tr key={row.attribute}>
                        <th className="py-2.5 pr-4 font-bold text-slate-600 dark:text-slate-400 w-44 align-top">
                          {row.attribute}
                        </th>
                        <td className="py-2.5 text-slate-900 dark:text-slate-100 font-medium">
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Guide & Institution Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-5">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-500" />
                <span>Academic Supervision</span>
              </h2>
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                  Project Guide
                </span>
                <p className="text-base font-black text-slate-900 dark:text-white">{meta.guide?.name}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{meta.guide?.designation}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{meta.guide?.department}</p>
              </div>
              <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                <p><strong className="text-slate-700 dark:text-slate-200">Institution:</strong> {meta.institution}</p>
                <p><strong className="text-slate-700 dark:text-slate-200">Department:</strong> {meta.department}</p>
              </div>
            </div>
          </div>

          {/* Team Members & Verified Authorship Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-500" />
              <span>Team Members & Repository-Evidenced Responsibilities</span>
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3 rounded-l-xl">USN</th>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Git Commits</th>
                    <th className="py-2.5 px-3 rounded-r-xl">Evidenced Responsibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(meta.team || []).map((member) => (
                    <tr key={member.usn}>
                      <td className="py-3 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                        {member.usn}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {member.name}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {member.gitEvidence ? (
                          <StatusBadge status={`${member.commitsAuthored} Commits`} />
                        ) : (
                          <span className="text-slate-400 font-mono">0 (No git author record)</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        {member.responsibility === 'TO BE CONFIRMED BY TEAM' ? (
                          <StatusBadge status="TO BE CONFIRMED BY TEAM" />
                        ) : (
                          member.responsibility
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Architecture & ER Diagrams (Fig 1.1 & Fig 1.2) */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-soft space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Fig 1.1: System Architecture Diagram
              </h3>
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white">
                <img src={fig11Arch} alt="Fig 1.1 System Architecture Diagram" className="w-full h-auto" />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-soft space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Fig 1.2: Database Entity-Relationship (ER) Schema
              </h3>
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white">
                <img src={fig12Er} alt="Fig 1.2 Database Entity-Relationship Diagram" className="w-full h-auto" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROCESS MODEL */}
      {activeTab === 'process-model' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Selected Process Model: {sepmData.processModel?.selected} Model
              </h2>
              <StatusBadge status="Selected & Followed" />
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {sepmData.processModel?.rationale}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
              {(sepmData.processModel?.phases || []).map((p) => (
                <div key={p.phase} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                  <h4 className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">{p.phase}</h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{p.activity}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-soft space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Fig 3.1: Incremental Software Process Model Diagram
            </h3>
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white max-w-5xl mx-auto">
              <img src={fig31Model} alt="Fig 3.1 Incremental Process Model" className="w-full h-auto" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Table 2.1: Comparison of Software Process Models
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3">Model</th>
                    <th className="py-2.5 px-3">Requirements Flexibility</th>
                    <th className="py-2.5 px-3">Early Working Delivery</th>
                    <th className="py-2.5 px-3">Risk Mitigation</th>
                    <th className="py-2.5 px-3">Doc &amp; Ceremony Overhead</th>
                    <th className="py-2.5 px-3">Suitability for 24CS51</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(sepmData.processModel?.table21Comparison || []).map((row) => (
                    <tr key={row.model} className={row.selected ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''}>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{row.model}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{row.flexibility}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{row.earlyDelivery}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{row.riskControl}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{row.overhead}</td>
                      <td className="py-3 px-3 font-semibold text-slate-800 dark:text-slate-200">{row.suitability}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Table 3.1: Why Alternative Process Models Were Not Selected
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3">Alternative Model</th>
                    <th className="py-2.5 px-3">Primary Limitation for SmartPark</th>
                    <th className="py-2.5 px-3">Rejection Rationale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(sepmData.processModel?.table31NotSelected || []).map((row) => (
                    <tr key={row.model}>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{row.model}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{row.limitation}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{row.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: INCREMENTS */}
      {activeTab === 'increments' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-soft space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Fig 4.1: Increment Delivery Roadmap &amp; Repository Mapping
            </h2>
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white max-w-5xl mx-auto">
              <img src={fig41Increments} alt="Fig 4.1 Increment Breakdown" className="w-full h-auto" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {(sepmData.increments || []).map((inc) => (
              <div
                key={inc.id}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-xl bg-indigo-600 text-white text-xs font-black">
                      {inc.id}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      <span>{inc.tag}</span>
                      <span>•</span>
                      <span>{inc.date}</span>
                    </div>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{inc.name}</h3>

                  <div className="space-y-2.5 text-xs">
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                      <span className="font-bold text-slate-700 dark:text-slate-200 block mb-0.5">Requirements Covered</span>
                      <span className="text-slate-600 dark:text-slate-300">{inc.requirements}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                      <span className="font-bold text-slate-700 dark:text-slate-200 block mb-0.5">Design Decisions</span>
                      <span className="text-slate-600 dark:text-slate-300">{inc.design}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                      <span className="font-bold text-slate-700 dark:text-slate-200 block mb-0.5">Implementation Artifacts</span>
                      <span className="text-slate-600 dark:text-slate-300 font-mono text-[11px]">{inc.implementation}</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                      <span className="font-bold text-slate-700 dark:text-slate-200 block mb-0.5">Tests Executed</span>
                      <span className="text-slate-600 dark:text-slate-300">{inc.tests}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-200">Outcome:</span>
                  <StatusBadge status={inc.outcome} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: REQUIREMENTS & TRACEABILITY */}
      {activeTab === 'requirements' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Table 6.2: Requirements Traceability Matrix (RTM) — Live Execution Link
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Last automated run: {testSummary.executedAt || 'N/A'} ({testSummary.passed}/{testSummary.totalAutomated} automated passed)
                </p>
              </div>
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold self-start">
                {[
                  { id: 'all', label: 'All (21)' },
                  { id: 'fr', label: 'Functional (14)' },
                  { id: 'nfr', label: 'Non-Functional (7)' }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setReqFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      reqFilter === f.id
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3">Req ID</th>
                    <th className="py-2.5 px-3">Requirement Summary</th>
                    <th className="py-2.5 px-3">Increment</th>
                    <th className="py-2.5 px-3">Implementing Code / Route</th>
                    <th className="py-2.5 px-3">Mapped Test IDs</th>
                    <th className="py-2.5 px-3">Live Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTraceability.map((row) => (
                    <tr key={row.reqId}>
                      <td className="py-3 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                        {row.reqId}
                      </td>
                      <td className="py-3 px-3 text-slate-800 dark:text-slate-200 font-medium">{row.summary}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">{row.increment}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">{row.implementation}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-700 dark:text-slate-300">{row.testIds}</td>
                      <td className="py-3 px-3"><StatusBadge status={row.liveStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: WBS */}
      {activeTab === 'wbs' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-soft space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Fig 5.1: Work Breakdown Structure (WBS) Hierarchy Tree
            </h2>
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white max-w-5xl mx-auto">
              <img src={fig51Wbs} alt="Fig 5.1 WBS Tree" className="w-full h-auto" />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Table 5.1: WBS Work Packages &amp; Deliverable Mapping
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3">WBS ID</th>
                    <th className="py-2.5 px-3">Work Package</th>
                    <th className="py-2.5 px-3">Deliverable / Code Module</th>
                    <th className="py-2.5 px-3">Increment</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(sepmData.wbs?.table51Rows || []).map((row) => (
                    <tr key={row.wbsId}>
                      <td className="py-3 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{row.wbsId}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{row.workPackage}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{row.deliverable}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">{row.increment}</td>
                      <td className="py-3 px-3"><StatusBadge status={row.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: SCHEDULE & GANTT */}
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Table 5.2: Project Schedule &amp; Milestones (Verified Dates + TBC Reviews)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3">Phase / Milestone</th>
                    <th className="py-2.5 px-3">Start Timestamp</th>
                    <th className="py-2.5 px-3">Completion Timestamp</th>
                    <th className="py-2.5 px-3">Evidence / Git Ref</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(sepmData.schedule?.table52Rows || []).map((row) => (
                    <tr key={row.milestone}>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{row.milestone}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap">{row.start}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap">{row.end}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">{row.evidence}</td>
                      <td className="py-3 px-3"><StatusBadge status={row.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-soft space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Fig 5.2: Project Gantt Chart
            </h3>
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-white max-w-5xl mx-auto">
              <img src={fig52Gantt} alt="Fig 5.2 Project Gantt Chart" className="w-full h-auto" />
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: EFFORT (LIVE COCOMO) */}
      {activeTab === 'effort' && (
        <div className="space-y-6">
          {/* Table 5.3 Coefficients */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Table 5.3: Basic COCOMO Model Coefficients (Boehm)
              </h2>
              <span className="px-3 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                Selected Mode: {effort.cocomoMode}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>Mode Rationale:</strong> {effort.modeReason}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3">Software Project Mode</th>
                    <th className="py-2.5 px-3">a</th>
                    <th className="py-2.5 px-3">b</th>
                    <th className="py-2.5 px-3">c</th>
                    <th className="py-2.5 px-3">d</th>
                    <th className="py-2.5 px-3">Project Characteristics</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {liveCocomo.allModes.map((row) => (
                    <tr
                      key={row.mode}
                      className={String(row.mode).includes('Organic') ? 'bg-indigo-50/50 dark:bg-indigo-950/20 font-semibold' : ''}
                    >
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{row.mode}</td>
                      <td className="py-3 px-3 font-mono">{row.a}</td>
                      <td className="py-3 px-3 font-mono">{row.b}</td>
                      <td className="py-3 px-3 font-mono">{row.c}</td>
                      <td className="py-3 px-3 font-mono">{row.d}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{row.projectSize}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Table 5.4 Live COCOMO vs Actual Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Table 5.4: Live Basic COCOMO Calculation ({liveCocomo.kloc.toFixed(3)} KLOC)
              </h2>
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 text-xs space-y-1.5 font-mono">
                <p>E = a × (KLOC)^b = {liveCocomo.selected.a} × ({liveCocomo.kloc.toFixed(3)})^{liveCocomo.selected.b} = <strong>{liveCocomo.selected.effortPM.toFixed(2)} Person-Months</strong></p>
                <p>D = c × (E)^d    = {liveCocomo.selected.c} × ({liveCocomo.selected.effortPM.toFixed(2)})^{liveCocomo.selected.d} = <strong>{liveCocomo.selected.durationMonths.toFixed(2)} Months</strong></p>
                <p>P = E / D        = {liveCocomo.selected.effortPM.toFixed(2)} / {liveCocomo.selected.durationMonths.toFixed(2)} = <strong>{liveCocomo.selected.staffingPersons.toFixed(2)} Persons</strong></p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                      <th className="py-2 px-3">Metric</th>
                      <th className="py-2 px-3">Formula</th>
                      <th className="py-2 px-3">Live Calculated Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr>
                      <td className="py-2.5 px-3 font-bold">Measured Size</td>
                      <td className="py-2.5 px-3 font-mono">LOC / 1000</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">{liveCocomo.kloc.toFixed(3)} KLOC ({effort.totalLoc} LOC)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold">Estimated Effort (E)</td>
                      <td className="py-2.5 px-3 font-mono">2.4 × KLOC^1.05</td>
                      <td className="py-2.5 px-3 font-mono font-bold">{liveCocomo.selected.effortPM.toFixed(2)} Person-Months</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold">Development Time (D)</td>
                      <td className="py-2.5 px-3 font-mono">2.5 × E^0.38</td>
                      <td className="py-2.5 px-3 font-mono font-bold">{liveCocomo.selected.durationMonths.toFixed(2)} Months</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold">Average Staffing (P)</td>
                      <td className="py-2.5 px-3 font-mono">E / D</td>
                      <td className="py-2.5 px-3 font-mono font-bold">{liveCocomo.selected.staffingPersons.toFixed(2)} Persons</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Actual Git Metrics Side-by-Side */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Actual Measured Project Effort &amp; Duration (Git Evidence)
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr>
                      <th className="py-3 pr-4 font-bold text-slate-600 dark:text-slate-400">Assigned Team Size</th>
                      <td className="py-3 font-bold text-slate-900 dark:text-white">
                        {effort.actualMetrics?.enrolledTeamSize} members ({effort.actualMetrics?.gitRecordedContributors} git author recorded; 3 TO BE CONFIRMED BY TEAM)
                      </td>
                    </tr>
                    <tr>
                      <th className="py-3 pr-4 font-bold text-slate-600 dark:text-slate-400">First Commit</th>
                      <td className="py-3 font-mono text-[11px]">{effort.actualMetrics?.firstCommit}</td>
                    </tr>
                    <tr>
                      <th className="py-3 pr-4 font-bold text-slate-600 dark:text-slate-400">Latest Commit Date</th>
                      <td className="py-3 font-mono text-[11px]">{effort.actualMetrics?.lastCommit}</td>
                    </tr>
                    <tr>
                      <th className="py-3 pr-4 font-bold text-slate-600 dark:text-slate-400">Actual Calendar Span</th>
                      <td className="py-3 font-bold text-indigo-600 dark:text-indigo-400">
                        {effort.actualMetrics?.calendarSpanDays} calendar days ({effort.actualMetrics?.activeCommitDays} active commit days)
                      </td>
                    </tr>
                    <tr>
                      <th className="py-3 pr-4 font-bold text-slate-600 dark:text-slate-400">COCOMO vs Actual Gap</th>
                      <td className="py-3 text-slate-600 dark:text-slate-300">
                        {effort.actualMetrics?.comparisonNote}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Per-Module Source Code LOC Breakdown */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Measured Source Code Lines of Code (LOC / KLOC) per Module
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Excludes <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">node_modules</code>, <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">dist</code>, lockfiles, <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded">backups</code>, binaries, and generated documentation assets.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3">Module</th>
                    <th className="py-2.5 px-3">Directory / Scope</th>
                    <th className="py-2.5 px-3">Files</th>
                    <th className="py-2.5 px-3">Blank</th>
                    <th className="py-2.5 px-3">Comments</th>
                    <th className="py-2.5 px-3">Code LOC</th>
                    <th className="py-2.5 px-3">KLOC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(effort.modulesLoc || []).map((m) => (
                    <tr key={m.module}>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{m.module}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">{m.scope}</td>
                      <td className="py-3 px-3 font-mono">{m.files}</td>
                      <td className="py-3 px-3 font-mono text-slate-500">{m.blank}</td>
                      <td className="py-3 px-3 font-mono text-slate-500">{m.comments}</td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-900 dark:text-white">{m.code}</td>
                      <td className="py-3 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">{Number(m.kloc).toFixed(3)}</td>
                    </tr>
                  ))}
                  <tr className="bg-indigo-50/50 dark:bg-indigo-950/30 font-black">
                    <td className="py-3 px-3 text-slate-900 dark:text-white">TOTAL</td>
                    <td className="py-3 px-3 text-slate-500">All source code modules</td>
                    <td className="py-3 px-3 font-mono">{(effort.modulesLoc || []).reduce((s, r) => s + r.files, 0)}</td>
                    <td className="py-3 px-3 font-mono">{(effort.modulesLoc || []).reduce((s, r) => s + r.blank, 0)}</td>
                    <td className="py-3 px-3 font-mono">{(effort.modulesLoc || []).reduce((s, r) => s + r.comments, 0)}</td>
                    <td className="py-3 px-3 font-mono">{effort.totalLoc}</td>
                    <td className="py-3 px-3 font-mono text-indigo-600 dark:text-indigo-400">{liveCocomo.kloc.toFixed(3)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: RISKS */}
      {activeTab === 'risks' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Table 5.5: Software Project Risk Register (Code-Verified Status)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                  <th className="py-2.5 px-3">ID</th>
                  <th className="py-2.5 px-3">Risk Description</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Likelihood</th>
                  <th className="py-2.5 px-3">Impact</th>
                  <th className="py-2.5 px-3">Mitigation Plan</th>
                  <th className="py-2.5 px-3">Verified Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(sepmData.risks || []).map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{r.id}</td>
                    <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{r.description}</td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">{r.category}</td>
                    <td className="py-3 px-3 whitespace-nowrap">{r.likelihood}</td>
                    <td className="py-3 px-3 whitespace-nowrap">{r.impact}</td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{r.mitigation}</td>
                    <td className="py-3 px-3">
                      <div className="space-y-1">
                        <StatusBadge status={r.status} />
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{r.evidence}</p>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 9: CONFIGURATION MANAGEMENT */}
      {activeTab === 'scm' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-indigo-500" />
                <span>Repository &amp; Branches</span>
              </h2>
              <div className="text-xs space-y-2">
                <p>
                  <strong className="text-slate-700 dark:text-slate-300">GitHub URL:</strong>{' '}
                  <a
                    href={sepmData.scm?.repositoryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1 hover:underline font-mono"
                  >
                    <span>{sepmData.scm?.repositoryUrl}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
                <p>
                  <strong className="text-slate-700 dark:text-slate-300">Total Verified Commits on Branch:</strong>{' '}
                  <span className="font-mono font-bold">{sepmData.scm?.totalCommits}</span>
                </p>
              </div>
              <div className="space-y-2">
                {(sepmData.scm?.branches || []).map((b) => (
                  <div key={b.name} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-slate-900 dark:text-white block">{b.name}</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">{b.purpose}</span>
                    </div>
                    <StatusBadge status={b.protection} />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-500" />
                <span>Git Contributors (Exact Author Logs)</span>
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                      <th className="py-2 px-3">Git Author</th>
                      <th className="py-2 px-3">Email</th>
                      <th className="py-2 px-3">Commits</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(sepmData.scm?.contributors || []).map((c) => (
                      <tr key={c.email}>
                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{c.author}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{c.email}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">{c.commits}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-[11px] text-amber-900 dark:text-amber-300">
                Only commits present in <code className="font-mono">git shortlog -sn</code> are attributed above. Other team members' contributions remain marked <strong>TO BE CONFIRMED BY TEAM</strong>.
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Tag className="w-5 h-5 text-indigo-500" />
              <span>Annotated Baseline Tags &amp; Change Control</span>
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3">Annotated Tag</th>
                    <th className="py-2.5 px-3">Target Commit SHA</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Increment Baseline Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(sepmData.scm?.tags || []).map((t) => (
                    <tr key={t.name}>
                      <td className="py-3 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{t.name}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-700 dark:text-slate-300">{t.commit}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">{t.date}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{t.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 10: QA AND TOOLS */}
      {activeTab === 'qa-tools' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Table 5.6: Quality Assurance Standards &amp; Software Engineering Toolchain
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Tool / Standard</th>
                  <th className="py-2.5 px-3">Version / Command</th>
                  <th className="py-2.5 px-3">Purpose &amp; Quality Gate</th>
                  <th className="py-2.5 px-3">Verified Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(sepmData.qaAndTools || []).map((item) => (
                  <tr key={item.tool}>
                    <td className="py-3 px-3 font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">{item.category}</td>
                    <td className="py-3 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{item.tool}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-indigo-600 dark:text-indigo-400">{item.commandOrVersion}</td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{item.purpose}</td>
                    <td className="py-3 px-3"><StatusBadge status={item.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 11: TESTING */}
      {activeTab === 'testing' && (
        <div className="space-y-6">
          {/* Table 6.1 Summary */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Table 6.1: Test Strategy &amp; Verification Summary
              </h2>
              <StatusBadge status={`${testSummary.passed ?? 0}/${testSummary.totalAutomated ?? 0} Automated Passed`} />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2.5 px-3">Test Level</th>
                    <th className="py-2.5 px-3">ID Range</th>
                    <th className="py-2.5 px-3">Tooling &amp; Environment</th>
                    <th className="py-2.5 px-3">Executed</th>
                    <th className="py-2.5 px-3">Passed</th>
                    <th className="py-2.5 px-3">Failed</th>
                    <th className="py-2.5 px-3">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(testing.table61Rows || []).map((row) => (
                    <tr key={row.level}>
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">{row.level}</td>
                      <td className="py-3 px-3 font-mono text-[11px]">{row.idRange}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{row.tooling}</td>
                      <td className="py-3 px-3 font-mono">{row.executed}</td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">{row.passed}</td>
                      <td className="py-3 px-3 font-mono">{row.failed}</td>
                      <td className="py-3 px-3"><StatusBadge status={row.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Individual Executed Automated Test Cases */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Automated Test Case Execution Log ({testSummary.executedAt})
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={testSearch}
                    onChange={(e) => setTestSearch(e.target.value)}
                    placeholder="Filter tests..."
                    className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-[11px] font-bold">
                  {['all', 'unit', 'integration', 'system'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setTestCatFilter(c)}
                      className={`px-2.5 py-1 rounded-lg capitalize ${
                        testCatFilter === c
                          ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                          : 'text-slate-500'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2 px-3">Test ID</th>
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3">Assertion Summary</th>
                    <th className="py-2 px-3">Duration</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTests.map((tc) => (
                    <tr key={tc.id}>
                      <td className="py-2.5 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{tc.id}</td>
                      <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">{tc.category}</td>
                      <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200">{tc.title}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">{tc.durationMs} ms</td>
                      <td className="py-2.5 px-3"><StatusBadge status={tc.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Manual Acceptance Checklist (AT-xx) */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-soft space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Manual User Acceptance Testing (UAT) Checklist (AT-01 to AT-06)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 uppercase text-[10px]">
                    <th className="py-2 px-3">ID</th>
                    <th className="py-2 px-3">Scenario &amp; Verification Steps</th>
                    <th className="py-2 px-3">Expected Result</th>
                    <th className="py-2 px-3">Sign-Off Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(testing.acceptanceChecklist || []).map((at) => (
                    <tr key={at.id}>
                      <td className="py-2.5 px-3 font-mono font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">{at.id}</td>
                      <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200 font-medium">{at.scenario}</td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{at.expected}</td>
                      <td className="py-2.5 px-3"><StatusBadge status={at.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
