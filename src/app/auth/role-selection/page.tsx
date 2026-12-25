import Link from "next/link"
import { User, Stethoscope, ShieldCheck, ArrowLeft } from "lucide-react"
import Logo from "@/components/shared/Logo"

export default function RoleSelectionPage() {
  const roles = [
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
  ]

  return (
    <div className="min-h-screen bg-[#F4F8FF] medical-grid flex flex-col">
      <header className="w-full bg-white/95 border-b border-[#DCE7F5]">
        <div className="max-w-5xl mx-auto h-16 px-4 sm:px-8 flex items-center justify-between">
          <Logo href="/" />
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#4B5B7C] hover:text-[#101B36]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            Back to home
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="max-w-4xl w-full space-y-10">
          <div className="text-center space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#101B36]">
              Choose your workspace
            </h1>
            <p className="text-sm sm:text-base text-[#4B5B7C]">
              Select your role to continue creating a MediAI account
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {roles.map((role) => (
              <Link
                key={role.id}
                href={role.href}
                className="rounded-2xl bg-white border border-[#DCE7F5] hover:border-[#2855FF] p-7 flex flex-col gap-4 transition-[border-color] duration-150"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF5FF] text-[#2855FF]">
                    <role.icon className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <span className="font-mono text-xs text-[#4B5B7C] tabular-nums">
                    {role.step}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-xl font-semibold text-[#101B36]">
                    {role.title}
                  </h2>
                  <p className="text-sm text-[#4B5B7C] leading-relaxed">
                    {role.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <p className="text-center text-sm text-[#4B5B7C]">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-[#2855FF] font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
