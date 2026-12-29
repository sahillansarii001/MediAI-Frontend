<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# MediAi_Frontend — AGENTS.md

Update only the sections and file entries affected by a change. Do not rewrite this entire file.

## 1. What is the project?

Next.js web frontend for MediAI, providing role-specific portals for patients, doctors, hospital admins, and super admins alongside public landing, auth, payment, and emergency scan pages.

## 2. Which stacks are used?

- Framework: Next.js 16 (App Router, Turbopack, React Compiler enabled), React 19, TypeScript
- Styling: Tailwind CSS 4, PostCSS, `clsx`, `tailwind-merge`, `lucide-react`, `Manrope` + `Inter` + `JetBrains Mono` fonts
- Motion and UI: `framer-motion`, `@radix-ui/react-tabs`, `@mui/material`, `react-hot-toast`
- Networking and real-time: Axios (`src/lib/apiClient.ts`), `socket.io-client` (`src/lib/socketClient.ts`), native WebRTC
- Client ML/media: `@vladmandic/face-api`, `browser-image-compression`, `jspdf`

## 3. What is decided?

- Keep all App Router URL segments unchanged (`/admin`, `/super-admin`, `/patient`, `/doctor`, `/auth`, `/login`, `/register`, `/dashboard`, `/emergency-scan`, `/payment`, `/testimonials`).
- Keep reusable UI outside `src/app/` under `src/components/{emergency,landing,layout,shared,ui}/`.
- Use `.ts` for logic/utilities and `.tsx` for files containing JSX across `src/` (replaced `jsconfig.json` with `tsconfig.json`).
- Landing page follows the Stitch "MediAI Ecosystem Redesign" palette (`#FFFFFF`, `#F4F8FF`, `#EAF5FF`, `#DCE7F5`, `#101B36`, `#2855FF`, `#262A72`, `#55D8F2`, `#16865D`, `#FF4545`) refined with `unslop` (flat surfaces, sentence-case headlines, no ambient glow blobs or gradient text, consistent `lucide-react` icons).
- `src/components/shared/Logo.tsx` uses the project's `/logo-icon.png` mark with a clean `Manrope` `MediAI` wordmark.
- Top landing experience uses the bowl-glow `96×60` canvas (`BowlGlowCanvas.tsx`), letter-by-letter reveals (`LetterReveal.tsx`), floating white pill navbar with scroll-triggered dot-to-arrow CTA, pinned statement, and `#0e1f3d` dark split (`Inter Tight` 400/500/600), flowing directly into the interactive MediAI sections below.
- Auth pages (`/auth/login`, `/auth/register`, `/auth/role-selection`) share the same cobalt/ice-blue/indigo palette, `.medical-grid` canvas, and landing imagery.
- `src/components/landing/LandingData.ts` and `LandingSections.tsx` are actively used by `src/app/page.tsx`.
- `SosStepCycler.tsx`, `ClinicalReportModal.tsx`, and `faceDetection.ts` remain unimported (kept for reference, not deleted).

## 4. What has been made?

- Public landing page, testimonials, guest SOS modal, floating emergency scan button, and public face-scan page.
- Auth flow: role selection, login (with OTP branch), registration (patient/doctor/hospital), forgot/reset password, and dashboard redirect.
- Patient portal: dashboard, AI symptom checker, prescription OCR, doctor recommendation, appointments, chat, video call, records, reports, reminders, pharmacy, emergency SOS, notifications, support tickets, profile, security.
- Doctor portal: dashboard, AI diagnosis, appointments, patient queue, patients, chat list & room, video call, reports, report verification, schedule, earnings, emergency scan, notifications, support tickets, settings, security.
- Hospital admin portal: dashboard, users, doctors, doctor verification, appointments, reports, emergency monitoring, ambulances, medicine stock, pharmacy, transactions, audit logs, support tickets, CMS placeholder, settings, security.
- Super admin portal: dashboard, admins CRUD & detail stats, doctors, doctor verification, patients, ambulances, emergency control, analytics, settings.
- Simulated payment checkout and success pages.

## 5. Which file is used for what

### Root and config
- `.env.example`: Template for `NEXT_PUBLIC_API_URL`.
- `.env.local`: Local backend URL config (not committed).
- `.gitignore`: Ignores `node_modules`, `.next`, and local env files.
- `AGENTS.md`: Next.js agent rules plus frontend project guide and full file map.
- `CLAUDE.md`: Points Claude tools to `@AGENTS.md`.
- `README.md`: Frontend setup and structure summary.
- `eslint.config.mjs`: ESLint flat configuration for Next.js.
- `next-env.d.ts`: Generated Next.js ambient types.
- `next.config.mjs`: Next.js config with React Compiler, `@` webpack alias, and Turbopack root.
- `package.json`: Frontend dependencies and `dev`, `build`, `start`, `lint` scripts.
- `package-lock.json`: Locked npm dependency tree.
- `postcss.config.mjs`: Tailwind CSS 4 PostCSS plugin config.
- `tsconfig.json`: TypeScript configuration with `@/*` path alias to `src/*`.

