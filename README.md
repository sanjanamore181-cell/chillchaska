# ChillChaska

Use Node 22 and npm. Run `npm ci` followed by `npm run dev`. Visit http://localhost:3000/. No keys are needed to browse, customise, or pour. Use `npm run dev:studio` on port 5173 for hot reload while editing the original Vite studio.

- The Next.js App Router home at / is a frontend-only café. The hero rotates every six seconds. Pause it, choose a thumbnail or drag the hero. The slideshow stops offscreen, in hidden tabs and with reduced motion enabled. Try /#drink/caramel-latte or /#build. The intro runs once per session on a fresh home visit, unless reduced motion is on.
- A recipe follows the featured drink until edited or explicitly loaded. Reset restores its starting recipe. Load uses the current featured drink. Changes reset the interactive fill.
- /customize is the original React Three Fiber studio. Guest preview is limited to localhost, 127.0.0.1 and IPv6 loopback by the route in src/App.jsx. Restore the original protected route by removing the hostname branch. A guest cannot save an order or claim a reward. /orders still requires a real session. /chillchaska preserves the earlier homepage.
- The existing Supabase flows need the two VITE_SUPABASE values in .env before building the studio. Use database row policies to enforce access. Client routes alone do not secure data.

## Build and deploy

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, then `npm run start`. The build generates public/studio from the Vite source before building Next. Next rewrites the legacy routes to the studio HTML. Restart dev after changing the Vite source or rerun `npm run studio`.

For deployment use the Next.js preset, repository root, npm ci and npm run build with standard .next output. Set SITE_URL to the public origin for the share poster. Use a host that supports Next rewrites. The local start script binds to localhost. Use the host's Next runtime for production.

## Art and motion

The liquid splash, eight products and ingredient sheet were generated with OpenAI image generation for this project. Classic Matcha supplied the reference for the seven variations. The tutorial screenshots and written brief supplied direction only. Sharp exported transparent WebP products, thumbnail variants, sixteen ingredient crops and the share poster. The master PNGs are outside the runtime bundle. Archivo and DM Sans are served locally under public/fonts with their SIL Open Font Licenses. Icons come from Lucide.

The intro and hold experience are procedural SVG approximations. The liquid boundary, texture mask, ice and stream follow fill progress. There is no filmed pour, offline fluid simulation or exported reel. To supply footage, put matched portrait and landscape clips and a scrub sequence under public/pours and stills under public/posters. Replace the opening layer in app/Club.tsx with a muted inline player, retaining the skip and reduced motion paths in app/motion.ts. Use the same 2:3 product frame and align the rim near (50%, 20%) and base near (35%, 98%). Map the separate interactive frames to the clamped progress in app/Sections.tsx. Keep Glass.tsx as fallback.

The main site uses native scrolling with GSAP ScrollTrigger and Draggable. Native scrolling preserves mobile gestures and section links. The 3D studio uses a separate WebGL canvas. There is no checkout in the café and no automatic external generation or publishing.
