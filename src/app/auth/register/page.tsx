"use client";

import { useState, useEffect, Suspense, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  ShieldCheck,
  Stethoscope,
  Upload,
  User,
  X,
  XCircle,
} from "lucide-react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/input";
import api from "@/lib/apiClient";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";
import AuthSplitShell, {
  AuthPrimaryButton,
  authInputSx,
  authLabelSx,
} from "@/components/auth/AuthSplitShell";

interface FileDropzoneProps {
  id: string;
  label: string;
  field: keyof RegisterFiles;
  accept?: string;
  required?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>, field: keyof RegisterFiles) => void;
  fileName?: string;
  recommended?: boolean;
  placeholder?: string;
  Icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  subText?: string;
}

interface RegisterFiles {
  governmentId: File | null;
  degreeCertificate: File | null;
  medicalLicenseProof: File | null;
  profilePhoto: File | null;
  hospitalRegistrationCertificate: File | null;
  legalEntityProof: File | null;
  authorizedRepGovId: File | null;
  authorizationProof: File | null;
  hospitalAddressProof: File | null;
  nabhCertificate: File | null;
  gstCertificate: File | null;
}

const FileDropzone = ({
  id,
  label,
  field,
  accept,
  required = false,
  onChange,
  fileName,
  recommended = false,
  placeholder = "Upload File",
  Icon = Upload,
  subText = "Max file size: 5MB",
}: FileDropzoneProps) => (
  <div className="space-y-1.5">
    <Label className="text-xs font-medium text-[#0B1D3A]">
      {label} {required && <span className="text-[#D92D20]">*</span>}
      {recommended && <span className="text-[#5F636B] font-normal ml-1">(Optional)</span>}
    </Label>
    <Label
      htmlFor={id}
      className="border border-dashed border-[#D0D5DD] bg-[#FFFFFF] rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#f5f5f5] hover:border-[#2855FF] transition-colors group"
    >
      <input
        type="file"
        id={id}
        className="hidden"
        onChange={(e) => onChange(e, field)}
        required={required}
        accept={accept}
      />
      <div className="p-2 bg-white border border-[#E2E4E7] rounded-lg mb-2 group-hover:border-[#2855FF] transition-colors">
        <Icon className="h-4 w-4 text-[#5F636B] group-hover:text-[#1E44D9]" strokeWidth={1.6} />
      </div>
      <span className="text-xs font-medium text-[#0B1D3A] truncate w-full px-2">
        {fileName || placeholder}
      </span>
      <span className="text-[11px] text-[#898D94] mt-0.5">{subText}</span>
    </Label>
  </div>
);

const selectClassName =
  "flex h-[50px] w-full rounded-[10px] border border-[#E2E4E7] bg-white px-3.5 py-2 text-[15px] text-[#0B1D3A] focus-visible:outline-none focus-visible:border-[#2855FF] focus-visible:ring-2 focus-visible:ring-[#2855FF]/15";