### `public/`
- `public/favicon.ico`: Browser tab icon.
- `public/hero_doctor.png`: Hero doctor image used on the landing page.
- `public/logo.png`: Full MediAI logo image.
- `public/logo-icon.png`: Compact MediAI icon mark.
- `public/landing/ai-clinical-processor.jpg`: Stitch landing workflow visual.
- `public/landing/doctor-julian-brooks.jpg`: Verified specialist portrait (Pediatrics).
- `public/landing/doctor-marcus-vance.jpg`: Verified specialist portrait (Cardiology) and consultation PiP.
- `public/landing/doctor-priya-nair.jpg`: Verified specialist portrait (Internal Medicine).
- `public/landing/doctor-verification-review.jpg`: Editorial daylight photograph of a medical credentialing desk used in the `03 — TRUST & VERIFICATION` landing section.
- `public/landing/ecosystem-installation-v4.jpg`: Bespoke 3D isometric light-theme connected healthcare ecosystem diorama (Patient, Doctor, Records, Hospital linked to central hub).
- `public/landing/hero-ecosystem.jpg`: Stitch landing hero ecosystem visual.
- `public/landing/login-clinical-backdrop.jpg`: Editorial hospital workstation photograph used as the full-bleed backdrop across auth pages (`/auth/login`, `/auth/register`, `/auth/role-selection`, `/auth/forgot-password`, `/auth/reset-password`).
- `public/landing/patient-consultation.jpg`: Stitch HD video consultation preview image.
- `public/models/face_landmark_68_model-shard1`: Browser landmark model weights.
- `public/models/face_landmark_68_model-weights_manifest.json`: Browser landmark model manifest.
- `public/models/face_recognition_model-shard1`: Browser face recognition weights shard 1.
- `public/models/face_recognition_model-shard2`: Browser face recognition weights shard 2.
- `public/models/face_recognition_model-weights_manifest.json`: Browser face recognition manifest.
- `public/models/ssd_mobilenetv1_model-shard1`: Browser SSD MobileNet v1 weights shard 1.
- `public/models/ssd_mobilenetv1_model-shard2`: Browser SSD MobileNet v1 weights shard 2.
- `public/models/ssd_mobilenetv1_model-weights_manifest.json`: Browser SSD MobileNet v1 manifest.
- `public/models/tiny_face_detector_model.bin`: Browser Tiny Face Detector weights.
- `public/models/tiny_face_detector_model-weights_manifest.json`: Browser Tiny Face Detector manifest.

### `src/app/` (root and public routes)
- `src/app/apple-icon.png`: Apple touch icon metadata asset.
- `src/app/globals.css`: Tailwind v4 import and global CSS theme styles.
- `src/app/icon.png`: App Router favicon metadata asset.
- `src/app/layout.tsx`: Root layout loading fonts, `AuthProvider`, and `Toaster`.
- `src/app/page.tsx`: Landing page with SOS modal and emergency scan shortcut.
- `src/app/dashboard/page.tsx`: Redirects authenticated users to their role dashboard.
- `src/app/emergency-scan/page.tsx`: Public emergency face scan page using `FaceScanner`.
- `src/app/login/page.tsx`: Route alias re-exporting `/auth/login`.
- `src/app/register/page.tsx`: Route alias re-exporting `/auth/register`.
- `src/app/testimonials/page.tsx`: Patient and doctor testimonials page.

### `src/app/auth/` and `src/app/payment/`
- `src/app/auth/forgot-password/page.tsx`: Password reset request form.
- `src/app/auth/login/page.tsx`: Login and doctor/user OTP verification form.
- `src/app/auth/register/page.tsx`: Multi-role registration wizard (patient, doctor, hospital).
- `src/app/auth/reset-password/page.tsx`: Reset password submission using URL token.
- `src/app/auth/role-selection/page.tsx`: Role chooser linking to registration flows.
- `src/app/payment/checkout/page.tsx`: Simulated payment checkout page.
- `src/app/payment/success/page.tsx`: Payment confirmation screen.

