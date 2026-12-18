# TechSnitch Lead Capture

A dependency-free static landing page with a Vercel Serverless Function that forwards lead requests to ServiceNow. No database is required.

## Deploy to Vercel

1. Import this project into Vercel with the repository root set to this folder. Vercel serves `public/index.html` and deploys `api/lead.js` as a function; no build command is needed.
2. In the Vercel project settings, add `SN_INSTANCE_URL`, `SN_API_PATH`, `SN_API_USER`, and `SN_API_PASSWORD` for the Production environment (and Preview if needed). See `.env.example` for the expected values. Keep credentials in Vercel environment settings; never put them in the frontend.
3. Redeploy after adding or changing environment variables.

For local development, install the Vercel CLI and run `vercel dev` from this folder. Copy `.env.example` to `.env.local` and set the real values there. `.env.local` is ignored by Git.

The function forwards the submitted JSON payload to the configured ServiceNow endpoint and returns its JSON response. Ensure the ServiceNow integration user has permission to create TLCC leads.
