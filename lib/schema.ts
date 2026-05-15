export type PerspectiveResult = {
  lens: string;
  coreConcern: string;
  possibleBenefits: string[];
  possibleRisks: string[];
  tradeoffs: string[];
  affectedGroups: string[];
  implementationQuestions: string[];
  evidenceNeeded: string[];
  likelyPosition: "supportive" | "cautious" | "critical" | "mixed";
};

export type TensionResult = {
  issue: string;
  perspectivesInTension: string[];
  explanation: string;
  possibleBridge: string;
};

export type PolicyPerspectiveAnalysis = {
  policySummary: string;
  assumptionsAndLimits: string[];
  perspectives: PerspectiveResult[];
  crossCuttingTensions: TensionResult[];
  possibleCommonGround: string[];
  questionsForDeliberation: string[];
  disclaimer: string;
};

export const DEFAULT_LENSES = [
  "Legal and constitutional perspective",
  "Human rights and civil society perspective",
  "Economic and fiscal perspective",
  "Public health perspective",
  "Environmental and climate perspective",
  "Equity and vulnerable groups perspective",
  "Business and investment perspective",
  "Administrative and implementation perspective",
  "Local government and community perspective",
  "Technology, data, and innovation perspective"
];

export function cleanJsonText(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export function fallbackAnalysis(policyTitle: string, policyText: string, lenses: string[]): PolicyPerspectiveAnalysis {
  const excerpt = policyText.trim().replace(/\s+/g, " ").slice(0, 280);
  return {
    policySummary: policyTitle
      ? `${policyTitle}: ${excerpt}${policyText.length > 280 ? "…" : ""}`
      : `${excerpt}${policyText.length > 280 ? "…" : ""}`,
    assumptionsAndLimits: [
      "AI analysis was unavailable, so this is a limited template output.",
      "The tool has not verified external facts and relies only on the text entered by the user."
    ],
    perspectives: lenses.map((lens) => ({
      lens,
      coreConcern: "Review how this perspective would assess legal authority, distributional effects, implementation burden, and likely public-interest outcomes.",
      possibleBenefits: ["Potential benefits require review against the stated policy objective and affected groups."],
      possibleRisks: ["Potential risks require review of rights, costs, institutional capacity, and unintended consequences."],
      tradeoffs: ["The main tradeoffs should be assessed against proportionality, feasibility, and equity."],
      affectedGroups: ["Groups affected by the policy should be identified from the policy text and surrounding evidence."],
      implementationQuestions: ["Which institution is responsible?", "What resources are required?", "What accountability mechanism applies?"],
      evidenceNeeded: ["Legal basis", "Cost and capacity data", "Distributional impact evidence"],
      likelyPosition: "mixed"
    })),
    crossCuttingTensions: [
      {
        issue: "Evidence gap",
        perspectivesInTension: lenses.slice(0, 2),
        explanation: "Different perspectives may weigh benefits, burdens, and institutional feasibility differently.",
        possibleBridge: "Clarify objectives, affected groups, safeguards, and implementation responsibilities."
      }
    ],
    possibleCommonGround: ["Clarify policy objectives", "Identify affected groups", "Strengthen safeguards", "Improve implementation design"],
    questionsForDeliberation: ["What problem is the policy trying to solve?", "Who benefits and who bears the burden?", "What safeguards are needed?"],
    disclaimer: "This output is a screening aid only and does not constitute legal, policy, financial, or professional advice."
  };
}