### `src/app/admin/` (Hospital Admin portal)
- `src/app/admin/layout.tsx`: Admin auth guard, socket listeners, sidebar, and topbar.
- `src/app/admin/page.tsx`: Redirects `/admin` to `/admin/dashboard`.
- `src/app/admin/ambulances/page.tsx`: Ambulance fleet management UI.
- `src/app/admin/appointments/page.tsx`: Appointment list, edit, and cancellation UI.
- `src/app/admin/audit-logs/page.tsx`: Searchable audit log viewer.
- `src/app/admin/cms/page.tsx`: Placeholder CMS page using `EmptySectionPlaceholder`.
- `src/app/admin/dashboard/page.tsx`: Admin overview metrics and cards.
- `src/app/admin/doctor-verification/page.tsx`: Doctor verification view (shows approve/reject only for `super_admin`; backend enforces `super_admin`).
- `src/app/admin/doctors/page.tsx`: Doctor CRUD and status list.
- `src/app/admin/emergency-monitoring/page.tsx`: Active emergency case monitor and status updates.
- `src/app/admin/medicine-stock/page.tsx`: Medicine inventory CRUD and stock adjustments.
- `src/app/admin/pharmacy/page.tsx`: Pharmacy order tracking and status updates.
- `src/app/admin/reports/page.tsx`: Medical reports listing, modal viewer, and PDF export.
- `src/app/admin/settings/page.tsx`: Hospital admin settings form.
- `src/app/admin/settings/security/page.tsx`: Admin password change page.
- `src/app/admin/support-tickets/page.tsx`: Support ticket queue and replies.
- `src/app/admin/transactions/page.tsx`: Payment transaction table and management.
- `src/app/admin/users/page.tsx`: Patient account CRUD and suspension controls.

### `src/app/doctor/` (Doctor portal)
- `src/app/doctor/layout.tsx`: Doctor auth guard, incoming request/call alerts, sidebar, topbar.
- `src/app/doctor/page.tsx`: Redirects `/doctor` to `/doctor/dashboard`.
- `src/app/doctor/ai-diagnosis/page.tsx`: Doctor-side AI diagnostic helper view.
- `src/app/doctor/appointments/page.tsx`: Approve, reschedule, and manage appointments.
- `src/app/doctor/chat/page.tsx`: Doctor chat session list.
- `src/app/doctor/chat/[id]/page.tsx`: Live doctor chat room, media upload, call controls, report editing.
- `src/app/doctor/dashboard/page.tsx`: Doctor greeting, status controls, stats, and upcoming work.
- `src/app/doctor/earnings/page.tsx`: Earnings summary view (uses `/doctors/transactions`).
- `src/app/doctor/emergency-scan/page.tsx`: Verified doctor emergency face scan with full patient record output.
- `src/app/doctor/notifications/page.tsx`: Doctor notification feed.
- `src/app/doctor/patient-queue/page.tsx`: Incoming consultation request queue.
- `src/app/doctor/patients/page.tsx`: Doctor's patient directory and history drawer.
- `src/app/doctor/report-verification/page.tsx`: Review and approve draft reports.
- `src/app/doctor/reports/page.tsx`: Doctor reports list and actions.
- `src/app/doctor/schedule/page.tsx`: Weekly availability and break schedule editor.
- `src/app/doctor/settings/page.tsx`: Doctor profile and break settings.
- `src/app/doctor/settings/security/page.tsx`: Doctor password change page.
- `src/app/doctor/support-tickets/page.tsx`: Doctor support ticket submission and history.
- `src/app/doctor/video-call/page.tsx`: Mounts `VideoCallRoom` with `role="doctor"`.

### `src/app/patient/` (Patient portal)
- `src/app/patient/layout.tsx`: Patient auth guard, incoming consultation/call/follow-up modals, sidebar, topbar.
- `src/app/patient/appointments/page.tsx`: Book, pay, reschedule, cancel, and join appointments.
- `src/app/patient/chat/page.tsx`: Patient chat dashboard and active consultation room.
- `src/app/patient/chat/[id]/page.tsx`: Redirects `/patient/chat/:id` to `/patient/chat?doctorId=:id`.
- `src/app/patient/dashboard/page.tsx`: Vitals overview, reminders, upcoming appointments, and alerts.
- `src/app/patient/doctor-recommendation/page.tsx`: Specialist search, instant consult, and booking modal.
- `src/app/patient/emergency/page.tsx`: Patient SOS trigger and emergency history.
- `src/app/patient/notifications/page.tsx`: Patient notification list.
- `src/app/patient/pharmacy/page.tsx`: Browse stock, place medicine orders, and track delivery.
- `src/app/patient/prescription-ocr/page.tsx`: Upload prescription image, run OCR, review/edit extracted drugs.
- `src/app/patient/profile/page.tsx`: Profile, medical history, avatar, and face-scan enrollment.
- `src/app/patient/profile/security/page.tsx`: Patient password change page.
- `src/app/patient/records/page.tsx`: Uploaded medical documents vault.
- `src/app/patient/reminders/page.tsx`: Medicine reminder CRUD and taken/skipped status.
- `src/app/patient/reports/page.tsx`: View approved reports and download PDFs.
- `src/app/patient/support-tickets/page.tsx`: Patient support tickets.
- `src/app/patient/symptom-checker/page.tsx`: Conversational AI symptom checker with specialist suggestions.
- `src/app/patient/video-call/page.tsx`: Mounts `VideoCallRoom` with `role="patient"`.

