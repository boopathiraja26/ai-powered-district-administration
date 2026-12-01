# AI-Powered District Administration System

A synthetic, browser-based prototype for exploring connected citizen services, administrative operations, knowledge assistance and district operations intelligence.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), then choose **Explore the prototype** to select a workspace. The application uses Next.js 16, React 19, TypeScript, Tailwind CSS 4 and Lucide icons.

## Prototype workflows

- Citizen requests, officer-reviewed classification, certificate checklist review and outcome feedback.
- Administrative instructions, assignments, file movement, coordination dependencies, meetings and field inspections.
- Evidence descriptions, review reasons, status history, related-record links and evidence-backed verification.
- Local keyword search over a small set of illustrative documents, with source passages and abstention when no match is found.
- Calculated workload, lifecycle and deadline views, plus simulated IT controls for AI availability and sample-data reset.

The shared browser store persists demonstration roles, synthetic records and activity in `localStorage`. Use the IT / Administrator role to reset the sample data.

## Important limitations

This is not a production government service. Records, documents and activity are synthetic; role selection is a demonstration convenience, not authentication or secure authorization. AI classification, retrieval, extraction, audit history, integrations and notifications are simulated or local-only. There is no backend, real file upload, official document source or legally binding service decision.

## Verification commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start
```
