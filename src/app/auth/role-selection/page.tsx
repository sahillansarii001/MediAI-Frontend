"use client";

import Link from "next/link";
import { User, Stethoscope, ShieldCheck, ArrowRight } from "lucide-react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AuthSplitShell from "@/components/auth/AuthSplitShell";

const ROLES = [
  {
    id: "patient",
    step: "01",
    title: "Patient",
    description: "Book appointments, review OCR records, manage reminders, and trigger SOS alerts.",
    icon: User,
    href: "/auth/register?role=patient",
  },
  {
    id: "doctor",
    step: "02",
    title: "Doctor",
    description: "Conduct live consultations, review patient records, and approve draft reports.",
    icon: Stethoscope,
    href: "/auth/register?role=doctor",
  },
  {
    id: "admin",
    step: "03",
    title: "Hospital",
    description: "Coordinate departments, rosters, verification status, and emergency readiness.",
    icon: ShieldCheck,
    href: "/auth/register?role=admin",
  },
] as const;

export default function RoleSelectionPage() {
  return (
    <AuthSplitShell cardMaxWidth={480}>
      <Box sx={{ mb: 3.5 }}>
        <Typography
          component="h2"
          sx={{
            fontFamily: "var(--font-inter-tight), sans-serif",
            fontSize: { xs: 28, sm: 34 },
            fontWeight: 600,
            letterSpacing: "-0.03em",
            color: "#0b1d3a",
            lineHeight: 1.12,
            mb: 0.75,
          }}
        >
          Join MediAI
        </Typography>
        <Typography sx={{ fontSize: 15, color: "#5F636B" }}>
          How would you like to use our platform?
        </Typography>
      </Box>

      <Stack spacing={1.75}>
        {ROLES.map((role) => (
          <Box
            key={role.id}
            component={Link}
            href={role.href}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              p: 2.25,
              borderRadius: "14px",
              border: "1px solid #E2E4E7",
              bgcolor: "#FFFFFF",
              textDecoration: "none",
              transition:
                "border-color 200ms ease, box-shadow 200ms ease, transform 200ms ease, background-color 200ms ease",
              "&:hover": {
                borderColor: "#2855FF",
                bgcolor: "#F8FAFF",
                boxShadow: "0 10px 24px -14px rgba(40, 85, 255, 0.35)",
                transform: "translateY(-1px)",
                "& .role-arrow": {
                  transform: "translateX(3px)",
                  color: "#2855FF",
                },
              },
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "12px",
                bgcolor: "#EAF5FF",
                color: "#2855FF",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <role.icon size={20} strokeWidth={1.7} />
            </Box>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 0.35 }}>
                <Typography
                  sx={{
                    fontFamily: "var(--font-inter-tight), sans-serif",
                    fontSize: 16.5,
                    fontWeight: 600,
                    color: "#0b1d3a",
                  }}
                >
                  {role.title}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: 11.5,
                    color: "#898D94",
                  }}
                >
                  {role.step}
                </Typography>
              </Stack>
              <Typography sx={{ fontSize: 13.5, lineHeight: 1.4, color: "#5F636B" }}>
                {role.description}
              </Typography>
            </Box>

            <ArrowRight
              className="role-arrow"
              size={18}
              strokeWidth={1.8}
              style={{ color: "#95999F", flexShrink: 0, transition: "transform 200ms ease, color 200ms ease" }}
            />
          </Box>
        ))}
      </Stack>

      <Typography sx={{ mt: 3.5, textAlign: "center", fontSize: 14, color: "#5F636B" }}>
        Already have an account?{" "}
        <Typography
          component={Link}
          href="/auth/login"
          sx={{
            fontSize: 14,
            fontWeight: 600,
            color: "#2855FF",
            textDecoration: "none",
            "&:hover": { textDecoration: "underline" },
          }}
        >
          Log in
        </Typography>
      </Typography>
    </AuthSplitShell>
  );
}
