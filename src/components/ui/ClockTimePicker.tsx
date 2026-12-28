"use client";

import { useState, useRef } from "react";
import { Clock } from "lucide-react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Popover from "@mui/material/Popover";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

interface ClockTimePickerProps {
  id?: string;
  value: string; // "HH:MM" 24-hour format
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
}

const parse24h = (val: string) => {
  if (!val || !val.includes(":")) {
    return { hour12: 9, minute: 0, period: "AM" as "AM" | "PM" };
  }
  const [hRaw, mRaw] = val.split(":");
  const h24 = Math.min(23, Math.max(0, parseInt(hRaw, 10) || 0));
  const minute = Math.min(59, Math.max(0, parseInt(mRaw, 10) || 0));
  const period: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hour12, minute, period };
};

const to24h = (hour12: number, minute: number, period: "AM" | "PM") => {
  let h24 = hour12 % 12;
  if (period === "PM") h24 += 12;
  return `${h24.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
};

const formatDisplay12h = (val: string) => {
  if (!val || !val.includes(":")) return "";
  const { hour12, minute, period } = parse24h(val);
  return `${hour12.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")} ${period}`;
};

export function ClockTimePicker({
  id,
  value,
  onChange,
  required = false,
  placeholder = "Select time",
}: ClockTimePickerProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [mode, setMode] = useState<"hours" | "minutes">("hours");
  const parsed = parse24h(value);
  const [draftHour, setDraftHour] = useState(parsed.hour12);
  const [draftMinute, setDraftMinute] = useState(parsed.minute);
  const [draftPeriod, setDraftPeriod] = useState<"AM" | "PM">(parsed.period);
  const dialRef = useRef<HTMLDivElement>(null);

  const open = Boolean(anchorEl);

  const handleOpen = (e: React.MouseEvent<HTMLElement>) => {
    const current = parse24h(value);
    setDraftHour(current.hour12);
    setDraftMinute(current.minute);
    setDraftPeriod(current.period);
    setMode("hours");
    setAnchorEl(e.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleConfirm = () => {
    onChange(to24h(draftHour, draftMinute, draftPeriod));
    handleClose();
  };

  const handleDialInteraction = (clientX: number, clientY: number, isFinal = false) => {
    const el = dialRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;

    if (mode === "hours") {
      const h = Math.round(deg / 30) % 12 || 12;
      setDraftHour(h);
      if (isFinal) setMode("minutes");
    } else {
      const m = Math.round(deg / 6) % 60;
      setDraftMinute(m);
    }
  };

  const handAngle = mode === "hours" ? (draftHour % 12) * 30 : draftMinute * 6;
  const numbers =
    mode === "hours"
      ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
      : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  return (
    <>
      <Box sx={{ position: "relative" }}>
        {required && (
          <input
            tabIndex={-1}
            aria-hidden="true"
            required
            value={value}
            onChange={() => {}}
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0,
              pointerEvents: "none",
              width: "100%",
              height: "100%",
            }}
          />
        )}
        <Box
          id={id}
          role="button"
          tabIndex={0}
          onClick={handleOpen}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleOpen(e as any);
            }
          }}
          sx={{
            height: 40,
            px: 1.75,
            borderRadius: "10px",
            bgcolor: open ? "#FFFFFF" : "#F8FAFF",
            border: open ? "1.5px solid #2855FF" : "1px solid #DCE7F5",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
            transition: "border-color 160ms ease, background-color 160ms ease",
            "&:hover": { borderColor: open ? "#2855FF" : "#B6CCF8" },
            "&:focus-visible": { outline: "2px solid #2855FF", outlineOffset: "2px" },
          }}
        >
          <Typography
            sx={{
              fontSize: 14,
              fontWeight: value ? 500 : 400,
              color: value ? "#0b1d3a" : "#94A3B8",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {value ? formatDisplay12h(value) : placeholder}
          </Typography>
          <Clock size={16} strokeWidth={1.85} color={open ? "#2855FF" : "#64748B"} />
        </Box>
      </Box>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              mt: 1,
              p: 2.25,
              width: 268,
              borderRadius: "16px",
              border: "1px solid #DCE7F5",
              bgcolor: "#FFFFFF",
              boxShadow: "0 20px 44px -16px rgba(11, 29, 58, 0.22)",
            },
          },
        }}
      >
        <Stack spacing={2}>
          {/* Digital Header */}
          <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
              <Button
                type="button"
                onClick={() => setMode("hours")}
                sx={{
                  minWidth: 46,
                  px: 1,
                  py: 0.5,
                  borderRadius: "9px",
                  bgcolor: mode === "hours" ? "#EEF4FF" : "#F8FAFF",
                  color: mode === "hours" ? "#2855FF" : "#0b1d3a",
                  fontSize: 22,
                  fontWeight: 600,
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1.1,
                }}
              >
                {draftHour.toString().padStart(2, "0")}
              </Button>
              <Typography sx={{ fontSize: 20, fontWeight: 600, color: "#898D94" }}>:</Typography>
              <Button
                type="button"
                onClick={() => setMode("minutes")}
                sx={{
                  minWidth: 46,
                  px: 1,
                  py: 0.5,
                  borderRadius: "9px",
                  bgcolor: mode === "minutes" ? "#EEF4FF" : "#F8FAFF",
                  color: mode === "minutes" ? "#2855FF" : "#0b1d3a",
                  fontSize: 22,
                  fontWeight: 600,
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1.1,
                }}
              >
                {draftMinute.toString().padStart(2, "0")}
              </Button>
            </Stack>

            <Stack
              direction="column"
              spacing={0.5}
              sx={{ p: 0.4, borderRadius: "9px", bgcolor: "#EEF3FA" }}
            >
              {(["AM", "PM"] as const).map((p) => {
                const active = draftPeriod === p;
                return (
                  <Button
                    key={p}
                    type="button"
                    size="small"
                    onClick={() => setDraftPeriod(p)}
                    sx={{
                      minWidth: 38,
                      height: 22,
                      px: 1,
                      borderRadius: "6px",
                      fontSize: 11,
                      fontWeight: 600,
                      bgcolor: active ? "#2855FF" : "transparent",
                      color: active ? "#FFFFFF" : "#5B6B8A",
                      "&:hover": {
                        bgcolor: active ? "#1E44D9" : "rgba(255,255,255,0.6)",
                      },
                    }}
                  >
                    {p}
                  </Button>
                );
              })}
            </Stack>
          </Stack>

          {/* Analog Clock Dial */}
          <Box
            ref={dialRef}
            onClick={(e) => handleDialInteraction(e.clientX, e.clientY, true)}
            sx={{
              position: "relative",
              width: 212,
              height: 212,
              mx: "auto",
              borderRadius: "9999px",
              bgcolor: "#F8FAFF",
              border: "1px solid #E2E8F0",
              userSelect: "none",
              cursor: "pointer",
            }}
          >
            {/* Center dot */}
            <Box
              sx={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 8,
                height: 8,
                borderRadius: "9999px",
                bgcolor: "#2855FF",
                transform: "translate(-50%, -50%)",
                zIndex: 2,
              }}
            />

            {/* Rotating Hand */}
            <Box
              sx={{
                position: "absolute",
                left: "50%",
                bottom: "50%",
                width: 2,
                height: 76,
                bgcolor: "#2855FF",
                transformOrigin: "bottom center",
                transform: `translateX(-50%) rotate(${handAngle}deg)`,
                transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                zIndex: 1,
                "&::after": {
                  content: '""',
                  position: "absolute",
                  top: -15,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 30,
                  height: 30,
                  borderRadius: "9999px",
                  bgcolor: "rgba(40, 85, 255, 0.16)",
                  border: "1.5px solid #2855FF",
                },
              }}
            />

            {/* Dial Numbers */}
            {numbers.map((num, idx) => {
              const angleRad = ((idx * 30 - 90) * Math.PI) / 180;
              const radius = 82;
              const x = 106 + radius * Math.cos(angleRad);
              const y = 106 + radius * Math.sin(angleRad);
              const isSelected =
                mode === "hours" ? draftHour === num : draftMinute === num;

              return (
                <Box
                  key={num}
                  sx={{
                    position: "absolute",
                    left: x,
                    top: y,
                    width: 28,
                    height: 28,
                    transform: "translate(-50%, -50%)",
                    borderRadius: "9999px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 3,
                    bgcolor: isSelected ? "#2855FF" : "transparent",
                    color: isSelected ? "#FFFFFF" : "#0b1d3a",
                    fontSize: 12.5,
                    fontWeight: isSelected ? 600 : 500,
                    fontVariantNumeric: "tabular-nums",
                    transition: "background-color 150ms ease, color 150ms ease",
                  }}
                >
                  {mode === "minutes" ? num.toString().padStart(2, "0") : num}
                </Box>
              );
            })}
          </Box>

          {/* Footer Actions */}
          <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end", pt: 0.5 }}>
            <Button
              type="button"
              size="small"
              variant="outlined"
              onClick={handleClose}
              sx={{
                height: 32,
                px: 1.5,
                borderRadius: "8px",
                borderColor: "#DCE7F5",
                color: "#475569",
                fontSize: 12.5,
                fontWeight: 500,
                textTransform: "none",
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="small"
              variant="contained"
              disableElevation
              onClick={handleConfirm}
              sx={{
                height: 32,
                px: 1.75,
                borderRadius: "8px",
                bgcolor: "#2855FF",
                fontSize: 12.5,
                fontWeight: 500,
                textTransform: "none",
                "&:hover": { bgcolor: "#1E44D9" },
              }}
            >
              Set time
            </Button>
          </Stack>
        </Stack>
      </Popover>
    </>
  );
}

