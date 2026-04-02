import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Printer,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Grid definition ────────────────────────────────────────────────────────
const TARGET_POSITIONS: number[][] = [
  [1, 4, 7, 11, 15, 18, 22, 25, 28, 31, 35, 38, 42, 45, 48, 51, 3, 17],
  [2, 5, 9, 12, 16, 19, 23, 26, 29, 32, 36, 39, 43, 46, 49, 0, 8, 24],
  [0, 3, 6, 10, 14, 17, 21, 24, 27, 30, 34, 37, 41, 44, 47, 50, 13, 40],
  [1, 5, 8, 12, 15, 19, 22, 26, 28, 33, 36, 40, 43, 47, 50, 4, 20, 44],
  [0, 4, 7, 11, 14, 18, 21, 25, 29, 32, 35, 39, 42, 46, 49, 2, 16, 38],
  [3, 6, 9, 13, 17, 20, 24, 27, 31, 34, 38, 41, 45, 48, 51, 10, 23, 15],
];
const NON_TARGETS = "ABDFGHIJKLMNOPQRSTUVWXYZ".split("");

function buildGrid(): string[][] {
  const grid: string[][] = [];
  for (let r = 0; r < 6; r++) {
    const row: string[] = [];
    const targetSet = new Set(TARGET_POSITIONS[r]);
    let ntIdx = (r * 13) % NON_TARGETS.length;
    for (let c = 0; c < 52; c++) {
      if (targetSet.has(c)) {
        row.push(c % 2 === 0 ? "C" : "E");
      } else {
        row.push(NON_TARGETS[ntIdx % NON_TARGETS.length]);
        ntIdx++;
      }
    }
    grid.push(row);
  }
  return grid;
}

const PRACTICE_ROW_ITEMS =
  "B A C E F G H A D B C F E A G H B C A D E F B G H A D"
    .split(" ")
    .slice(0, 26)
    .map((letter, i) => ({ id: `p${i}`, letter }));

const GRID = buildGrid().map((row, ri) => ({
  id: `row${ri}`,
  rowNum: ri,
  cells: row.map((letter, ci) => ({ id: `${ri}-${ci}`, letter, ci, ri })),
}));
const TOTAL_TARGETS = TARGET_POSITIONS.reduce(
  (acc, row) => acc + row.length,
  0,
);

// ─── Types ───────────────────────────────────────────────────────────────────
interface PatientDetails {
  name: string;
  age: string;
  gender: string;
  address: string;
  emergencyName: string;
  emergencyPhone: string;
}

type Language = "en" | "hi" | "kn";

const LANG_LABELS: Record<Language, string> = {
  en: "English",
  hi: "हिंदी",
  kn: "ಕನ್ನಡ",
};

const INSTRUCTIONS: Record<Language, string> = {
  en: "You will see rows of letters. Your task is to mark every letter C and every letter E you find by clicking on them. Work as quickly and accurately as possible. Do not skip any rows. You will have limited time.",
  hi: "आपको अक्षरों की पंक्तियाँ दिखाई देंगी। आपका काम है कि आप हर C और E अक्षर पर क्लिक करके उन्हें चिह्नित करें। जितना हो सके जल्दी और सटीकता से काम करें।",
  kn: "ನಿಮಗೆ ಅಕ್ಷರಗಳ ಸಾಲುಗಳನ್ನು ತೋರಿಸಲಾಗುವುದು. ನೀವು ಪ್ರತಿ C ಮತ್ತು E ಅಕ್ಷರವನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ ಗುರುತಿಸಬೇಕು. ಸಾಧ್ಯವಾದಷ್ಟು ಬೇಗ ಮತ್ತು ನಿಖರವಾಗಿ ಕೆಲಸ ಮಾಡಿ.",
};

