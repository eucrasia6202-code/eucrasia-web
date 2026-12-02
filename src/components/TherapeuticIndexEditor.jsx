import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildTiTabs,
  emptyTiSection,
  getDefaultTherapeuticIndex,
  getMissingStandardSections,
  hasTherapeuticIndex,
} from "../utils/therapeuticIndex";
import { TabItems } from "./TherapeuticIndexContent";
import "../pages/TherapeuticIndex.css";

const inputClass =
  "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20";

const BODY_PLACEHOLDER = {
  text: "One paragraph per line.\n• Start a line with • or - for a bullet point\n1. Start with a number for a numbered list\nLabel: text after a short label becomes bold",
  highlight: "In chronic conditions: One caplet twice daily...",
  table: "Each Caplet contains extracts equivalent to\nSalai Guggulu | 1600 mg\nShudh Guggulu | 1200 mg",
};

const Icon = ({ d, className = "h-4 w-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d.map((p) => <path key={p} d={p} />)}
  </svg>
);

const ICONS = {
  book: ["M4 19.5A2.5 2.5 0 0 1 6.5 17H20", "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"],
  up: ["M18 15l-6-6-6 6"],
  down: ["M6 9l6 6 6-6"],
  trash: ["M3 6h18", "M8 6V4h8v2", "M19 6l-1 14H6L5 6"],
  copy: ["M9 9h11v11H9z", "M5 15H4V4h11v1"],
  plus: ["M12 5v14", "M5 12h14"],
  external: ["M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", "M15 3h6v6", "M10 14L21 3"],
  check: ["M20 6L9 17l-5-5"],
  reset: ["M3 12a9 9 0 1 0 3-6.7L3 8", "M3 3v5h5"],
  info: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M12 16v-4", "M12 8h.01"],
};

const ToolbarButton = ({ onClick, children, title }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700"
  >
    {children}
  </button>
);

const TherapeuticIndexEditor = ({ value, onChange, previewPath, productId }) => {
  const sections = useMemo(() => value?.sections || [], [value]);
  const [selected, setSelected] = useState(0);
  const [mode, setMode] = useState("write");
  const [showGuide, setShowGuide] = useState(false);
  const textareaRef = useRef(null);

  const defaultTi = useMemo(() => (productId ? getDefaultTherapeuticIndex(productId) : null), [productId]);
  const missing = useMemo(() => getMissingStandardSections(value), [value]);
  const tabs = useMemo(() => buildTiTabs(sections), [sections]);
  const filled = hasTherapeuticIndex(value);

  useEffect(() => {
    if (selected > sections.length - 1) setSelected(Math.max(0, sections.length - 1));
  }, [sections.length, selected]);

  const current = sections[selected];
  const currentTab = tabs.find((t) => t.items.some((item) => item.key === selected));

  const update = (patch) => onChange({ ...value, ...patch });
  const setSections = (next) => update({ sections: next });

  const updateSection = (index, patch) =>
    setSections(sections.map((s, i) => (i === index ? { ...s, ...patch } : s)));

  const insertSection = (section, at = sections.length) => {
    const next = [...sections];
    next.splice(at, 0, section);
    setSections(next);
    setSelected(at);
    setMode("write");
  };

  const moveSection = (dir) => {
    const target = selected + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[selected], next[target]] = [next[target], next[selected]];
    setSections(next);
    setSelected(target);
  };

  const removeSection = () => {
    const label = current?.heading?.trim() || `section ${selected + 1}`;
    if (!window.confirm(`Remove "${label}"?`)) return;
    setSections(sections.filter((_, i) => i !== selected));
  };

  const loadDefault = () => {
    if (filled && !window.confirm("Replace the current Therapeutic Index with the original product content?")) return;
    onChange(structuredClone(defaultTi));
    setSelected(0);
  };

  const startTemplate = () => {
    setSections(missing.map(({ heading, type }) => ({ heading, type, body: "" })));
    setSelected(0);
  };

  /** Applies list / label formatting to the lines covered by the textarea selection. */
  const formatLines = (kind) => {
    const ta = textareaRef.current;
    if (!ta || !current) return;
    const body = current.body;
    const lineStart = body.lastIndexOf("\n", ta.selectionStart - 1) + 1;
    let lineEnd = body.indexOf("\n", ta.selectionEnd);
    if (lineEnd === -1) lineEnd = body.length;
    const lines = body.slice(lineStart, lineEnd).split("\n");
    const strip = (l) => l.replace(/^([•\-–]|\d+[.)])\s+/, "");

    let replaced;
    let select = null;
    if (kind === "bullet") {
      const allBullets = lines.every((l) => !l.trim() || /^[•\-–]\s+/.test(l));
      replaced = lines.map((l) => (!l.trim() ? l : allBullets ? strip(l) : `• ${strip(l)}`));
    } else if (kind === "numbered") {
      let n = 0;
      replaced = lines.map((l) => (l.trim() ? `${++n}. ${strip(l)}` : l));
    } else if (kind === "label") {
      replaced = [`Label: ${lines[0]}`, ...lines.slice(1)];
      select = [lineStart, lineStart + 5];
    } else if (kind === "row") {
      const row = "Name | Value";
      const prefix = body.slice(0, lineEnd);
      const nextBody = `${prefix}${prefix ? "\n" : ""}${row}${body.slice(lineEnd)}`;
      const at = prefix.length + (prefix ? 1 : 0);
      updateSection(selected, { body: nextBody });
      requestAnimationFrame(() => {
        ta.focus();
        ta.setSelectionRange(at, at + 4);
      });
      return;
    }

    const block = replaced.join("\n");
    updateSection(selected, { body: body.slice(0, lineStart) + block + body.slice(lineEnd) });
    requestAnimationFrame(() => {
      ta.focus();
      if (select) ta.setSelectionRange(...select);
      else ta.setSelectionRange(lineStart, lineStart + block.length);
    });
  };

  const statusPill = filled ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-xs font-semibold text-emerald-100 ring-1 ring-inset ring-emerald-300/30">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
      {tabs.length} tab{tabs.length === 1 ? "" : "s"} · {sections.length} section{sections.length === 1 ? "" : "s"}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white/80 ring-1 ring-inset ring-white/20">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
      Not added
    </span>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#1a3a2e] to-[#2d7a57] px-5 py-4 text-white">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
            <Icon d={ICONS.book} className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold leading-tight">Therapeutic Index</h3>
            <p className="text-xs text-white/70">Shown on the product's Therapeutic Index page. Each heading becomes a tab.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {statusPill}
          {defaultTi && (
            <button
              type="button"
              onClick={loadDefault}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium ring-1 ring-white/20 hover:bg-white/20"
              title="Restore the original content provided for this product"
            >
              <Icon d={ICONS.reset} className="h-3.5 w-3.5" /> Restore original
            </button>
          )}
          {previewPath && (
            <a
              href={previewPath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#1a3a2e] hover:bg-emerald-50"
            >
              View live page <Icon d={ICONS.external} className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </header>

      <div className="grid gap-4 border-b border-slate-200 bg-slate-50/70 px-5 py-4 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Page title</label>
          <input
            value={value?.title || ""}
            onChange={(e) => update({ title: e.target.value })}
            placeholder="Defaults to the product title, e.g. RESO FORTE CAPLETS"
            className={inputClass}
          />
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Standard sections</p>
          <div className="flex flex-wrap gap-1.5">
            {missing.length === 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">
                <Icon d={ICONS.check} className="h-3.5 w-3.5" /> All added
              </span>
            ) : (
              missing.map((m) => (
                <button
                  key={m.heading}
                  type="button"
                  onClick={() => insertSection({ heading: m.heading, type: m.type, body: "" })}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-amber-400 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100"
                  title={`Add a ${m.heading} section`}
                >
                  <Icon d={ICONS.plus} className="h-3 w-3" /> {m.heading}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {sections.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Icon d={ICONS.book} className="h-6 w-6" />
          </span>
          <h4 className="text-sm font-semibold text-slate-900">No Therapeutic Index content yet</h4>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Add sections such as Composition, Dosage, Indications and Availability. The product page shows the button once content is saved.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {defaultTi && (
              <button type="button" onClick={loadDefault} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">
                Load original content
              </button>
            )}
            <button type="button" onClick={startTemplate} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Start from standard template
            </button>
            <button type="button" onClick={() => insertSection(emptyTiSection())} className="rounded-lg px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50">
              + Blank section
            </button>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-[250px_1fr]">
          <aside className="border-b border-slate-200 bg-slate-50/50 md:border-b-0 md:border-r">
            <div className="flex items-center justify-between px-4 pb-2 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Sections</p>
              <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600">{sections.length}</span>
            </div>
            <ol className="max-h-[440px] space-y-0.5 overflow-y-auto px-2 pb-2">
              {sections.map((s, i) => {
                const heading = s.heading.trim();
                const active = i === selected;
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => setSelected(i)}
                      className={`group flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                        active ? "bg-white shadow-sm ring-1 ring-emerald-500/40" : "hover:bg-white"
                      } ${heading ? "" : "ml-3 w-[calc(100%-0.75rem)] border-l-2 border-slate-200 rounded-l-none"}`}
                    >
                      <span className={`mt-0.5 text-[11px] font-semibold tabular-nums ${active ? "text-emerald-700" : "text-slate-400"}`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-sm ${heading ? "font-medium text-slate-800" : "italic text-slate-500"}`}>
                          {heading || "Continues previous tab"}
                        </span>
                        {!s.body.trim() && <span className="mt-1 block text-[10px] font-medium text-red-500">Empty</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="border-t border-slate-200 p-2">
              <button
                type="button"
                onClick={() => insertSection(emptyTiSection(), selected + 1)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:border-emerald-500 hover:bg-white hover:text-emerald-700"
              >
                <Icon d={ICONS.plus} /> Add section
              </button>
            </div>
          </aside>

          {current && (
            <div className="min-w-0 p-5">
              <div className="flex flex-wrap items-start gap-3">
                <div className="min-w-[200px] flex-1">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Heading</label>
                  <input
                    value={current.heading}
                    onChange={(e) => updateSection(selected, { heading: e.target.value })}
                    placeholder="Leave empty to continue the previous tab"
                    className={`${inputClass} text-base font-medium`}
                  />
                </div>
                <div className="flex items-center gap-1 self-end">
                  {[
                    { icon: ICONS.up, title: "Move up", onClick: () => moveSection(-1), disabled: selected === 0 },
                    { icon: ICONS.down, title: "Move down", onClick: () => moveSection(1), disabled: selected === sections.length - 1 },
                    { icon: ICONS.copy, title: "Duplicate", onClick: () => insertSection({ ...current }, selected + 1) },
                  ].map((b) => (
                    <button
                      key={b.title}
                      type="button"
                      title={b.title}
                      onClick={b.onClick}
                      disabled={b.disabled}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Icon d={b.icon} />
                    </button>
                  ))}
                  <button
                    type="button"
                    title="Remove section"
                    onClick={removeSection}
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                  >
                    <Icon d={ICONS.trash} />
                  </button>
                </div>
              </div>

              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
                  <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5">
                    {["write", "preview"].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMode(m)}
                        className={`rounded-md px-3 py-1 text-xs font-semibold capitalize transition ${
                          mode === m ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  {mode === "write" && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {current.type === "table" ? (
                        <ToolbarButton onClick={() => formatLines("row")} title="Add a Name | Value row">+ Table row</ToolbarButton>
                      ) : (
                        <>
                          <ToolbarButton onClick={() => formatLines("bullet")} title="Toggle bullet points on selected lines">• Bullets</ToolbarButton>
                          <ToolbarButton onClick={() => formatLines("numbered")} title="Number the selected lines">1. Numbered</ToolbarButton>
                          <ToolbarButton onClick={() => formatLines("label")} title="Add a bold label at the start of the line">
                            <strong>B</strong> Label:
                          </ToolbarButton>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {mode === "write" ? (
                  <textarea
                    ref={textareaRef}
                    value={current.body}
                    onChange={(e) => updateSection(selected, { body: e.target.value })}
                    placeholder={BODY_PLACEHOLDER[current.type]}
                    rows={14}
                    className="block w-full resize-y border-0 bg-white px-4 py-3 font-mono text-[13px] leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-0"
                  />
                ) : (
                  <div className="max-h-[460px] overflow-y-auto bg-slate-100 p-3">
                    {currentTab && hasTherapeuticIndex({ sections: currentTab.items }) ? (
                      <div className="ti-page ti-page--preview">
                        <section className="ti-section">
                          <h2 className="ti-section-title">{currentTab.label}</h2>
                          <TabItems items={currentTab.items} />
                        </section>
                      </div>
                    ) : (
                      <p className="py-10 text-center text-sm text-slate-500">Nothing to preview yet. Add some text in Write mode.</p>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-500">
                  <span>
                    Tab: <strong className="font-semibold text-slate-700">{currentTab?.label}</strong>
                  </span>
                  <span>
                    {current.body.split("\n").filter((l) => l.trim()).length} lines · {current.body.length.toLocaleString()} chars
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide((v) => !v)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-emerald-700"
              >
                <Icon d={ICONS.info} className="h-3.5 w-3.5" /> {showGuide ? "Hide" : "Show"} formatting guide
              </button>
              {showGuide && (
                <div className="mt-2 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-xs text-emerald-950">
                  <p>Each line is a paragraph. Start a line with <code>•</code> or <code>-</code> for bullets, <code>1.</code> for numbers. A short <code>Label:</code> at the start of a line is shown in bold. Each heading becomes a tab; leave the heading empty to continue the previous tab.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default TherapeuticIndexEditor;
