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

- Framework: Next.js 16 (App Router, Turbopack, React Compiler enabled), React 19
- Styling: Tailwind CSS 4, PostCSS, `clsx`, `tailwind-merge`, `lucide-react`
- Motion and UI: `framer-motion`, `@radix-ui/react-tabs`, `react-hot-toast`
- Networking and real-time: Axios (`src/lib/apiClient.js`), `socket.io-client` (`src/lib/socketClient.js`), native WebRTC
- Client ML/media: `@vladmandic/face-api`, `browser-image-compression`, `jspdf`

## 3. What is decided?

- Keep all App Router URL segments unchanged (`/admin`, `/super-admin`, `/patient`, `/doctor`, `/auth`, `/login`, `/register`, `/dashboard`, `/emergency-scan`, `/payment`, `/testimonials`).
- Keep reusable UI outside `src/app/` under `src/components/{emergency,landing,layout,shared,ui}/`.
- Use `.jsx` for files containing JSX (`src/app/layout.jsx`, `src/context/AuthContext.jsx`).
- Name shared clients explicitly (`apiClient.js`, `socketClient.js`, `faceDetection.js`).
- Keep `src/components/ui/` in lowercase/kebab-case and domain/shared components in PascalCase.
- Preserve both Next.js generated blocks at the top of this file verbatim.
- `LandingSections.jsx`, `SosStepCycler.jsx`, `ClinicalReportModal.jsx`, and `faceDetection.js` are currently unimported (kept for reference, not deleted).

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
- `jsconfig.json`: `@/*` path alias to `src/*`.
- `next-env.d.ts`: Generated Next.js ambient types.
- `next.config.mjs`: Next.js config with React Compiler, `@` webpack alias, and Turbopack root.
- `package.json`: Frontend dependencies and `dev`, `build`, `start`, `lint` scripts.
- `package-lock.json`: Locked npm dependency tree.
- `postcss.config.mjs`: Tailwind CSS 4 PostCSS plugin config.

### `public/`
- `public/favicon.ico`: Browser tab icon.
- `public/hero_doctor.png`: Hero doctor image used on the landing page.
- `public/logo.png`: Full MediAI logo image.
- `public/logo-icon.png`: Compact MediAI icon mark.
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
- `src/app/layout.jsx`: Root layout loading fonts, `AuthProvider`, and `Toaster`.
- `src/app/page.jsx`: Landing page with SOS modal and emergency scan shortcut.
- `src/app/dashboard/page.jsx`: Redirects authenticated users to their role dashboard.
- `src/app/emergency-scan/page.jsx`: Public emergency face scan page using `FaceScanner`.
- `src/app/login/page.jsx`: Route alias re-exporting `/auth/login`.
- `src/app/register/page.jsx`: Route alias re-exporting `/auth/register`.
- `src/app/testimonials/page.jsx`: Patient and doctor testimonials page.

### `src/app/auth/` and `src/app/payment/`
- `src/app/auth/forgot-password/page.jsx`: Password reset request form.
- `src/app/auth/login/page.jsx`: Login and doctor/user OTP verification form.
- `src/app/auth/register/page.jsx`: Multi-role registration wizard (patient, doctor, hospital).
- `src/app/auth/reset-password/page.jsx`: Reset password submission using URL token.
- `src/app/auth/role-selection/page.jsx`: Role chooser linking to registration flows.
- `src/app/payment/checkout/page.jsx`: Simulated payment checkout page.
- `src/app/payment/success/page.jsx`: Payment confirmation screen.

### `src/app/admin/` (Hospital Admin portal)
- `src/app/admin/layout.jsx`: Admin auth guard, socket listeners, sidebar, and topbar.
- `src/app/admin/page.jsx`: Redirects `/admin` to `/admin/dashboard`.
- `src/app/admin/ambulances/page.jsx`: Ambulance fleet management UI.
- `src/app/admin/appointments/page.jsx`: Appointment list, edit, and cancellation UI.
- `src/app/admin/audit-logs/page.jsx`: Searchable audit log viewer.
- `src/app/admin/cms/page.jsx`: Placeholder CMS page using `EmptySectionPlaceholder`.
- `src/app/admin/dashboard/page.jsx`: Admin overview metrics and cards.
- `src/app/admin/doctor-verification/page.jsx`: Doctor verification view (shows approve/reject only for `super_admin`; backend enforces `super_admin`).
- `src/app/admin/doctors/page.jsx`: Doctor CRUD and status list.
- `src/app/admin/emergency-monitoring/page.jsx`: Active emergency case monitor and status updates.
- `src/app/admin/medicine-stock/page.jsx`: Medicine inventory CRUD and stock adjustments.
- `src/app/admin/pharmacy/page.jsx`: Pharmacy order tracking and status updates.
- `src/app/admin/reports/page.jsx`: Medical reports listing, modal viewer, and PDF export.
- `src/app/admin/settings/page.jsx`: Hospital admin settings form.
- `src/app/admin/settings/security/page.jsx`: Admin password change page.
- `src/app/admin/support-tickets/page.jsx`: Support ticket queue and replies.
- `src/app/admin/transactions/page.jsx`: Payment transaction table and management.
- `src/app/admin/users/page.jsx`: Patient account CRUD and suspension controls.

