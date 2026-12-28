"use client"

import { Suspense } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import Box from "@mui/material/Box"
import MuiButton from "@mui/material/Button"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import ChangePasswordForm from "@/components/shared/ChangePasswordForm"

export default function PatientSecurityPage() {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3, pb: 5 }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}
      >
        <Box>
          <Typography
            component="h1"
            sx={{
              fontFamily: "var(--font-display), sans-serif",
              fontSize: { xs: 22, sm: 26 },
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "#0b1d3a",
              lineHeight: 1.2,
            }}
          >
            Security Settings
          </Typography>
          <Typography sx={{ fontSize: 14, color: "#5B6B8A", mt: 0.5 }}>
            Manage your password and account security
          </Typography>
        </Box>

        <MuiButton
          component={Link}
          href="/patient/profile"
          variant="outlined"
          startIcon={<ArrowLeft size={15} strokeWidth={1.85} />}
          sx={{
            height: 38,
            px: 2,
            borderRadius: "10px",
            borderColor: "#DCE7F5",
            bgcolor: "#FFFFFF",
            color: "#0b1d3a",
            fontSize: 13.5,
            fontWeight: 500,
            textTransform: "none",
            alignSelf: { xs: "flex-start", sm: "auto" },
            "&:hover": { borderColor: "#2855FF", color: "#2855FF", bgcolor: "#F8FAFF" },
          }}
        >
          Back to Profile
        </MuiButton>
      </Stack>

      <Suspense fallback={<Typography sx={{ fontSize: 14, color: "#5B6B8A" }}>Loading...</Typography>}>
        <ChangePasswordForm />
      </Suspense>
    </Box>
  )
}