const inputOverrideClassName =
  "h-[50px] rounded-[10px] border-[#E2E4E7] text-[15px] text-[#0B1D3A] focus-visible:ring-[#2855FF]/20 focus-visible:border-[#2855FF]";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [role, setRole] = useState<string | null>(searchParams.get("role"));

  const { authLoaded, login } = useAuth();
  const [step, setStep] = useState<number>(role ? 1 : 0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState(
    searchParams.get("status") || "Pending"
  );
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [resendTimer, setResendTimer] = useState(60);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    age: "",
    sex: "",
    bloodGroup: "",
    allergies: "",
    medications: "",
    history: "",
    familyHistory: "",
    emergencyName: "",
    emergencyPhone: "",
    specialization: "",
    experience: "",
    license: "",
    practiceType: "hospital",
    hospitalId: "",
    clinicName: "",
    clinic: "",
    clinicAddress: "",
    hospitalRegistrationNumber: "",
    organizationPan: "",
    hospitalName: "",
    hospitalContactNumber: "",
    hospitalMapLink: "",
  });

  const [files, setFiles] = useState<RegisterFiles>({
    governmentId: null,
    degreeCertificate: null,
    medicalLicenseProof: null,
    profilePhoto: null,
    hospitalRegistrationCertificate: null,
    legalEntityProof: null,
    authorizedRepGovId: null,
    authorizationProof: null,
    hospitalAddressProof: null,
    nabhCertificate: null,
    gstCertificate: null,
  });

  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [approvedHospitals, setApprovedHospitals] = useState<Array<{ _id: string; name: string; address?: string }>>([]);
  const [hospitalsLoading, setHospitalsLoading] = useState(false);

  const isPatient = role === "patient";
  const isDoctor = role === "doctor";
  const isAdmin = role === "admin" || role === "hospital";
  const currentStatus = searchParams.get("status");
  const isReverifying = isDoctor && !!currentStatus;

  useEffect(() => {
    if (!isDoctor) return;
    let active = true;
    setHospitalsLoading(true);
    api
      .get("/auth/hospitals")
      .then((res) => {
        if (active && res.data?.success && Array.isArray(res.data.data)) {
          setApprovedHospitals(res.data.data);
        }
      })
      .catch(() => {
        if (active) setApprovedHospitals([]);
      })
      .finally(() => {
        if (active) setHospitalsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isDoctor]);

  useEffect(() => {
    if (isDoctor && (currentStatus === "pending" || currentStatus === "Pending") && !isSubmitted) {
      setIsSubmitted(true);
    }
  }, [isDoctor, currentStatus, isSubmitted]);

  useEffect(() => {
    if (isReverifying && authLoaded) {
      const storedUser = sessionStorage.getItem("user");
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          const u = parsed.user || parsed;
          setFormData((prev) => ({
            ...prev,
            firstName: u.fullName?.split(" ")[0] || "",
            lastName: u.fullName?.split(" ").slice(1).join(" ") || "",
            email: u.email || "",
          }));
        } catch {
          // ignore malformed session storage
        }
      }
    }
  }, [isReverifying, authLoaded]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraStream]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      setCameraStream(stream);
      setShowCamera(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch {
      toast.error("Could not access camera. Please allow permissions.");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], "profile_capture.jpg", { type: "image/jpeg" });
            setFiles((prev) => ({ ...prev, profilePhoto: file }));
            stopCamera();
          } else {
            toast.error("Failed to capture image. Please try again.");
          }
        }, "image/jpeg");
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof RegisterFiles
  ) => {
    if (e.target.files && e.target.files[0]) {
      setFiles((prev) => ({ ...prev, [field]: e.target.files![0] }));
    }
  };

  const clearProfilePhoto = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFiles((prev) => ({ ...prev, profilePhoto: null }));
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    setError("");
    try {
      const res = await api.post("/auth/resend-otp", {
        email: formData.email,
        role: isDoctor ? "doctor" : "patient",
      });
      if (res.data.success) {
        setResendTimer(60);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || err.message || "Failed to resend OTP. Please try again."
      );
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/auth/verify-otp", {
        email: formData.email,
        otp,
        role: isDoctor ? "doctor" : "patient",
      });
      if (res.data.success) {
        if (isDoctor) {
          sessionStorage.setItem("token", res.data.token);
          sessionStorage.setItem("role", res.data.role);
          sessionStorage.setItem("user", JSON.stringify(res.data));
          setIsSubmitted(true);
          setVerificationStatus(res.data.verificationStatus || "pending");
        } else {
          login(res.data, res.data.token, res.data.role);
        }
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || err.message || "OTP Verification failed. Please try again."
      );
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isReverifying && formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const fullName = `${formData.firstName} ${formData.lastName}`.trim();

      if (isDoctor) {
        if (formData.practiceType === "hospital" && !formData.hospitalId) {
          setError("Please select an approved hospital from the list.");
          setIsLoading(false);
          return;
        }
        if (
          formData.practiceType === "clinic" &&
          (!formData.clinicName.trim() || !formData.clinicAddress.trim())
        ) {
          setError("Please enter your clinic name and complete clinic address.");
          setIsLoading(false);
          return;
        }

        const payload = new FormData();
        payload.append("fullName", fullName);
        payload.append("email", formData.email);
        if (!isReverifying) {
          payload.append("password", formData.password);
        }
        payload.append("phone", formData.phone);
        payload.append("specialization", formData.specialization);
        payload.append("yearsOfExperience", formData.experience);
        payload.append("licenseNumber", formData.license);
        payload.append("practiceType", formData.practiceType);

        if (formData.practiceType === "hospital") {
          payload.append("hospitalId", formData.hospitalId);
        } else {
          payload.append("clinicName", formData.clinicName.trim());
          payload.append("clinicAddress", formData.clinicAddress.trim());
        }

        if (files.governmentId) payload.append("governmentId", files.governmentId);
        if (files.degreeCertificate) payload.append("degreeCertificate", files.degreeCertificate);
        if (files.medicalLicenseProof)
          payload.append("medicalLicenseProof", files.medicalLicenseProof);
        if (files.profilePhoto) payload.append("profilePhoto", files.profilePhoto);

        const res = isReverifying
          ? await api.put("/auth/doctor/reverify", payload)
          : await api.post("/auth/doctor/register", payload);

        if (res.data.success) {
          if (res.data.requireOtp) {
            setStep(2);
          } else {
            setIsSubmitted(true);
            setVerificationStatus(res.data.verificationStatus || "pending");
            toast.success("Verification request submitted successfully!");
          }
        }
      } else if (isAdmin) {
        const payload = new FormData();
        payload.append("hospitalName", formData.hospitalName);
        payload.append("hospitalContactNumber", formData.hospitalContactNumber);
        payload.append("hospitalMapLink", formData.hospitalMapLink);
        payload.append("email", formData.email);
        payload.append("password", formData.password);
        payload.append("hospitalRegistrationNumber", formData.hospitalRegistrationNumber);
        payload.append("organizationPan", formData.organizationPan);

        if (files.hospitalRegistrationCertificate)
          payload.append(
            "hospitalRegistrationCertificate",
            files.hospitalRegistrationCertificate
          );
        if (files.legalEntityProof) payload.append("legalEntityProof", files.legalEntityProof);
        if (files.authorizedRepGovId)
          payload.append("authorizedRepGovId", files.authorizedRepGovId);
        if (files.authorizationProof)
          payload.append("authorizationProof", files.authorizationProof);
        if (files.hospitalAddressProof)
          payload.append("hospitalAddressProof", files.hospitalAddressProof);
        if (files.nabhCertificate) payload.append("nabhCertificate", files.nabhCertificate);
        if (files.gstCertificate) payload.append("gstCertificate", files.gstCertificate);

        const res = await api.post("/auth/hospital/register", payload);
        if (res.data.success) {
          setIsSubmitted(true);
          setVerificationStatus(res.data.verificationStatus || "pending");
          toast.success("Hospital registration submitted successfully!");
        }
      } else {
        const payload = new FormData();
        payload.append("fullName", fullName);
        payload.append("email", formData.email);
        payload.append("password", formData.password);
        payload.append("age", formData.age);
        if (formData.sex) payload.append("sex", formData.sex.toLowerCase());
        if (formData.bloodGroup) payload.append("bloodGroup", formData.bloodGroup);
        if (formData.allergies) payload.append("allergies", formData.allergies);
        if (formData.medications) payload.append("currentMedications", formData.medications);
        if (formData.history) payload.append("previousDiseaseHistory", formData.history);
        if (formData.familyHistory) payload.append("familyDiseaseHistory", formData.familyHistory);
        payload.append(
          "emergencyContact",
          JSON.stringify({
            name: formData.emergencyName,
            phone: formData.emergencyPhone,
          })
        );
        if (files.profilePhoto) {
          payload.append("profilePhoto", files.profilePhoto);
        }

        const res = await api.post("/auth/register", payload);
        if (res.data.success) {
          if (res.data.requireOtp) {
            setStep(2);
          } else {
            login(res.data, res.data.token, res.data.role);
          }
        }
      }
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message || err.message || "Registration failed. Please try again.";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (
      !(
        isSubmitted &&
        isDoctor &&
        (verificationStatus === "pending" || verificationStatus === "Pending")
      )
    ) {
      return;
    }

    const interval = setInterval(async () => {
      try {
        const res = await api.get("/auth/me");
        if (res.data.success) {
          const status = res.data.verificationStatus || res.data.data?.verificationStatus;
          if (status && status !== verificationStatus) {
            setVerificationStatus(status);
            const stored = sessionStorage.getItem("user");
            if (stored) {
              const parsed = JSON.parse(stored);
              if (parsed.user) parsed.user.verificationStatus = status;
              else parsed.verificationStatus = status;
              sessionStorage.setItem("user", JSON.stringify(parsed));
            }
          }
        }
      } catch {
        // ignore polling error
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [isSubmitted, isDoctor, verificationStatus]);

  if (role === "admin") {
    return null;
  }

  if (isSubmitted && (isDoctor || isAdmin)) {
    const isPending = verificationStatus === "pending" || verificationStatus === "Pending";
    const isApproved = verificationStatus === "approved" || verificationStatus === "Approved";

    return (
      <AuthSplitShell>
        <Box sx={{ textAlign: "center" }}>
          <Box
            sx={{
              mx: "auto",
              mb: 2.5,
              width: 64,
              height: 64,
              borderRadius: "9999px",
              bgcolor: isPending ? "#FEF3C7" : isApproved ? "#ECFDF3" : "#FEF2F2",
              color: isPending ? "#D97706" : isApproved ? "#059669" : "#DC2626",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {isPending ? (
              <Clock size={30} strokeWidth={1.8} />
            ) : isApproved ? (
              <CheckCircle2 size={30} strokeWidth={1.8} />
            ) : (
              <XCircle size={30} strokeWidth={1.8} />
            )}
          </Box>

          <Typography
            component="h2"
            sx={{
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontSize: { xs: 24, sm: 30 },
              fontWeight: 600,
              letterSpacing: "-0.03em",
              color: "#0B1D3A",
              mb: 1.5,
            }}
          >
            Verification Request Submitted
          </Typography>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "center", mb: 3 }}>
            <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#5F636B" }}>Status:</Typography>
            <Badge variant={isPending ? "warning" : isApproved ? "success" : "destructive"}>
              {isPending && "Pending Admin Approval"}
              {isApproved && "Approved"}
              {!isPending && !isApproved && "Rejected"}
            </Badge>
          </Stack>

          {isPending && (
            <Typography sx={{ fontSize: 14.5, lineHeight: 1.55, color: "#5F636B", mb: 3.5 }}>
              Your profile is under admin review. Once verified, you will receive an email and gain
              access to your dashboard.
            </Typography>
          )}

          {!isPending && !isApproved && (
            <Box
              sx={{
                bgcolor: "#FEF2F2",
                border: "1px solid #FECACA",
                color: "#991B1B",
                p: 2,
                borderRadius: "12px",
                textAlign: "left",
                fontSize: 13.5,
                mb: 3.5,
              }}
            >
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", fontWeight: 600, mb: 0.5 }}>
                <AlertCircle size={15} />
                <span>Rejection Reason</span>
              </Stack>
              <Typography sx={{ fontSize: 13 }}>
                Please re-upload your documents and ensure they are clear.
              </Typography>
            </Box>
          )}

          <Stack spacing={1.5}>
            {!isPending && !isApproved ? (
              <AuthPrimaryButton onClick={() => setIsSubmitted(false)} fullWidth>
                Update Details
              </AuthPrimaryButton>
            ) : isApproved ? (
              <AuthPrimaryButton
                onClick={() => router.push(isDoctor ? "/doctor/dashboard" : "/admin/dashboard")}
                fullWidth
              >
                Go to Dashboard
              </AuthPrimaryButton>
            ) : (
              <>
                <AuthPrimaryButton onClick={() => router.push("/")} fullWidth>
                  Return to Home
                </AuthPrimaryButton>
                <Typography sx={{ fontSize: 11.5, color: "#898D94" }}>
                  Status updates automatically every 10 seconds
                </Typography>
              </>
            )}
          </Stack>
        </Box>
      </AuthSplitShell>
    );
  }

  const roleCards = [
    {
      key: "patient",
      step: "01",
      title: "Patient",
      desc: "Access your health records and consult doctors.",
      icon: User,
    },
    {
      key: "doctor",
      step: "02",
      title: "Doctor",
      desc: "Manage patients and provide consultations.",
      icon: Stethoscope,
    },
    {
      key: "hospital",
      step: "03",
      title: "Hospital",
      desc: "Manage your institution and staff doctors.",
      icon: ShieldCheck,
    },
  ] as const;

  return (
    <AuthSplitShell cardMaxWidth={500} desktopCardWidth="min(48vw, 660px)">
      {/* Back navigation */}
      <Box sx={{ mb: 2.25 }}>
        {step > 0 ? (
          <Button
            type="button"
            variant="text"
            onClick={() => {
              if (step === 2) {
                setStep(1);
              } else {
                setStep(0);
                setRole(null);
              }
            }}
            startIcon={<ArrowLeft size={15} strokeWidth={1.7} />}
            sx={{
              px: 0,
              minWidth: 0,
              color: "#5F636B",
              fontSize: 13.5,
              fontWeight: 500,
              textTransform: "none",
              "&:hover": { color: "#0B1D3A", bgcolor: "transparent" },
            }}
          >
            {step === 2 ? "Back to edit details" : "Back to role selection"}
          </Button>
        ) : (
          <Typography
            component={Link}
            href="/"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.75,
              fontSize: 13.5,
              fontWeight: 500,
              color: "#5F636B",
              textDecoration: "none",
              "&:hover": { color: "#0B1D3A" },
            }}
          >
            <ArrowLeft size={15} strokeWidth={1.7} />
            Back to home
          </Typography>
        )}
      </Box>

      {/* Step 0: Role Selection */}
      {step === 0 && (
        <Box>
          <Box sx={{ mb: 3.5 }}>
            <Typography
              component="h2"
              sx={{
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: { xs: 28, sm: 34 },
                fontWeight: 600,
                letterSpacing: "-0.03em",
                color: "#0B1D3A",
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
            {roleCards.map((item) => (
              <Box
                key={item.key}
                component="button"
                type="button"
                onClick={() => {
                  setRole(item.key);
                  setStep(1);
                }}
                sx={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  p: 2.25,
                  textAlign: "left",
                  borderRadius: "14px",
                  border: "1px solid #E2E4E7",
                  bgcolor: "#FFFFFF",
                  cursor: "pointer",
                  transition:
                    "border-color 200ms ease, box-shadow 200ms ease, transform 200ms ease, background-color 200ms ease",
                  "&:hover": {
                    borderColor: "#2855FF",
                    bgcolor: "#FFFFFF",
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
                    bgcolor: "#f5f5f5",
                    color: "#2855FF",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <item.icon size={20} strokeWidth={1.7} />
                </Box>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 0.35 }}>
                    <Typography
                      sx={{
                        fontFamily: "var(--font-inter-tight), sans-serif",
                        fontSize: 16.5,
                        fontWeight: 600,
                        color: "#0B1D3A",
                      }}
                    >
                      {item.title}
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: "var(--font-mono), monospace",
                        fontSize: 11.5,
                        color: "#898D94",
                      }}
                    >
                      {item.step}
                    </Typography>
                  </Stack>
                  <Typography sx={{ fontSize: 13.5, lineHeight: 1.4, color: "#5F636B" }}>
                    {item.desc}
                  </Typography>
                </Box>

                <ArrowRight
                  className="role-arrow"
                  size={18}
                  strokeWidth={1.8}
                  style={{
                    color: "#95999F",
                    flexShrink: 0,
                    transition: "transform 200ms ease, color 200ms ease",
                  }}
                />
              </Box>
            ))}
          </Stack>
        </Box>
      )}

      {/* Step 1 & 2 */}
      {step > 0 && (
        <>
          <Box sx={{ mb: 3 }}>
            <Typography
              component="h2"
              sx={{
                fontFamily: "var(--font-inter-tight), sans-serif",
                fontSize: { xs: 26, sm: 32 },
                fontWeight: 600,
                letterSpacing: "-0.03em",
                color: "#0B1D3A",
                lineHeight: 1.12,
                mb: 0.75,
              }}
            >
              {step === 2 ? "Verify your email" : "Create an account"}
            </Typography>
            <Typography sx={{ fontSize: 14.5, color: "#5F636B" }}>
              {step === 2 ? (
                <>
                  We&apos;ve sent a 6-digit verification code to{" "}
                  <Box component="span" sx={{ fontWeight: 600, color: "#0B1D3A" }}>
                    {formData.email}
                  </Box>
                </>
              ) : (
                <>
                  Registering as a{" "}
                  <Box
                    component="span"
                    sx={{ fontWeight: 600, color: "#2855FF", textTransform: "capitalize" }}
                  >
                    {role === "admin" ? "hospital" : role}
                  </Box>
                  .
                </>
              )}
            </Typography>
          </Box>

          {error && (
            <Box
              sx={{
                mb: 2.5,
                p: 1.75,
                borderRadius: "10px",
                bgcolor: "#FFF5F5",
                border: "1px solid #F7CACA",
                color: "#B81D1D",
                fontSize: 13.5,
                display: "flex",
                alignItems: "flex-start",
                gap: 1.25,
              }}
            >
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </Box>
          )}

          <form onSubmit={step === 2 ? handleVerifyOtp : handleRegister} className="space-y-6">
            {step === 1 && (
              <div className="space-y-6">
                {/* Basic Details */}
                <div className="space-y-4">
                  <div className="border-b border-[#E9EAEC] pb-2">
                    <h3 className="text-base font-semibold text-[#0B1D3A]">
                      {isAdmin ? "Hospital Information" : "Basic Details"}
                    </h3>
                    <p className="text-xs text-[#5F636B]">
                      {isAdmin ? "Provide your hospital's basic details." : "Let's get to know you."}
                    </p>
                  </div>

                  {isAdmin ? (
                    <>
                      <div className="space-y-1.5">
                        <Label htmlFor="hospitalName" className="text-sm font-medium text-[#0B1D3A]">
                          Hospital Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="hospitalName"
                          value={formData.hospitalName}
                          onChange={handleChange}
                          required
                          className={inputOverrideClassName}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="hospitalContactNumber"
                            className="text-sm font-medium text-[#0B1D3A]"
                          >
                            Contact Number <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="hospitalContactNumber"
                            value={formData.hospitalContactNumber}
                            onChange={handleChange}
                            required
                            className={inputOverrideClassName}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="hospitalMapLink"
                            className="text-sm font-medium text-[#0B1D3A]"
                          >
                            Google Maps Link
                          </Label>
                          <Input
                            id="hospitalMapLink"
                            value={formData.hospitalMapLink}
                            onChange={handleChange}
                            placeholder="https://maps.google.com/..."
                            className={inputOverrideClassName}
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="firstName" className="text-sm font-medium text-[#0B1D3A]">
                          First name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          required
                          className={inputOverrideClassName}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="lastName" className="text-sm font-medium text-[#0B1D3A]">
                          Last name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          required
                          className={inputOverrideClassName}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-sm font-medium text-[#0B1D3A]">
                      Email <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className={inputOverrideClassName}
                    />
                  </div>

                  {!isReverifying && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="password" className="text-sm font-medium text-[#0B1D3A]">
                          Password <span className="text-red-500">*</span>
                        </Label>
                        <div className="relative">
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className={`${inputOverrideClassName} pr-10`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#768092] hover:text-[#0B1D3A] transition-colors"
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="confirmPassword"
                          className="text-sm font-medium text-[#0B1D3A]"
                        >
                          Confirm Password <span className="text-red-500">*</span>
                        </Label>
                        <div className="relative">
                          <Input
                            id="confirmPassword"
                            type={showPassword ? "text" : "password"}
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                            className={`${inputOverrideClassName} pr-10`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#768092] hover:text-[#0B1D3A] transition-colors"
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Patient Specific Details */}
                {isPatient && (
                  <div className="space-y-4 pt-2 border-t border-[#E9EAEC]">
                    <div className="border-b border-[#E9EAEC] pb-2">
                      <h3 className="text-base font-semibold text-[#0B1D3A]">
                        Medical Information
                      </h3>
                      <p className="text-xs text-[#5F636B]">Provide your basic health details.</p>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="age" className="text-sm font-medium text-[#0B1D3A]">
                          Age
                        </Label>
                        <Input
                          id="age"
                          type="number"
                          min="0"
                          max="120"
                          value={formData.age}
                          onChange={handleChange}
                          required
                          className={inputOverrideClassName}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="sex" className="text-sm font-medium text-[#0B1D3A]">
                          Sex
                        </Label>
                        <select
                          id="sex"
                          value={formData.sex}
                          onChange={handleChange}
                          className={selectClassName}
                        >
                          <option value="">Select</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="bloodGroup" className="text-sm font-medium text-[#0B1D3A]">
                          Blood Group
                        </Label>
                        <select
                          id="bloodGroup"
                          value={formData.bloodGroup}
                          onChange={handleChange}
                          className={selectClassName}
                        >
                          <option value="">Select</option>
                          <option value="A+">A+</option>
                          <option value="A-">A-</option>
                          <option value="B+">B+</option>
                          <option value="B-">B-</option>
                          <option value="O+">O+</option>
                          <option value="O-">O-</option>
                          <option value="AB+">AB+</option>
                          <option value="AB-">AB-</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="allergies" className="text-sm font-medium text-[#0B1D3A]">
                        Allergies (if any)
                      </Label>
                      <Input
                        id="allergies"
                        value={formData.allergies}
                        onChange={handleChange}
                        placeholder="e.g. Peanuts, Penicillin"
                        className={inputOverrideClassName}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="medications" className="text-sm font-medium text-[#0B1D3A]">
                        Current Medications
                      </Label>
                      <Input
                        id="medications"
                        value={formData.medications}
                        onChange={handleChange}
                        placeholder="e.g. Metformin 500mg"
                        className={inputOverrideClassName}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="history" className="text-sm font-medium text-[#0B1D3A]">
                        Previous Disease History
                      </Label>
                      <Input
                        id="history"
                        value={formData.history}
                        onChange={handleChange}
                        placeholder="e.g. Asthma, Hypertension"
                        className={inputOverrideClassName}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="familyHistory" className="text-sm font-medium text-[#0B1D3A]">
                        Family Disease History
                      </Label>
                      <Input
                        id="familyHistory"
                        value={formData.familyHistory}
                        onChange={handleChange}
                        placeholder="e.g. Diabetes in mother"
                        className={inputOverrideClassName}
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="emergencyName"
                          className="text-sm font-medium text-[#0B1D3A]"
                        >
                          Emergency Contact Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="emergencyName"
                          value={formData.emergencyName}
                          onChange={handleChange}
                          placeholder="e.g. Jane Doe"
                          required
                          className={inputOverrideClassName}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="emergencyPhone"
                          className="text-sm font-medium text-[#0B1D3A]"
                        >
                          Emergency Contact Phone <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="emergencyPhone"
                          value={formData.emergencyPhone}
                          onChange={handleChange}
                          placeholder="e.g. +1 (555) 000-0000"
                          required
                          className={inputOverrideClassName}
                        />
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="border-b border-[#E9EAEC] pb-2">
                        <h3 className="text-base font-semibold text-[#0B1D3A]">Profile Photo</h3>
                        <p className="text-xs text-[#5F636B]">Personalize your account (Optional).</p>
                      </div>

                      {showCamera ? (
                        <div className="border border-[#E2E4E7] rounded-xl p-4 flex flex-col items-center">
                          <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            className="w-full max-w-sm rounded-lg object-cover bg-black aspect-video mb-4"
                          />
                          <canvas ref={canvasRef} className="hidden" />
                          <Stack direction="row" spacing={1.5}>
                            <Button
                              type="button"
                              onClick={capturePhoto}
                              variant="contained"
                              disableElevation
                              sx={{ bgcolor: "#2855FF", "&:hover": { bgcolor: "#1E44D9" }, textTransform: "none", borderRadius: "999px" }}
                            >
                              Capture
                            </Button>
                            <Button
                              type="button"
                              onClick={stopCamera}
                              variant="outlined"
                              sx={{ textTransform: "none", borderRadius: "999px" }}
                            >
                              Cancel
                            </Button>
                          </Stack>
                        </div>
                      ) : (
                        <Label
                          htmlFor="file-pho-patient"
                          className="border border-dashed border-[#D0D5DD] bg-[#FFFFFF] rounded-xl p-5 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#f5f5f5] hover:border-[#2855FF] transition-colors group"
                        >
                          <input
                            type="file"
                            id="file-pho-patient"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleFileChange(e, "profilePhoto")}
                          />
                          {files.profilePhoto ? (
                            <div className="flex flex-col items-center relative">
                              <button
                                type="button"
                                onClick={clearProfilePhoto}
                                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-md transition-colors z-10"
                              >
                                <X className="h-3 w-3" />
                              </button>
                              <img
                                src={URL.createObjectURL(files.profilePhoto)}
                                alt="Preview"
                                className="w-20 h-20 object-cover rounded-full mb-2 border-2 border-[#2855FF] shadow-md"
                              />
                              <span className="text-xs font-medium text-[#1E44D9]">Change Photo</span>
                            </div>
                          ) : (
                            <>
                              <div className="p-2 bg-white border border-[#E2E4E7] rounded-full mb-2 group-hover:border-[#2855FF]">
                                <ImageIcon className="h-5 w-5 text-[#5F636B] group-hover:text-[#1E44D9]" />
                              </div>
                              <span className="text-sm font-medium text-[#0B1D3A]">Upload Photo</span>
                              <span className="text-xs text-[#898D94] mt-0.5">Clear headshot</span>
                            </>
                          )}
                        </Label>
                      )}

                      {!showCamera && (
                        <div className="text-center">
                          <Button
                            type="button"
                            variant="text"
                            onClick={startCamera}
                            sx={{
                              fontSize: 13,
                              color: "#2855FF",
                              textTransform: "none",
                              "&:hover": { bgcolor: "#f5f5f5" },
                            }}
                          >
                            Or take a photo with your camera
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Doctor Specific Details */}
                {isDoctor && (
                  <div className="space-y-6 pt-2 border-t border-[#E9EAEC]">
                    <div className="space-y-4">
                      <div className="border-b border-[#E9EAEC] pb-2">
                        <h3 className="text-base font-semibold text-[#0B1D3A]">
                          Professional Details
                        </h3>
                        <p className="text-xs text-[#5F636B]">Provide your medical qualifications.</p>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="specialization"
                            className="text-sm font-medium text-[#0B1D3A]"
                          >
                            Specialization <span className="text-red-500">*</span>
                          </Label>
                          <select
                            id="specialization"
                            value={formData.specialization}
                            onChange={handleChange}
                            required
                            className={selectClassName}
                          >
                            <option value="">Select Speciality</option>
                            <option value="cardiology">Cardiology</option>
                            <option value="dermatology">Dermatology</option>
                            <option value="general">General Practice</option>
                            <option value="neurology">Neurology</option>
                            <option value="pediatrics">Pediatrics</option>
                            <option value="psychiatry">Psychiatry</option>
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="experience" className="text-sm font-medium text-[#0B1D3A]">
                            Years of Experience <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="experience"
                            type="number"
                            value={formData.experience}
                            onChange={handleChange}
                            min="0"
                            required
                            placeholder="e.g. 10"
                            className={inputOverrideClassName}
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label htmlFor="license" className="text-sm font-medium text-[#0B1D3A]">
                            Medical License Number <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="license"
                            value={formData.license}
                            onChange={handleChange}
                            required
                            placeholder="License number"
                            className={inputOverrideClassName}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="phone" className="text-sm font-medium text-[#0B1D3A]">
                            Phone Number <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            placeholder="e.g. +1 (555) 000-0000"
                            className={inputOverrideClassName}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="border-b border-[#E9EAEC] pb-2">
                        <h3 className="text-base font-semibold text-[#0B1D3A]">Practice Details</h3>
                        <p className="text-xs text-[#5F636B]">Select whether you practice at a registered hospital or your own clinic.</p>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-sm font-medium text-[#0B1D3A]">
                          Practice Type <span className="text-red-500">*</span>
                        </Label>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { value: "hospital", label: "Hospital Doctor" },
                            { value: "clinic", label: "Clinic Doctor" },
                          ].map((option) => {
                            const selected = formData.practiceType === option.value;
                            return (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    practiceType: option.value,
                                    ...(option.value === "hospital"
                                      ? { clinicName: "", clinicAddress: "" }
                                      : { hospitalId: "" }),
                                  }))
                                }
                                className={`h-11 px-4 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                                  selected
                                    ? "border-[#2855FF] bg-[#EFF4FF] text-[#1E44D9] shadow-2xs"
                                    : "border-[#E2E4E7] bg-white text-[#0B1D3A] hover:border-[#2855FF]/50"
                                }`}
                              >
                                {option.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {formData.practiceType === "hospital" ? (
                        <div className="space-y-1.5">
                          <Label htmlFor="hospitalId" className="text-sm font-medium text-[#0B1D3A]">
                            Hospital Name <span className="text-red-500">*</span>
                          </Label>
                          {hospitalsLoading ? (
                            <div className="h-11 px-3 rounded-xl border border-[#E2E4E7] bg-[#F9FAFB] flex items-center text-sm text-[#5F636B]">
                              Loading approved hospitals...
                            </div>
                          ) : approvedHospitals.length === 0 ? (
                            <div className="p-3 rounded-xl border border-amber-200 bg-amber-50 text-xs text-amber-800 leading-relaxed">
                              No approved hospitals are currently available on MediAI. Please contact support or select Clinic Doctor to register independently.
                            </div>
                          ) : (
                            <select
                              id="hospitalId"
                              value={formData.hospitalId}
                              onChange={handleChange}
                              required
                              className={selectClassName}
                            >
                              <option value="">Select Approved Hospital</option>
                              {approvedHospitals.map((h) => (
                                <option key={h._id} value={h._id}>
                                  {h.name}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      ) : (
                        <>
                          <div className="space-y-1.5">
                            <Label htmlFor="clinicName" className="text-sm font-medium text-[#0B1D3A]">
                              Clinic Name <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="clinicName"
                              value={formData.clinicName}
                              onChange={handleChange}
                              required
                              placeholder="e.g. City Care Clinic"
                              className={inputOverrideClassName}
                            />
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor="clinicAddress" className="text-sm font-medium text-[#0B1D3A]">
                              Complete Clinic Address <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="clinicAddress"
                              value={formData.clinicAddress}
                              onChange={handleChange}
                              required
                              placeholder="Street, area, city, postal code"
                              className={inputOverrideClassName}
                            />
                          </div>
                        </>
                      )}
                    </div>

                    <div className="space-y-4">
                      <div className="border-b border-[#E9EAEC] pb-2">
                        <h3 className="text-base font-semibold text-[#0B1D3A]">
                          Verification Documents
                        </h3>
                        <p className="text-xs text-[#5F636B]">
                          Securely upload documents for admin verification (PDF/JPG/PNG).
                        </p>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <FileDropzone
                          id="file-gov"
                          label="Government ID"
                          field="governmentId"
                          required
                          accept="image/*,.pdf"
                          onChange={handleFileChange}
                          fileName={files.governmentId?.name}
                          placeholder="Upload ID Proof"
                          Icon={Upload}
                        />
                        <FileDropzone
                          id="file-deg"
                          label="Medical Degree"
                          field="degreeCertificate"
                          required
                          accept="image/*,.pdf"
                          onChange={handleFileChange}
                          fileName={files.degreeCertificate?.name}
                          placeholder="Upload Certificate"
                          Icon={FileText}
                        />
                        <FileDropzone
                          id="file-lic"
                          label="Medical License Proof"
                          field="medicalLicenseProof"
                          required
                          accept="image/*,.pdf"
                          onChange={handleFileChange}
                          fileName={files.medicalLicenseProof?.name}
                          placeholder="Upload License"
                          subText="Valid registration proof"
                          Icon={FileText}
                        />
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-[#0B1D3A]">
                            Profile Photo <span className="text-[#5F636B] font-normal">(Optional)</span>
                          </Label>
                          <Label
                            htmlFor="file-pho"
                            className="border border-dashed border-[#D0D5DD] bg-[#FFFFFF] rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-[#f5f5f5] hover:border-[#2855FF] transition-colors group"
                          >
                            <input
                              type="file"
                              id="file-pho"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleFileChange(e, "profilePhoto")}
                            />
                            {files.profilePhoto ? (
                              <div className="flex flex-col items-center relative">
                                <button
                                  type="button"
                                  onClick={clearProfilePhoto}
                                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-md z-10"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                                <img
                                  src={URL.createObjectURL(files.profilePhoto)}
                                  alt="Preview"
                                  className="w-12 h-12 object-cover rounded-full mb-1 border border-[#2855FF]"
                                />
                                <span className="text-xs font-medium text-[#1E44D9]">Change Photo</span>
                              </div>
                            ) : (
                              <>
                                <div className="p-2 bg-white border border-[#E2E4E7] rounded-lg mb-2 group-hover:border-[#2855FF]">
                                  <ImageIcon className="h-4 w-4 text-[#5F636B] group-hover:text-[#1E44D9]" />
                                </div>
                                <span className="text-xs font-medium text-[#0B1D3A]">Upload Photo</span>
                                <span className="text-[11px] text-[#898D94] mt-0.5">Clear headshot</span>
                              </>
                            )}
                          </Label>
                        </div>
                      </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <p>
                        <strong>Important:</strong> Doctors must be verified by our team before
                        accessing consultations. This process typically takes 1-2 business days.
                      </p>
                    </div>
                  </div>
                )}

                {/* Hospital / Admin Specific Details */}
                {isAdmin && (
                  <div className="space-y-6 pt-2 border-t border-[#E9EAEC]">
                    <div className="space-y-4">
                      <div className="border-b border-[#E9EAEC] pb-2">
                        <h3 className="text-base font-semibold text-[#0B1D3A]">Hospital Details</h3>
                        <p className="text-xs text-[#5F636B]">
                          Provide your institution&apos;s verification details.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="hospitalRegistrationNumber"
                            className="text-sm font-medium text-[#0B1D3A]"
                          >
                            Hospital Registration Number <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="hospitalRegistrationNumber"
                            value={formData.hospitalRegistrationNumber}
                            onChange={handleChange}
                            required
                            className={inputOverrideClassName}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="organizationPan"
                            className="text-sm font-medium text-[#0B1D3A]"
                          >
                            Organization PAN <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="organizationPan"
                            value={formData.organizationPan}
                            onChange={handleChange}
                            required
                            className={inputOverrideClassName}
                          />
                        </div>
                      </div>

                      <div className="space-y-3 pt-2">
                        <Label className="text-sm font-semibold text-[#0B1D3A]">
                          Required Verification Documents
                        </Label>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <FileDropzone
                            id="file-hospital-registration"
                            label="Hospital Registration Certificate"
                            field="hospitalRegistrationCertificate"
                            required
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                            fileName={files.hospitalRegistrationCertificate?.name}
                            placeholder="Upload Certificate"
                            Icon={FileText}
                          />
                          <FileDropzone
                            id="file-legal-entity"
                            label="Legal Entity/Organization Proof"
                            field="legalEntityProof"
                            required
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                            fileName={files.legalEntityProof?.name}
                            placeholder="Upload Proof"
                            Icon={FileText}
                          />
                          <FileDropzone
                            id="file-auth-gov-id"
                            label="Authorized Rep Government ID"
                            field="authorizedRepGovId"
                            required
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                            fileName={files.authorizedRepGovId?.name}
                            placeholder="Upload ID Proof"
                            Icon={Upload}
                          />
                          <FileDropzone
                            id="file-auth-proof"
                            label="Authorization Proof"
                            field="authorizationProof"
                            required
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                            fileName={files.authorizationProof?.name}
                            placeholder="Upload Proof"
                            Icon={FileText}
                          />
                          <FileDropzone
                            id="file-hospital-address"
                            label="Hospital Address Proof"
                            field="hospitalAddressProof"
                            required
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                            fileName={files.hospitalAddressProof?.name}
                            placeholder="Upload Proof"
                            Icon={FileText}
                          />
                        </div>
                      </div>

                      <div className="space-y-3 pt-2">
                        <Label className="text-sm font-semibold text-[#0B1D3A]">
                          Additional Certificates
                        </Label>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <FileDropzone
                            id="file-nabh"
                            label="NABH Accreditation"
                            field="nabhCertificate"
                            accept="image/*,.pdf"
                            recommended
                            onChange={handleFileChange}
                            fileName={files.nabhCertificate?.name}
                            placeholder="Upload Certificate"
                            Icon={FileText}
                          />
                          <FileDropzone
                            id="file-gst"
                            label="GST Certificate"
                            field="gstCertificate"
                            accept="image/*,.pdf"
                            recommended
                            onChange={handleFileChange}
                            fileName={files.gstCertificate?.name}
                            placeholder="Upload Certificate"
                            Icon={FileText}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
                      <p>
                        <strong>Important:</strong> Hospitals must be verified by our team before
                        gaining access to the platform. This process takes 1-2 business days.
                      </p>
                    </div>
                  </div>
                )}

                <Stack direction="row" spacing={1.5} sx={{ pt: 2, borderTop: "1px solid #E9EAEC" }}>
                  <Button
                    type="button"
                    variant="outlined"
                    disabled={isLoading}
                    onClick={() => {
                      setRole(null);
                      setStep(0);
                    }}
                    sx={{
                      width: "32%",
                      height: 54,
                      borderRadius: "999px",
                      borderColor: "#E2E4E7",
                      color: "#0B1D3A",
                      fontSize: 15,
                      fontWeight: 500,
                      textTransform: "none",
                      "&:hover": { borderColor: "#0B1D3A", bgcolor: "#FFFFFF" },
                    }}
                  >
                    Back
                  </Button>
                  <AuthPrimaryButton type="submit" disabled={isLoading} sx={{ width: "68%" }}>
                    {isLoading
                      ? "Processing..."
                      : isDoctor || isAdmin
                      ? "Submit Request"
                      : "Create Account"}
                  </AuthPrimaryButton>
                </Stack>
              </div>
            )}

            {/* Step 2: OTP */}
            {step === 2 && (
              <Stack spacing={2.5}>
                <Box>
                  <Typography component="label" htmlFor="otp" sx={authLabelSx}>
                    Verification Code
                  </Typography>
                  <Box
                    component="input"
                    id="otp"
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setOtp(e.target.value)}
                    required
                    placeholder="000000"
                    sx={{
                      ...authInputSx,
                      height: 54,
                      textAlign: "center",
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: 24,
                      letterSpacing: "0.38em",
                    }}
                  />
                </Box>

                <AuthPrimaryButton type="submit" fullWidth>
                  Verify & Continue
                </AuthPrimaryButton>

                <Box sx={{ textAlign: "center" }}>
                  <Typography sx={{ fontSize: 13.5, color: "#5F636B", mb: 0.75 }}>
                    Didn&apos;t receive the code?
                  </Typography>
                  <Button
                    type="button"
                    variant="text"
                    onClick={handleResendOtp}
                    disabled={resendTimer > 0}
                    sx={{
                      fontSize: 13.5,
                      fontWeight: 600,
                      color: "#2855FF",
                      textTransform: "none",
                      "&:hover": { bgcolor: "#f5f5f5" },
                    }}
                  >
                    {resendTimer > 0
                      ? `Resend Code in ${resendTimer}s`
                      : "Resend Verification Code"}
                  </Button>
                </Box>
              </Stack>
            )}
          </form>
        </>
      )}

      <Typography sx={{ mt: 3.5, textAlign: "center", fontSize: 14, color: "#5F636B" }}>
        Already have an account?{" "}
        <Typography
          component={Link}
          href={`/auth/login${role ? `?role=${role}` : ""}`}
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

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">Loading...</div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
