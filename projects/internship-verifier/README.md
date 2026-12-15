# Internship Verifier

A responsive, browser-based internship-offer safety checker built with HTML, CSS, JavaScript and Supabase.

## Features

- Check offer messages for common warning signs and display a risk score.
- Inspect a company website or recruiter email domain.
- Submit anonymous reports about suspicious internship offers.
- View reports, campus alerts and verified-company entries.
- Placement-cell login controls publishing of campus alerts and verified companies.
- Awareness hub with common internship-scam patterns and safety guidance.

## Project files

- `index.html` — page structure and interface
- `style.css` — responsive styling and themes
- `script.js` — offer checks, report handling and Supabase client integration
- `supabase-setup.sql` — database tables and Row Level Security policies

## Run locally

Open `index.html` in a browser. The offer checker works locally; shared reports and campus data require Supabase configuration.

## Supabase setup

1. Create a Supabase project.
2. Open the SQL Editor and run `supabase-setup.sql`.
3. In `script.js`, replace `YOUR_SUPABASE_URL` with your project URL.
4. Replace `YOUR_SUPABASE_ANON_KEY` with the project's publishable/anon key.
5. Never put a Supabase service-role or secret key in frontend code.
6. Enable the required Supabase Auth user for the placement-cell account before using the staff login.

## Important notes

- This project provides warning signals, not a definitive verification or guarantee that an offer is genuine.
- Domain age and company registration checks open external resources; they are not automatically verified by this app.
- Reports can contain allegations about real organisations. Review and moderate reports before treating them as confirmed facts.
- Configure and test Supabase policies and authentication before using the shared reporting feature with real users.
