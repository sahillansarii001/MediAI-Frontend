# MediAI Frontend

Next.js 16 web application providing portals for patients, doctors, hospital admins, and super admins, plus public landing, authentication, payment, and emergency face-scan pages.

## Stack

- Next.js 16 (App Router) and React 19
- Tailwind CSS 4, PostCSS, and `lucide-react` icons
- `framer-motion` animations
- Axios (`src/lib/apiClient.js`) with JWT bearer attachment and refresh-token retry
- `socket.io-client` (`src/lib/socketClient.js`) and native WebRTC (`src/components/shared/VideoCallRoom.jsx`)
- `@vladmandic/face-api` (model files under `public/models/`)
- `jspdf`, `browser-image-compression`, `react-hot-toast`, `@radix-ui/react-tabs`

## Structure

```text
MediAi_Frontend/
  public/               Static images, favicon, and face-api model weights
  src/
    app/                Next.js App Router pages and role-based layouts
      admin/            Hospital admin portal
      auth/             Login, registration, role selection, forgot/reset password
      dashboard/        Role-based dashboard redirect
      doctor/           Doctor portal
      emergency-scan/   Public emergency face scan page
      login/            Alias rendering /auth/login
      patient/          Patient portal
      payment/          Checkout and payment confirmation pages
      register/         Alias rendering /auth/register
      super-admin/      Super admin portal
      testimonials/     Testimonials page
    components/
      emergency/        Floating emergency scan button and guest SOS modal
      landing/          Landing section components
      layout/           Sidebar and Topbar
      shared/           Shared forms, chat, video call, report modal, scanner, upload button
      ui/               Reusable UI primitives
    context/            AuthContext.jsx
    lib/                apiClient.js, socketClient.js, faceDetection.js, utils.js
```

## Setup

```bash
npm install
cp .env.example .env.local
# Confirm NEXT_PUBLIC_API_URL (default: http://localhost:5000/api)
npm run dev
```

App runs at `http://localhost:3000`. Production build check:

```bash
npm run build
```