### `src/app/doctor/` (Doctor portal)
- `src/app/doctor/layout.jsx`: Doctor auth guard, incoming request/call alerts, sidebar, topbar.
- `src/app/doctor/page.jsx`: Redirects `/doctor` to `/doctor/dashboard`.
- `src/app/doctor/ai-diagnosis/page.jsx`: Doctor-side AI diagnostic helper view.
- `src/app/doctor/appointments/page.jsx`: Approve, reschedule, and manage appointments.
- `src/app/doctor/chat/page.jsx`: Doctor chat session list.
- `src/app/doctor/chat/[id]/page.jsx`: Live doctor chat room, media upload, call controls, report editing.
- `src/app/doctor/dashboard/page.jsx`: Doctor greeting, status controls, stats, and upcoming work.
- `src/app/doctor/earnings/page.jsx`: Earnings summary view (uses `/doctors/transactions`).
- `src/app/doctor/emergency-scan/page.jsx`: Verified doctor emergency face scan with full patient record output.
- `src/app/doctor/notifications/page.jsx`: Doctor notification feed.
- `src/app/doctor/patient-queue/page.jsx`: Incoming consultation request queue.
- `src/app/doctor/patients/page.jsx`: Doctor's patient directory and history drawer.
- `src/app/doctor/report-verification/page.jsx`: Review and approve draft reports.
- `src/app/doctor/reports/page.jsx`: Doctor reports list and actions.
- `src/app/doctor/schedule/page.jsx`: Weekly availability and break schedule editor.
- `src/app/doctor/settings/page.jsx`: Doctor profile and break settings.
- `src/app/doctor/settings/security/page.jsx`: Doctor password change page.
- `src/app/doctor/support-tickets/page.jsx`: Doctor support ticket submission and history.
- `src/app/doctor/video-call/page.jsx`: Mounts `VideoCallRoom` with `role="doctor"`.

### `src/app/patient/` (Patient portal)
- `src/app/patient/layout.jsx`: Patient auth guard, incoming consultation/call/follow-up modals, sidebar, topbar.
- `src/app/patient/appointments/page.jsx`: Book, pay, reschedule, cancel, and join appointments.
- `src/app/patient/chat/page.jsx`: Patient chat dashboard and active consultation room.
- `src/app/patient/chat/[id]/page.jsx`: Redirects `/patient/chat/:id` to `/patient/chat?doctorId=:id`.
- `src/app/patient/dashboard/page.jsx`: Vitals overview, reminders, upcoming appointments, and alerts.
- `src/app/patient/doctor-recommendation/page.jsx`: Specialist search, instant consult, and booking modal.
- `src/app/patient/emergency/page.jsx`: Patient SOS trigger and emergency history.
- `src/app/patient/notifications/page.jsx`: Patient notification list.
- `src/app/patient/pharmacy/page.jsx`: Browse stock, place medicine orders, and track delivery.
- `src/app/patient/prescription-ocr/page.jsx`: Upload prescription image, run OCR, review/edit extracted drugs.
- `src/app/patient/profile/page.jsx`: Profile, medical history, avatar, and face-scan enrollment.
- `src/app/patient/profile/security/page.jsx`: Patient password change page.
- `src/app/patient/records/page.jsx`: Uploaded medical documents vault.
- `src/app/patient/reminders/page.jsx`: Medicine reminder CRUD and taken/skipped status.
- `src/app/patient/reports/page.jsx`: View approved reports and download PDFs.
- `src/app/patient/support-tickets/page.jsx`: Patient support tickets.
- `src/app/patient/symptom-checker/page.jsx`: Conversational AI symptom checker with specialist suggestions.
- `src/app/patient/video-call/page.jsx`: Mounts `VideoCallRoom` with `role="patient"`.