const THERAPIST_SCRIPTS = {
  en: "Say to the patient: 'I am going to show you a sheet with rows of letters. I want you to cross out every letter C and every letter E you see. Start from the top left and work row by row. Work as fast as you can without making mistakes. You have about 2 minutes. Do you understand?'",
  hi: "रोगी से कहें: 'मैं आपको अक्षरों की एक शीट दिखाऊँगा। आपको हर C और E अक्षर को काटना है। ऊपर बाईं ओर से शुरू करें और पंक्ति दर पंक्ति काम करें।'",
  kn: "ರೋಗಿಗೆ ಹೇಳಿ: 'ನಾನು ನಿಮಗೆ ಅಕ್ಷರಗಳ ಒಂದು ಶೀಟ್ ತೋರಿಸುತ್ತೇನೆ. ನೀವು ಪ್ರತಿ C ಮತ್ತು E ಅಕ್ಷರವನ್ನು ಅಡ್ಡಗೆರೆ ಎಳೆಯಬೇಕು.'",
};

// ─── Step 1: Patient Details ─────────────────────────────────────────────────
function PatientDetailsStep({
  onNext,
}: { onNext: (d: PatientDetails) => void }) {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [address, setAddress] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSave = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!age.trim()) newErrors.age = "Age is required";
    if (!gender) newErrors.gender = "Gender is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    onNext({ name, age, gender, address, emergencyName, emergencyPhone });
  };

  return (
    <div className="min-h-screen bg-background flex items-start justify-center py-10 px-4">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <span className="w-2 h-2 rounded-full bg-primary inline-block" />
            Double Letter Cancellation Test
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-1">
            Patient Details
          </h1>
          <p className="text-muted-foreground text-sm">
            Please fill in all required fields before proceeding.
          </p>
        </div>

        <Card className="shadow-md border-border">
          <CardContent className="p-8 space-y-6">
            {/* Personal Info */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
                Personal Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">
                    Full Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    data-ocid="patient.input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter patient name"
                  />
                  {errors.name && (
                    <p
                      className="text-xs text-destructive"
                      data-ocid="patient.error_state"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="age">
                    Age <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="age"
                    data-ocid="age.input"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g. 68"
                    type="number"
                  />
                  {errors.age && (
                    <p className="text-xs text-destructive">{errors.age}</p>
                  )}
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="gender">
                    Gender <span className="text-destructive">*</span>
                  </Label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger id="gender" data-ocid="gender.select">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.gender && (
                    <p className="text-xs text-destructive">{errors.gender}</p>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Address */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
                Address
              </h2>
              <div className="space-y-1.5">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  data-ocid="address.textarea"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter full address"
                  rows={3}
                />
              </div>
            </div>

            <Separator />

            {/* Emergency Contact */}
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
                Emergency Contact
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="emergencyName">Contact Name</Label>
                  <Input
                    id="emergencyName"
                    data-ocid="emergency-name.input"
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                    placeholder="Emergency contact name"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="emergencyPhone">Contact Phone</Label>
                  <Input
                    id="emergencyPhone"
                    data-ocid="emergency-phone.input"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    placeholder="Phone number"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="button"
                data-ocid="patient.primary_button"
                onClick={handleSave}
                className="w-full h-12 text-base font-semibold"
              >
                Save & Continue →
              </Button>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="underline hover:text-foreground transition-colors"
            target="_blank"
            rel="noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}

// ─── Step 2: Language Selection ───────────────────────────────────────────────
function LanguageStep({ onNext }: { onNext: (l: Language) => void }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-8">
          <Badge variant="outline" className="mb-4 text-sm px-4 py-1.5">
            Step 2 of 6
          </Badge>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Select Language
          </h1>
          <p className="text-muted-foreground">
            Choose the language for test instructions.
          </p>
        </div>
        <div className="space-y-3">
          {(["en", "hi", "kn"] as Language[]).map((lang) => (
            <button
              key={lang}
              type="button"
              data-ocid={`lang-${lang}.button`}
              onClick={() => onNext(lang)}
              className="w-full py-5 px-6 border-2 border-border rounded-xl text-xl font-semibold text-foreground hover:border-primary hover:bg-primary/5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {LANG_LABELS[lang]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Step 3: Instructions ─────────────────────────────────────────────────────
function InstructionsStep({
  language,
  onNext,
}: { language: Language; onNext: () => void }) {
  return (
    <div className="min-h-screen bg-background flex items-start justify-center py-10 px-4">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <Badge variant="outline" className="mb-4 text-sm px-4 py-1.5">
            Step 3 of 6
          </Badge>
          <h1 className="text-3xl font-bold text-foreground mb-1">
            Test Instructions
          </h1>
          <p className="text-muted-foreground text-sm">
            Read carefully before proceeding.
          </p>
        </div>

        <Card className="shadow-md mb-5">
          <CardContent className="p-8">
            <p className="text-lg leading-relaxed text-foreground">
              {INSTRUCTIONS[language]}
            </p>
          </CardContent>
        </Card>

        {/* Therapist Note */}
        <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-6 mb-8">
          <h3 className="font-bold text-amber-800 text-sm uppercase tracking-widest mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Therapist Administration Script
          </h3>
          <div className="space-y-4">
            {(["en", "hi", "kn"] as Language[]).map((lang) => (
              <div key={lang}>
                <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider">
                  {LANG_LABELS[lang]}
                </span>
                <p className="mt-1 text-amber-900 text-sm leading-relaxed">
                  {THERAPIST_SCRIPTS[lang]}
                </p>
              </div>
            ))}
          </div>
        </div>

        <Button
          type="button"
          data-ocid="instructions.primary_button"
          onClick={onNext}
          className="w-full h-12 text-base font-semibold"
        >
          Next →
        </Button>
      </div>
    </div>
  );
}

// ─── Step 4: Confirmation ─────────────────────────────────────────────────────
function ConfirmationStep({ onNext }: { onNext: () => void }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <Badge variant="outline" className="mb-6 text-sm px-4 py-1.5">
          Step 4 of 6
        </Badge>
        <h1 className="text-3xl font-bold text-foreground mb-4">
          Do you understand the instructions?
        </h1>
        <p className="text-muted-foreground mb-10">
          Press the button below to confirm you are ready to proceed.
        </p>
        <Button
          type="button"
          data-ocid="confirm.primary_button"
          onClick={onNext}
          size="lg"
          className="h-14 px-12 text-lg font-bold"
        >
          I Understand
        </Button>
      </div>
    </div>
  );
}

// ─── Step 5: Ready to Begin ───────────────────────────────────────────────────
function ReadyStep({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-lg text-center">
        <Badge variant="outline" className="mb-6 text-sm px-4 py-1.5">
          Step 5 of 6
        </Badge>
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <Clock className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-4">
          Ready to Begin
        </h1>
        <p className="text-muted-foreground mb-10 text-lg leading-relaxed">
          The test is about to begin. When you press Start Timer, the clock will
          start and you should begin marking letters immediately.
        </p>
        <Button
          type="button"
          data-ocid="ready.primary_button"
          onClick={onStart}
          size="lg"
          className="h-14 px-12 text-lg font-bold bg-green-600 hover:bg-green-700 text-white"
        >
          Start Timer
        </Button>
      </div>
    </div>
  );
}

// ─── Step 6: Test Page ────────────────────────────────────────────────────────
function TestStep({
  onStop,
}: {
  onStop: (marked: Set<string>, elapsed: number) => void;
}) {
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Disable zoom
    const meta = document.querySelector("meta[name=viewport]");
    if (meta)
      meta.setAttribute(
        "content",
        "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no",
      );

    intervalRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      // Restore zoom
      if (meta)
        meta.setAttribute("content", "width=device-width, initial-scale=1.0");
    };
  }, []);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
      .toString()
      .padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const toggleCell = useCallback((key: string) => {
    setMarked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const handleStop = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    onStop(marked, elapsed);
  };

  return (
    <div className="min-h-screen bg-muted flex flex-col items-center py-6 px-4">
      {/* Timer Bar */}
      <div className="w-full max-w-[900px] flex items-center justify-between mb-4 bg-white rounded-xl shadow-sm border border-border px-6 py-3">
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium text-muted-foreground">
            Elapsed Time
          </span>
          <span
            data-ocid="test.panel"
            className="font-mono text-2xl font-bold text-foreground tabular-nums"
          >
            {formatTime(elapsed)}
          </span>
        </div>
        <Button
          type="button"
          data-ocid="test.primary_button"
          onClick={handleStop}
          variant="destructive"
          className="font-semibold"
        >
          Stop Test
        </Button>
      </div>

      {/* Paper Sheet */}
      <div
        style={{ width: "850px", minHeight: "1100px" }}
        className="bg-white shadow-xl border border-gray-200 rounded-sm px-8 py-6"
      >
        {/* Practice Row */}
        <div className="mb-3">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 w-16 text-right">
              Practice
            </span>
            <div className="flex-1 bg-gray-100 rounded px-2 py-1">
              {PRACTICE_ROW_ITEMS.map(({ id, letter }) => (
                <span
                  key={id}
                  className="font-mono text-[14px] select-none text-gray-500 mx-[1px]"
                >
                  {letter}
                </span>
              ))}
            </div>
          </div>
        </div>

        <Separator className="mb-3" />

        {/* Test Rows */}
        <div className="space-y-1.5">
          {GRID.map(({ id, rowNum, cells }) => (
            <div
              key={id}
              className="flex items-center gap-2"
              data-ocid={`test.row.${rowNum + 1}`}
            >
              <span className="text-[11px] text-gray-400 w-16 text-right font-mono shrink-0">
                Row {rowNum + 1}
              </span>
              <div className="flex flex-wrap">
                {cells.map(({ id: cellId, letter }) => {
                  const isMarked = marked.has(cellId);
                  return (
                    <button
                      key={cellId}
                      type="button"
                      onClick={() => toggleCell(cellId)}
                      className={[
                        "font-mono text-[14px] w-[14px] h-[20px] leading-[20px] text-center select-none cursor-pointer transition-colors duration-100 hover:bg-blue-50 rounded-sm",
                        isMarked
                          ? "text-red-600 line-through font-bold"
                          : "text-foreground",
                      ].join(" ")}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Click letters to mark/unmark. Press "Stop Test" when done.
      </p>
    </div>
  );
}

// ─── Step 7: Results ─────────────────────────────────────────────────────────
function ResultsStep({
  patient,
  marked,
  elapsed,
  onNewTest,
}: {
  patient: PatientDetails;
  marked: Set<string>;
  elapsed: number;
  onNewTest: () => void;
}) {
  // Compute hits
  let correctHits = 0;
  let leftHits = 0;
  let rightHits = 0;
  let commissions = 0;

  for (const key of marked) {
    const [ri, ci] = key.split("-").map(Number);
    const isTarget = TARGET_POSITIONS[ri]?.includes(ci);
    if (isTarget) {
      correctHits++;
      if (ci <= 25) leftHits++;
      else rightHits++;
    } else {
      commissions++;
    }
  }

  const omissions = TOTAL_TARGETS - correctHits;
  const accuracy = Math.round((correctHits / TOTAL_TARGETS) * 100);

  // Left targets
  let totalLeftTargets = 0;
  let totalRightTargets = 0;
  for (let r = 0; r < 6; r++) {
    for (const c of TARGET_POSITIONS[r]) {
      if (c <= 25) totalLeftTargets++;
      else totalRightTargets++;
    }
  }

  const hemiNeglect =
    totalRightTargets > 0 && leftHits < 0.7 * rightHits
      ? "Left"
      : totalLeftTargets > 0 && rightHits < 0.7 * leftHits
        ? "Right"
        : null;

  // Alzheimer's stage
  let stage: "normal" | "early" | "late";
  if (omissions <= 5 && elapsed <= 150) stage = "normal";
  else if (omissions > 20 || elapsed > 240) stage = "late";
  else stage = "early";

  const stageConfig = {
    normal: {
      label: "Normal",
      desc: "Performance within normal limits. No significant attentional deficits detected.",
      bg: "bg-green-50",
      border: "border-green-400",
      text: "text-green-800",
      icon: <CheckCircle2 className="w-6 h-6 text-green-600" />,
    },
    early: {
      label: "Early Stage",
      desc: "Mild attentional deficits. Consistent with early-stage cognitive impairment. Clinical follow-up recommended.",
      bg: "bg-amber-50",
      border: "border-amber-400",
      text: "text-amber-800",
      icon: <AlertTriangle className="w-6 h-6 text-amber-600" />,
    },
    late: {
      label: "Late Stage",
      desc: "Significant attentional deficits. Consistent with advanced cognitive impairment. Immediate clinical evaluation recommended.",
      bg: "bg-red-50",
      border: "border-red-400",
      text: "text-red-800",
      icon: <XCircle className="w-6 h-6 text-red-600" />,
    },
  };

  const cfg = stageConfig[stage];
  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
      .toString()
      .padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <Badge className="mb-4 text-sm px-4 py-1.5">Test Complete</Badge>
          <h1 className="text-3xl font-bold text-foreground mb-1">
            DLCT Results
          </h1>
          <p className="text-muted-foreground text-sm">
            Double Letter Cancellation Test — Assessment Report
          </p>
        </div>

        {/* Patient Info */}
        <Card className="mb-5 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground font-semibold">
              Patient Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Name</p>
              <p className="font-semibold">{patient.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Age</p>
              <p className="font-semibold">{patient.age}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Gender</p>
              <p className="font-semibold">{patient.gender}</p>
            </div>
            {patient.address && (
              <div className="col-span-2 sm:col-span-3">
                <p className="text-xs text-muted-foreground">Address</p>
                <p className="font-semibold text-sm">{patient.address}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Score Summary */}
        <Card className="mb-5 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground font-semibold">
              Score Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <ScoreBox
                label="Accuracy"
                value={`${accuracy}%`}
                sub={`${correctHits}/${TOTAL_TARGETS}`}
              />
              <ScoreBox
                label="Omissions"
                value={omissions.toString()}
                sub="Missed targets"
              />
              <ScoreBox
                label="Commissions"
                value={commissions.toString()}
                sub="False marks"
              />
              <ScoreBox
                label="Time Taken"
                value={formatTime(elapsed)}
                sub={`${elapsed}s total`}
              />
            </div>
          </CardContent>
        </Card>

        {/* Left/Right Comparison */}
        <Card className="mb-5 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground font-semibold">
              Left / Right Comparison
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 gap-4">
              <ScoreBox
                label="Left Side Hits"
                value={leftHits.toString()}
                sub={`of ${totalLeftTargets} targets`}
              />
              <ScoreBox
                label="Right Side Hits"
                value={rightHits.toString()}
                sub={`of ${totalRightTargets} targets`}
              />
            </div>
            {hemiNeglect ? (
              <div
                className="mt-4 flex items-center gap-3 bg-orange-50 border border-orange-300 rounded-lg px-4 py-3"
                data-ocid="results.error_state"
              >
                <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />
                <p className="text-sm text-orange-800 font-medium">
                  Possible {hemiNeglect}-sided Hemi-neglect detected.{" "}
                  {hemiNeglect} side hits significantly lower than opposite
                  side.
                </p>
              </div>
            ) : (
              <div
                className="mt-4 flex items-center gap-3 bg-green-50 border border-green-300 rounded-lg px-4 py-3"
                data-ocid="results.success_state"
              >
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                <p className="text-sm text-green-800 font-medium">
                  No significant hemispatial asymmetry detected.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Alzheimer's Stage */}
        <div
          className={`rounded-xl border-2 ${cfg.border} ${cfg.bg} p-6 mb-5`}
          data-ocid="results.card"
        >
          <div className="flex items-center gap-3 mb-3">
            {cfg.icon}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-0.5">
                Alzheimer's Stage Assessment
              </p>
              <p className={`text-xl font-bold ${cfg.text}`}>{cfg.label}</p>
            </div>
          </div>
          <p className={`text-sm leading-relaxed ${cfg.text}`}>{cfg.desc}</p>
          <Separator className="my-4 opacity-40" />
          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div
              className={`rounded-lg bg-green-100 border border-green-300 px-3 py-2 ${stage === "normal" ? "ring-2 ring-green-500" : "opacity-60"}`}
            >
              <p className="font-bold text-green-800">Normal</p>
              <p className="text-[11px] text-green-700">≤5 omissions, ≤150s</p>
            </div>
            <div
              className={`rounded-lg bg-amber-100 border border-amber-300 px-3 py-2 ${stage === "early" ? "ring-2 ring-amber-500" : "opacity-60"}`}
            >
              <p className="font-bold text-amber-800">Early Stage</p>
              <p className="text-[11px] text-amber-700">
                6–20 omissions or 151–240s
              </p>
            </div>
            <div
              className={`rounded-lg bg-red-100 border border-red-300 px-3 py-2 ${stage === "late" ? "ring-2 ring-red-500" : "opacity-60"}`}
            >
              <p className="font-bold text-red-800">Late Stage</p>
              <p className="text-[11px] text-red-700">
                &gt;20 omissions or &gt;240s
              </p>
            </div>
          </div>
        </div>

        {/* Reference Norms */}
        <Card className="mb-8 shadow-sm bg-muted/40">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">
                Reference Norms:
              </span>{" "}
              Diller et al. (1974): Median errors = 1, Median time ≈ 100
              seconds.
            </p>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            type="button"
            data-ocid="results.secondary_button"
            variant="outline"
            onClick={() => window.print()}
            className="flex-1 h-12 font-semibold"
          >
            <Printer className="w-4 h-4 mr-2" />
            Print Report
          </Button>
          <Button
            type="button"
            data-ocid="results.primary_button"
            onClick={onNewTest}
            className="flex-1 h-12 font-semibold"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            New Test
          </Button>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-8">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            className="underline hover:text-foreground transition-colors"
            target="_blank"
            rel="noreferrer"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}

function ScoreBox({
  label,
  value,
  sub,
}: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-muted/60 rounded-lg px-4 py-3 text-center">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-2xl font-bold text-foreground tabular-nums">{value}</p>
      <p className="text-[11px] text-muted-foreground mt-0.5">{sub}</p>
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [step, setStep] = useState(1);
  const [patient, setPatient] = useState<PatientDetails | null>(null);
  const [language, setLanguage] = useState<Language>("en");
  const [testMarked, setTestMarked] = useState<Set<string>>(new Set());
  const [testElapsed, setTestElapsed] = useState(0);

  const handlePatient = (d: PatientDetails) => {
    setPatient(d);
    setStep(2);
  };

  const handleLanguage = (l: Language) => {
    setLanguage(l);
    setStep(3);
  };

  const handleStop = (marked: Set<string>, elapsed: number) => {
    setTestMarked(marked);
    setTestElapsed(elapsed);
    setStep(7);
  };

  const handleNewTest = () => {
    setStep(1);
    setPatient(null);
    setLanguage("en");
    setTestMarked(new Set());
    setTestElapsed(0);
  };

  if (step === 1) return <PatientDetailsStep onNext={handlePatient} />;
  if (step === 2) return <LanguageStep onNext={handleLanguage} />;
  if (step === 3)
    return <InstructionsStep language={language} onNext={() => setStep(4)} />;
  if (step === 4) return <ConfirmationStep onNext={() => setStep(5)} />;
  if (step === 5) return <ReadyStep onStart={() => setStep(6)} />;
  if (step === 6) return <TestStep onStop={handleStop} />;
  if (step === 7 && patient)
    return (
      <ResultsStep
        patient={patient}
        marked={testMarked}
        elapsed={testElapsed}
        onNewTest={handleNewTest}
      />
    );
  return null;
}
