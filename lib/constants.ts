export const GPAT_SUBJECTS = [
  {
    id: "PHARM_CHEM",
    name: "Pharmaceutical Chemistry",
    color: "#6366f1",
    bgColor: "#eef2ff",
    icon: "⚗️",
    totalQuestions: 100,
    coreTopics: [
      "Organic Chemistry Basics",
      "Stereochemistry",
      "Drug Metabolism Reactions",
      "SAR",
      "Analytical Techniques (UV, IR, NMR, HPLC)",
      "Acid-Base Chemistry",
      "Heterocyclic Chemistry",
      "Medicinal Chemistry Drug Classes",
      "Synthesis Routes",
      "Pharmacopoeial Standards",
      "Quantitative Analysis",
      "Chromatography",
      "Spectroscopy",
    ],
  },
  {
    id: "PHARMACEUTICS",
    name: "Pharmaceutics",
    color: "#10b981",
    bgColor: "#ecfdf5",
    icon: "💊",
    totalQuestions: 100,
    coreTopics: [
      "Dosage Form Design",
      "Biopharmaceutics",
      "Pharmacokinetics",
      "Drug Stability",
      "Dissolution and Solubility",
      "Preformulation",
      "Tablet Manufacturing",
      "Parenteral Formulations",
      "Novel Drug Delivery Systems",
      "Bioavailability",
      "First Pass Metabolism",
      "Half Life Calculation",
      "Volume of Distribution",
      "Protein Binding",
      "Blood Brain Barrier",
      "Controlled Release Systems",
    ],
  },
  {
    id: "PHARMACOLOGY",
    name: "Pharmacology",
    color: "#f59e0b",
    bgColor: "#fffbeb",
    icon: "🧬",
    totalQuestions: 100,
    coreTopics: [
      "Pharmacodynamics",
      "Drug Receptor Theory",
      "ANS Pharmacology",
      "CNS Drugs",
      "Cardiovascular Drugs",
      "Antimicrobials",
      "Autacoids and Anti-inflammatory",
      "Endocrine Pharmacology",
      "Toxicology",
      "Clinical Pharmacology",
      "Dose Response Curve",
      "Agonist vs Antagonist",
      "ED50 LD50 TI",
      "Adverse Drug Reactions",
      "Drug Interactions",
    ],
  },
  {
    id: "PHARMACOGNOSY",
    name: "Pharmacognosy",
    color: "#ef4444",
    bgColor: "#fef2f2",
    icon: "🌿",
    totalQuestions: 100,
    coreTopics: [
      "Plant Taxonomy and Morphology",
      "Secondary Metabolites",
      "Alkaloids",
      "Glycosides",
      "Terpenes and Resins",
      "Volatile Oils",
      "Tannins and Phytochemicals",
      "Herbal Drug Standardization",
      "Ayurvedic Botanicals",
      "Biotechnology in Pharmacognosy",
      "Marine Drugs",
      "Crude Drug Evaluation",
    ],
  },
]

export const DIFFICULTY_LEVELS = [
  {
    level: 1,
    label: "FOUNDATION",
    range: [1, 3] as [number, number],
    color: "#10b981",
    description: "Basic recall & definitions",
  },
  {
    level: 2,
    label: "MODERATE",
    range: [4, 5] as [number, number],
    color: "#f59e0b",
    description: "Conceptual understanding",
  },
  {
    level: 3,
    label: "TRAP",
    range: [6, 7] as [number, number],
    color: "#f97316",
    description: "Application & analysis",
  },
  {
    level: 4,
    label: "ELITE",
    range: [8, 10] as [number, number],
    color: "#ef4444",
    description: "Expert multi-concept",
  },
]

export const MASTERY_LEVELS = {
  MASTERED: { color: "#10b981", bg: "#ecfdf5", label: "Mastered" },
  STRONG: { color: "#3b82f6", bg: "#eff6ff", label: "Strong" },
  DEVELOPING: { color: "#f59e0b", bg: "#fffbeb", label: "Developing" },
  WEAK: { color: "#ef4444", bg: "#fef2f2", label: "Weak" },
  UNKNOWN: { color: "#6b7280", bg: "#f9fafb", label: "Not Started" },
}

export const CURRENT_AFFAIRS_CATEGORIES = [
  { id: "DRUG_APPROVAL", label: "Drug Approval", color: "#6366f1" },
  { id: "RESEARCH", label: "Research", color: "#10b981" },
  { id: "REGULATORY", label: "Regulatory", color: "#f59e0b" },
  { id: "INDUSTRY", label: "Industry", color: "#3b82f6" },
  { id: "SAFETY", label: "Safety", color: "#ef4444" },
]

export function getDifficultyRange(level: number): [number, number] {
  const found = DIFFICULTY_LEVELS.find((d) => d.level === level)
  return found ? found.range : [6, 7]
}

export function getDifficultyLabel(level: number): string {
  const found = DIFFICULTY_LEVELS.find((d) => d.level === level)
  return found ? found.label : "TRAP"
}

export function getDifficultyColor(level: number): string {
  const found = DIFFICULTY_LEVELS.find((d) => d.level === level)
  return found ? found.color : "#f97316"
}

export function getTopicArea(conceptTag: string, subjectId: string): string {
  const subject = GPAT_SUBJECTS.find((s) => s.id === subjectId)
  if (!subject) return conceptTag
  return subject.coreTopics.includes(conceptTag) ? conceptTag : subject.coreTopics[0]
}

export function getSubjectById(id: string) {
  return GPAT_SUBJECTS.find((s) => s.id === id)
}