### `src/app/super-admin/` (Super Admin portal)
- `src/app/super-admin/layout.tsx`: Super admin auth guard, global emergency socket listener, sidebar, topbar.
- `src/app/super-admin/page.tsx`: Server redirect from `/super-admin` to `/super-admin/dashboard`.
- `src/app/super-admin/admins/page.tsx`: Hospital/admin account CRUD and verification actions.
- `src/app/super-admin/admins/[id]/page.tsx`: Per-admin resource statistics page.
- `src/app/super-admin/ambulances/page.tsx`: Global ambulance fleet tracking and management.
- `src/app/super-admin/analytics/page.tsx`: Platform-wide analytics cards and metrics.
- `src/app/super-admin/dashboard/page.tsx`: Super admin overview dashboard.
- `src/app/super-admin/doctor-verification/page.tsx`: Approve/reject pending doctor registrations.
- `src/app/super-admin/doctors/page.tsx`: Global doctor directory and controls.
- `src/app/super-admin/emergency-control/page.tsx`: Assign, dispatch, and resolve SOS cases.
- `src/app/super-admin/patients/page.tsx`: Global patient directory and management.
- `src/app/super-admin/settings/page.tsx`: Platform-wide settings editor.

### `src/components/`
- `src/components/auth/AuthSplitShell.tsx`: Shared split-screen auth shell with clinical workstation backdrop, interactive pitch slides, floating white card container, and `AuthPrimaryButton` (`#0b1d3a` pill with `#2fe0d0` arrow hover).
- `src/components/emergency/FloatingEmergencyScanButton.tsx`: Floating link button to `/emergency-scan`.
- `src/components/emergency/GuestSosModal.tsx`: Public SOS trigger modal sending GPS coordinates without login.
- `src/components/landing/BowlGlowCanvas.tsx`: Fixed `96×60` signed-distance-field canvas rendering the scroll-reactive cyan/lavender bowl glow anchored to `#statement` progress so the rim stays visible through the hero and pinned statement.
- `src/components/landing/DarkSplitSection.tsx`: Compact light-theme 45/55 Clinical Workflow section using Material UI (`@mui/material`), three ruled rows, primary/secondary actions, and the realistic telemedicine consultation photograph.
- `src/components/landing/EcosystemTrustShowcase.tsx`: 3D connected healthcare ecosystem installation with floating circular MediAI hub, hover-reactive glowing SVG pathways, and compact glass pins for Patient, Doctor, Records, and Hospital.
- `src/components/landing/Footer.tsx`: Layered card landing footer (`max-w-7xl`) with MediAI logo mark, social links, 3 directory columns, and legal bar.
- `src/components/landing/LandingData.ts`: Typed data for landing navigation, ecosystem workspaces, verified specialists, benchmarks, and FAQ items.
- `src/components/landing/LetterReveal.tsx`: Word-preserving character splitter and blur/color reveal painter for hero, statement, and dark-split headlines.
- `src/components/landing/NorMaHeroSection.tsx`: Active landing navbar (`NorMaNavbar`) and clean editorial hero (`NorMaHeroSection`) with un-occluded `16:9` ecosystem visual, atmospheric cyan/lavender horizon wash, and 3-column summary strip.
- `src/components/landing/ScrollReveal.tsx`: Directional (`up`, `left`, `right`) `framer-motion` `whileInView` entrance wrapper with reduced-motion support.
- `src/components/landing/TypingStatement.tsx`: Sticky scroll-driven typewriter reveal for `#statement` that pins in place until all text types out on scroll (with reduced-motion fallback).
- `src/components/landing/LandingSections.tsx`: Modular Stitch-aligned landing page sections (hero stage, ecosystem switcher, consultation preview, OCR vault & emergency ID, interactive report approval workflow, filterable doctors, benchmarks, FAQ).
- `src/components/landing/SosStepCycler.tsx`: 4-step SOS animation timer wrapper (currently unused by `page.tsx`).
- `src/components/layout/Sidebar.tsx`: Role-aware navigation sidebar.
- `src/components/layout/Topbar.tsx`: Top bar with notifications dropdown, status, and logout.
- `src/components/shared/ChangePasswordForm.tsx`: Shared password-change form used in admin, doctor, and patient security pages.
- `src/components/shared/ChatWindow.tsx`: Shared chat message list, read ticks, typing indicator, voice/image input.
- `src/components/shared/DashboardMotion.tsx`: Spring-based staggered entrance wrapper (`DashboardReveal`) and route-keyed page transition (`DashboardPageTransition`) with reduced-motion support.
- `src/components/shared/ClinicalReportModal.tsx`: Reusable clinical report editor modal (currently unused).
- `src/components/shared/EmptySectionPlaceholder.tsx`: Empty-state placeholder used by `/admin/cms`.
- `src/components/shared/FaceScanner.tsx`: Camera capture and photo upload scanner component.
- `src/components/shared/IncomingCallModal.tsx`: Ringing call prompt with accept/decline actions.
- `src/components/shared/Logo.tsx`: Brand logo link component.
- `src/components/shared/MediaUploadButton.tsx`: Image picker uploading symptom/chat images to `/ai/upload-symptom-image`.
- `src/components/shared/SplashScreen.tsx`: Animated full-screen MediAI intro splash screen with ECG trace, rotating telemetry rings, shockwave logo reveal, and progress bar.
- `src/components/shared/StatCard.tsx`: Reusable KPI stat card.
- `src/components/shared/VideoCallRoom.tsx`: Peer-to-peer WebRTC audio/video room over Socket.IO signaling.
- `src/components/ui/badge.tsx`: Styled status badge primitive.
- `src/components/ui/button.tsx`: Styled button primitive.
- `src/components/ui/card.tsx`: Card layout primitives.
- `src/components/ui/ClockTimePicker.tsx`: Interactive MUI analog clock time picker used in medication reminders.
- `src/components/ui/empty-state.tsx`: Empty-list UI helper.
- `src/components/ui/FlyingLaunchPlane.tsx`: Flying launch-plane overlay animation triggered on SOS and support-ticket submit.
- `src/components/ui/input.tsx`: Form input and label primitives.
- `src/components/ui/modal.tsx`: Accessible dialog/modal wrapper.
- `src/components/ui/skeleton.tsx`: Loading skeleton block.
- `src/components/ui/table.tsx`: Table layout primitives.
- `src/components/ui/tabs.tsx`: Tab switcher wrapping `@radix-ui/react-tabs`.

