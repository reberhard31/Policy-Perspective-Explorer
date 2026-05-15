"use client";

import { useMemo, useState } from "react";
import { DEFAULT_LENSES, PolicyPerspectiveAnalysis, PerspectiveResult } from "@/lib/schema";

const samplePolicy = `A city government proposes a regulation requiring large food retailers to donate unsold edible food to registered charities or food banks before disposal. Retailers must keep monthly records, charities must follow food safety rules, and the city may impose administrative fines for repeated non-compliance. The policy aims to reduce food waste and improve food security for low-income residents.`;

const labelMap: Record<PerspectiveResult["likelyPosition"], string> = {
  supportive: "Likely supportive",
  cautious: "Cautious",
  critical: "Likely critical",
  mixed: "Mixed"
};

function csvEscape(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function list(items: string[]) {
  if (!items || items.length === 0) return "Not specified.";
  return items.join("; ");
}

export default function Home() {
  const [policyTitle, setPolicyTitle] = useState("");
  const [jurisdiction, setJurisdiction] = useState("");
  const [policyText, setPolicyText] = useState("");
  const [selectedLenses, setSelectedLenses] = useState<string[]>(DEFAULT_LENSES.slice(0, 6));
  const [customLens, setCustomLens] = useState("");
  const [passcode, setPasscode] = useState("");
  const [analysis, setAnalysis] = useState<PolicyPerspectiveAnalysis | null>(null);
  const [mode, setMode] = useState<string>("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const passcodeEnabled = true;

  const allLenses = useMemo(() => {
    const custom = customLens
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    return Array.from(new Set([...DEFAULT_LENSES, ...custom]));
  }, [customLens]);

  function toggleLens(lens: string) {
    setSelectedLenses((current) =>
      current.includes(lens) ? current.filter((item) => item !== lens) : [...current, lens]
    );
  }

  function loadSample() {
    setPolicyTitle("Food Waste Reduction and Donation Policy");
    setJurisdiction("Municipal government");
    setPolicyText(samplePolicy);
    setSelectedLenses([
      "Legal and constitutional perspective",
      "Human rights and civil society perspective",
      "Economic and fiscal perspective",
      "Environmental and climate perspective",
      "Business and investment perspective",
      "Administrative and implementation perspective"
    ]);
  }

  async function analyzePolicy() {
    setError("");
    setAnalysis(null);
    setMode("");
    setLoading(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          policyTitle,
          jurisdiction,
          policyText,
          lenses: selectedLenses,
          passcode
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to analyze the policy.");
      }
      setAnalysis(data.analysis);
      setMode(data.mode || "ai");
    } catch (err: any) {
      setError(err.message || "Unable to analyze the policy.");
    } finally {
      setLoading(false);
    }
  }

  function exportCsv() {
    if (!analysis) return;
    const rows = [
      [
        "Perspective",
        "Likely position",
        "Core concern",
        "Possible benefits",
        "Possible risks",
        "Tradeoffs",
        "Affected groups",
        "Implementation questions",
        "Evidence needed"
      ],
      ...analysis.perspectives.map((p) => [
        p.lens,
        labelMap[p.likelyPosition] || p.likelyPosition,
        p.coreConcern,
        list(p.possibleBenefits),
        list(p.possibleRisks),
        list(p.tradeoffs),
        list(p.affectedGroups),
        list(p.implementationQuestions),
        list(p.evidenceNeeded)
      ])
    ];
    const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "policy-perspectives.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <section className="hero">
        <div className="container heroGrid">
          <div>
            <p className="eyebrow">Experimental legal-policy research tool</p>
            <h1>Policy Perspective Explorer</h1>
            <p className="lead">
              Compare how a policy proposal may look from different legal, social, economic, public health, environmental, implementation, and stakeholder perspectives.
            </p>
            <p className="subtle">
              The tool uses only the text you provide. It is designed for public-interest policy deliberation and does not provide legal advice.
            </p>
          </div>
          <div className="heroCard">
            <h2>How it works</h2>
            <ol>
              <li>Paste a policy proposal, regulation, bill summary, or reform idea.</li>
              <li>Select the perspectives you want to test.</li>
              <li>Review possible benefits, risks, tradeoffs, evidence needs, and questions for deliberation.</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="container workspace">
        <div className="inputPanel">
          <div className="panelHeader">
            <div>
              <p className="eyebrow small">Input</p>
              <h2>Policy text</h2>
            </div>
            <button className="secondary" onClick={loadSample} type="button">Load sample</button>
          </div>

          <label>
            Policy title
            <input value={policyTitle} onChange={(e) => setPolicyTitle(e.target.value)} placeholder="e.g. Draft Health Data Governance Regulation" />
          </label>

          <label>
            Jurisdiction or context
            <input value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)} placeholder="e.g. Indonesia, ASEAN, municipal government, global health treaty" />
          </label>

          <label>
            Policy proposal, article, regulation, or summary
            <textarea value={policyText} onChange={(e) => setPolicyText(e.target.value)} placeholder="Paste the policy text here..." rows={13} />
          </label>

          <div className="passcodeBox">
            <label>
              Optional passcode
              <input value={passcode} onChange={(e) => setPasscode(e.target.value)} placeholder="Leave blank unless the site owner set one" />
            </label>
            <p className="hint">Set PUBLIC_DEMO_PASSWORD in Vercel to require this field.</p>
          </div>
        </div>

        <div className="lensPanel">
          <p className="eyebrow small">Perspectives</p>
          <h2>Select lenses</h2>
          <p className="hint">Choose up to twelve. You can add custom lenses below.</p>

          <div className="lensGrid">
            {allLenses.map((lens) => (
              <label className={selectedLenses.includes(lens) ? "lens selected" : "lens"} key={lens}>
                <input type="checkbox" checked={selectedLenses.includes(lens)} onChange={() => toggleLens(lens)} />
                <span>{lens}</span>
              </label>
            ))}
          </div>

          <label>
            Custom lenses, one per line
            <textarea value={customLens} onChange={(e) => setCustomLens(e.target.value)} placeholder="e.g. Indigenous peoples perspective\nSmall business perspective\nYouth perspective" rows={4} />
          </label>

          <button className="primary" onClick={analyzePolicy} disabled={loading} type="button">
            {loading ? "Analyzing…" : "Analyze perspectives"}
          </button>
          {error && <p className="error">{error}</p>}
        </div>
      </section>

      {analysis && (
        <section className="container results">
          <div className="resultsHeader">
            <div>
              <p className="eyebrow small">Results {mode === "fallback" ? "· fallback mode" : ""}</p>
              <h2>Perspective analysis</h2>
            </div>
            <button className="secondary" onClick={exportCsv} type="button">Export CSV</button>
          </div>

          <div className="summaryCard">
            <h3>Neutral summary</h3>
            <p>{analysis.policySummary}</p>
            {analysis.assumptionsAndLimits.length > 0 && (
              <div>
                <h4>Assumptions and limits</h4>
                <ul>{analysis.assumptionsAndLimits.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            )}
          </div>

          <div className="perspectiveGrid">
            {analysis.perspectives.map((p) => (
              <article className="perspectiveCard" key={p.lens}>
                <div className="cardTop">
                  <h3>{p.lens}</h3>
                  <span className={`position ${p.likelyPosition}`}>{labelMap[p.likelyPosition] || p.likelyPosition}</span>
                </div>
                <p className="coreConcern">{p.coreConcern}</p>
                <div className="miniGrid">
                  <div><h4>Possible benefits</h4><ul>{p.possibleBenefits.map((i) => <li key={i}>{i}</li>)}</ul></div>
                  <div><h4>Possible risks</h4><ul>{p.possibleRisks.map((i) => <li key={i}>{i}</li>)}</ul></div>
                  <div><h4>Tradeoffs</h4><ul>{p.tradeoffs.map((i) => <li key={i}>{i}</li>)}</ul></div>
                  <div><h4>Evidence needed</h4><ul>{p.evidenceNeeded.map((i) => <li key={i}>{i}</li>)}</ul></div>
                </div>
                <details>
                  <summary>Implementation questions and affected groups</summary>
                  <h4>Affected groups</h4>
                  <ul>{p.affectedGroups.map((i) => <li key={i}>{i}</li>)}</ul>
                  <h4>Implementation questions</h4>
                  <ul>{p.implementationQuestions.map((i) => <li key={i}>{i}</li>)}</ul>
                </details>
              </article>
            ))}
          </div>

          <div className="bottomGrid">
            <div className="summaryCard">
              <h3>Cross-cutting tensions</h3>
              {analysis.crossCuttingTensions.map((t) => (
                <div className="tension" key={t.issue}>
                  <h4>{t.issue}</h4>
                  <p>{t.explanation}</p>
                  <p><strong>Possible bridge:</strong> {t.possibleBridge}</p>
                </div>
              ))}
            </div>

            <div className="summaryCard">
              <h3>Common ground and deliberation questions</h3>
              <h4>Possible common ground</h4>
              <ul>{analysis.possibleCommonGround.map((item) => <li key={item}>{item}</li>)}</ul>
              <h4>Questions for deliberation</h4>
              <ul>{analysis.questionsForDeliberation.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </div>

          <p className="disclaimer">{analysis.disclaimer}</p>
        </section>
      )}
    </main>
  );
}
