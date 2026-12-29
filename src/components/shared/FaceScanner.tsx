"use client";

import { useState, useRef, useEffect } from "react";
import { Camera, Upload, RefreshCw, CheckCircle2, Scan } from "lucide-react";
import { toast } from "react-hot-toast";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export interface FaceScannerProps {
  onCapture?: (file: File) => void;
  onUpload?: (file: File) => void;
  buttonText?: string;
  theme?: "light" | "dark";
}

export default function FaceScanner({
  onCapture,
  onUpload,
  buttonText = "Scan Face",
  theme = "dark",
}: FaceScannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [isCameraActive, stream]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      setStream(mediaStream);
      setIsCameraActive(true);
      setCapturedImage(null);
    } catch (error) {
      console.error("Error accessing camera:", error);
      toast.error(
        "Could not access the camera. Please allow permissions or upload a photo instead."
      );
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setIsCameraActive(false);
  };

  const downscaleImageFile = (file: File, maxDim = 400): Promise<File> =>
    new Promise((resolve) => {
      const img = new window.Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const offscreen = document.createElement("canvas");
        offscreen.width = width;
        offscreen.height = height;
        const ctx = offscreen.getContext("2d");
        if (!ctx) return resolve(file);
        ctx.drawImage(img, 0, 0, width, height);
        offscreen.toBlob(
          (blob) => {
            if (!blob) return resolve(file);
            resolve(new File([blob], "scan.jpg", { type: "image/jpeg" }));
          },
          "image/jpeg",
          0.85,
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      setIsScanning(true);
      setTimeout(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) {
          setIsScanning(false);
          return;
        }
        const scale = Math.min(1, 400 / Math.max(video.videoWidth || 400, video.videoHeight || 400));
        canvas.width = Math.max(1, Math.round((video.videoWidth || 400) * scale));
        canvas.height = Math.max(1, Math.round((video.videoHeight || 400) * scale));
        const context = canvas.getContext("2d");
        context?.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              toast.error("Failed to capture image. Please try again.");
              setIsScanning(false);
              return;
            }
            const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
            setCapturedImage(URL.createObjectURL(blob));
            stopCamera();
            setIsScanning(false);
            onCapture?.(file);
          },
          "image/jpeg",
          0.85,
        );
      }, 200);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCapturedImage(URL.createObjectURL(file));
      stopCamera();
      const optimizedFile = await downscaleImageFile(file, 400);
      onUpload?.(optimizedFile);
    }
  };

  const resetCapture = () => {
    setCapturedImage(null);
  };

  const isLight = theme === "light";

  return (
    <Paper
      elevation={0}
      sx={{
        width: "100%",
        maxWidth: 460,
        mx: "auto",
        borderRadius: "20px",
        p: { xs: 3, sm: 3.5 },
        bgcolor: isLight ? "#FFFFFF" : "#0e1f3d",
        border: "1px solid",
        borderColor: isLight ? "#DCE7F5" : "rgba(255, 255, 255, 0.14)",
        boxShadow: isLight
          ? "0 20px 50px -24px rgba(11, 29, 58, 0.16)"
          : "0 24px 60px -24px rgba(0, 0, 0, 0.45)",
      }}
    >
      {/* Header */}
      <Stack spacing={1} sx={{ alignItems: "center", textAlign: "center", mb: 3 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: "12px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: isLight ? "#EAF5FF" : "rgba(85, 216, 242, 0.14)",
            border: "1px solid",
            borderColor: isLight ? "#DCE7F5" : "rgba(85, 216, 242, 0.28)",
            color: "#2855FF",
            mb: 0.5,
          }}
        >
          <Scan size={20} strokeWidth={1.6} />
        </Box>
        <Typography
          component="h2"
          sx={{
            fontFamily: "var(--font-display), sans-serif",
            fontSize: 20,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            color: isLight ? "#0b1d3a" : "#FFFFFF",
          }}
        >
          Emergency face scan
        </Typography>
        <Typography
          sx={{
            fontFamily: "var(--font-inter-tight), sans-serif",
            fontSize: 13.5,
            color: isLight ? "#4B5B7C" : "rgba(255, 255, 255, 0.68)",
          }}
        >
          Center the face inside the frame to begin identification.
        </Typography>
      </Stack>

      {/* Viewfinder */}
      <Box
        sx={{
          position: "relative",
          aspectRatio: "4 / 3",
          width: "100%",
          borderRadius: "14px",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: isLight ? "#F4F8FF" : "#091426",
          border: "1.5px dashed",
          borderColor: isCameraActive
            ? "#2855FF"
            : isLight
            ? "#C6D5EA"
            : "rgba(255, 255, 255, 0.22)",
          mb: 3,
          transition: "border-color 200ms ease",
        }}
      >
        {isCameraActive && !capturedImage && (
          <>
            <Box
              component="video"
              ref={videoRef}
              autoPlay
              playsInline
              sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
            />
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
              }}
            >
              <Box
                sx={{
                  position: "relative",
                  overflow: "hidden",
                  width: 176,
                  height: 208,
                  borderRadius: "9999px",
                  border: "2px solid",
                  borderColor: isScanning ? "#2855FF" : "rgba(40, 85, 255, 0.65)",
                  bgcolor: isScanning ? "rgba(40, 85, 255, 0.08)" : "transparent",
                  transform: isScanning ? "scale(1.04)" : "scale(1)",
                  transition: "all 250ms ease",
                }}
              >
                <div className="scan-beam" />
              </Box>
            </Box>
          </>
        )}

        {capturedImage && (
          <Box sx={{ position: "absolute", inset: 0 }}>
            <Box
              component="img"
              src={capturedImage}
              alt="Captured face"
              sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
            <div className="scan-beam" />
            <Box
              sx={{
                position: "absolute",
                inset: "auto 0 0 0",
                p: 1.5,
                display: "flex",
                justifyContent: "center",
                background: "linear-gradient(to top, rgba(11, 29, 58, 0.72), rgba(11, 29, 58, 0))",
              }}
            >
              <Stack
                direction="row"
                spacing={0.75}
                sx={{
                  alignItems: "center",
                  px: 1.5,
                  py: 0.5,
                  borderRadius: "999px",
                  bgcolor: "rgba(255, 255, 255, 0.92)",
                  color: "#0b1d3a",
                }}
              >
                <CheckCircle2 size={14} strokeWidth={1.8} color="#16865D" />
                <Typography sx={{ fontSize: 12, fontWeight: 500 }}>
                  Ready for processing
                </Typography>
              </Stack>
            </Box>
          </Box>
        )}

        {!isCameraActive && !capturedImage && (
          <Stack spacing={1} sx={{ alignItems: "center", p: 3 }}>
            <Camera
              size={34}
              strokeWidth={1.4}
              color={isLight ? "#8FA1BF" : "rgba(255, 255, 255, 0.35)"}
            />
            <Typography
              sx={{
                fontSize: 13,
                color: isLight ? "#4B5B7C" : "rgba(255, 255, 255, 0.55)",
              }}
            >
              Camera is inactive
            </Typography>
          </Stack>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </Box>

      {/* Portal-matched pill controls */}
      {capturedImage ? (
        <Button
          type="button"
          fullWidth
          variant="outlined"
          onClick={resetCapture}
          startIcon={<RefreshCw size={15} strokeWidth={1.6} />}
          sx={{
            borderRadius: "999px",
            height: 44,
            fontFamily: "var(--font-inter-tight), sans-serif",
            fontSize: 14,
            fontWeight: 500,
            textTransform: "none",
            borderColor: isLight ? "#DCE7F5" : "rgba(255,255,255,0.22)",
            color: isLight ? "#0b1d3a" : "#FFFFFF",
            bgcolor: isLight ? "#FFFFFF" : "transparent",
            transition: "border-color 180ms ease, background-color 180ms ease, transform 160ms ease",
            "&:hover": {
              borderColor: "#2855FF",
              bgcolor: isLight ? "#F4F8FF" : "rgba(255,255,255,0.06)",
              transform: "translateY(-1px)",
            },
          }}
        >
          Retake photo
        </Button>
      ) : isCameraActive ? (
        <Button
          type="button"
          fullWidth
          variant="contained"
          disableElevation
          disabled={isScanning}
          onClick={capturePhoto}
          sx={{
            borderRadius: "999px",
            height: 46,
            bgcolor: "#2855FF",
            color: "#FFFFFF",
            fontFamily: "var(--font-inter-tight), sans-serif",
            fontSize: 14,
            fontWeight: 500,
            textTransform: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: 1.25,
            transition: "background-color 180ms ease, transform 160ms ease",
            "&:hover": {
              bgcolor: "#1E44D9",
              transform: "translateY(-1px)",
            },
          }}
        >
          <Camera size={16} strokeWidth={1.7} />
          <span>{isScanning ? "Scanning..." : buttonText}</span>
        </Button>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 1.5,
          }}
        >
          <Button
            type="button"
            variant="contained"
            disableElevation
            onClick={startCamera}
            sx={{
              borderRadius: "999px",
              height: 44,
              px: 2,
              bgcolor: "#2855FF",
              color: "#FFFFFF",
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontSize: 13.5,
              fontWeight: 500,
              textTransform: "none",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1.25,
              transition: "background-color 200ms ease, transform 180ms ease",
              "& .cam-badge": {
                width: 24,
                height: 24,
                borderRadius: "999px",
                bgcolor: "#FFFFFF",
                color: "#2855FF",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "transform 200ms cubic-bezier(0.22, 0.7, 0.2, 1)",
              },
              "&:hover": {
                bgcolor: "#1E44D9",
                transform: "translateY(-1px)",
                "& .cam-badge": {
                  transform: "scale(1.08)",
                },
              },
            }}
          >
            <span className="cam-badge" aria-hidden="true">
              <Camera size={13} strokeWidth={1.9} />
            </span>
            <span>Use camera</span>
          </Button>

          <Button
            type="button"
            variant="outlined"
            onClick={() => fileInputRef.current?.click()}
            sx={{
              borderRadius: "999px",
              height: 44,
              px: 2,
              bgcolor: isLight ? "#FFFFFF" : "rgba(255,255,255,0.08)",
              borderColor: isLight ? "#DCE7F5" : "rgba(255,255,255,0.22)",
              color: isLight ? "#0b1d3a" : "#FFFFFF",
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontSize: 13.5,
              fontWeight: 500,
              textTransform: "none",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
              transition: "border-color 180ms ease, background-color 180ms ease, color 180ms ease, transform 180ms ease",
              "& .upload-icon": {
                color: isLight ? "#4B5B7C" : "#FFFFFF",
                display: "inline-flex",
                transition: "transform 180ms ease, color 180ms ease",
              },
              "&:hover": {
                borderColor: "#2855FF",
                bgcolor: isLight ? "#F4F8FF" : "rgba(255,255,255,0.14)",
                color: isLight ? "#2855FF" : "#FFFFFF",
                transform: "translateY(-1px)",
                "& .upload-icon": {
                  color: isLight ? "#2855FF" : "#FFFFFF",
                  transform: "translateY(-1px)",
                },
              },
            }}
          >
            <span className="upload-icon" aria-hidden="true">
              <Upload size={15} strokeWidth={1.7} />
            </span>
            <span>Upload photo</span>
          </Button>

          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
        </Box>
      )}
    </Paper>
  );
}
