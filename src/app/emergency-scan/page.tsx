"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  HeartPulse,
  Phone,
  ShieldAlert,
} from "lucide-react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import FaceScanner from "@/components/shared/FaceScanner";
import Logo from "@/components/shared/Logo";
import api from "@/lib/apiClient";

export default function EmergencyScanPage() {
  const [scanStatus, setScanStatus] = useState<"idle" | "scanning" | "success" | "error">("idle");
  const [result, setResult] = useState<any>(null);

  const handleProcessImage = async (file: File) => {
    setScanStatus("scanning");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await api.post("/emergency/emergency-scan", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data.status === "match_found") {
        setResult(response.data);
        setScanStatus("success");
        toast.success("Patient identified successfully.");
      } else if (response.data.status === "possible_matches") {
        setScanStatus("error");
        toast.error("Medium confidence: Multiple matches found. Please check manually.");
      } else {
        setScanStatus("error");
        toast.error(response.data.message || "No match found.");
      }
    } catch (error: any) {
      console.error(error);
      setScanStatus("error");
      if (error.response?.status === 404) {
        toast.error("No registered emergency profile found.");
      } else {
        toast.error("Failed to process the scan. Please try again.");
      }
    }
  };

  return (
    <Box
      className="medical-grid"
      sx={{
        minHeight: "100vh",
        bgcolor: "#F4F8FF",
        color: "#0b1d3a",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Floating / crisp top header matching landing page */}
      <Box
        component="header"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          px: "var(--hal-gut)",
          py: 2,
          bgcolor: "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid #DCE7F5",
        }}
      >
        <Stack
          direction="row"
          sx={{
            maxWidth: 1280,
            mx: "auto",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
            <Logo href="/" imageClassName="h-7 w-7" textClassName="text-[17px] font-medium" />
            <Button
              component={Link}
              href="/"
              variant="outlined"
              size="small"
              startIcon={<ArrowLeft size={14} strokeWidth={1.7} />}
              sx={{
                borderRadius: "999px",
                px: 1.75,
                py: 0.5,
                borderColor: "#DCE7F5",
                color: "#4B5B7C",
                bgcolor: "#FFFFFF",
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: 13,
                fontWeight: 500,
                textTransform: "none",
                transition: "border-color 180ms ease, color 180ms ease, transform 160ms ease",
                "&:hover": {
                  borderColor: "#2855FF",
                  color: "#0b1d3a",
                  bgcolor: "#F4F8FF",
                  transform: "translateX(-2px)",
                },
              }}
            >
              Back to home
            </Button>
          </Stack>

          <Stack
            direction="row"
            spacing={1}
            sx={{
              alignItems: "center",
              px: 1.5,
              py: 0.6,
              borderRadius: "999px",
              bgcolor: "#FFF5F5",
              border: "1px solid #F7CACA",
            }}
          >
            <ShieldAlert size={15} strokeWidth={1.7} color="#D92D20" />
            <Typography
              sx={{
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: 12.5,
                fontWeight: 500,
                color: "#B81D1D",
              }}
            >
              MediAI Emergency
            </Typography>
          </Stack>
        </Stack>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 2.5, sm: 4 },
        }}
      >
        {scanStatus === "idle" || scanStatus === "scanning" ? (
          <Box sx={{ width: "100%", maxWidth: 460 }}>
            <FaceScanner
              onCapture={handleProcessImage}
              onUpload={handleProcessImage}
              buttonText="Identify patient"
              theme="light"
            />
            {scanStatus === "scanning" && (
              <Stack spacing={0.5} sx={{ mt: 2.5, textAlign: "center" }}>
                <Typography sx={{ fontSize: 14.5, fontWeight: 500, color: "#2855FF" }}>
                  Analyzing facial data...
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: "#4B5B7C" }}>
                  Cross-referencing with registered emergency profiles
                </Typography>
              </Stack>
            )}
          </Box>
        ) : scanStatus === "success" && result ? (
          <Paper
            elevation={0}
            sx={{
              width: "100%",
              maxWidth: 680,
              borderRadius: "20px",
              border: "1px solid #DCE7F5",
              bgcolor: "#FFFFFF",
              p: { xs: 3, sm: 4 },
              boxShadow: "0 20px 50px -24px rgba(11, 29, 58, 0.16)",
            }}
          >
            <Stack direction="row" spacing={2} sx={{ alignItems: "center", pb: 2.5 }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: "12px",
                  bgcolor: "#E7F5EF",
                  color: "#16865D",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <CheckCircle2 size={24} strokeWidth={1.7} />
              </Box>
              <Box>
                <Typography
                  component="h1"
                  sx={{
                    fontFamily: "var(--font-display), sans-serif",
                    fontSize: 22,
                    fontWeight: 600,
                    color: "#0b1d3a",
                  }}
                >
                  Patient identified
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: "#4B5B7C" }}>
                  Emergency medical ID protocol active
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ borderColor: "#DCE7F5", mb: 3 }} />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 2,
              }}
            >
              {result.name && (
                <Box
                  sx={{
                    p: 2.25,
                    borderRadius: "12px",
                    bgcolor: "#F4F8FF",
                    border: "1px solid #DCE7F5",
                  }}
                >
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center", color: "#4B5B7C", mb: 0.75 }}>
                    <FileText size={14} strokeWidth={1.6} />
                    <Typography sx={{ fontSize: 12, fontWeight: 500 }}>Name</Typography>
                  </Stack>
                  <Typography sx={{ fontSize: 19, fontWeight: 600, color: "#0b1d3a" }}>
                    {result.name}
                  </Typography>
                </Box>
              )}

              {result.blood_group && (
                <Box
                  sx={{
                    p: 2.25,
                    borderRadius: "12px",
                    bgcolor: "#FFF5F5",
                    border: "1px solid #F7CACA",
                  }}
                >
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center", color: "#B81D1D", mb: 0.75 }}>
                    <HeartPulse size={14} strokeWidth={1.6} />
                    <Typography sx={{ fontSize: 12, fontWeight: 500 }}>Blood group</Typography>
                  </Stack>
                  <Typography sx={{ fontSize: 19, fontWeight: 600, color: "#B81D1D" }}>
                    {result.blood_group}
                  </Typography>
                </Box>
              )}

              <Box
                sx={{
                  gridColumn: { md: "span 2" },
                  p: 2.25,
                  borderRadius: "12px",
                  bgcolor: "#F4F8FF",
                  border: "1px solid #DCE7F5",
                }}
              >
                <Stack direction="row" spacing={1} sx={{ alignItems: "center", color: "#0E6243", mb: 1.5 }}>
                  <Phone size={15} strokeWidth={1.6} />
                  <Typography sx={{ fontSize: 13, fontWeight: 600 }}>Emergency contacts</Typography>
                </Stack>
                <Stack spacing={1.25}>
                  {result.emergency_contact ? (
                    <Stack
                      direction="row"
                      sx={{
                        p: 1.5,
                        borderRadius: "10px",
                        bgcolor: "#FFFFFF",
                        border: "1px solid #DCE7F5",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Typography sx={{ fontSize: 13.5, color: "#4B5B7C" }}>Primary contact</Typography>
                      <Typography
                        component="a"
                        href={`tel:${result.emergency_contact}`}
                        sx={{
                          fontFamily: "var(--font-mono), monospace",
                          fontSize: 14,
                          fontWeight: 600,
                          color: "#2855FF",
                          textDecoration: "none",
                          "&:hover": { textDecoration: "underline" },
                        }}
                      >
                        {result.emergency_contact}
                      </Typography>
                    </Stack>
                  ) : (
                    <Typography sx={{ fontSize: 13, color: "#4B5B7C" }}>
                      No primary contact provided.
                    </Typography>
                  )}

                  {result.family_contact && (
                    <Stack
                      direction="row"
                      sx={{
                        p: 1.5,
                        borderRadius: "10px",
                        bgcolor: "#FFFFFF",
                        border: "1px solid #DCE7F5",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Typography sx={{ fontSize: 13.5, color: "#4B5B7C" }}>Family contact</Typography>
                      <Typography
                        component="a"
                        href={`tel:${result.family_contact}`}
                        sx={{
                          fontFamily: "var(--font-mono), monospace",
                          fontSize: 14,
                          fontWeight: 600,
                          color: "#2855FF",
                          textDecoration: "none",
                          "&:hover": { textDecoration: "underline" },
                        }}
                      >
                        {result.family_contact}
                      </Typography>
                    </Stack>
                  )}
                </Stack>
              </Box>

              {(() => {
                const validAllergies =
                  result.allergies?.filter((a: string) => a && a.trim().length > 0) || [];
                const showMedicalHistory =
                  validAllergies.length > 0 ||
                  result.medications !== undefined ||
                  result.conditions !== undefined;

                if (!showMedicalHistory) return null;

                return (
                  <Box sx={{ gridColumn: { md: "span 2" }, pt: 1, spaceY: 2 }}>
                    <Typography
                      sx={{
                        fontFamily: "var(--font-display), sans-serif",
                        fontSize: 15.5,
                        fontWeight: 600,
                        color: "#0b1d3a",
                        mb: 1.5,
                      }}
                    >
                      Critical medical history
                    </Typography>
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                        gap: 1.5,
                      }}
                    >
                      {(validAllergies.length > 0 || result.medications !== undefined) && (
                        <Box sx={{ p: 2, borderRadius: "12px", bgcolor: "#FFFBEB", border: "1px solid #FDE68A" }}>
                          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#92400E", mb: 1 }}>
                            Allergies
                          </Typography>
                          {validAllergies.length > 0 ? (
                            <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", gap: 0.75 }}>
                              {validAllergies.map((item: string, i: number) => (
                                <Typography
                                  key={i}
                                  component="span"
                                  sx={{
                                    px: 1.25,
                                    py: 0.4,
                                    borderRadius: "8px",
                                    bgcolor: "#FEF3C7",
                                    color: "#78350F",
                                    fontSize: 12.5,
                                    fontWeight: 500,
                                  }}
                                >
                                  {item}
                                </Typography>
                              ))}
                            </Stack>
                          ) : (
                            <Typography sx={{ fontSize: 13, color: "#92400E" }}>None recorded</Typography>
                          )}
                        </Box>
                      )}

                      {result.medications !== undefined && (
                        <Box sx={{ p: 2, borderRadius: "12px", bgcolor: "#EAF5FF", border: "1px solid #DCE7F5" }}>
                          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#1A42DB", mb: 1 }}>
                            Current medications
                          </Typography>
                          {result.medications?.length > 0 ? (
                            <ul className="list-disc list-inside text-[#0b1d3a] text-sm space-y-1">
                              {result.medications.map((item: string, i: number) => (
                                <li key={i}>{item}</li>
                              ))}
                            </ul>
                          ) : (
                            <Typography sx={{ fontSize: 13, color: "#4B5B7C" }}>None recorded</Typography>
                          )}
                        </Box>
                      )}

                      {result.conditions !== undefined && (
                        <Box
                          sx={{
                            gridColumn: { md: "span 2" },
                            p: 2,
                            borderRadius: "12px",
                            bgcolor: "#FFF5F5",
                            border: "1px solid #F7CACA",
                          }}
                        >
                          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#B81D1D", mb: 1 }}>
                            Pre-existing conditions
                          </Typography>
                          {result.conditions?.length > 0 ? (
                            <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", gap: 0.75 }}>
                              {result.conditions.map((item: string, i: number) => (
                                <Typography
                                  key={i}
                                  component="span"
                                  sx={{
                                    px: 1.25,
                                    py: 0.4,
                                    borderRadius: "8px",
                                    bgcolor: "#FEE2E2",
                                    color: "#991B1B",
                                    fontSize: 12.5,
                                    fontWeight: 500,
                                  }}
                                >
                                  {item}
                                </Typography>
                              ))}
                            </Stack>
                          ) : (
                            <Typography sx={{ fontSize: 13, color: "#B81D1D" }}>None recorded</Typography>
                          )}
                        </Box>
                      )}
                    </Box>
                  </Box>
                );
              })()}
            </Box>

            <Button
              type="button"
              fullWidth
              variant="contained"
              disableElevation
              onClick={() => setScanStatus("idle")}
              sx={{
                mt: 3.5,
                borderRadius: "999px",
                height: 46,
                bgcolor: "#2855FF",
                color: "#FFFFFF",
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: 14,
                fontWeight: 500,
                textTransform: "none",
                transition: "background-color 180ms ease, transform 160ms ease",
                "&:hover": {
                  bgcolor: "#1E44D9",
                  transform: "translateY(-1px)",
                },
              }}
            >
              Perform another scan
            </Button>
          </Paper>
        ) : (
          <Paper
            elevation={0}
            sx={{
              width: "100%",
              maxWidth: 440,
              borderRadius: "20px",
              border: "1px solid #DCE7F5",
              bgcolor: "#FFFFFF",
              p: 4,
              textAlign: "center",
              boxShadow: "0 20px 50px -24px rgba(11, 29, 58, 0.16)",
            }}
          >
            <Box
              sx={{
                width: 56,
                height: 56,
                borderRadius: "14px",
                bgcolor: "#FFF5F5",
                border: "1px solid #F7CACA",
                color: "#D92D20",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 2,
              }}
            >
              <AlertCircle size={26} strokeWidth={1.6} />
            </Box>
            <Typography
              component="h2"
              sx={{
                fontFamily: "var(--font-display), sans-serif",
                fontSize: 22,
                fontWeight: 600,
                color: "#0b1d3a",
                mb: 1,
              }}
            >
              Patient not found
            </Typography>
            <Typography sx={{ fontSize: 14, lineHeight: 1.55, color: "#4B5B7C", mb: 3 }}>
              This person may not be registered in the system or has not opted into emergency facial discovery.
            </Typography>
            <Button
              type="button"
              fullWidth
              variant="contained"
              disableElevation
              onClick={() => setScanStatus("idle")}
              sx={{
                borderRadius: "999px",
                height: 44,
                bgcolor: "#2855FF",
                color: "#FFFFFF",
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: 14,
                fontWeight: 500,
                textTransform: "none",
                transition: "background-color 180ms ease, transform 160ms ease",
                "&:hover": {
                  bgcolor: "#1E44D9",
                  transform: "translateY(-1px)",
                },
              }}
            >
              Try again
            </Button>
          </Paper>
        )}
      </Box>
    </Box>
  );
}
