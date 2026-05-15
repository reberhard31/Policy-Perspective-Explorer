# Policy Perspective Explorer

A deployable Next.js prototype for helping visitors view a policy proposal from multiple perspectives.

The tool lets users paste a policy proposal, regulation, bill summary, or reform idea; select analytical lenses or stakeholder perspectives; and generate a neutral structured analysis of possible benefits, risks, tradeoffs, implementation questions, affected groups, and evidence needs.

## What it does

- Accepts a policy title, jurisdiction/context, and policy text.
- Lets users select default perspectives and add custom perspectives.
- Uses the OpenAI Responses API to generate a structured multi-perspective analysis.
- Exports perspective-level results as CSV.
- Includes an optional simple passcode for public demos.

## Important limitations

This tool is a screening and deliberation aid. It does not provide legal advice, does not verify external facts, and should not replace doctrinal legal analysis, statutory interpretation, stakeholder consultation, or institutional review.

The model is instructed to use only the text provided by the user. If external evidence is needed, it should list that need rather than invent facts.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

```bash
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-5-mini
PUBLIC_DEMO_PASSWORD=optional_simple_passcode
MAX_POLICY_CHARS=30000
```

`OPENAI_API_KEY` is required for AI-generated analysis. Without it, the app returns a limited fallback template.

## Deployment on Vercel

1. Create a GitHub repository.
2. Upload the project files so `package.json` is at the repository root.
3. Import the repository into Vercel.
4. Add the environment variables above in Vercel.
5. Deploy.

## WordPress integration

Use the `wordpress-embed.html` file if your WordPress plan permits iframes. Otherwise, create a WordPress page that links to the Vercel app.