### `src/app/super-admin/` (Super Admin portal)
- `src/app/super-admin/layout.jsx`: Super admin auth guard, global emergency socket listener, sidebar, topbar.
- `src/app/super-admin/page.jsx`: Server redirect from `/super-admin` to `/super-admin/dashboard`.
- `src/app/super-admin/admins/page.jsx`: Hospital/admin account CRUD and verification actions.
- `src/app/super-admin/admins/[id]/page.jsx`: Per-admin resource statistics page.
- `src/app/super-admin/ambulances/page.jsx`: Global ambulance fleet tracking and management.
- `src/app/super-admin/analytics/page.jsx`: Platform-wide analytics cards and metrics.
- `src/app/super-admin/dashboard/page.jsx`: Super admin overview dashboard.
- `src/app/super-admin/doctor-verification/page.jsx`: Approve/reject pending doctor registrations.
- `src/app/super-admin/doctors/page.jsx`: Global doctor directory and controls.
- `src/app/super-admin/emergency-control/page.jsx`: Assign, dispatch, and resolve SOS cases.
- `src/app/super-admin/patients/page.jsx`: Global patient directory and management.
- `src/app/super-admin/settings/page.jsx`: Platform-wide settings editor.

### `src/components/`
- `src/components/emergency/FloatingEmergencyScanButton.jsx`: Floating link button to `/emergency-scan`.
- `src/components/emergency/GuestSosModal.jsx`: Public SOS trigger modal sending GPS coordinates without login.
- `src/components/landing/LandingSections.jsx`: Secondary landing sections and FAQ (currently unused).
- `src/components/landing/SosStepCycler.jsx`: 4-step SOS animation timer wrapper (currently unused by `page.jsx`).
- `src/components/layout/Sidebar.jsx`: Role-aware navigation sidebar.
- `src/components/layout/Topbar.jsx`: Top bar with notifications dropdown, status, and logout.
- `src/components/shared/ChangePasswordForm.jsx`: Shared password-change form used in admin, doctor, and patient security pages.
- `src/components/shared/ChatWindow.jsx`: Shared chat message list, read ticks, typing indicator, voice/image input.
- `src/components/shared/ClinicalReportModal.jsx`: Reusable clinical report editor modal (currently unused).
- `src/components/shared/EmptySectionPlaceholder.jsx`: Empty-state placeholder used by `/admin/cms`.
- `src/components/shared/FaceScanner.jsx`: Camera capture and photo upload scanner component.
- `src/components/shared/IncomingCallModal.jsx`: Ringing call prompt with accept/decline actions.
- `src/components/shared/Logo.jsx`: Brand logo link component.
- `src/components/shared/MediaUploadButton.jsx`: Image picker uploading symptom/chat images to `/ai/upload-symptom-image`.
- `src/components/shared/StatCard.jsx`: Reusable KPI stat card.
- `src/components/shared/VideoCallRoom.jsx`: Peer-to-peer WebRTC audio/video room over Socket.IO signaling.
- `src/components/ui/badge.jsx`: Styled status badge primitive.
- `src/components/ui/button.jsx`: Styled button primitive.
- `src/components/ui/card.jsx`: Card layout primitives.
- `src/components/ui/empty-state.jsx`: Empty-list UI helper.
- `src/components/ui/input.jsx`: Form input and label primitives.
- `src/components/ui/modal.jsx`: Accessible dialog/modal wrapper.
- `src/components/ui/skeleton.jsx`: Loading skeleton block.
- `src/components/ui/table.jsx`: Table layout primitives.
- `src/components/ui/tabs.jsx`: Tab switcher wrapping `@radix-ui/react-tabs`.

### `src/context/` and `src/lib/`
- `src/context/AuthContext.jsx`: Auth state (`user`, `token`, `role`, `authLoaded`), login/logout, storage sync, `/auth/me` verification, doctor status socket sync.
- `src/lib/apiClient.js`: Axios instance with bearer token injection and refresh-token retry queue.
- `src/lib/faceDetection.js`: Client-side `@vladmandic/face-api` model loader and 128-d embedding helper (currently unused).
- `src/lib/socketClient.js`: Singleton `socket.io-client` connection helper (sends the JWT access token in the handshake `auth`).
- `src/lib/utils.js`: `cn` Tailwind class merger and `formatDoctorName` helper.

## 6. Which features are used?

App Router role-based layouts, Axios token refresh, Socket.IO real-time events, WebRTC calls, camera capture, client PDF generation, OCR review/editing, `formatDoctorName` normalization, toast notifications, responsive sidebar drawers.

## 7. What is the use of that feature?

- **Role-based layouts & token refresh**: Protect portal routes and keep sessions alive across 15m access token expiry.
- **Socket.IO & WebRTC**: Deliver live chat messages, typing/seen indicators, emergency alerts, call reminders, and video consultations.
- **Camera capture & OCR review**: Let patients scan prescriptions or enroll/scan faces and correct uncertain medicine text.
- **PDF export (`jspdf`)**: Let patients and admins download verified clinical reports offline.
- **`formatDoctorName`**: Prevents duplicate `Dr. Dr.` titles when doctor names already include a prefix.
