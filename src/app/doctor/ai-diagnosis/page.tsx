"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Brain, Search, Activity, Stethoscope, AlertTriangle, FileText, Check } from "lucide-react"
import api from "@/lib/apiClient"
import { toast } from "react-hot-toast"

export default function AIDiagnosisAssistant() {
  const [patientName, setPatientName] = useState("")
  const [age, setAge] = useState("")
  const [sex, setSex] = useState("")
  const [knownIssues, setKnownIssues] = useState("")
  const [symptoms, setSymptoms] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [treatmentPlan, setTreatmentPlan] = useState("")
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState("")

  const handleAnalyze = async () => {
    if (!symptoms.trim()) {
      setError("Please enter the reported symptoms.")
      toast.error("Please enter the reported symptoms.")
      return
    }

    setIsAnalyzing(true)
    setError("")
    try {
      const res = await api.post("/ai/doctor-diagnosis", {
        patientName,
        age,
        sex,
        knownIssues,
        symptoms
      })
      if (!res.data?.success) {
        throw new Error(res.data?.message || "AI analysis failed")
      }
      const data = res.data.data
      setResult(data)
      setSelectedIndex(0)
      setTreatmentPlan(data.treatmentPlan || "")
      setCopied(false)
      toast.success("Case analyzed successfully")
    } catch (err: any) {
      const message = err?.response?.data?.message || err?.message || "AI analysis failed. Please try again."
      setError(message)
      toast.error(message)
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleCopyToClinicalNotes = async () => {
    if (!result) return
    const selected = result.differentials?.[selectedIndex] || result.differentials?.[0]
    const notes = [
      "AI Clinical Decision Support",
      `Patient: ${patientName || "Not provided"}${age ? `, Age: ${age}` : ""}${sex ? `, Sex: ${sex}` : ""}`,
      `Primary Diagnosis Consideration: ${selected?.condition || result.primaryCondition}`,
      `Risk Level: ${result.riskLevel}`,
      selected?.description ? `Assessment: ${selected.description}` : "",
      "",
      "Treatment Plan:",
      treatmentPlan || "No treatment plan provided.",
      "",
      "This is AI decision support and must be verified by the attending physician."
    ].filter(Boolean).join("\n")

    try {
      await navigator.clipboard.writeText(notes)
      setCopied(true)
      toast.success("Copied to clinical notes")
      setTimeout(() => setCopied(false), 2500)
    } catch {
      toast.error("Could not copy to clipboard")
    }
  }

  const selectedDiagnosis = result?.differentials?.[selectedIndex]

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">AI Diagnosis Assistant</h1>
        <p className="text-slate-500">Analyze symptoms and medical history for clinical decision support.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Input Section */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Patient Context</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Patient name or ID..."
                  className="pl-9"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">Age</label>
                  <Input
                    type="number"
                    min="0"
                    max="130"
                    placeholder="Age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-600">Sex</label>
                  <select
                    className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    value={sex}
                    onChange={(e) => setSex(e.target.value)}
                  >
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-900">Known Issues</label>
                <Input
                  placeholder="e.g. Hypertension, diabetes..."
                  value={knownIssues}
                  onChange={(e) => setKnownIssues(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-900">Reported Symptoms</label>
                <textarea
                  className="w-full h-32 p-3 rounded-md border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
                  placeholder="Describe the symptoms, duration, severity, location and any other details..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                ></textarea>
              </div>

              <Button
                className="w-full gap-2 bg-[#2855FF] hover:bg-[#1E44D9] text-[#0B1D3A]"
                onClick={handleAnalyze}
                disabled={isAnalyzing}
              >
                <Brain className="h-4 w-4" /> {isAnalyzing ? "Analyzing..." : "Analyze Case"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Output Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3 text-sm text-amber-800">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
            <p><strong>Disclaimer:</strong> This is an AI clinical decision support tool. It provides suggestions based on available data but does not replace professional medical judgment. All diagnoses and treatments must be verified by the attending physician.</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {!result ? (
            <Card>
              <CardContent className="py-14 text-center text-slate-500">
                <Brain className="h-10 w-10 mx-auto mb-3 text-slate-300" />
                <p className="font-medium text-slate-700">No analysis yet</p>
                <p className="text-sm mt-1">Enter patient context and symptoms, then click Analyze Case.</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader className="pb-3 border-b border-slate-100">
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-[#0B1D3A]" /> Differential Diagnosis
                  </CardTitle>
                  <div className="flex flex-wrap items-center gap-3 pt-2 text-sm">
                    <span className="text-slate-500">Primary suggestion:</span>
                    <span className="font-semibold text-slate-900">{result.primaryCondition}</span>
                    <Badge className="bg-slate-100 text-slate-700 border-slate-200">
                      Risk: {result.riskLevel}
                    </Badge>
                  </div>
                  {result.summary && (
                    <p className="text-sm text-slate-600 pt-1">{result.summary}</p>
                  )}
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-100">
                    {result.differentials.map((item, index) => {
                      const isSelected = selectedIndex === index
                      const matchClass = item.matchPercent >= 75
                        ? "bg-blue-100 text-blue-800 border-[rgba(11, 29, 58,0.12)]"
                        : item.matchPercent >= 50
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : "bg-slate-100 text-slate-700 border-slate-200"
                      return (
                        <div
                          key={`${item.condition}-${index}`}
                          className={`p-6 transition-colors ${isSelected ? "bg-[#f5f5f5]/40" : "hover:bg-slate-50"}`}
                        >
                          <div className="flex justify-between items-start mb-2 gap-4">
                            <div>
                              <h3 className="text-lg font-semibold text-slate-900">{item.condition}</h3>
                              <p className="text-sm text-slate-500">{item.description}</p>
                            </div>
                            <Badge className={`text-sm py-1 shrink-0 ${matchClass}`}>
                              {item.matchPercent}% Match
                            </Badge>
                          </div>

                          <div className="mt-4 grid sm:grid-cols-2 gap-4">
                            <div className="bg-white p-3 rounded border border-slate-200 text-sm">
                              <p className="font-semibold text-slate-700 mb-1 flex items-center gap-1">
                                <Check className="h-3 w-3 text-blue-500" /> Supporting Factors
                              </p>
                              <ul className="list-disc pl-4 text-slate-600 space-y-1">
                                {item.supportingFactors.length > 0
                                  ? item.supportingFactors.map((factor, i) => <li key={i}>{factor}</li>)
                                  : <li>No supporting factors returned.</li>}
                              </ul>
                            </div>
                            <div className="bg-white p-3 rounded border border-slate-200 text-sm">
                              <p className="font-semibold text-slate-700 mb-1 flex items-center gap-1">
                                <FileText className="h-3 w-3 text-[#0B1D3A]" /> Recommended Tests
                              </p>
                              <ul className="list-disc pl-4 text-slate-600 space-y-1">
                                {item.recommendedTests.length > 0
                                  ? item.recommendedTests.map((test, i) => <li key={i}>{test}</li>)
                                  : <li>No tests returned.</li>}
                              </ul>
                            </div>
                          </div>

                          <div className="mt-4 flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => setSelectedIndex(index)}
                              className={isSelected
                                ? "bg-[#0D9488] hover:bg-[#1E44D9] text-white"
                                : "bg-[#2855FF] hover:bg-[#1E44D9] text-[#0B1D3A]"}
                            >
                              {isSelected ? "Selected as Primary Diagnosis" : "Select as Primary Diagnosis"}
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Stethoscope className="h-5 w-5 text-[#0B1D3A]" /> Suggested Treatment Plan
                  </CardTitle>
                  <p className="text-sm text-slate-500">
                    For: {selectedDiagnosis?.condition || result.primaryCondition}
                  </p>
                </CardHeader>
                <CardContent>
                  <textarea
                    className="w-full h-40 p-4 rounded-md border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-y"
                    value={treatmentPlan}
                    onChange={(e) => setTreatmentPlan(e.target.value)}
                    placeholder="Suggested treatment plan..."
                  ></textarea>
                  <div className="mt-4 flex justify-end">
                    <Button
                      className="gap-2 bg-[#2855FF] hover:bg-[#1E44D9] text-[#0B1D3A]"
                      onClick={handleCopyToClinicalNotes}
                    >
                      {copied ? <Check className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                      {copied ? "Copied" : "Copy to Clinical Notes"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
