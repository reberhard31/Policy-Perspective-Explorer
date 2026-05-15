import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { buildPolicyPrompt } from "@/lib/prompt";
import { cleanJsonText, DEFAULT_LENSES, fallbackAnalysis, PolicyPerspectiveAnalysis } from "@/lib/schema";

export const runtime = "nodejs";

type AnalyzeRequest = {
  policyTitle?: string;
  jurisdiction?: string;
  policyText?: string;
  lenses?: string[];
  passcode?: string;
};

function normalizeLenses(input: unknown): string[] {
  if (!Array.isArray(input)) return DEFAULT_LENSES.slice(0, 6);
  const cleaned = input
    .map((item) => String(item || "").trim())
    .filter(Boolean)
    .slice(0, 12);
  return cleaned.length ? cleaned : DEFAULT_LENSES.slice(0, 6);
}

function isValidLikelyPosition(value: unknown) {
  return ["supportive", "cautious", "critical", "mixed"].includes(String(value));
}

function validateAnalysis(value: any): PolicyPerspectiveAnalysis | null {
  if (!value || typeof value !== "object") return null;
  if (!Array.isArray(value.perspectives)) return null;

  const perspectives = value.perspectives.map((p: any) => ({
    lens: String(p?.lens || "Perspective"),
    coreConcern: String(p?.coreConcern || "Not specified."),
    possibleBenefits: Array.isArray(p?.possibleBenefits) ? p.possibleBenefits.map(String) : [],
    possibleRisks: Array.isArray(p?.possibleRisks) ? p.possibleRisks.map(String) : [],
    tradeoffs: Array.isArray(p?.tradeoffs) ? p.tradeoffs.map(String) : [],
    affectedGroups: Array.isArray(p?.affectedGroups) ? p.affectedGroups.map(String) : [],
    implementationQuestions: Array.isArray(p?.implementationQuestions) ? p.implementationQuestions.map(String) : [],
    evidenceNeeded: Array.isArray(p?.evidenceNeeded) ? p.evidenceNeeded.map(String) : [],
    likelyPosition: isValidLikelyPosition(p?.likelyPosition) ? p.likelyPosition : "mixed"
  }));

  return {
    policySummary: String(value.policySummary || "Summary unavailable."),
    assumptionsAndLimits: Array.isArray(value.assumptionsAndLimits) ? value.assumptionsAndLimits.map(String) : [],
    perspectives,
    crossCuttingTensions: Array.isArray(value.crossCuttingTensions)
      ? value.crossCuttingTensions.map((t: any) => ({
          issue: String(t?.issue || "Tension"),
          perspectivesInTension: Array.isArray(t?.perspectivesInTension) ? t.perspectivesInTension.map(String) : [],
          explanation: String(t?.explanation || ""),
          possibleBridge: String(t?.possibleBridge || "")
        }))
      : [],
    possibleCommonGround: Array.isArray(value.possibleCommonGround) ? value.possibleCommonGround.map(String) : [],
    questionsForDeliberation: Array.isArray(value.questionsForDeliberation) ? value.questionsForDeliberation.map(String) : [],
    disclaimer: String(value.disclaimer || "This output is a screening aid only and does not constitute legal, policy, financial, or professional advice.")
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AnalyzeRequest;
    const policyTitle = String(body.policyTitle || "").trim();
    const jurisdiction = String(body.jurisdiction || "").trim();
    const policyText = String(body.policyText || "").trim();
    const lenses = normalizeLenses(body.lenses);

    const expectedPasscode = (process.env.PUBLIC_DEMO_PASSWORD || "").trim();
    if (expectedPasscode && String(body.passcode || "") !== expectedPasscode) {
      return NextResponse.json({ error: "Invalid passcode." }, { status: 401 });
    }

    if (!policyText || policyText.length < 40) {
      return NextResponse.json({ error: "Please provide at least a short policy text or summary." }, { status: 400 });
    }

    const maxChars = Number(process.env.MAX_POLICY_CHARS || 30000);
    if (policyText.length > maxChars) {
      return NextResponse.json({ error: `The policy text is too long. Please keep it under ${maxChars.toLocaleString()} characters.` }, { status: 413 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({
        analysis: fallbackAnalysis(policyTitle, policyText, lenses),
        mode: "fallback"
      });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const prompt = buildPolicyPrompt({ policyTitle, jurisdiction, policyText, lenses });
    const model = process.env.OPENAI_MODEL || "gpt-5-mini";

    const response = await client.responses.create({
      model,
      instructions:
        "You are a neutral legal-policy analysis assistant. Produce balanced, nonpartisan, non-advisory analysis. Do not invent external facts. Return only valid JSON.",
      input: prompt
    });

    const text = response.output_text || "";
    const parsed = JSON.parse(cleanJsonText(text));
    const analysis = validateAnalysis(parsed);

    if (!analysis) {
      return NextResponse.json({
        analysis: fallbackAnalysis(policyTitle, policyText, lenses),
        mode: "fallback",
        warning: "The model response could not be validated, so a fallback template was returned."
      });
    }

    return NextResponse.json({ analysis, mode: "ai" });
  } catch (error: any) {
    console.error("Analysis error", error);
    return NextResponse.json(
      {
        error: error?.message || "Unable to analyze the policy. Please try again with a shorter text."
      },
      { status: 500 }
    );
  }
}