### `src/context/` and `src/lib/`
- `src/context/AuthContext.tsx`: Auth state (`user`, `token`, `role`, `authLoaded`), login/logout, storage sync, `/auth/me` verification, doctor status socket sync.
- `src/lib/apiClient.ts`: Axios instance with bearer token injection and refresh-token retry queue.
- `src/lib/faceDetection.ts`: Client-side `@vladmandic/face-api` model loader and 128-d embedding helper (currently unused).
- `src/lib/socketClient.ts`: Singleton `socket.io-client` connection helper (sends the JWT access token in the handshake `auth`).
- `src/lib/utils.ts`: `cn` Tailwind class merger and `formatDoctorName` helper.

### `src/types/`
- `src/types/global.d.ts`: Window augmentation for `webkitAudioContext`, WebRTC audio ref, active chat ID, and SpeechRecognition.
- `src/types/index.ts`: Shared frontend domain types (`UserRole`, `DailyBreakConfig`, `AuthUser`, `SpecialistCard`, `ConsultationReportDraft`).

## 6. Which features are used?

App Router role-based layouts, Axios token refresh, Socket.IO real-time events, WebRTC calls, camera capture, client PDF generation, OCR review/editing, `formatDoctorName` normalization, toast notifications, responsive sidebar drawers.

## 7. What is the use of that feature?

- **Role-based layouts & token refresh**: Protect portal routes and keep sessions alive across 15m access token expiry.
- **Socket.IO & WebRTC**: Deliver live chat messages, typing/seen indicators, emergency alerts, call reminders, and video consultations.
- **Camera capture & OCR review**: Let patients scan prescriptions or enroll/scan faces and correct uncertain medicine text.
- **PDF export (`jspdf`)**: Let patients and admins download verified clinical reports offline.
- **`formatDoctorName`**: Prevents duplicate `Dr. Dr.` titles when doctor names already include a prefix.
