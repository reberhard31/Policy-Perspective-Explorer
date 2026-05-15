export function buildPolicyPrompt(args: {
  policyTitle: string;
  jurisdiction: string;
  policyText: string;
  lenses: string[];
}) {
  const { policyTitle, jurisdiction, policyText, lenses } = args;

  return `Analyze the following policy proposal or regulatory text from multiple perspectives.

Policy title: ${policyTitle || "Not provided"}
Jurisdiction/context: ${jurisdiction || "Not provided"}
Selected perspectives/lenses:
${lenses.map((lens, index) => `${index + 1}. ${lens}`).join("\n")}

Policy text or summary:
${policyText}

Instructions:
- Use only the policy text and context provided by the user.
- Do not invent factual claims, statistics, case law, institutional positions, or current events.
- If evidence is needed but not provided, say so under evidenceNeeded.
- The purpose is to help visitors see policy tradeoffs from different perspectives, not to advocate one position.
- Use clear, neutral language suitable for a public-interest legal and policy website.
- Distinguish possible benefits, possible risks, tradeoffs, implementation questions, and evidence needs.
- Keep each bullet concise.
- Return only valid JSON matching this exact schema:
{
  "policySummary": "string",
  "assumptionsAndLimits": ["string"],
  "perspectives": [
    {
      "lens": "string",
      "coreConcern": "string",
      "possibleBenefits": ["string"],
      "possibleRisks": ["string"],
      "tradeoffs": ["string"],
      "affectedGroups": ["string"],
      "implementationQuestions": ["string"],
      "evidenceNeeded": ["string"],
      "likelyPosition": "supportive | cautious | critical | mixed"
    }
  ],
  "crossCuttingTensions": [
    {
      "issue": "string",
      "perspectivesInTension": ["string"],
      "explanation": "string",
      "possibleBridge": "string"
    }
  ],
  "possibleCommonGround": ["string"],
  "questionsForDeliberation": ["string"],
  "disclaimer": "string"
}`;
}
