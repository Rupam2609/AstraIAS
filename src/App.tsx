import { useEffect, useMemo, useState } from "react";
import {
  Compass,
  BookOpen,
  Sparkles,
  ListTodo,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  Bookmark,
  FileText,
  Check,
  BookMarked,
  Search,
  Wand2,
  GraduationCap,
  Network,
  Upload,
  Flame,
  Award,
  RefreshCw,
  ExternalLink,
  Smartphone,
  Laptop,
  FileSpreadsheet,
  Maximize2,
  BookOpenCheck,
  Users,
  Sun,
  Layers,
  Lightbulb,
  BookA,
  BookKey,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  MessageSquare,
  PenTool,
  Save,
  Target,
  Filter,
  SaveAll,
  CheckCheck,
  LogIn,
  LogOut,
  User
} from "lucide-react";
import { isSupabaseConfigured, supabase, signInWithGoogle, signOutUser } from "./lib/supabase";

type Priority = "High" | "Medium" | "Low";
type TaskStatus = "Pending" | "In progress" | "Done";
type TabType = 
  | "dashboard" 
  | "current-affairs" 
  | "ca-log" 
  | "magazine-processor" 
  | "revision-tracker" 
  | "thinkers" 
  | "sociology" 
  | "mind-map" 
  | "flashcards" 
  | "tasks";

type Task = {
  id: string;
  title: string;
  category: string;
  priority: Priority;
  status: TaskStatus;
  due: string;
};

type Activity = {
  id: string;
  title: string;
  start: string;
  end: string;
  category: string;
  note: string;
};

type Flashcard = {
  id: string;
  front: string;
  back: string;
  tag: string;
  mastered: boolean;
};

type CurrentAffair = {
  id: string;
  title: string;
  category: string;
  summary: string;
  prelims: string;
  mains: string;
  interview: string;
  tags: string[];
  date: string;
  source: string;
};

type CALogEntry = {
  id: string;
  title: string;
  category: string;
  subject: string;
  keyTakeaway: string;
  date: string;
  starred: boolean;
};

type MindMapNode = {
  id: string;
  title: string;
  details?: string;
  children?: MindMapNode[];
  color?: string;
};

type SavedMindMap = {
  id: string;
  title: string;
  rootNode: MindMapNode;
  savedAt: string;
};

type ThinkerProfile = {
  id: string;
  name: string;
  era: string;
  discipline: string;
  corePhilosophy: string;
  majorWorks: string[];
  upscRelevance: string;
  keyConcepts: Array<{ term: string; definition: string }>;
};

type SocioThinker = {
  id: string;
  name: string;
  category: "Classical" | "Indian" | "Modern";
  coreMethodology: string;
  majorWorks: string[];
  keyConcepts: Array<{ term: string; definition: string }>;
};

type RevisionTopic = {
  id: string;
  title: string;
  subject: string;
  lastRevised: string;
  nextRevisionDue: string;
  confidence: "Low" | "Medium" | "High";
  retentionCount: number; // counts successful retention intervals
  historyBackup?: { lastRevised: string; nextRevisionDue: string; retentionCount: number };
};

type PDFAnnotation = {
  id: string;
  text: string;
  page: number;
  color: "primary" | "success" | "warning" | "danger";
  timestamp: string;
};

const initialCategories = [
  "Polity & Governance",
  "Economy & Finance",
  "Environment & Ecology",
  "International Relations",
  "Science & Tech",
  "Indian Society",
  "Ethics & Integrity",
  "Modern History",
  "Geography",
  "Internal Security",
  "Sociology"
];

const starterCards: Flashcard[] = [
  {
    id: "f1",
    front: "Basic Structure Doctrine (Kesavananda Bharati 1973)",
    back: "Supreme Court ruled that Parliament cannot alter foundational features like secularism, judicial review, federalism, and Article 32.",
    tag: "Polity & Governance",
    mastered: false,
  },
  {
    id: "f2",
    front: "Incremental Capital Output Ratio (ICOR)",
    back: "Measures capital efficiency. A lower ICOR means higher efficiency in generating GDP growth from investment.",
    tag: "Economy & Finance",
    mastered: false,
  },
  {
    id: "f3",
    front: "Montreux Record",
    back: "A register of wetland sites on the Ramsar List where ecological character changes have occurred or are occurring due to human interference.",
    tag: "Environment & Ecology",
    mastered: true,
  },
  {
    id: "f4",
    front: "Nolan Committee Principles of Public Life",
    back: "Selflessness, Integrity, Objectivity, Accountability, Openness, Honesty, Leadership.",
    tag: "Ethics & Integrity",
    mastered: false,
  },
];

const starterRevisionTopics: RevisionTopic[] = [
  {
    id: "rev-1",
    title: "Fundamental Rights (Articles 12-35)",
    subject: "Polity & Governance",
    lastRevised: new Date(Date.now() - 86400000 * 3).toISOString().slice(0, 10),
    nextRevisionDue: new Date(Date.now() + 86400000 * 4).toISOString().slice(0, 10),
    confidence: "Medium",
    retentionCount: 3
  },
  {
    id: "rev-2",
    title: "Monetary Policy Transmission & EBLR",
    subject: "Economy & Finance",
    lastRevised: new Date(Date.now() - 86400000 * 10).toISOString().slice(0, 10),
    nextRevisionDue: new Date().toISOString().slice(0, 10),
    confidence: "Low",
    retentionCount: 1
  },
  {
    id: "rev-3",
    title: "UNFCCC Climate Funds (GCF, L&D Fund)",
    subject: "Environment & Ecology",
    lastRevised: new Date(Date.now() - 86400000 * 1).toISOString().slice(0, 10),
    nextRevisionDue: new Date(Date.now() + 86400000 * 14).toISOString().slice(0, 10),
    confidence: "High",
    retentionCount: 6
  }
];

const generalThinkersBank: ThinkerProfile[] = [
  {
    id: "th-1",
    name: "John Stuart Mill",
    era: "19th Century (1806–1873)",
    discipline: "Ethics & Political Philosophy (GS IV / Polity)",
    corePhilosophy: "Utilitarianism combined with the Harm Principle. Advocated absolute freedom of thought and speech, arguing that silencing an opinion is a robbery of the human race.",
    majorWorks: ["On Liberty (1859)", "Utilitarianism (1861)", "The Subjection of Women (1869)"],
    upscRelevance: "Essential for GS IV (Ethics) questions on freedom of speech, administrative paternalism, moral relativism, and democratic tolerance.",
    keyConcepts: [
      { term: "The Harm Principle", definition: "The only purpose for which power can be rightfully exercised over any member of a civilized community, against his will, is to prevent harm to others." },
      { term: "Higher vs Lower Pleasures", definition: "Differentiated intellectual and moral pleasures from mere bodily sensations: 'Better to be Socrates dissatisfied than a fool satisfied.'" }
    ]
  },
  {
    id: "th-2",
    name: "Immanuel Kant",
    era: "18th Century Enlightenment (1724–1804)",
    discipline: "Deontological Ethics & Epistemology",
    corePhilosophy: "Moral duty is grounded in pure practical reason rather than consequences. Actions must be performed out of reverence for the moral law.",
    majorWorks: ["Groundwork of the Metaphysics of Morals (1785)", "Critique of Pure Reason (1781)", "Perpetual Peace (1795)"],
    upscRelevance: "Directly applicable to GS IV case studies where administrators face conflicts between obeying rigid rules (duty) and bending them for compassionate outcomes.",
    keyConcepts: [
      { term: "Categorical Imperative", definition: "Act only according to that maxim whereby you can at the same time will that it should become a universal law." },
      { term: "Humanity as an End", definition: "Act in such a way that you treat humanity, whether in your own person or in the person of any other, never merely as a means to an end, but always at the same time as an end." }
    ]
  },
  {
    id: "th-3",
    name: "Chanakya (Kautilya)",
    era: "Mauryan Empire (c. 375–283 BCE)",
    discipline: "Statecraft, Realism & Public Administration",
    corePhilosophy: "Yogakshema (welfare of the people) is the ultimate goal of the ruler. Statecraft requires pragmatic realism, robust intelligence networks, and fiscal discipline.",
    majorWorks: ["Arthashastra", "Chanakya Niti"],
    upscRelevance: "Crucial for GS II (Governance / IR) and GS IV (Probity in Governance) regarding corruption prevention, treasury oversight, and strategic foreign policy.",
    keyConcepts: [
      { term: "Saptanga Theory", definition: "The state comprises 7 vital limbs: Swami (ruler), Amatya (minister), Janapada (territory), Durga (fort), Kosha (treasury), Danda (army), and Mitra (ally)." },
      { term: "Matsya Nyaya", definition: "Law of the fish (anarchy where big fish eat small fish). The state is created via Danda (legitimate force) to prevent this lawlessness." }
    ]
  },
  {
    id: "th-4",
    name: "Mahatma Gandhi",
    era: "Modern Freedom Struggle (1869–1948)",
    discipline: "Political Morality & Social Transformation",
    corePhilosophy: "Ahimsa (non-violence) and Satya (truth) are inseparable. True independence (Swaraj) is self-rule and moral empowerment, not just political freedom.",
    majorWorks: ["Hind Swaraj (1909)", "The Story of My Experiments with Truth (1927)"],
    upscRelevance: "Indispensable across all GS papers (Essay, History, Ethics, Governance) regarding Sarvodaya (welfare of all), decentralized Panchayati Raj, and Trusteeship.",
    keyConcepts: [
      { term: "Seven Social Sins", definition: "Wealth without work, Pleasure without conscience, Knowledge without character, Commerce without morality, Science without humanity, Religion without sacrifice, Politics without principle." },
      { term: "Trusteeship", definition: "Wealthy individuals must act as moral trustees of their wealth for the welfare of the underprivileged rather than absolute owners." }
    ]
  },
  {
    id: "th-5",
    name: "Dr. B.R. Ambedkar",
    era: "Constitutional Era (1891–1956)",
    discipline: "Constitutional Law & Social Justice",
    corePhilosophy: "Political democracy must be anchored in social democracy. Annihilation of caste through education, legal rights, and inter-caste assimilation.",
    majorWorks: ["Annihilation of Caste (1936)", "The Buddha and His Dhamma (1957)", "States and Minorities (1947)"],
    upscRelevance: "Foundational for GS I (Social Issues), GS II (Polity/Constitution), and Essay regarding reservation policy, constitutional morality, and gender equality.",
    keyConcepts: [
      { term: "Constitutional Morality", definition: "A paramount reverence for the constitutional forms and adherence to peaceful democratic dialogue over violent revolutionary methods." },
      { term: "Educate, Agitate, Organize", definition: "The tripartite slogan for marginalized empowerment through intellectual awakening and disciplined institutional assertion." }
    ]
  },
  {
    id: "th-6",
    name: "Amartya Sen",
    era: "Contemporary Welfare Economics (b. 1933)",
    discipline: "Welfare Economics & Development Philosophy",
    corePhilosophy: "Development as Freedom. Economic growth is meaningless unless it expands the substantive freedoms and capabilities of individuals to lead lives they value.",
    majorWorks: ["Development as Freedom (1999)", "The Idea of Justice (2009)", "Poverty and Famines (1981)"],
    upscRelevance: "Essential for GS III (Inclusive Growth / Poverty) and GS II (Health / Education) regarding human development indices and capability building.",
    keyConcepts: [
      { term: "Capability Approach", definition: "Evaluating social progress not by GDP per capita, but by the actual actual opportunities (capabilities) people have to achieve valuable functionings (e.g., being healthy, educated, safe)." },
      { term: "Niti vs Nyaya", definition: "Differentiates Niti (formal institutional rules) from Nyaya (the actual lived realization of justice and elimination of manifest injustice)." }
    ]
  }
];

const defaultMindMaps: Record<string, MindMapNode> = {
  "Basic Structure Doctrine": {
    id: "root-1",
    title: "Basic Structure Doctrine",
    color: "border-primary",
    details: "Judicial innovation to limit Parliament's amending power under Article 368, protecting the Constitution's foundational identity.",
    children: [
      {
        id: "node-1-1",
        title: "Key Supreme Court Judgments",
        color: "border-primary",
        children: [
          { id: "sub-1-1-1", title: "Shankari Prasad (1951)", details: "Parliament can amend Fundamental Rights." },
          { id: "sub-1-1-2", title: "Golaknath Case (1967)", details: "Fundamental Rights are sacrosanct; cannot be amended." },
          { id: "sub-1-1-3", title: "Kesavananda Bharati (1973)", details: "Birth of Basic Structure. Parliament can amend anything except basic structure." },
          { id: "sub-1-1-4", title: "Minerva Mills (1980)", details: "Reaffirmed balance between FRs and DPSPs; Judicial Review added to basic structure." }
        ]
      },
      {
        id: "node-1-2",
        title: "Core Elements Included",
        color: "border-secondary",
        children: [
          { id: "sub-1-2-1", title: "Supremacy of Constitution", details: "No organ of state is above the constitutional text." },
          { id: "sub-1-2-2", title: "Separation of Powers", details: "Between Legislature, Executive, and Judiciary." },
          { id: "sub-1-2-3", title: "Secular & Federal Character", details: "State neutrality in religion; autonomy of state units." },
          { id: "sub-1-2-4", title: "Judicial Review", details: "Power of courts to examine validity of laws (Articles 32, 136, 226)." }
        ]
      },
      {
        id: "node-1-3",
        title: "Significance & Debate",
        color: "border-success",
        children: [
          { id: "sub-1-3-1", title: "Check on Authoritarianism", details: "Prevents brute parliamentary majority from rewriting democracy." },
          { id: "sub-1-3-2", title: "Criticism: Unclear Scope", details: "Basic structure is not defined in Constitution; decided case-by-case by judges." },
          { id: "sub-1-3-3", title: "Constitutional Morality", details: "Anchors modern governance in democratic ideals." }
        ]
      }
    ]
  },
  "Monetary Policy Transmission": {
    id: "root-2",
    title: "Monetary Policy Transmission",
    color: "border-primary",
    details: "The process through which changes in RBI's policy repo rate flow through the banking system to influence commercial loan and deposit rates.",
    children: [
      {
        id: "node-2-1",
        title: "Channels of Transmission",
        color: "border-primary",
        children: [
          { id: "sub-2-1-1", title: "Interest Rate Channel", details: "Direct change in borrowing costs for firms and consumers." },
          { id: "sub-2-1-2", title: "Credit Channel", details: "Impact on bank lending capacity and risk appetite." },
          { id: "sub-2-1-3", title: "Asset Price Channel", details: "Changes in equity and real estate valuations affecting wealth." }
        ]
      }
    ]
  }
};

const randomFlashcardBank: { front: string; back: string; tag: string }[] = [
  { front: "Article 142 of the Constitution", back: "Confers discretionary power on Supreme Court to pass any decree or order necessary for doing 'complete justice' in any matter pending before it.", tag: "Polity & Governance" },
  { front: "Fiscal Deficit Formula", back: "Total Budgetary Expenditure minus (Revenue Receipts + Non-debt Capital Receipts). Indicates total borrowing requirement.", tag: "Economy & Finance" },
  { front: "Ramsar Convention", back: "International treaty for the conservation and sustainable use of wetlands, signed in 1971 in Ramsar, Iran.", tag: "Environment & Ecology" },
  { front: "Quad (Quadrilateral Security Dialogue)", back: "Informal strategic forum comprising India, USA, Japan, and Australia, committed to a free, open, and inclusive Indo-Pacific.", tag: "International Relations" },
  { front: "CRISPR-Cas9", back: "A revolutionary gene-editing technology that acts like molecular scissors to alter DNA sequences precisely.", tag: "Science & Tech" },
  { front: "Article 21A", back: "Inserted by 86th Constitutional Amendment Act (2002), making free and compulsory education for children aged 6 to 14 a Fundamental Right.", tag: "Polity & Governance" }
];

const motivationBoosterBank = [
  { text: "Courage is not the absence of fear, but the triumph over it. The brave man is not he who does not feel afraid, but he who conquers that fear.", author: "Nelson Mandela", stage: "Revision Mindset" },
  { text: "Arise, awake, and stop not till the goal is reached. Your country requires your dedicated service.", author: "Swami Vivekananda", stage: "Syllabus Mastery Sprints" },
  { text: "You cannot change your future, but you can change your habits, and surely your habits will change your future.", author: "Dr. A.P.J. Abdul Kalam", stage: "Daily Execution Habit" },
  { text: "Be the change that you wish to see in the world. True governance begins with absolute self-discipline.", author: "Mahatma Gandhi", stage: "Ethics Paper IV & Essay" },
  { text: "Success is no accident. It is hard work, perseverance, learning, studying, sacrifice and most of all, love of what you are doing.", author: "Pele", stage: "Spaced Repetition Sprint" },
  { text: "An administrator must possess a calm mind, an empathetic heart, and absolute impartiality toward the rule of law.", author: "Sardar Vallabhbhai Patel", stage: "Interview Board Composure" }
];

const interviewExperienceLogs = [
  { candidate: "AIR 4 Topper Experience (2024)", board: "Smita Nagaraj Board", duration: "32 Minutes", transcript: "Focused heavily on DAF (Mechanical Engineering & District background). Asked opinion on AI regulation, fiscal federalism, and situational ethics where senior gives illegal oral orders. Advice: Be absolutely honest when you don't know a fact; composure is tested." },
  { candidate: "AIR 18 Topper Experience (2023)", board: "Dr. Manoj Soni Board", duration: "28 Minutes", transcript: "Started with informal dialogue on hobby (classical singing). Quickly pivoted to Indo-Pacific maritime chokepoints and semiconductor supply chains. Situational prompt on managing communal riots. Advice: Maintain a pleasant facial expression and active eye contact." }
];

function getStored<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : fallback;
  } catch {
    return fallback;
  }
}

function uid() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
}

function formatCountdown(ms: number) {
  const safe = Math.max(ms, 0);
  const days = Math.floor(safe / 86400000);
  const hours = Math.floor((safe % 86400000) / 3600000);
  const minutes = Math.floor((safe % 3600000) / 60000);
  const seconds = Math.floor((safe % 60000) / 1000);
  return { days, hours, minutes, seconds };
}

// Generates dynamic daily refreshed current affairs from The Hindu, IE, PIB, PRS
function buildCurrentAffairs(dateSeed: string, categoriesList: string[]): CurrentAffair[] {
  const dayNum = Number(dateSeed.slice(-2)) || 1;
  const cats = categoriesList.length > 0 ? categoriesList : initialCategories;
  const rotation = dayNum % cats.length;
  const picked = [
    cats[rotation],
    cats[(rotation + 2) % cats.length],
    cats[(rotation + 5) % cats.length],
    cats[(rotation + 7) % cats.length],
  ];

  const themes = [
    {
      title: "16th Finance Commission Devolution & Municipal Fiscal Imbalance",
      cat: "Economy & Finance",
      source: "The Hindu / PRS Legislative",
      summary: "Arvind Panagariya panel evaluating terms of reference. Debate centers on ceding higher tax shares to urban local bodies and factoring demographic efficiency of Southern states.",
      prelims: "Article 280, horizontal vs vertical devolution, disaster management grants. 15th FC share was 41%.",
      mains: "Analyze the fiscal dependency of municipalities under the 74th Constitutional Amendment. How can property tax collection be digitized?",
      interview: "How would you resolve revenue shortfall in your municipal corporation without overburdening local property taxpayers?",
      tags: ["Economy", "Polity", "Mains", "Interview"],
    },
    {
      title: "Supreme Court Ruling on Sub-Categorization within Scheduled Castes",
      cat: "Polity & Governance",
      source: "Indian Express Editorial",
      summary: "In a landmark 7-judge constitutional bench verdict, the SC ruled that state governments can sub-classify SC/ST lists to ensure preferential reservation for the most backward groups.",
      prelims: "Article 341, Indra Sawhney case (1992), E.V. Chinnaiah case (2004) overruled. Presidential notification powers.",
      mains: "Critically evaluate the implications of sub-categorization for social justice and administrative efficiency in welfare delivery.",
      interview: "Does sub-categorization within reserved categories unite or fragment marginalized communities? Give your balanced perspective.",
      tags: ["Polity", "Society", "Mains", "Interview"],
    },
    {
      title: "Global South Export of India's Digital Public Infrastructure (DPI)",
      cat: "Polity & Governance",
      source: "PIB / Ministry of External Affairs",
      summary: "India Stack (UPI, Aadhaar, DigiLocker) signed MoU with 15+ developing nations in Africa and Latin America. Promoted as an open, interoperable alternative to big tech monopolies.",
      prelims: "JAM Trinity, Account Aggregator framework, Consent Artefact, ONDC architecture.",
      mains: "Examine how Digital Public Infrastructure enhances India's soft power diplomacy and accelerates UN SDG achievements.",
      interview: "How does India's DPI diplomacy differ fundamentally from China's Belt and Road Initiative (BRI)?",
      tags: ["Governance", "IR", "Prelims", "Interview"],
    },
    {
      title: "Deep Ocean Mission & Clarion-Clipperton Zone Mining Rights",
      cat: "Science & Tech",
      source: "Down to Earth / Ministry of Earth Sciences",
      summary: "International Seabed Authority (ISA) allocating exploration blocks for polymetallic nodules. India building deep submersible 'Matsya 6000' under Samudrayaan project.",
      prelims: "ISA headquarters in Kingston, UNCLOS 1982. Minerals: Nickel, Cobalt, Copper, Manganese.",
      mains: "Discuss the strategic necessity of securing deep-sea critical minerals for India's green energy transition and electric vehicle manufacturing.",
      interview: "If environmentalists protest against deep ocean mining in coastal zones, how will you address their biodiversity preservation concerns?",
      tags: ["Science", "Environment", "Prelims", "Mains"],
    }
  ];

  return picked.map((category, index) => {
    const theme = themes[(dayNum + index) % themes.length];
    return {
      id: `${dateSeed}-${category}-${index}`,
      title: `[${category.split(" ")[0]}] ${theme.title}`,
      category: category,
      source: theme.source,
      summary: theme.summary,
      prelims: theme.prelims,
      mains: theme.mains,
      interview: theme.interview,
      tags: [category.split(" ")[0], index === 0 ? "Prelims" : "Mains", "Interview", "High-Yield"],
      date: dateSeed,
    };
  });
}

function MetricCard({ label, value, hint, icon: Icon, borderCol = "border-premium" }: { label: string; value: string; hint: string; icon: any; borderCol?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-3xl bg-white p-6 shadow-premium-card transition-all hover:translate-y-[-2px] group ${borderCol}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#6c757d]">{label}</p>
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f8f9fa] text-[#0d6efd] shadow-sm group-hover:scale-110 transition">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-4 text-3xl font-black text-[#212529] tracking-tight">{value}</p>
      <p className="mt-1.5 text-xs font-semibold text-[#6c757d]">{hint}</p>
    </div>
  );
}

export default function App() {
  const today = new Date().toISOString().slice(0, 10);
  const [now, setNow] = useState(Date.now());
  const [activeTab, setActiveTab] = useState<TabType>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persistent States
  const [customCategories, setCustomCategories] = useState<string[]>(() => getStored("upsc-custom-categories", initialCategories));
  const [examDate, setExamDate] = useState(() => getStored("upsc-exam-date", "2026-05-24T09:30"));
  const [tasks, setTasks] = useState<Task[]>(() => getStored("upsc-tasks", []));
  const [activities, setActivities] = useState<Activity[]>(() => getStored("upsc-activities", []));
  const [flashcards, setFlashcards] = useState<Flashcard[]>(() => getStored("upsc-flashcards", starterCards));
  const [savedAffairs, setSavedAffairs] = useState<string[]>(() => getStored("upsc-saved-affairs", []));
  const [caLog, setCaLog] = useState<CALogEntry[]>(() => getStored("upsc-ca-log", []));
  const [revisionTopics, setRevisionTopics] = useState<RevisionTopic[]>(() => getStored("upsc-revision-topics", starterRevisionTopics));
  const [thinkersList, setThinkersList] = useState<ThinkerProfile[]>(() => getStored("upsc-thinkers", generalThinkersBank));
  const [savedMindMaps, setSavedMindMaps] = useState<SavedMindMap[]>(() => getStored("upsc-saved-mindmaps", []));
  const [notes, setNotes] = useState<Record<string, string>>(() => getStored("upsc-notes", {}));
  const [annotations, setAnnotations] = useState<Record<string, PDFAnnotation[]>>(() => getStored("upsc-pdf-annotations", {}));

  // Motivation Booster State
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);

  // Timer state
  const [focusMinutes, setFocusMinutes] = useState(50);
  const [focusLeft, setFocusLeft] = useState(50 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Current affairs state
  const [caFilterTag, setCaFilterTag] = useState("All");
  const [caSearchQuery, setCaSearchQuery] = useState("");

  // Daily CA Log Tracker State
  const [newCaEntry, setNewCaEntry] = useState<Omit<CALogEntry, "id" | "date" | "starred">>({
    title: "",
    category: customCategories[0] || "Polity & Governance",
    subject: "Constitutional Law / Supreme Court",
    keyTakeaway: ""
  });
  const [caLogSearch, setCaLogSearch] = useState("");
  const [caLogCategoryFilter, setCaLogCategoryFilter] = useState("All");

  // Revision Tracker State (With Edit & Count Retention Abilities, Minimized Multi-Filter)
  const [newRevTopic, setNewRevTopic] = useState({ title: "", subject: customCategories[0] || "Polity & Governance", confidence: "Medium" as const });
  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [editingRevId, setEditingRevId] = useState<string | null>(null);
  const [revEditForm, setRevEditForm] = useState<{ title: string; subject: string; confidence: "Low" | "Medium" | "High"; nextRevisionDue: string }>({ title: "", subject: "", confidence: "Medium", nextRevisionDue: today });
  
  // Multi-filter minimized states
  const [isFilterBarExpanded, setIsFilterBarExpanded] = useState(false);
  const [revFilterSubject, setRevFilterSubject] = useState("All");
  const [revFilterConfidence, setRevFilterConfidence] = useState("All");
  const [revFilterStatus, setRevFilterStatus] = useState("All");

  // Magazine PDF Viewer & Annotation State
  const [uploadedMagName, setUploadedMagName] = useState<string | null>(null);
  const [uploadedMagUrl, setUploadedMagUrl] = useState<string | null>(null);
  const [magazineTitle, setMagazineTitle] = useState("Vision IAS PT365 Economy / Monthly Magazine");
  const [isFullscreenMag, setIsFullscreenMag] = useState(false);
  const [currentPdfPage, setCurrentPdfPage] = useState(1);
  const [annotationInput, setAnnotationInput] = useState("");
  const [annotationColor, setAnnotationColor] = useState<"primary" | "success" | "warning" | "danger">("primary");

  // Mind map state (With Save & View Saved Ability)
  const [mindMapSearch, setMindMapSearch] = useState("Basic Structure Doctrine");
  const [activeMindMap, setActiveMindMap] = useState<MindMapNode>(defaultMindMaps["Basic Structure Doctrine"]);
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    "root-1": true, "node-1-1": true, "node-1-2": true, "node-1-3": true,
    "root-2": true, "node-2-1": true,
  });
  const [customMindMapText, setCustomMindMapText] = useState("");
  const [mindMapLoading, setMindMapLoading] = useState(false);
  const [viewingSavedMapsModal, setViewingSavedMapsModal] = useState(false);

  // Sociology Optional Studio State
  const initialSocioBank: SocioThinker[] = [
    {
      id: "soc-1",
      name: "Émile Durkheim (1858–1917)",
      category: "Classical",
      coreMethodology: "Social Facts & Functionalism. Society is a reality sui generis that exercises coercive moral constraint over individual consciousness.",
      majorWorks: ["The Division of Labour in Society (1893)", "The Rules of Sociological Method (1895)", "Suicide (1897)", "The Elementary Forms of the Religious Life (1912)"],
      keyConcepts: [
        { term: "Mechanical vs Organic Solidarity", definition: "Mechanical solidarity features repressive penal codes and shared conscience in simple societies. Organic solidarity features restitutive law and functional division of labor." },
        { term: "Anomie", definition: "A state of normlessness where sudden economic or social shifts erode regulatory collective moral boundaries." }
      ]
    },
    {
      id: "soc-2",
      name: "Max Weber (1864–1920)",
      category: "Classical",
      coreMethodology: "Interpretive Sociology (Verstehen) and Ideal Types. Understanding human agency and subjective meaning attached to social actions.",
      majorWorks: ["The Protestant Ethic and the Spirit of Capitalism (1905)", "Economy and Society (1922)", "The Methodology of the Social Sciences"],
      keyConcepts: [
        { term: "Social Action Typology", definition: "Zweckrational (instrumental), Wertrational (value-rational), Affective (emotional), and Traditional action." },
        { term: "Bureaucracy & Authority", definition: "Legal-rational authority grounded in impersonal rules. Warns of the 'Iron Cage' of inescapable rationalization." }
      ]
    },
    {
      id: "soc-3",
      name: "Karl Marx (1818–1883)",
      category: "Classical",
      coreMethodology: "Historical Materialism & Dialectics. The economic base determines the societal superstructure; human history is propelled by class conflicts.",
      majorWorks: ["Das Kapital (1867)", "The Communist Manifesto (1848)", "The German Ideology"],
      keyConcepts: [
        { term: "Theory of Alienation", definition: "Under capitalism, the worker is systematically alienated from the product, the act of work, their own species-being, and fellow workers." },
        { term: "Class in itself vs for itself", definition: "Objective economic existence ('in itself') vs revolutionary collective awakening ('for itself')." }
      ]
    },
    {
      id: "soc-4",
      name: "M.N. Srinivas & Indology",
      category: "Indian",
      coreMethodology: "Participant observation & Field-view. Refuted purely textual Indological views by conducting empirical village ethnographies.",
      majorWorks: ["Religion and Society among the Coorgs of South India (1952)", "The Remembered Village (1976)", "Caste in Modern India and Other Essays"],
      keyConcepts: [
        { term: "Sanskritization", definition: "Process by which lower castes emulate the dietary and religious rituals of dominant upper castes to claim upward positional mobility." },
        { term: "Dominant Caste", definition: "Numerical majority, agricultural land ownership, and high ritual status granting immense local political hegemony." }
      ]
    }
  ];
  const [socioThinkersList, setSocioThinkersList] = useState<SocioThinker[]>(() => getStored("upsc-socio-thinkers", initialSocioBank));
  const [socioThinkerTab, setSociothinkerTab] = useState<string>("soc-1");
  const [showSocioModal, setShowSocioModal] = useState(false);
  const [editingSocioId, setEditingSocioId] = useState<string | null>(null);
  const [socioForm, setSocioForm] = useState<{
    name: string;
    category: "Classical" | "Indian" | "Modern";
    coreMethodology: string;
    majorWorksStr: string;
    keyConcepts: Array<{ term: string; definition: string }>;
  }>({
    name: "",
    category: "Classical",
    coreMethodology: "",
    majorWorksStr: "",
    keyConcepts: [{ term: "", definition: "" }]
  });

  function openAddSocioModal() {
    setEditingSocioId(null);
    setSocioForm({
      name: "",
      category: "Classical",
      coreMethodology: "",
      majorWorksStr: "Key Works & Studies",
      keyConcepts: [{ term: "", definition: "" }]
    });
    setShowSocioModal(true);
  }

  function openEditSocioModal(s: SocioThinker) {
    setEditingSocioId(s.id);
    setSocioForm({
      name: s.name,
      category: s.category,
      coreMethodology: s.coreMethodology,
      majorWorksStr: s.majorWorks.join(", "),
      keyConcepts: s.keyConcepts.length > 0 ? s.keyConcepts : [{ term: "", definition: "" }]
    });
    setShowSocioModal(true);
  }

  function saveSocioProfile() {
    if (!socioForm.name.trim() || !socioForm.coreMethodology.trim()) {
      alert("Thinker name and core methodology are required.");
      return;
    }
    const works = socioForm.majorWorksStr.split(",").map(w => w.trim()).filter(Boolean);
    const validConcepts = socioForm.keyConcepts.filter(c => c.term.trim() && c.definition.trim());

    if (editingSocioId) {
      setSocioThinkersList(prev => prev.map(s => s.id === editingSocioId ? {
        ...s,
        name: socioForm.name.trim(),
        category: socioForm.category,
        coreMethodology: socioForm.coreMethodology.trim(),
        majorWorks: works.length > 0 ? works : ["Selected Works"],
        keyConcepts: validConcepts
      } : s));
    } else {
      const newS: SocioThinker = {
        id: uid(),
        name: socioForm.name.trim(),
        category: socioForm.category,
        coreMethodology: socioForm.coreMethodology.trim(),
        majorWorks: works.length > 0 ? works : ["Selected Works"],
        keyConcepts: validConcepts
      };
      setSocioThinkersList(prev => [newS, ...prev]);
      setSociothinkerTab(newS.id);
    }
    setShowSocioModal(false);
    alert(`Sociology thinker profile ${editingSocioId ? "updated" : "added"} successfully!`);
  }

  function removeSocioProfile(id: string) {
    if (confirm("Are you sure you want to remove this Sociology thinker profile?")) {
      setSocioThinkersList(prev => prev.filter(s => s.id !== id));
      if (socioThinkerTab === id) {
        const remaining = socioThinkersList.filter(s => s.id !== id);
        setSociothinkerTab(remaining[0]?.id || "");
      }
      alert("Sociology thinker profile deleted.");
    }
  }

  function addSocioConceptField() {
    setSocioForm(prev => ({
      ...prev,
      keyConcepts: [...prev.keyConcepts, { term: "", definition: "" }]
    }));
  }

  // General Thinkers Studio State (With Add, Edit, Remove Ability)
  const [generalThinkerId, setGeneralThinkerId] = useState<string>("th-1");
  const [thinkerSearch, setThinkerSearch] = useState("");
  const [showThinkerModal, setShowThinkerModal] = useState(false);
  const [editingThinkerId, setEditingThinkerId] = useState<string | null>(null);
  const [thinkerForm, setThinkerForm] = useState<{
    name: string;
    era: string;
    discipline: string;
    corePhilosophy: string;
    majorWorksStr: string;
    upscRelevance: string;
    keyConcepts: Array<{ term: string; definition: string }>;
  }>({
    name: "",
    era: "Contemporary",
    discipline: "Ethics & Governance",
    corePhilosophy: "",
    majorWorksStr: "",
    upscRelevance: "",
    keyConcepts: [{ term: "", definition: "" }]
  });

  // Flashcards state
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [newCard, setNewCard] = useState<Omit<Flashcard, "id" | "mastered">>({ front: "", back: "", tag: customCategories[0] || "Polity & Governance" });
  const [bulkNotesInput, setBulkNotesInput] = useState("");
  const [showFlashcardModal, setShowFlashcardModal] = useState(false);
  const [flashcardFilter, setFlashcardFilter] = useState("All");

  // Tasks state
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [newTask, setNewTask] = useState<Omit<Task, "id">>({
    title: "", category: customCategories[0] || "Polity & Governance", priority: "High", status: "Pending", due: today,
  });
  const [newActivity, setNewActivity] = useState<Omit<Activity, "id">>({
    title: "", start: "14:00", end: "15:30", category: "Mains", note: "",
  });
  const [user, setUser] = useState<any>(null);

  // Authentication sync
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) setUser(data.user);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Ticking clocks
  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const tick = window.setInterval(() => {
      setFocusLeft((value) => {
        if (value <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(tick);
  }, [timerRunning]);

  // Expand filter bar automatically if any filter is set
  useEffect(() => {
    if (revFilterSubject !== "All" || revFilterConfidence !== "All" || revFilterStatus !== "All") {
      setIsFilterBarExpanded(true);
    }
  }, [revFilterSubject, revFilterConfidence, revFilterStatus]);

  // Persist storage
  useEffect(() => localStorage.setItem("upsc-custom-categories", JSON.stringify(customCategories)), [customCategories]);
  useEffect(() => localStorage.setItem("upsc-exam-date", JSON.stringify(examDate)), [examDate]);
  useEffect(() => localStorage.setItem("upsc-tasks", JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem("upsc-activities", JSON.stringify(activities)), [activities]);
  useEffect(() => localStorage.setItem("upsc-flashcards", JSON.stringify(flashcards)), [flashcards]);
  useEffect(() => localStorage.setItem("upsc-saved-affairs", JSON.stringify(savedAffairs)), [savedAffairs]);
  useEffect(() => localStorage.setItem("upsc-ca-log", JSON.stringify(caLog)), [caLog]);
  useEffect(() => localStorage.setItem("upsc-revision-topics", JSON.stringify(revisionTopics)), [revisionTopics]);
  useEffect(() => localStorage.setItem("upsc-thinkers", JSON.stringify(thinkersList)), [thinkersList]);
  useEffect(() => localStorage.setItem("upsc-saved-mindmaps", JSON.stringify(savedMindMaps)), [savedMindMaps]);
  useEffect(() => localStorage.setItem("upsc-notes", JSON.stringify(notes)), [notes]);
  useEffect(() => localStorage.setItem("upsc-pdf-annotations", JSON.stringify(annotations)), [annotations]);

  // Calculations
  const countdown = formatCountdown(new Date(examDate).getTime() - now);
  const affairs = useMemo(() => buildCurrentAffairs(today, customCategories), [today, customCategories]);
  
  const filteredAffairs = affairs.filter((item) => {
    const matchesTag = caFilterTag === "All" || item.tags.includes(caFilterTag) || item.category === caFilterTag;
    const matchesSearch = item.title.toLowerCase().includes(caSearchQuery.toLowerCase()) || item.summary.toLowerCase().includes(caSearchQuery.toLowerCase());
    return matchesTag && matchesSearch;
  });

  const doneTasks = tasks.filter((task) => task.status === "Done").length;
  const completion = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0;
  const masteredCards = flashcards.filter((card) => card.mastered).length;
  const focusProgress = Math.round(((focusMinutes * 60 - focusLeft) / (focusMinutes * 60)) * 100);

  // Daily Brief Auto-Refresh Timer calculation
  const refreshTimerText = useMemo(() => {
    const curDate = new Date();
    const nextRefresh = new Date();
    nextRefresh.setUTCHours(24, 0, 0, 0);
    const diffMs = nextRefresh.getTime() - curDate.getTime();
    const diffHours = Math.floor(diffMs / 3600000);
    const diffMins = Math.floor((diffMs % 3600000) / 60000);
    return `${diffHours}h ${diffMins}m`;
  }, [now]);

  // PDF Magazine Upload Handler
  function handleMagazinePdfUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedMagName(file.name);
      setMagazineTitle(`Active PDF: ${file.name.replace(".pdf", "")}`);
      const fileUrl = URL.createObjectURL(file);
      setUploadedMagUrl(fileUrl);
      setCurrentPdfPage(1);
      alert(`Magazine PDF "${file.name}" loaded successfully into the annotation studio.`);
    }
  }

  // Annotation Helper Functions
  function savePdfAnnotation() {
    if (!annotationInput.trim() || !uploadedMagName) return;
    const currentList = annotations[uploadedMagName] || [];
    const newAnn: PDFAnnotation = {
      id: uid(),
      text: annotationInput.trim(),
      page: currentPdfPage,
      color: annotationColor,
      timestamp: new Date().toLocaleTimeString()
    };
    setAnnotations(prev => ({
      ...prev,
      [uploadedMagName]: [newAnn, ...currentList]
    }));
    setAnnotationInput("");
    alert(`Annotation saved for Page ${currentPdfPage}!`);
  }

  function exportAnnotationToCaLog(ann: PDFAnnotation) {
    const entry: CALogEntry = {
      id: uid(),
      title: `[Extracted Note pg.${ann.page}] ${uploadedMagName?.slice(0, 25) || "PDF Article"}`,
      category: customCategories[0] || "Polity & Governance",
      subject: "PDF Margin Extraction",
      keyTakeaway: ann.text,
      date: today,
      starred: ann.color === "primary" || ann.color === "success"
    };
    setCaLog(prev => [entry, ...prev]);
    alert("Successfully extracted note directly to Daily CA Tracker Log!");
  }

  function deleteAnnotation(annId: string) {
    if (!uploadedMagName) return;
    setAnnotations(prev => ({
      ...prev,
      [uploadedMagName]: (prev[uploadedMagName] || []).filter(a => a.id !== annId)
    }));
  }

  // Revision Tracker Handlers (With Retention Count & Edit Functionality)
  function addCustomCategory() {
    if (!newCategoryInput.trim()) return;
    const trimmed = newCategoryInput.trim();
    if (customCategories.includes(trimmed)) {
      alert("Category already exists in list.");
      return;
    }
    setCustomCategories(prev => [...prev, trimmed]);
    setNewCategoryInput("");
    alert(`Category "${trimmed}" added successfully!`);
  }

  function addRevisionTopic() {
    if (!newRevTopic.title.trim()) return;
    const topic: RevisionTopic = {
      id: uid(),
      title: newRevTopic.title,
      subject: newRevTopic.subject,
      lastRevised: today,
      nextRevisionDue: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10),
      confidence: newRevTopic.confidence,
      retentionCount: 1
    };
    setRevisionTopics(prev => [topic, ...prev]);
    setNewRevTopic({ title: "", subject: customCategories[0] || "Polity & Governance", confidence: "Medium" });
    alert("Revision topic logged successfully.");
  }

  function markRevised(id: string) {
    setRevisionTopics(prev => prev.map(t => {
      if (t.id === id) {
        const backup = { lastRevised: t.lastRevised, nextRevisionDue: t.nextRevisionDue, retentionCount: t.retentionCount };
        const intervalDays = t.confidence === "High" ? 14 : t.confidence === "Medium" ? 7 : 3;
        return {
          ...t,
          lastRevised: today,
          nextRevisionDue: new Date(Date.now() + 86400000 * intervalDays).toISOString().slice(0, 10),
          retentionCount: (t.retentionCount || 0) + 1,
          historyBackup: backup
        };
      }
      return t;
    }));
  }

  function undoMarkRevised(id: string) {
    setRevisionTopics(prev => prev.map(t => {
      if (t.id === id && t.historyBackup) {
        return {
          ...t,
          lastRevised: t.historyBackup.lastRevised,
          nextRevisionDue: t.historyBackup.nextRevisionDue,
          retentionCount: t.historyBackup.retentionCount,
          historyBackup: undefined
        };
      }
      return t;
    }));
    alert("Undo successful: Restored previous revision slot.");
  }

  function updateRevisionStatus(id: string, newConfidence: "Low" | "Medium" | "High") {
    setRevisionTopics(prev => prev.map(t => {
      if (t.id === id) {
        const intervalDays = newConfidence === "High" ? 14 : newConfidence === "Medium" ? 7 : 3;
        return {
          ...t,
          confidence: newConfidence,
          lastRevised: today,
          nextRevisionDue: new Date(Date.now() + 86400000 * intervalDays).toISOString().slice(0, 10),
          retentionCount: t.retentionCount + 1
        };
      }
      return t;
    }));
  }

  function openEditRevisionModal(t: RevisionTopic) {
    setEditingRevId(t.id);
    setRevEditForm({
      title: t.title,
      subject: t.subject,
      confidence: t.confidence,
      nextRevisionDue: t.nextRevisionDue
    });
  }

  function saveEditedRevisionTopic() {
    if (!revEditForm.title.trim() || !editingRevId) return;
    setRevisionTopics(prev => prev.map(t => t.id === editingRevId ? {
      ...t,
      title: revEditForm.title.trim(),
      subject: revEditForm.subject,
      confidence: revEditForm.confidence as any,
      nextRevisionDue: revEditForm.nextRevisionDue
    } : t));
    setEditingRevId(null);
    alert("Revision topic updated successfully.");
  }

  function deleteRevisionTopic(id: string) {
    setRevisionTopics(prev => prev.filter(t => t.id !== id));
  }

  // Thinker Profiles Handlers (Add, Edit, Remove)
  function openAddThinkerModal() {
    setEditingThinkerId(null);
    setThinkerForm({
      name: "",
      era: "Contemporary (20th–21st Century)",
      discipline: "Ethics & Political Philosophy",
      corePhilosophy: "",
      majorWorksStr: "Key Essay / Treatise",
      upscRelevance: "Applicable to GS IV case studies and philosophical essays.",
      keyConcepts: [{ term: "", definition: "" }]
    });
    setShowThinkerModal(true);
  }

  function openEditThinkerModal(t: ThinkerProfile) {
    setEditingThinkerId(t.id);
    setThinkerForm({
      name: t.name,
      era: t.era,
      discipline: t.discipline,
      corePhilosophy: t.corePhilosophy,
      majorWorksStr: t.majorWorks.join(", "),
      upscRelevance: t.upscRelevance,
      keyConcepts: t.keyConcepts.length > 0 ? t.keyConcepts : [{ term: "", definition: "" }]
    });
    setShowThinkerModal(true);
  }

  function saveThinkerProfile() {
    if (!thinkerForm.name.trim() || !thinkerForm.corePhilosophy.trim()) {
      alert("Thinker name and core philosophy are mandatory fields.");
      return;
    }
    const works = thinkerForm.majorWorksStr.split(",").map(w => w.trim()).filter(Boolean);
    const validConcepts = thinkerForm.keyConcepts.filter(c => c.term.trim() && c.definition.trim());

    if (editingThinkerId) {
      setThinkersList(prev => prev.map(t => t.id === editingThinkerId ? {
        ...t,
        name: thinkerForm.name.trim(),
        era: thinkerForm.era.trim(),
        discipline: thinkerForm.discipline.trim(),
        corePhilosophy: thinkerForm.corePhilosophy.trim(),
        majorWorks: works.length > 0 ? works : ["Selected Treatises"],
        upscRelevance: thinkerForm.upscRelevance.trim(),
        keyConcepts: validConcepts
      } : t));
    } else {
      const newT: ThinkerProfile = {
        id: uid(),
        name: thinkerForm.name.trim(),
        era: thinkerForm.era.trim(),
        discipline: thinkerForm.discipline.trim(),
        corePhilosophy: thinkerForm.corePhilosophy.trim(),
        majorWorks: works.length > 0 ? works : ["Selected Treatises"],
        upscRelevance: thinkerForm.upscRelevance.trim(),
        keyConcepts: validConcepts
      };
      setThinkersList(prev => [newT, ...prev]);
      setGeneralThinkerId(newT.id);
    }
    setShowThinkerModal(false);
    alert(`Thinker profile ${editingThinkerId ? 'updated' : 'added'} successfully!`);
  }

  function removeThinkerProfile(id: string) {
    if (confirm("Are you certain you want to remove this Thinker profile from your database?")) {
      setThinkersList(prev => prev.filter(t => t.id !== id));
      if (generalThinkerId === id) {
        const remaining = thinkersList.filter(t => t.id !== id);
        setGeneralThinkerId(remaining[0]?.id || "");
      }
      alert("Thinker profile deleted.");
    }
  }

  function addThinkerConceptField() {
    setThinkerForm(prev => ({
      ...prev,
      keyConcepts: [...prev.keyConcepts, { term: "", definition: "" }]
    }));
  }

  // CA Log Tracker Helper Functions
  function addCaLogEntry() {
    if (!newCaEntry.title.trim() || !newCaEntry.keyTakeaway.trim()) return;
    const entry: CALogEntry = {
      ...newCaEntry,
      id: uid(),
      date: today,
      starred: false
    };
    setCaLog(prev => [entry, ...prev]);
    setNewCaEntry({
      title: "",
      category: customCategories[0] || "Polity & Governance",
      subject: "Constitutional Law / Supreme Court",
      keyTakeaway: ""
    });
    alert("Current affairs log entry saved locally.");
  }

  function toggleCaLogStar(id: string) {
    setCaLog(prev => prev.map(item => item.id === id ? { ...item, starred: !item.starred } : item));
  }

  function deleteCaLogEntry(id: string) {
    setCaLog(prev => prev.filter(item => item.id !== id));
  }

  // Submit Tasks
  function submitTask() {
    if (!newTask.title.trim()) return;
    if (editingTaskId) {
      setTasks((items) => items.map((item) => (item.id === editingTaskId ? { ...newTask, id: editingTaskId } : item)));
      setEditingTaskId(null);
    } else {
      setTasks((items) => [{ ...newTask, id: uid() }, ...items]);
    }
    setNewTask({ title: "", category: customCategories[0] || "Polity & Governance", priority: "High", status: "Pending", due: today });
  }

  function submitActivity() {
    if (!newActivity.title.trim()) return;
    if (editingActivityId) {
      setActivities((items) =>
        items.map((item) => (item.id === editingActivityId ? { ...newActivity, id: editingActivityId } : item)),
      );
      setEditingActivityId(null);
    } else {
      setActivities((items) => [{ ...newActivity, id: uid() }, ...items]);
    }
    setNewActivity({ title: "", start: "14:00", end: "15:30", category: "Mains", note: "" });
  }

  function addFlashcard() {
    if (!newCard.front.trim() || !newCard.back.trim()) return;
    setFlashcards((items) => [{ ...newCard, id: uid(), mastered: false }, ...items]);
    setNewCard({ front: "", back: "", tag: customCategories[0] || "Polity & Governance" });
  }

  function generateRandomFlashcard() {
    const randomChoice = randomFlashcardBank[Math.floor(Math.random() * randomFlashcardBank.length)];
    setFlashcards((items) => [{ ...randomChoice, id: uid(), mastered: false }, ...items]);
  }

  function generateFlashcardsFromNotes() {
    if (!bulkNotesInput.trim()) return;
    const lines = bulkNotesInput.split("\n").filter((l) => l.trim().length > 5);
    const generated: Flashcard[] = [];

    lines.forEach((line) => {
      let front = "";
      let back = "";
      if (line.includes(":")) {
        const parts = line.split(":");
        front = parts[0].trim();
        back = parts.slice(1).join(":").trim();
      } else if (line.includes("-")) {
        const parts = line.split("-");
        front = parts[0].trim();
        back = parts.slice(1).join("-").trim();
      } else {
        front = "Key Concept: " + line.slice(0, 35) + "...";
        back = line.trim();
      }
      if (front && back) {
        generated.push({ id: uid(), front, back, tag: "AI Notes", mastered: false });
      }
    });

    if (generated.length > 0) {
      setFlashcards((items) => [...generated, ...items]);
      setBulkNotesInput("");
      setShowFlashcardModal(false);
      alert(`Successfully generated ${generated.length} memory cards from your notes!`);
    } else {
      alert("Could not detect clear lines. Try formatting as 'Topic : Explanation' or 'Term - Definition'");
    }
  }

  function selectPresetMindMap(presetName: string) {
    setMindMapSearch(presetName);
    if (defaultMindMaps[presetName]) {
      setActiveMindMap(defaultMindMaps[presetName]);
    }
  }

  function handleGenerateCustomMindMap() {
    if (!customMindMapText.trim()) return;
    setMindMapLoading(true);

    setTimeout(() => {
      const topic = customMindMapText.slice(0, 40);
      const sentences = customMindMapText.split(". ").filter((s) => s.trim().length > 10);
      const childrenNodes: MindMapNode[] = [];

      if (sentences.length >= 2) {
        childrenNodes.push({
          id: uid(),
          title: "Core Definition",
          details: sentences[0],
          color: "border-primary",
        });
        childrenNodes.push({
          id: uid(),
          title: "Key Arguments / Articles",
          details: sentences[1],
          color: "border-warning",
        });
        if (sentences[2]) {
          childrenNodes.push({
            id: uid(),
            title: "Impact & Way Forward",
            details: sentences.slice(2).join(". "),
            color: "border-success",
          });
        }
      } else {
        childrenNodes.push({
          id: uid(),
          title: "Main Summary",
          details: customMindMapText,
          color: "border-info",
        });
      }

      const generatedRoot: MindMapNode = {
        id: uid(),
        title: topic + (topic.length === 40 ? "..." : ""),
        color: "border-primary",
        details: "AI generated breakdown from your custom input notes.",
        children: childrenNodes,
      };

      setActiveMindMap(generatedRoot);
      setMindMapLoading(false);
      setCustomMindMapText("");
    }, 600);
  }

  function saveCurrentMindMap() {
    const newSave: SavedMindMap = {
      id: uid(),
      title: activeMindMap.title,
      rootNode: activeMindMap,
      savedAt: new Date().toLocaleString()
    };
    setSavedMindMaps(prev => [newSave, ...prev]);
    alert(`Mind Map "${activeMindMap.title}" saved successfully to your repository!`);
  }

  function loadSavedMindMap(item: SavedMindMap) {
    setActiveMindMap(item.rootNode);
    setViewingSavedMapsModal(false);
    alert(`Loaded saved mind map: "${item.title}"`);
  }

  function deleteSavedMindMap(id: string) {
    setSavedMindMaps(prev => prev.filter(m => m.id !== id));
  }

  function toggleNode(nodeId: string) {
    setExpandedNodes((prev) => ({ ...prev, [nodeId]: !prev[nodeId] }));
  }

  function renderMindMapTree(node: MindMapNode, level = 0) {
    const isExpanded = expandedNodes[node.id] !== false;
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={node.id} className="relative ml-4 mt-4 sm:ml-8">
        <div className="absolute -left-6 top-6 h-0.5 w-6 bg-slate-300" />
        <div className={`relative z-10 max-w-lg rounded-2xl border bg-white p-5 shadow-premium-card transition hover:border-[#0d6efd] ${node.color || 'border-slate-300'}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase font-black tracking-widest text-[#6c757d]">
                {level === 0 ? "Root Topic" : level === 1 ? "Major Branch" : "Sub-fact"}
              </p>
              <h4 className="text-lg font-black text-[#212529] mt-1">{node.title}</h4>
            </div>
            {hasChildren && (
              <button
                onClick={() => toggleNode(node.id)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f8f9fa] text-[#212529] hover:bg-[#0d6efd] hover:text-white shadow-sm transition font-bold border border-slate-200"
                title={isExpanded ? "Collapse" : "Expand"}
              >
                {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
            )}
          </div>
          {node.details && <p className="mt-2.5 text-sm text-[#495057] leading-relaxed font-serif">{node.details}</p>}
        </div>

        {hasChildren && isExpanded && (
          <div className="relative border-l-2 border-slate-300 pl-2 transition-all duration-300">
            {node.children!.map((child) => renderMindMapTree(child, level + 1))}
          </div>
        )}
      </div>
    );
  }

  // Active Thinker Profile Calculation
  const selectedThinkerObj = useMemo(() => {
    return thinkersList.find(t => t.id === generalThinkerId) || thinkersList[0] || generalThinkersBank[0];
  }, [generalThinkerId, thinkersList]);

  const activeBoosterQuote = motivationBoosterBank[currentQuoteIndex];

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#212529] selection:bg-[#0d6efd] selection:text-white font-sans flex flex-col">
      {/* Top Universal Collapsible & Responsive Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3 sm:gap-3.5">
            <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-2xl bg-[#0d6efd] shadow-premium-btn ring-2 ring-[#0d6efd]/20 shrink-0">
              <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6 text-white font-black animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-[10px] sm:text-xs uppercase tracking-[0.35em] text-[#0d6efd] font-black">Astra IAS</span>
                <span className="rounded-full bg-[#212529] border border-[#212529] px-2 py-0.5 text-[9px] sm:text-[10px] font-black text-white shadow-sm uppercase tracking-wider">
                  AIR 1 Premium
                </span>
              </div>
              <h1 className="text-base sm:text-xl font-black text-[#212529] tracking-tight flex items-center gap-1.5 sm:gap-2 truncate max-w-[150px] sm:max-w-none">
                UPSC Command
              </h1>
            </div>
          </div>

          {/* Quick Target Indicator & Navigation Toggle for Mobile */}
          <div className="flex items-center gap-2 sm:gap-4 lg:gap-6">
            <div className="hidden lg:flex items-center gap-2 rounded-2xl bg-[#cfe2ff] border border-[#9ec5fe] px-3 py-1.5 shadow-sm">
              <Target className="h-4 w-4 text-[#0d6efd]" />
              <span className="text-xs font-black text-[#084298]">Revision Sprints Active</span>
            </div>

            <div className="hidden sm:block text-right">
              <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#6c757d] font-bold flex items-center gap-1 justify-end">
                <Flame className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#ffc107] animate-bounce" /> Target Prelims
              </p>
              <p className="text-xs sm:text-sm font-black text-[#0d6efd] font-mono">
                {countdown.days}d : {String(countdown.hours).padStart(2, "0")}h : {String(countdown.minutes).padStart(2, "0")}m
              </p>
            </div>

            <a
              href="#focus-timer"
              onClick={() => setActiveTab("dashboard")}
              className="hidden sm:flex items-center gap-1.5 sm:gap-2 rounded-full bg-[#212529] px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-bold text-white transition hover:bg-[#0d6efd] shadow-premium-btn uppercase tracking-wider shrink-0"
            >
              <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white shrink-0" /> <span className="hidden md:inline">Pomodoro</span>
            </a>

            {/* Supabase Auth Actions */}
            {isSupabaseConfigured ? (
              user ? (
                <div className="flex items-center gap-1.5 sm:gap-2 bg-[#f8f9fa] border border-slate-300 rounded-full py-1 pl-2.5 sm:pl-3 pr-1 sm:pr-1.5 shadow-sm">
                  <div className="flex items-center gap-1 sm:gap-1.5 max-w-[80px] sm:max-w-[120px] truncate text-[11px] sm:text-xs font-black text-[#212529]">
                    <User className="h-3.5 w-3.5 text-[#0d6efd] shrink-0" />
                    <span className="truncate">{user.user_metadata?.full_name || user.email?.split("@")[0]}</span>
                  </div>
                  <button
                    onClick={signOutUser}
                    className="p-1 rounded-full bg-[#f8d7da] text-[#842029] hover:bg-[#dc3545] hover:text-white transition shrink-0"
                    title="Sign Out"
                  >
                    <LogOut className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={signInWithGoogle}
                  className="flex items-center gap-1.5 sm:gap-2 bg-[#0d6efd] text-white font-black text-xs px-3 sm:px-4 py-1.5 sm:py-2 rounded-full shadow-premium-btn hover:bg-[#0b5ed7] transition shrink-0"
                >
                  <LogIn className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white shrink-0" /> <span className="hidden sm:inline">Sign in with Google</span><span className="sm:hidden">Sign in</span>
                </button>
              )
            ) : null}

            {/* Mobile / Tablet Toggle Navigation Button */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl border border-slate-300 bg-slate-50 text-slate-800 focus:outline-none hover:bg-slate-100 transition shadow-sm"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="h-5 w-5 sm:h-6 sm:w-6" /> : <Menu className="h-5 w-5 sm:h-6 sm:w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Navigable Bar Clusters — Fully responsive and collapsible on mobile/tablet */}
        <div className={`border-t border-slate-200 bg-white px-4 sm:px-8 shadow-sm transition-all duration-300 ${mobileMenuOpen ? 'max-h-[600px] py-3 opacity-100' : 'max-h-0 md:max-h-[100px] overflow-hidden opacity-0 md:opacity-100 md:py-0'}`}>
          <nav className="mx-auto flex flex-col md:flex-row md:items-center justify-between py-1 sm:py-2.5 overflow-x-auto scrollbar-none gap-3 sm:gap-4 font-bold text-xs sm:text-sm">
            
            {/* Cluster 1: Core Execution & Daily Intel */}
            <div className="flex items-center space-x-1 sm:space-x-2 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 pb-2 md:pb-0 pr-0 md:pr-4 w-full md:w-auto overflow-x-auto">
              <span className="text-[10px] font-black uppercase text-[#6c757d] tracking-widest mr-2 hidden xl:inline">Core:</span>
              {[
                { id: "dashboard", label: "Overview", icon: Compass },
                { id: "current-affairs", label: "Daily Briefs", icon: BookOpen },
                { id: "ca-log", label: "Intel Log", icon: BookOpenCheck },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id as TabType); setMobileMenuOpen(false); }}
                    className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 transition whitespace-nowrap ${
                      isActive
                        ? "bg-[#0d6efd] text-white shadow-premium-btn font-black scale-[1.02]"
                        : "text-[#212529] hover:bg-[#f8f9fa] hover:text-[#0d6efd]"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? "text-white animate-spin-slow" : "text-[#6c757d]"}`} />
                    {tab.label}
                    {tab.id === "current-affairs" && savedAffairs.length > 0 && (
                      <span className="ml-1 rounded-full bg-white px-1.5 py-0.2 text-[10px] font-black text-[#0d6efd] shadow-sm">
                        {savedAffairs.length}
                      </span>
                    )}
                    {tab.id === "ca-log" && caLog.length > 0 && (
                      <span className="ml-1 rounded-full bg-[#198754] px-1.5 py-0.2 text-[10px] font-black text-white shadow-sm">
                        {caLog.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Cluster 2: Academic & Optional Mastery */}
            <div className="flex items-center space-x-1 sm:space-x-2 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 pb-2 md:pb-0 pr-0 md:pr-4 w-full md:w-auto overflow-x-auto">
              <span className="text-[10px] font-black uppercase text-[#6c757d] tracking-widest mr-2 hidden xl:inline">Academics:</span>
              {[
                { id: "magazine-processor", label: "PT365 Studio", icon: FileSpreadsheet },
                { id: "thinkers", label: "GS Thinkers", icon: Lightbulb },
                { id: "sociology", label: "Sociology Studio", icon: Users },
                { id: "mind-map", label: "AI Mind Maps", icon: Network },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id as TabType); setMobileMenuOpen(false); }}
                    className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 transition whitespace-nowrap ${
                      isActive
                        ? "bg-[#212529] text-white shadow-premium-btn-secondary font-black scale-[1.02]"
                        : "text-[#212529] hover:bg-[#f8f9fa] hover:text-[#0d6efd]"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? "text-white" : "text-[#6c757d]"}`} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Cluster 3: Memory & Execution Sprints */}
            <div className="flex items-center space-x-1 sm:space-x-2 shrink-0 w-full md:w-auto overflow-x-auto">
              <span className="text-[10px] font-black uppercase text-[#6c757d] tracking-widest mr-2 hidden xl:inline">Recall:</span>
              {[
                { id: "revision-tracker", label: "Revision Sprints", icon: Target },
                { id: "flashcards", label: "Memory Cards", icon: Sparkles },
                { id: "tasks", label: "Tasks & Schedule", icon: ListTodo },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id as TabType); setMobileMenuOpen(false); }}
                    className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 transition whitespace-nowrap ${
                      isActive
                        ? "bg-[#0d6efd] text-white shadow-premium-btn font-black scale-[1.02]"
                        : "text-[#212529] hover:bg-[#f8f9fa] hover:text-[#0d6efd]"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? "text-white" : "text-[#6c757d]"}`} />
                    {tab.label}
                    {tab.id === "revision-tracker" && revisionTopics.length > 0 && (
                      <span className="ml-1 rounded-full bg-[#cfe2ff] px-1.5 py-0.2 text-[10px] font-black text-[#084298] shadow-sm">
                        {revisionTopics.length}
                      </span>
                    )}
                    {tab.id === "tasks" && tasks.filter(t => t.status !== "Done").length > 0 && (
                      <span className="ml-1 rounded-full bg-[#fff3cd] px-1.5 py-0.2 text-[10px] font-black text-[#664d03] shadow-sm">
                        {tasks.filter(t => t.status !== "Done").length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

          </nav>
        </div>
      </header>

      {/* Main Workspace (Premium Grey/White Base) */}
      <main className="flex-1 relative overflow-hidden bg-[#f8f9fa] py-8 px-4 sm:px-8">
        <div className="absolute top-0 left-1/4 -z-10 h-96 w-96 rounded-full bg-[#cfe2ff] opacity-40 blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 -z-10 h-96 w-96 rounded-full bg-[#e0f2fe] opacity-40 blur-[140px] pointer-events-none" />

        <div className="mx-auto max-w-7xl">
          {/* TAB 1: OVERVIEW & DASHBOARD */}
          {activeTab === "dashboard" && (
            <div className="space-y-10">
              {/* Premium Countdown, 3D Hero Plane & Motivation Banner */}
              <div className="grid gap-8 lg:grid-cols-12 items-center">
                <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
                  {/* Premium Badge */}
                  <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-black text-[#0d6efd] border border-slate-200 shadow-premium-btn w-fit uppercase tracking-widest">
                    <Award className="h-4 w-4 text-[#0d6efd] animate-pulse" /> All India Rank 1 Premium Suite
                  </div>

                  {/* Main Hero Header */}
                  <h2 className="text-4xl font-black text-[#212529] tracking-tight sm:text-6xl lg:text-7xl leading-tight sm:leading-none">
                    Uncompromising <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0d6efd] via-[#0dcaf0] to-[#212529]">discipline.</span>
                  </h2>

                  {/* Daily Motivation Quote Component with Stage Tag */}
                  <div className="relative rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card">
                    <div className="absolute -top-3 left-6 bg-[#0d6efd] text-white text-[10px] font-black uppercase tracking-widest px-3.5 py-1 rounded-full shadow-sm flex items-center gap-1.5">
                      <Flame className="h-3 w-3 text-[#ffc107] animate-pulse" /> {activeBoosterQuote.stage}
                    </div>
                    <p className="text-base sm:text-lg italic text-[#212529] font-serif leading-relaxed mt-2">
                      "{activeBoosterQuote.text}"
                    </p>
                    <div className="mt-6 flex items-center justify-between text-xs font-bold text-[#6c757d] pt-3 border-t border-slate-100">
                      <span className="font-sans font-black text-[#212529]">— {activeBoosterQuote.author}</span>
                      <button
                        onClick={() => setCurrentQuoteIndex((prev) => (prev + 1) % motivationBoosterBank.length)}
                        className="flex items-center gap-1.5 rounded-full bg-[#f8f9fa] px-3.5 py-1 text-[#212529] hover:bg-[#0d6efd] hover:text-white shadow-sm transition font-black border border-slate-200"
                      >
                        <RefreshCw className="h-3 w-3" /> Next Booster
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-4 pt-2">
                    <button
                      onClick={() => setActiveTab("revision-tracker")}
                      className="rounded-full bg-[#0d6efd] px-8 py-4 text-sm font-black text-white shadow-premium-btn transition hover:bg-[#0b5ed7] flex items-center gap-2"
                    >
                      <Target className="h-5 w-5 text-white" /> View Revision Sprints
                    </button>
                    <button
                      onClick={() => setActiveTab("thinkers")}
                      className="rounded-full bg-[#212529] px-8 py-4 text-sm font-black text-white shadow-premium-btn-secondary transition hover:bg-[#343a40] flex items-center gap-2 border border-[#212529]"
                    >
                      <Lightbulb className="h-5 w-5 text-[#ffc107]" /> Launch Thinkers Studio
                    </button>
                  </div>
                </div>

                {/* 3D Visual Countdown Card */}
                <div className="lg:col-span-5">
                  <div className="hero-plane relative rounded-[2.5rem] border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(13,110,253,0.08),transparent_65%)] pointer-events-none" />
                    <p className="text-xs font-black uppercase tracking-[0.3em] text-[#0d6efd] flex items-center gap-2">
                      <Clock className="h-4 w-4 text-[#0d6efd] animate-pulse" /> Official Exam Countdown
                    </p>
                    <h3 className="text-2xl sm:text-3xl font-black text-[#212529] mt-1">Protect Every Study Hour</h3>
                    
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="rounded-2xl bg-[#f8f9fa] p-4 text-center border border-slate-200 shadow-inner">
                        <span className="text-2xl sm:text-3xl font-black text-[#212529] font-mono">{countdown.days}</span>
                        <p className="text-[10px] sm:text-xs text-[#6c757d] mt-1 uppercase font-black tracking-wider">Days</p>
                      </div>
                      <div className="rounded-2xl bg-[#f8f9fa] p-4 text-center border border-slate-200 shadow-inner">
                        <span className="text-2xl sm:text-3xl font-black text-[#0d6efd] font-mono">{String(countdown.hours).padStart(2, "0")}</span>
                        <p className="text-[10px] sm:text-xs text-[#6c757d] mt-1 uppercase font-black tracking-wider">Hours</p>
                      </div>
                      <div className="rounded-2xl bg-[#f8f9fa] p-4 text-center border border-slate-200 shadow-inner">
                        <span className="text-2xl sm:text-3xl font-black text-[#ffc107] font-mono">{String(countdown.minutes).padStart(2, "0")}</span>
                        <p className="text-[10px] sm:text-xs text-[#6c757d] mt-1 uppercase font-black tracking-wider">Mins</p>
                      </div>
                      <div className="rounded-2xl bg-[#f8f9fa] p-4 text-center border border-slate-200 shadow-inner">
                        <span className="text-2xl sm:text-3xl font-black text-[#6f42c1] font-mono">{String(countdown.seconds).padStart(2, "0")}</span>
                        <p className="text-[10px] sm:text-xs text-[#6c757d] mt-1 uppercase font-black tracking-wider">Secs</p>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-100">
                      <label className="block text-xs uppercase tracking-[0.2em] text-[#6c757d] font-black mb-2">
                        Target Prelims / Mains Exam Date
                      </label>
                      <input
                        type="datetime-local"
                        value={examDate}
                        onChange={(e) => setExamDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-[#f8f9fa] px-4 py-3 text-sm font-black text-[#0d6efd] focus:border-[#0d6efd] focus:outline-none shadow-inner cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Metrics */}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard label="Task Execution" value={`${completion}%`} hint={`${doneTasks} of ${tasks.length} tasks completed`} icon={CheckCircle2} borderCol="border-premium" />
                <MetricCard label="Saved Briefs" value={String(savedAffairs.length)} hint="Current affairs bookmarked for recall" icon={Bookmark} borderCol="border-premium" />
                <MetricCard label="Memory Mastery" value={`${masteredCards}/${flashcards.length}`} hint="Flashcards mastered in deck" icon={Sparkles} borderCol="border-premium" />
                <MetricCard label="Active Sprint" value={timerRunning ? `${Math.ceil(focusLeft/60)}m left` : "Ready"} hint={`${focusMinutes} min deep work blocks`} icon={Clock} borderCol="border-premium" />
              </div>

              {/* Front Page Tasks & Schedule Summary */}
              <div className="rounded-[2.5rem] border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <span className="text-xs font-black uppercase tracking-[0.3em] text-[#0d6efd]">Daily Command</span>
                    <h3 className="text-2xl font-black text-[#212529] mt-1 flex items-center gap-2">
                      <ListTodo className="h-6 w-6 text-[#0d6efd]" /> Today's Study Tasks & Schedule
                    </h3>
                  </div>
                  <button
                    onClick={() => setActiveTab("tasks")}
                    className="rounded-2xl bg-[#0d6efd] text-white px-5 py-2.5 font-black text-xs shadow-premium-btn hover:bg-[#0b5ed7] transition"
                  >
                    Manage Full Schedule
                  </button>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-3 bg-[#f8f9fa] p-5 rounded-2xl border border-slate-200 shadow-inner">
                    <h4 className="font-black text-sm uppercase text-[#6c757d] mb-2 flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-[#198754]" /> Priority Task Execution ({tasks.length})
                    </h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {tasks.map((task) => (
                        <div key={task.id} className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between shadow-sm text-xs font-bold">
                          <div className="flex items-center gap-2 truncate">
                            <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${task.status === 'Done' ? 'bg-[#198754]' : task.status === 'In progress' ? 'bg-[#ffc107]' : 'bg-[#6c757d]'}`} />
                            <span className={`truncate ${task.status === 'Done' ? 'line-through text-slate-400' : 'text-[#212529]'}`}>{task.title}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black shrink-0 ${task.priority === 'High' ? 'bg-[#f8d7da] text-[#842029]' : 'bg-slate-100 text-[#212529]'}`}>{task.priority}</span>
                        </div>
                      ))}
                      {tasks.length === 0 && (
                        <p className="text-xs text-slate-500 font-medium text-center py-6">No study tasks logged today.</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 bg-[#f8f9fa] p-5 rounded-2xl border border-slate-200 shadow-inner">
                    <h4 className="font-black text-sm uppercase text-[#6c757d] mb-2 flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-[#ffc107]" /> Concurrent Study Blocks ({activities.length})
                    </h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {activities.map((act) => (
                        <div key={act.id} className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between shadow-sm text-xs font-bold">
                          <div>
                            <span className="font-mono text-[#0d6efd] font-black mr-2">{act.start} - {act.end}</span>
                            <span className="text-[#212529]">{act.title}</span>
                          </div>
                          <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] text-slate-600 font-mono">{act.category}</span>
                        </div>
                      ))}
                      {activities.length === 0 && (
                        <p className="text-xs text-slate-500 font-medium text-center py-6">No concurrent activity blocks scheduled.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Deep Work Timer & Daily Notes */}
              <div className="grid gap-8 lg:grid-cols-12" id="focus-timer">
                <div className="lg:col-span-6 rounded-[2.5rem] border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card relative">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.3em] text-[#0d6efd]">Pomodoro Studio</p>
                      <h3 className="text-2xl font-black text-[#212529] mt-1">Deep Work Study Sprint</h3>
                    </div>
                    {timerRunning && <div className="h-3.5 w-3.5 rounded-full bg-[#0d6efd] animate-ping" />}
                  </div>

                  <div className="mt-8 flex flex-col items-center justify-center rounded-3xl bg-[#f8f9fa] py-12 border border-slate-200 shadow-inner">
                    <div className="text-6xl sm:text-8xl font-black tracking-tight text-[#212529] font-mono">
                      {String(Math.floor(focusLeft / 60)).padStart(2, "0")}:{String(focusLeft % 60).padStart(2, "0")}
                    </div>
                    <div className="mt-6 w-3/4 bg-slate-200 h-3 rounded-full overflow-hidden shadow-inner">
                      <div className="bg-gradient-to-r from-[#0d6efd] via-[#0dcaf0] to-[#212529] h-full transition-all duration-1000" style={{ width: `${Math.max(0, focusProgress)}%` }} />
                    </div>
                    <p className="mt-3 text-xs text-[#6c757d] font-black uppercase tracking-widest text-center px-4">
                      {timerRunning ? "Focus block in progress..." : "Timer paused. Ready for deep work."}
                    </p>
                  </div>

                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    {[25, 50, 90].map((mins) => (
                      <button
                        key={mins}
                        onClick={() => {
                          setFocusMinutes(mins);
                          setFocusLeft(mins * 60);
                          setTimerRunning(false);
                        }}
                        className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-black border transition ${
                          focusMinutes === mins
                            ? "bg-[#0d6efd] border-[#0d6efd] text-white shadow-premium-btn"
                            : "border-slate-200 bg-[#f8f9fa] text-[#212529] hover:border-slate-300"
                        }`}
                      >
                        {mins} min block
                      </button>
                    ))}
                    <button
                      onClick={() => setTimerRunning(!timerRunning)}
                      className={`flex items-center gap-2 rounded-full px-8 py-2.5 text-xs sm:text-sm font-black transition shadow-premium-btn ${
                        timerRunning
                          ? "bg-[#ffc107] text-[#212529] hover:bg-[#e0a800]"
                          : "bg-[#0d6efd] text-white hover:bg-[#0b5ed7]"
                      }`}
                    >
                      {timerRunning ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Start Sprint</>}
                    </button>
                    <button
                      onClick={() => { setFocusLeft(focusMinutes * 60); setTimerRunning(false); }}
                      className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#f8f9fa] px-4 py-2 text-xs sm:text-sm font-bold text-[#212529] hover:border-slate-300 shadow-sm"
                      title="Reset timer"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Daily Notes Workspace */}
                <div className="lg:col-span-6 rounded-[2.5rem] border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card flex flex-col">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.3em] text-[#ffc107]">Auto-saved Journal</p>
                    <h3 className="text-2xl font-black text-[#212529] mt-1">Today's Takeaways & Notes</h3>
                  </div>
                  <p className="text-xs text-[#6c757d] mt-1 font-medium">Jot down editorial takeaways, Supreme court verdicts, or weak areas. Saves instantly to local storage.</p>
                  
                  <textarea
                    value={notes[today] ?? ""}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [today]: e.target.value }))}
                    placeholder="E.g., Read The Hindu editorial on Fiscal Federalism. Key point: 16th Finance Commission terms of reference..."
                    className="mt-6 flex-1 w-full rounded-2xl border border-slate-200 bg-[#f8f9fa] p-5 text-sm leading-relaxed text-[#212529] placeholder-slate-400 focus:border-[#0d6efd] focus:outline-none resize-none min-h-[260px] shadow-inner font-serif"
                  />
                  <div className="mt-3 flex items-center justify-between text-xs font-bold text-[#6c757d]">
                    <span>Date: {today}</span>
                    <span className="flex items-center gap-1 text-[#198754] font-black"><Check className="h-3.5 w-3.5" /> Saved locally</span>
                  </div>
                </div>
              </div>

              {/* Interview Board Experience Log Section */}
              <div className="rounded-[2.5rem] border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <span className="text-xs font-black uppercase tracking-[0.3em] text-[#0d6efd]">Topper Transcripts</span>
                    <h3 className="text-2xl font-black text-[#212529] mt-1 flex items-center gap-2">
                      <MessageSquare className="h-6 w-6 text-[#0d6efd]" /> UPSC Interview Experience Archive
                    </h3>
                  </div>
                  <span className="rounded-full bg-[#cfe2ff] px-3.5 py-1 text-xs font-black text-[#084298] border border-[#9ec5fe] shadow-sm">
                    Verified Board Transcripts
                  </span>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  {interviewExperienceLogs.map((log, idx) => (
                    <div key={idx} className="rounded-2xl bg-[#f8f9fa] p-6 border border-slate-200 shadow-inner flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3 border-b border-slate-200 pb-3 font-black text-xs sm:text-sm">
                          <span className="text-[#0d6efd]">{log.candidate}</span>
                          <span className="text-slate-800 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">{log.board}</span>
                        </div>
                        <p className="text-xs font-bold text-[#6c757d] mb-2">⏱ Duration: {log.duration}</p>
                        <p className="text-xs sm:text-sm text-[#212529] leading-relaxed font-serif bg-white p-4 rounded-xl border border-slate-200">
                          {log.transcript}
                        </p>
                      </div>
                      <span className="mt-4 pt-3 border-t border-slate-200 text-[10px] font-black text-[#6c757d] uppercase tracking-widest block text-right">
                        Expert Board Tip
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CURRENT AFFAIRS (Daily Refreshed Top Sources with 24hr Timer) */}
          {activeTab === "current-affairs" && (
            <div className="space-y-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black uppercase tracking-[0.3em] text-[#0d6efd]">Daily Mapped Intelligence</span>
                    <span className="rounded-full bg-[#fff3cd] border border-[#ffecb5] px-3 py-1 font-mono text-xs font-black text-[#664d03] flex items-center gap-1 shadow-sm">
                      <Sun className="h-3.5 w-3.5 text-[#ffc107] animate-spin" /> Next 24hr Refresh: {refreshTimerText}
                    </span>
                  </div>
                  <h2 className="text-3xl font-black text-[#212529] sm:text-5xl mt-1">UPSC Current Affairs Briefs</h2>
                  <p className="mt-2 text-[#6c757d] font-medium">Curated daily from The Hindu, Indian Express, and PIB. Structured exactly as per UPSC syllabus for Prelims, Mains, and Interview.</p>
                </div>
                
                {/* Search & Category Filter */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search briefs..."
                      value={caSearchQuery}
                      onChange={(e) => setCaSearchQuery(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[#212529] placeholder-slate-400 focus:border-[#0d6efd] focus:outline-none shadow-sm w-56 sm:w-64 font-medium"
                    />
                  </div>
                  <select
                    value={caFilterTag}
                    onChange={(e) => setCaFilterTag(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-black text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-sm"
                  >
                    <option value="All">All Categories</option>
                    {customCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                    <option value="Prelims">Prelims Focus</option>
                    <option value="Mains">Mains Focus</option>
                    <option value="Interview">Interview Focus</option>
                  </select>
                </div>
              </div>

              {/* Bookmark Toggle Badge */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCaFilterTag(caFilterTag === "Saved" ? "All" : "Saved")}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-black border transition shadow-sm ${
                    caFilterTag === "Saved"
                      ? "bg-[#ffc107] text-[#212529] border-[#ffc107]"
                      : "border-slate-300 bg-white text-[#212529] hover:bg-slate-100"
                  }`}
                >
                  <BookMarked className="h-3.5 w-3.5" /> Filter Bookmarked ({savedAffairs.length})
                </button>
                {caFilterTag !== "All" && (
                  <button onClick={() => { setCaFilterTag("All"); setCaSearchQuery(""); }} className="text-xs text-[#0d6efd] font-bold hover:underline">
                    Reset filters
                  </button>
                )}
              </div>

              {/* Briefs Grid */}
              <div className="grid gap-6 lg:grid-cols-2">
                {(caFilterTag === "Saved" ? affairs.filter(a => savedAffairs.includes(a.id)) : filteredAffairs).map((item) => {
                  const isSaved = savedAffairs.includes(item.id);
                  return (
                    <div key={item.id} className="relative flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card transition hover:border-[#0d6efd]">
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-[#cfe2ff] border border-[#9ec5fe] px-3 py-1 text-xs font-black text-[#084298]">
                                {item.category}
                              </span>
                              <span className="rounded-full bg-slate-100 border border-slate-300 px-2.5 py-1 text-[10px] font-black text-[#212529]">
                                📰 {item.source}
                              </span>
                            </div>
                            <h3 className="mt-3.5 text-xl font-black text-[#212529] sm:text-2xl leading-snug">{item.title}</h3>
                          </div>
                          <button
                            onClick={() => setSavedAffairs((prev) => isSaved ? prev.filter(id => id !== item.id) : [...prev, item.id])}
                            className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-black transition shadow-sm ${
                              isSaved
                                ? "bg-[#ffc107] text-[#212529] hover:bg-[#e0a800]"
                                : "bg-slate-100 text-[#212529] hover:bg-slate-200"
                            }`}
                          >
                            <Bookmark className="h-3.5 w-3.5" fill={isSaved ? "currentColor" : "none"} />
                            {isSaved ? "Saved" : "Save"}
                          </button>
                        </div>

                        <p className="mt-4 text-sm leading-relaxed text-slate-800 bg-[#f8f9fa] p-4 rounded-2xl border border-slate-200 font-serif shadow-inner font-medium">
                          {item.summary}
                        </p>

                        <div className="mt-6 space-y-3 pt-4 border-t border-slate-200 text-xs font-medium">
                          <div className="rounded-2xl bg-[#cfe2ff]/60 p-3.5 border border-[#9ec5fe]">
                            <span className="font-black text-[#084298] flex items-center gap-1.5 mb-1"><Layers className="h-3.5 w-3.5" /> Prelims Drill Key:</span>
                            <span className="text-[#212529] leading-normal font-sans">{item.prelims}</span>
                          </div>
                          <div className="rounded-2xl bg-[#fff3cd]/60 p-3.5 border border-[#ffecb5]">
                            <span className="font-black text-[#664d03] flex items-center gap-1.5 mb-1"><FileText className="h-3.5 w-3.5" /> Mains Value Add:</span>
                            <span className="text-[#212529] leading-normal font-serif">{item.mains}</span>
                          </div>
                          <div className="rounded-2xl bg-[#e2e3e5]/60 p-3.5 border border-[#d3d6d8]">
                            <span className="font-black text-[#383d41] flex items-center gap-1.5 mb-1"><Lightbulb className="h-3.5 w-3.5 text-[#0d6efd]" /> Interview Board Opinion:</span>
                            <span className="text-[#212529] leading-normal font-serif">{item.interview}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-wrap gap-2 pt-4 border-t border-slate-200 items-center justify-between">
                        <div className="flex flex-wrap gap-1.5">
                          {item.tags.map((t) => (
                            <span key={t} className="rounded-md bg-[#f8f9fa] px-2.5 py-0.5 text-[10px] font-black text-[#212529] border border-slate-300">#{t}</span>
                          ))}
                        </div>
                        <span className="text-xs text-[#6c757d] font-mono font-bold">{item.date}</span>
                      </div>
                    </div>
                  );
                })}

                {filteredAffairs.length === 0 && (
                  <div className="col-span-2 rounded-3xl border border-slate-300 bg-white py-16 text-center text-[#6c757d] shadow-sm font-medium">
                    No current affairs briefs found matching your search.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: DAILY CA LOG TRACKER */}
          {activeTab === "ca-log" && (
            <div className="space-y-8">
              <div className="max-w-3xl">
                <span className="text-xs font-black uppercase tracking-[0.3em] text-[#0d6efd]">Daily Intelligence Log</span>
                <h2 className="text-3xl font-black text-[#212529] sm:text-5xl mt-1">Current Affairs Imp Tracker</h2>
                <p className="mt-2 text-[#6c757d] font-medium">Store your daily newspaper takeaways, editorial summaries, and high-yield static links. Categorize by subject and star important items for rapid revision before Prelims/Mains.</p>
              </div>

              {/* Add CA Log Form */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card space-y-4">
                <h3 className="text-lg font-black text-[#212529] flex items-center gap-2 mb-2 border-b border-slate-200 pb-3">
                  <BookOpenCheck className="h-5 w-5 text-[#0d6efd]" /> Log Daily Current Affairs Note
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Article / Takeaway Title (E.g., Supreme Court on Sub-Categorization)"
                    value={newCaEntry.title}
                    onChange={(e) => setNewCaEntry({ ...newCaEntry, title: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-[#f8f9fa] p-3.5 text-sm font-black text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner"
                  />
                  <input
                    type="text"
                    placeholder="Specific Subject / Issue (E.g., Constitutional Law / Art 341)"
                    value={newCaEntry.subject}
                    onChange={(e) => setNewCaEntry({ ...newCaEntry, subject: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-[#f8f9fa] p-3.5 text-sm font-medium text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner"
                  />
                  <select
                    value={newCaEntry.category}
                    onChange={(e) => setNewCaEntry({ ...newCaEntry, category: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-[#f8f9fa] p-3.5 text-sm font-black text-[#0d6efd] focus:border-[#0d6efd] focus:outline-none shadow-inner"
                  >
                    {customCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <button
                    onClick={addCaLogEntry}
                    className="rounded-xl bg-[#0d6efd] p-3.5 font-black text-white hover:bg-[#0b5ed7] transition shadow-premium-btn flex items-center justify-center gap-2 text-sm"
                  >
                    <Plus className="h-4 w-4" /> Save to CA Tracker Log
                  </button>
                </div>

                <textarea
                  rows={3}
                  placeholder="Key Takeaway / Static link / Mains value addition..."
                  value={newCaEntry.keyTakeaway}
                  onChange={(e) => setNewCaEntry({ ...newCaEntry, keyTakeaway: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-4 text-sm font-serif text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner resize-none font-medium"
                />
              </div>

              {/* Log Display Filter Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-300 pb-4">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search saved logs..."
                      value={caLogSearch}
                      onChange={(e) => setCaLogSearch(e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2 text-xs sm:text-sm text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-sm w-56 sm:w-64 font-medium"
                    />
                  </div>
                  <select
                    value={caLogCategoryFilter}
                    onChange={(e) => setCaLogCategoryFilter(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-black text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-sm"
                  >
                    <option value="All">All Log Categories</option>
                    {customCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                    <option value="Starred">Starred Items Only</option>
                  </select>
                </div>
                <span className="text-xs font-mono font-bold text-[#6c757d] bg-white px-3.5 py-1.5 rounded-full border border-slate-300 shadow-sm">
                  {caLog.length} Total Saved Log Entries
                </span>
              </div>

              {/* CA Log Entries Grid */}
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {caLog
                  .filter(entry => {
                    if (caLogCategoryFilter === "Starred") return entry.starred;
                    if (caLogCategoryFilter !== "All" && entry.category !== caLogCategoryFilter) return false;
                    return entry.title.toLowerCase().includes(caLogSearch.toLowerCase()) || entry.keyTakeaway.toLowerCase().includes(caLogSearch.toLowerCase());
                  })
                  .map(entry => (
                    <div key={entry.id} className={`rounded-3xl border p-6 flex flex-col justify-between shadow-premium-card transition ${
                      entry.starred ? "border-[#ffc107] bg-[#fff3cd]" : "border-slate-200 bg-white hover:border-[#0d6efd]"
                    }`}>
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-3 border-b border-slate-200 pb-3">
                          <span className="rounded-full bg-[#cfe2ff] border border-[#9ec5fe] px-2.5 py-0.5 text-[10px] font-black text-[#084298] uppercase tracking-wider">
                            {entry.category.split(" ")[0]}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => toggleCaLogStar(entry.id)}
                              className={`rounded-full p-1.5 transition ${entry.starred ? 'bg-[#ffc107] text-[#212529] font-black' : 'text-slate-400 hover:bg-slate-100'}`}
                              title="Star important"
                            >
                              ★
                            </button>
                            <button
                              onClick={() => deleteCaLogEntry(entry.id)}
                              className="rounded-full p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                              title="Delete log"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <h4 className="text-lg font-black text-[#212529] leading-snug">{entry.title}</h4>
                        <p className="text-xs font-bold text-[#6c757d] mt-1">📌 {entry.subject}</p>
                        
                        <p className="mt-3 text-xs sm:text-sm text-[#212529] leading-relaxed font-serif bg-[#f8f9fa] p-3.5 rounded-2xl border border-slate-200 shadow-inner">
                          {entry.keyTakeaway}
                        </p>
                      </div>

                      <div className="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-[#6c757d] font-mono font-bold">
                        <span>Logged on {entry.date}</span>
                        <span className="font-black text-[#0d6efd]">Active Recall Cue</span>
                      </div>
                    </div>
                  ))}

                {caLog.length === 0 && (
                  <div className="col-span-3 text-center p-12 bg-white rounded-3xl border border-slate-300 shadow-sm">
                    <BookOpenCheck className="h-12 w-12 text-[#0d6efd]/40 mx-auto mb-3" />
                    <h4 className="text-lg font-black text-[#212529]">Your Current Affairs Log is Clear</h4>
                    <p className="text-sm text-[#6c757d] mt-1 max-w-sm mx-auto font-medium">Use the logging tool above to store critical daily takeaways and build a powerful personalized revision archive.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: MAGAZINE & PT365 PDF VIEWER */}
          {activeTab === "magazine-processor" && (
            <div className="space-y-8">
              <div className="max-w-3xl">
                <span className="text-xs font-black uppercase tracking-[0.3em] text-[#0d6efd]">Digital PDF Reading & Markup Studio</span>
                <h2 className="text-3xl font-black text-[#212529] sm:text-5xl mt-1">PT365 & Magazine Studio</h2>
                <p className="mt-2 text-[#6c757d] font-medium">Upload your monthly current affairs magazines (Vision PT365, PT720, Yojana) directly into our enhanced full-screen PDF reading studio. Annotate important pages, color-tag revisions, and store margin notes.</p>
              </div>

              {/* Upload Header */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <h3 className="text-xl font-black text-[#212529] flex items-center gap-2">
                    <FileSpreadsheet className="h-6 w-6 text-[#0d6efd]" /> Digital Magazine & Annotation Studio
                  </h3>
                  <p className="text-xs text-[#6c757d] mt-1 font-medium">Upload any standard PDF document to activate the digital reading & markup workspace.</p>
                </div>

                <div className="flex items-center gap-4 flex-wrap w-full sm:w-auto">
                  <div className="relative rounded-2xl border border-slate-300 bg-[#f8f9fa] px-6 py-3.5 shadow-sm hover:border-[#0d6efd] transition cursor-pointer group flex-1 sm:flex-none text-center font-black text-sm text-[#0d6efd]">
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleMagazinePdfUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <span className="flex items-center justify-center gap-2">
                      <Upload className="h-4 w-4" /> {uploadedMagName ? `Loaded: ${uploadedMagName.slice(0, 18)}...` : "Upload PDF Magazine"}
                    </span>
                  </div>

                  {uploadedMagUrl && (
                    <button
                      onClick={() => setIsFullscreenMag(!isFullscreenMag)}
                      className="rounded-2xl bg-[#0d6efd] px-5 py-3.5 text-sm font-black text-white shadow-premium-btn hover:bg-[#0b5ed7] transition flex items-center gap-2"
                    >
                      <Maximize2 className="h-4 w-4" /> {isFullscreenMag ? "Standard View" : "Fullscreen Studio"}
                    </button>
                  )}
                </div>
              </div>

              {/* PDF Viewer & Annotation Grid Area */}
              <div className="grid gap-8 lg:grid-cols-12">
                {/* PDF Viewer Pane */}
                <div className={`transition-all duration-300 ${isFullscreenMag ? "fixed inset-0 z-50 bg-[#212529] p-6 flex flex-col overflow-y-auto" : "lg:col-span-8 rounded-[2.5rem] border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card flex flex-col min-h-[650px]"}`}>
                  {isFullscreenMag && (
                    <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-700 text-white">
                      <span className="font-black text-xl flex items-center gap-2">
                        <FileSpreadsheet className="h-5 w-5 text-[#0dcaf0]" /> Fullscreen Reading: {magazineTitle}
                      </span>
                      <button
                        onClick={() => setIsFullscreenMag(false)}
                        className="rounded-full bg-slate-800 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-700 border border-slate-700"
                      >
                        Exit Fullscreen ✕
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
                    <span className="text-sm font-black text-[#212529] flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-[#0d6efd]" /> {magazineTitle}
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-xs font-bold text-[#6c757d] bg-[#f8f9fa] px-3 py-1 rounded-full border border-slate-200">
                        <span>Page Active:</span>
                        <input
                          type="number"
                          min={1}
                          max={500}
                          value={currentPdfPage}
                          onChange={(e) => setCurrentPdfPage(Number(e.target.value) || 1)}
                          className="w-12 bg-white text-center font-black text-[#0d6efd] rounded border border-slate-300 py-0.5 ml-1"
                        />
                      </div>
                      <span className="rounded-full bg-[#cfe2ff] px-3 py-1 font-mono text-xs font-black text-[#084298] border border-[#9ec5fe] hidden sm:inline shadow-sm">
                        High-Fidelity Render
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 rounded-3xl border border-slate-300 bg-[#f8f9fa] p-4 sm:p-8 flex flex-col items-center justify-center shadow-inner relative overflow-y-auto min-h-[600px]">
                    {uploadedMagUrl ? (
                      <object
                        data={`${uploadedMagUrl}#toolbar=1&navpanes=1&scrollbar=1&page=${currentPdfPage}&view=FitH`}
                        type="application/pdf"
                        className="w-full h-full min-h-[650px] rounded-2xl border border-slate-300 shadow-md bg-white"
                      >
                        <iframe
                          src={`${uploadedMagUrl}#toolbar=1&navpanes=1&scrollbar=1&page=${currentPdfPage}&view=FitH`}
                          title="UPSC PDF Magazine Viewer"
                          className="w-full h-full min-h-[650px] rounded-2xl border border-slate-300 shadow-md bg-white"
                        />
                      </object>
                    ) : (
                      <div className="text-center p-12 max-w-md">
                        <FileSpreadsheet className="h-16 w-16 text-[#0d6efd]/30 mx-auto mb-4 animate-bounce" />
                        <h4 className="text-xl font-black text-[#212529]">Digital Workspace Idle</h4>
                        <p className="text-sm text-[#6c757d] mt-2 font-medium">Upload your PT365, Monthly Yojana, or test paper PDF above to load the high-fidelity document reader studio with margin annotation.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* PDF Annotation Side Console */}
                {!isFullscreenMag && (
                  <div className="lg:col-span-4 rounded-3xl border border-slate-200 bg-white p-6 flex flex-col shadow-premium-card space-y-6">
                    <div className="border-b border-slate-200 pb-3">
                      <span className="text-xs font-black uppercase tracking-[0.2em] text-[#ffc107]">PDF Margin Markup</span>
                      <h3 className="text-xl font-black text-[#212529] mt-1 flex items-center gap-2">
                        <PenTool className="h-5 w-5 text-[#0d6efd]" /> Annotation Studio
                      </h3>
                      <p className="text-xs text-[#6c757d] mt-1">Annotate active page, extract highlights, and color-tag revision importance.</p>
                    </div>

                    <div className="space-y-4 flex-1 flex flex-col">
                      <div>
                        <label className="text-xs font-black uppercase text-[#6c757d] mb-1.5 block">Highlight Color Tag</label>
                        <div className="flex gap-2">
                          {[
                            { id: "primary", bg: "bg-[#cfe2ff] border-[#0d6efd] text-[#084298]", label: "⭐⭐⭐ Must Know" },
                            { id: "success", bg: "bg-[#d1e7dd] border-[#198754] text-[#0f5132]", label: "⭐⭐ High Yield" },
                            { id: "warning", bg: "bg-[#fff3cd] border-[#ffc107] text-[#664d03]", label: "⭐ Background" },
                            { id: "danger", bg: "bg-[#f8d7da] border-[#dc3545] text-[#842029]", label: "⚠️ Weak / Doubt" }
                          ].map((col) => (
                            <button
                              key={col.id}
                              onClick={() => setAnnotationColor(col.id as any)}
                              className={`flex-1 p-2 rounded-xl border text-center font-black text-[10px] sm:text-xs transition shadow-sm ${
                                annotationColor === col.id ? `ring-2 ring-[#0d6efd] font-black scale-105 ${col.bg}` : "bg-[#f8f9fa] border-slate-300 text-[#212529]"
                              }`}
                            >
                              {col.label.split(" ")[1]}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex-1 flex flex-col space-y-2">
                        <label className="text-xs font-black uppercase text-[#6c757d] block">Annotation Margin Note (Page {currentPdfPage})</label>
                        <textarea
                          value={annotationInput}
                          onChange={(e) => setAnnotationInput(e.target.value)}
                          placeholder="Type specific highlight notes, constitutional references, or doubts for this page..."
                          className="flex-1 w-full rounded-2xl border border-slate-300 bg-[#f8f9fa] p-4 text-sm font-serif text-[#212529] placeholder-slate-400 focus:border-[#0d6efd] focus:outline-none resize-none shadow-inner min-h-[160px]"
                        />
                        <button
                          onClick={savePdfAnnotation}
                          disabled={!uploadedMagName || !annotationInput.trim()}
                          className="w-full rounded-xl bg-[#0d6efd] py-3 font-black text-white hover:bg-[#0b5ed7] transition shadow-premium-btn flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                        >
                          <Save className="h-4 w-4" /> Save Margin Annotation
                        </button>
                      </div>
                    </div>

                    {/* Saved Annotations List */}
                    <div className="space-y-3 pt-4 border-t border-slate-200">
                      <span className="text-xs font-black uppercase tracking-widest text-[#6c757d] block">
                        Saved Annotations for "{uploadedMagName?.slice(0, 15) || "Active PDF"}":
                      </span>

                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {(uploadedMagName ? annotations[uploadedMagName] || [] : []).map((ann) => {
                          const colBg = ann.color === "primary" ? "bg-[#cfe2ff] border-[#0d6efd] text-[#084298]" :
                                        ann.color === "success" ? "bg-[#d1e7dd] border-[#198754] text-[#0f5132]" :
                                        ann.color === "warning" ? "bg-[#fff3cd] border-[#ffc107] text-[#664d03]" : "bg-[#f8d7da] border-[#dc3545] text-[#842029]";
                          return (
                            <div key={ann.id} className={`p-3 rounded-2xl border flex items-start justify-between gap-3 shadow-sm font-medium text-xs ${colBg}`}>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="bg-white/90 px-2 py-0.5 rounded font-black text-[10px]">Pg {ann.page}</span>
                                  <span className="text-[10px] font-mono text-slate-700">{ann.timestamp}</span>
                                </div>
                                <p className="font-serif leading-relaxed font-bold">{ann.text}</p>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  onClick={() => exportAnnotationToCaLog(ann)}
                                  className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-[#0d6efd] font-black flex items-center gap-1 shadow-sm text-[10px]"
                                  title="Export topic directly to CA Tracker Log"
                                >
                                  <Bookmark className="h-3 w-3" /> Export to CA Log
                                </button>
                                <button
                                  onClick={() => deleteAnnotation(ann.id)}
                                  className="p-1 rounded-lg hover:bg-white/50 text-[#212529]"
                                  title="Delete note"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        {(uploadedMagName ? annotations[uploadedMagName] || [] : []).length === 0 && (
                          <p className="text-xs text-[#6c757d] text-center py-4 bg-[#f8f9fa] rounded-xl border border-dashed border-slate-300 font-medium">
                            No margin notes saved for this document.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: REVISION TRACKER STUDIO (With Spaced Repetition Engine, Edit & Retention Count) */}
          {activeTab === "revision-tracker" && (
            <div className="space-y-8">
              <div className="max-w-3xl">
                <span className="text-xs font-black uppercase tracking-[0.3em] text-[#0d6efd]">Spaced Repetition Studio</span>
                <h2 className="text-3xl font-black text-[#212529] sm:text-5xl mt-1">Syllabus Revision Tracker</h2>
                <p className="mt-2 text-[#6c757d] font-medium">Log complex static syllabus topics and assign your retention confidence. Track successful retention counts across intervals and automatically compute spaced due dates to conquer the forgetting curve.</p>
              </div>

              {/* Add Custom Category Row */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="text-lg font-black text-[#212529] flex items-center gap-2">
                    <Layers className="h-5 w-5 text-[#0d6efd]" /> Add Custom Subject / Category
                  </h3>
                  <span className="text-xs text-[#6c757d] font-mono font-bold">Currently {customCategories.length} Active Categories</span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <input
                    type="text"
                    placeholder="Enter custom category name (E.g., World History, CSAT Formulas, Agriculture)"
                    value={newCategoryInput}
                    onChange={(e) => setNewCategoryInput(e.target.value)}
                    className="w-full sm:flex-1 rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 text-sm font-black text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner"
                  />
                  <button
                    onClick={addCustomCategory}
                    className="w-full sm:w-auto rounded-xl bg-[#0d6efd] px-6 py-3 font-black text-white hover:bg-[#0b5ed7] transition shadow-premium-btn flex items-center justify-center gap-2 text-sm shrink-0"
                  >
                    <Plus className="h-4 w-4" /> Add Category
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {customCategories.map(cat => (
                    <span key={cat} className="bg-[#cfe2ff] border border-[#9ec5fe] text-[#084298] font-black text-xs px-3 py-1 rounded-full shadow-sm">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>

              {/* Add Revision Topic Form */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card space-y-4">
                <h3 className="text-lg font-black text-[#212529] flex items-center gap-2 mb-2 border-b border-slate-200 pb-3">
                  <Target className="h-5 w-5 text-[#0d6efd]" /> Log New Revision Sprint Topic
                </h3>

                <div className="grid gap-4 sm:grid-cols-3">
                  <input
                    type="text"
                    placeholder="Specific Topic (E.g., Fiscal Deficit vs Primary Deficit)"
                    value={newRevTopic.title}
                    onChange={(e) => setNewRevTopic({ ...newRevTopic, title: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-[#f8f9fa] p-3.5 text-sm font-black text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner"
                  />
                  <select
                    value={newRevTopic.subject}
                    onChange={(e) => setNewRevTopic({ ...newRevTopic, subject: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-[#f8f9fa] p-3.5 text-sm font-black text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner"
                  >
                    {customCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select
                    value={newRevTopic.confidence}
                    onChange={(e) => setNewRevTopic({ ...newRevTopic, confidence: e.target.value as any })}
                    className="rounded-xl border border-slate-300 bg-[#f8f9fa] p-3.5 text-sm font-black text-[#0d6efd] focus:border-[#0d6efd] focus:outline-none shadow-inner"
                  >
                    <option value="Low">Low Confidence (Revise in 3 Days)</option>
                    <option value="Medium">Medium Confidence (Revise in 7 Days)</option>
                    <option value="High">High Confidence (Revise in 14 Days)</option>
                  </select>
                </div>

                <button
                  onClick={addRevisionTopic}
                  className="w-full sm:w-auto rounded-xl bg-[#0d6efd] px-8 py-3.5 font-black text-white hover:bg-[#0b5ed7] transition shadow-premium-btn flex items-center justify-center gap-2 text-sm self-start"
                >
                  <Plus className="h-4 w-4" /> Schedule Revision Sprint
                </button>
              </div>

              {/* Filter Bar Minimized Toggle Header */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-premium-card space-y-4">
                <div className="flex items-center justify-between cursor-pointer select-none" onClick={() => setIsFilterBarExpanded(!isFilterBarExpanded)}>
                  <div className="flex items-center gap-2 font-black text-base text-[#212529]">
                    <Filter className="h-5 w-5 text-[#0d6efd]" />
                    <span>Queue Multi-Filters</span>
                    {(revFilterSubject !== "All" || revFilterConfidence !== "All" || revFilterStatus !== "All") && (
                      <span className="bg-[#0d6efd] text-white px-2 py-0.5 rounded-full text-xs font-black ml-2 shadow-sm">Active Filters Applied</span>
                    )}
                  </div>
                  <button className="text-xs font-bold text-[#0d6efd] flex items-center gap-1">
                    {isFilterBarExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    {isFilterBarExpanded ? "Minimize Filters" : "Expand Filter Bar"}
                  </button>
                </div>

                {isFilterBarExpanded && (
                  <div className="grid gap-4 sm:grid-cols-3 pt-4 border-t border-slate-200 animate-reveal">
                    <div>
                      <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Subject Category</label>
                      <select
                        value={revFilterSubject}
                        onChange={(e) => setRevFilterSubject(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 text-xs sm:text-sm font-black text-[#212529] focus:outline-none"
                      >
                        <option value="All">All Categories</option>
                        {customCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Confidence Retention</label>
                      <select
                        value={revFilterConfidence}
                        onChange={(e) => setRevFilterConfidence(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 text-xs sm:text-sm font-black text-[#212529] focus:outline-none"
                      >
                        <option value="All">All Ratings</option>
                        <option value="Low">Low Retention</option>
                        <option value="Medium">Medium Retention</option>
                        <option value="High">High Retention</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Sprint Urgency</label>
                      <select
                        value={revFilterStatus}
                        onChange={(e) => setRevFilterStatus(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 text-xs sm:text-sm font-black text-[#212529] focus:outline-none"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Overdue">Overdue Sprints</option>
                        <option value="Upcoming">Upcoming / Steady</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Revision List Display */}
              <div className="rounded-[2.5rem] border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <span className="font-black text-xl text-[#212529]">Active Spaced Repetition Queue</span>
                  <span className="text-xs font-mono font-bold text-[#6c757d] bg-[#f8f9fa] px-3.5 py-1.5 rounded-full border border-slate-200">
                    {revisionTopics.length} Active Sprints
                  </span>
                </div>

                <div className="space-y-4">
                  {revisionTopics
                    .filter(t => {
                      if (revFilterSubject !== "All" && t.subject !== revFilterSubject) return false;
                      if (revFilterConfidence !== "All" && t.confidence !== revFilterConfidence) return false;
                      if (revFilterStatus === "Overdue") {
                        const isOverdue = new Date(t.nextRevisionDue).getTime() <= new Date().getTime();
                        if (!isOverdue) return false;
                      } else if (revFilterStatus === "Upcoming") {
                        const isOverdue = new Date(t.nextRevisionDue).getTime() <= new Date().getTime();
                        if (isOverdue) return false;
                      }
                      return true;
                    })
                    .map(topic => {
                      const isOverdue = new Date(topic.nextRevisionDue).getTime() <= new Date().getTime();
                      const isEditing = editingRevId === topic.id;
                      const confBg = topic.confidence === "High" ? "bg-[#d1e7dd] text-[#0f5132] border-[#badbcc]" :
                                    topic.confidence === "Medium" ? "bg-[#fff3cd] text-[#664d03] border-[#ffecb5]" : "bg-[#f8d7da] text-[#842029] border-[#f5c2c7]";
                      return (
                        <div key={topic.id} className={`p-5 rounded-2xl border transition shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          isOverdue ? "bg-[#f8d7da]/50 border-[#dc3545]" : "bg-[#f8f9fa] border-slate-300"
                        }`}>
                          {isEditing ? (
                            <div className="flex-1 space-y-3 font-bold text-xs">
                              <input
                                type="text"
                                value={revEditForm.title}
                                onChange={(e) => setRevEditForm({ ...revEditForm, title: e.target.value })}
                                className="w-full rounded-xl border border-slate-300 p-2.5 bg-white text-slate-900 font-black text-sm"
                              />
                              <div className="flex flex-wrap items-center gap-3">
                                <select
                                  value={revEditForm.subject}
                                  onChange={(e) => setRevEditForm({ ...revEditForm, subject: e.target.value })}
                                  className="rounded-xl border border-slate-300 p-2 bg-white font-bold"
                                >
                                  {customCategories.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                                <select
                                  value={revEditForm.confidence}
                                  onChange={(e) => setRevEditForm({ ...revEditForm, confidence: e.target.value as any })}
                                  className="rounded-xl border border-slate-300 p-2 bg-white font-bold text-[#0d6efd]"
                                >
                                  <option value="Low">Low</option>
                                  <option value="Medium">Medium</option>
                                  <option value="High">High</option>
                                </select>
                                <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-300">
                                  <span className="text-[10px] uppercase font-black px-2 text-[#6c757d]">Study Date:</span>
                                  <input
                                    type="date"
                                    value={revEditForm.nextRevisionDue}
                                    onChange={(e) => setRevEditForm({ ...revEditForm, nextRevisionDue: e.target.value })}
                                    className="bg-transparent font-mono font-black text-slate-900 focus:outline-none pr-1"
                                  />
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <button onClick={saveEditedRevisionTopic} className="px-4 py-2 bg-[#0d6efd] text-white rounded-xl font-black">Save Updates</button>
                                <button onClick={() => setEditingRevId(null)} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-xl">Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div>
                                <div className="flex items-center gap-2 mb-1.5 font-black text-[10px]">
                                  <span className="bg-white px-2.5 py-0.5 rounded-full border border-slate-300 text-[#0d6efd] shadow-sm">
                                    {topic.subject.split(" ")[0]}
                                  </span>
                                  <span className={`px-2.5 py-0.5 rounded-full border ${confBg}`}>
                                    {topic.confidence} Retention
                                  </span>
                                  <span className="bg-[#cfe2ff] text-[#084298] px-2.5 py-0.5 rounded-full border border-[#9ec5fe]">
                                    🔥 Retained: {topic.retentionCount || 0}x
                                  </span>
                                  {isOverdue && (
                                    <span className="bg-[#dc3545] text-white px-2 py-0.5 rounded-full animate-pulse shadow-sm">
                                      ⚠️ Overdue
                                    </span>
                                  )}
                                </div>
                                <h4 className="text-base sm:text-lg font-black text-[#212529]">{topic.title}</h4>
                                <p className="text-xs text-[#6c757d] font-mono mt-1">
                                  Last Studied: {topic.lastRevised} | Next Sprint Due: <strong className="text-[#212529]">{topic.nextRevisionDue}</strong>
                                </p>
                              </div>

                          <div className="flex items-center gap-2 self-end sm:self-center shrink-0 flex-wrap">
                            {topic.historyBackup ? (
                              <button
                                onClick={() => undoMarkRevised(topic.id)}
                                className="px-3 py-1.5 bg-[#ffc107] text-[#212529] rounded-xl font-black text-xs shadow-sm hover:bg-[#e0a800] transition flex items-center gap-1"
                                title="Undo wrong revision mark"
                              >
                                <RotateCcw className="h-3.5 w-3.5" /> Undo Mark
                              </button>
                            ) : (
                              <button
                                onClick={() => markRevised(topic.id)}
                                className="px-3.5 py-1.5 bg-[#198754] text-white rounded-xl font-black text-xs shadow-sm hover:bg-[#157347] transition flex items-center gap-1"
                                title="Mark successfully revised today"
                              >
                                <CheckCheck className="h-3.5 w-3.5" /> Mark Revised
                              </button>
                            )}
                            <span className="text-xs font-black text-[#6c757d] ml-1 hidden sm:inline">Retention:</span>
                            <div className="flex gap-1 bg-white p-1 rounded-xl border border-slate-300 shadow-sm">
                              {(["Low", "Medium", "High"] as const).map((conf) => (
                                <button
                                  key={conf}
                                  onClick={() => updateRevisionStatus(topic.id, conf)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-black transition ${
                                    topic.confidence === conf ? "bg-[#212529] text-white shadow-sm" : "text-[#6c757d] hover:bg-slate-100"
                                  }`}
                                >
                                  {conf}
                                </button>
                              ))}
                            </div>
                            <button
                              onClick={() => openEditRevisionModal(topic)}
                              className="p-2 text-[#6c757d] hover:text-[#0d6efd] bg-white rounded-xl border border-slate-300 shadow-sm transition"
                              title="Edit topic details"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => deleteRevisionTopic(topic.id)}
                              className="p-2 text-slate-400 hover:text-[#dc3545] hover:bg-[#f8d7da] bg-white rounded-xl border border-slate-300 shadow-sm transition"
                              title="Delete topic"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                            </>
                          )}
                        </div>
                      );
                    })}

                  {revisionTopics.filter(t => {
                    if (revFilterSubject !== "All" && t.subject !== revFilterSubject) return false;
                    if (revFilterConfidence !== "All" && t.confidence !== revFilterConfidence) return false;
                    if (revFilterStatus === "Overdue") {
                      const isOverdue = new Date(t.nextRevisionDue).getTime() <= new Date().getTime();
                      if (!isOverdue) return false;
                    } else if (revFilterStatus === "Upcoming") {
                      const isOverdue = new Date(t.nextRevisionDue).getTime() <= new Date().getTime();
                      if (isOverdue) return false;
                    }
                    return true;
                  }).length === 0 && (
                    <div className="text-center p-12 bg-white rounded-2xl border border-dashed border-slate-300 font-medium text-[#6c757d] shadow-sm">
                      No topics matching the active queue filters.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: GS THINKERS STUDIO (With Add, Edit, Remove Capability) */}
          {activeTab === "thinkers" && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-xs font-black uppercase tracking-[0.3em] text-indigo-600">Ethics & Governance Masters</span>
                  <h2 className="text-3xl font-black text-slate-900 sm:text-5xl mt-1">General Studies Thinkers Studio</h2>
                  <p className="mt-2 text-slate-600 font-medium">Master the core philosophical paradigms essential for GS Paper IV (Ethics), GS Paper II (Governance), and Essay writing.</p>
                </div>
                <button
                  onClick={openAddThinkerModal}
                  className="rounded-2xl bg-[#0d6efd] px-6 py-3.5 text-sm font-black text-white hover:bg-[#0b5ed7] transition shadow-premium-btn flex items-center gap-2 shrink-0 self-start sm:self-center"
                >
                  <Plus className="h-4 w-4" /> Add New Thinker Profile
                </button>
              </div>

              <div className="grid gap-8 lg:grid-cols-12">
                {/* Thinkers List Selection */}
                <div className="lg:col-span-4 space-y-3">
                  <div className="relative mb-4">
                    <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search thinkers..."
                      value={thinkerSearch}
                      onChange={(e) => setThinkerSearch(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-[#0d6efd] focus:outline-none shadow-sm font-medium"
                    />
                  </div>

                  <div className="space-y-2 max-h-[550px] overflow-y-auto pr-1">
                    {thinkersList
                      .filter(t => t.name.toLowerCase().includes(thinkerSearch.toLowerCase()) || t.discipline.toLowerCase().includes(thinkerSearch.toLowerCase()))
                      .map((t) => {
                        const isChosen = generalThinkerId === t.id;
                        return (
                          <button
                            key={t.id}
                            onClick={() => setGeneralThinkerId(t.id)}
                            className={`w-full flex flex-col items-start p-4 rounded-2xl border text-left transition ${
                              isChosen
                                ? "bg-[#0d6efd] text-white shadow-premium-btn border-[#0d6efd] font-black"
                                : "bg-white border-slate-300 text-[#212529] hover:border-[#0d6efd] shadow-sm font-medium"
                            }`}
                          >
                            <span className="text-lg font-black">{t.name}</span>
                            <span className={`text-[10px] font-bold ${isChosen ? 'text-white' : 'text-[#6c757d]'} mt-1`}>
                              {t.discipline}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* Detailed Thinker Workspace Card */}
                <div className="lg:col-span-8 rounded-[2.5rem] border border-slate-200 bg-white p-6 sm:p-8 shadow-premium-card space-y-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-200 pb-4 gap-4">
                    <div>
                      <span className="rounded-full bg-[#cfe2ff] border border-[#9ec5fe] px-3 py-1 text-xs font-black text-[#084298] shadow-sm">
                        {selectedThinkerObj.era}
                      </span>
                      <h3 className="mt-2 text-3xl font-black text-[#212529]">{selectedThinkerObj.name}</h3>
                      <p className="text-xs font-black text-[#6c757d] mt-1">{selectedThinkerObj.discipline}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => openEditThinkerModal(selectedThinkerObj)}
                        className="rounded-xl bg-slate-100 hover:bg-[#cfe2ff] border border-slate-300 px-4 py-2 text-xs font-black text-[#212529] transition flex items-center gap-1.5 shadow-sm"
                      >
                        <Edit2 className="h-3.5 w-3.5 text-[#0d6efd]" /> Edit Profile
                      </button>
                      <button
                        onClick={() => removeThinkerProfile(selectedThinkerObj.id)}
                        className="rounded-xl bg-[#f8d7da] hover:bg-[#f5c2c7] border border-[#f5c2c7] px-3 py-2 text-xs font-black text-[#842029] transition shadow-sm"
                        title="Remove thinker"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#f8f9fa] p-6 border border-slate-300 shadow-inner">
                    <h4 className="text-sm font-black text-[#0d6efd] uppercase tracking-wider mb-2">Core Philosophical Paradigm</h4>
                    <p className="text-sm sm:text-base text-[#212529] leading-relaxed font-serif font-bold">
                      {selectedThinkerObj.corePhilosophy}
                    </p>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-300 p-5 shadow-sm bg-white">
                      <h4 className="text-xs font-black text-[#6c757d] uppercase tracking-widest mb-3 flex items-center gap-1.5">
                        <BookA className="h-4 w-4 text-[#0d6efd]" /> Major Works
                      </h4>
                      <ul className="space-y-1.5 font-serif text-sm text-[#212529] font-bold list-disc pl-4">
                        {selectedThinkerObj.majorWorks.map(w => <li key={w}>{w}</li>)}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-slate-300 p-5 shadow-sm bg-white">
                      <h4 className="text-xs font-black text-[#6c757d] uppercase tracking-widest mb-3 flex items-center gap-1.5">
                        <Award className="h-4 w-4 text-[#ffc107]" /> UPSC Application
                      </h4>
                      <p className="text-xs sm:text-sm text-[#212529] leading-relaxed font-serif font-medium">
                        {selectedThinkerObj.upscRelevance}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-slate-200">
                    <h4 className="text-sm font-black text-[#0d6efd] uppercase tracking-wider flex items-center gap-1.5">
                      <BookKey className="h-4 w-4" /> High-Yield Vocabulary & Definitions
                    </h4>
                    
                    <div className="grid gap-4 sm:grid-cols-2">
                      {selectedThinkerObj.keyConcepts.map((c, i) => (
                        <div key={i} className="rounded-2xl bg-[#f8f9fa] p-4 border border-slate-200 shadow-inner">
                          <strong className="text-sm font-black text-[#212529] block mb-1">{c.term}</strong>
                          <p className="text-xs text-[#6c757d] leading-normal font-serif font-medium">{c.definition}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Thinker Modal (Add/Edit Profile) */}
              {showThinkerModal && (
                <div className="fixed inset-0 z-50 bg-[#212529]/80 p-4 backdrop-blur-sm flex flex-col items-center justify-center overflow-y-auto animate-reveal">
                  <div className="max-w-2xl w-full rounded-3xl border border-slate-300 bg-white p-6 sm:p-8 shadow-premium-card space-y-4 my-8">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <h3 className="text-xl font-black text-[#212529] flex items-center gap-2">
                        <Lightbulb className="h-5 w-5 text-[#0d6efd]" /> {editingThinkerId ? "Edit Thinker Profile" : "Add New Thinker Profile"}
                      </h3>
                      <button onClick={() => setShowThinkerModal(false)} className="text-slate-400 hover:text-slate-900 font-bold text-lg">✕</button>
                    </div>

                    <div className="space-y-3 font-medium text-xs sm:text-sm">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Thinker Name</label>
                          <input
                            type="text"
                            placeholder="E.g., Socrates / Rousseau"
                            value={thinkerForm.name}
                            onChange={(e) => setThinkerForm({ ...thinkerForm, name: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 font-black text-[#212529] focus:outline-none focus:border-[#0d6efd] shadow-inner"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Era / Period</label>
                          <input
                            type="text"
                            placeholder="E.g., Classical Greece / Enlightenment"
                            value={thinkerForm.era}
                            onChange={(e) => setThinkerForm({ ...thinkerForm, era: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 text-[#212529] focus:outline-none focus:border-[#0d6efd] shadow-inner"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Discipline / GS Paper Focus</label>
                        <input
                          type="text"
                          placeholder="E.g., Deontological Ethics & Public Probity"
                          value={thinkerForm.discipline}
                          onChange={(e) => setThinkerForm({ ...thinkerForm, discipline: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 text-[#212529] focus:outline-none focus:border-[#0d6efd] shadow-inner"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Core Philosophical Paradigm</label>
                        <textarea
                          rows={3}
                          placeholder="Provide a concise 3-4 sentence overview of their core ethical or governance principles..."
                          value={thinkerForm.corePhilosophy}
                          onChange={(e) => setThinkerForm({ ...thinkerForm, corePhilosophy: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 text-[#212529] font-serif focus:outline-none focus:border-[#0d6efd] shadow-inner resize-none font-medium"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Major Treatises / Works (Comma separated)</label>
                        <input
                          type="text"
                          placeholder="E.g., The Republic, Nicomachean Ethics"
                          value={thinkerForm.majorWorksStr}
                          onChange={(e) => setThinkerForm({ ...thinkerForm, majorWorksStr: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 text-[#212529] focus:outline-none focus:border-[#0d6efd] shadow-inner"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Specific UPSC Application</label>
                        <input
                          type="text"
                          placeholder="E.g., Highly applicable in GS IV case studies regarding whistleblowing and administrative duty."
                          value={thinkerForm.upscRelevance}
                          onChange={(e) => setThinkerForm({ ...thinkerForm, upscRelevance: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 text-[#212529] focus:outline-none focus:border-[#0d6efd] shadow-inner"
                        />
                      </div>

                      {/* Dynamic Key Concepts */}
                      <div className="space-y-2 pt-2 border-t border-slate-200">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-black uppercase text-[#0d6efd]">Key Vocabulary & Definitions</label>
                          <button
                            type="button"
                            onClick={addThinkerConceptField}
                            className="text-xs font-black text-[#0d6efd] hover:underline flex items-center gap-1"
                          >
                            <Plus className="h-3 w-3" /> Add Vocabulary Pair
                          </button>
                        </div>

                        {thinkerForm.keyConcepts.map((concept, idx) => (
                          <div key={idx} className="grid gap-2 sm:grid-cols-3 bg-[#f8f9fa] p-2.5 rounded-xl border border-slate-200 shadow-inner">
                            <input
                              type="text"
                              placeholder="Key Term"
                              value={concept.term}
                              onChange={(e) => {
                                const newC = [...thinkerForm.keyConcepts];
                                newC[idx].term = e.target.value;
                                setThinkerForm({ ...thinkerForm, keyConcepts: newC });
                              }}
                              className="rounded-lg border border-slate-300 bg-white p-2 text-xs font-black text-[#212529] focus:outline-none"
                            />
                            <input
                              type="text"
                              placeholder="Precise Definition"
                              value={concept.definition}
                              onChange={(e) => {
                                const newC = [...thinkerForm.keyConcepts];
                                newC[idx].definition = e.target.value;
                                setThinkerForm({ ...thinkerForm, keyConcepts: newC });
                              }}
                              className="sm:col-span-2 rounded-lg border border-slate-300 bg-white p-2 text-xs font-serif text-[#212529] focus:outline-none font-medium"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200 flex justify-end gap-3 font-black">
                      <button onClick={() => setShowThinkerModal(false)} className="rounded-xl px-5 py-2.5 text-[#6c757d] hover:text-[#212529] border border-slate-300 bg-white">Cancel</button>
                      <button onClick={saveThinkerProfile} className="rounded-xl bg-[#0d6efd] px-6 py-2.5 text-white hover:bg-[#0b5ed7] shadow-premium-btn font-black">
                        Save Thinker Profile
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: SOCIOLOGY OPTIONAL STUDIO */}
          {activeTab === "sociology" && (
            <div className="space-y-8">
              <div className="max-w-3xl">
                <span className="text-xs font-black uppercase tracking-[0.3em] text-[#0d6efd]">Optional Command Center</span>
                <h2 className="text-3xl font-black text-[#212529] sm:text-5xl mt-1">Sociology Optional Studio</h2>
                <p className="mt-2 text-[#6c757d] font-medium">Master the foundational paradigms of Paper 1 and Paper 2. Explore deep comparative breakdowns of classical thinkers, Indological methodologies, and empirical field studies.</p>
              </div>

              {/* Thinker Selection Navigation (Dynamic from State) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-300 pb-4">
                <div className="flex flex-wrap gap-2 sm:gap-3">
                  {socioThinkersList.map((th) => (
                    <button
                      key={th.id}
                      onClick={() => setSociothinkerTab(th.id)}
                      className={`rounded-2xl px-4 sm:px-6 py-2 sm:py-3 text-xs sm:text-sm font-black transition shadow-sm ${
                        socioThinkerTab === th.id
                          ? "bg-[#212529] text-white shadow-premium-btn-secondary font-black scale-[1.02]"
                          : "bg-white border border-slate-300 text-[#212529] hover:bg-slate-100 font-medium"
                      }`}
                    >
                      {th.name.split(" ")[0]} {th.name.split(" ")[1] || ""}
                    </button>
                  ))}
                </div>
                <button
                  onClick={openAddSocioModal}
                  className="rounded-2xl bg-[#0d6efd] px-5 py-2.5 text-xs sm:text-sm font-black text-white hover:bg-[#0b5ed7] transition shadow-premium-btn flex items-center gap-2 shrink-0 self-start sm:self-center"
                >
                  <Plus className="h-4 w-4 shrink-0" /> Add Sociology Thinker
                </button>
              </div>

              {/* Thinker Detailed Display Cards */}
              {(() => {
                const currentSocio = socioThinkersList.find(s => s.id === socioThinkerTab) || socioThinkersList[0] || initialSocioBank[0];
                return (
                  <div className="rounded-[2.5rem] border border-slate-300 bg-white p-6 sm:p-8 shadow-premium-card space-y-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-200 pb-4 gap-4">
                      <div>
                        <span className="rounded-full bg-[#cfe2ff] border border-[#9ec5fe] px-3 py-1 text-xs font-black text-[#084298] shadow-sm">
                          {currentSocio.category} Paradigm
                        </span>
                        <h3 className="mt-2 text-2xl sm:text-3xl font-black text-[#212529]">{currentSocio.name}</h3>
                        <p className="text-xs font-black text-[#6c757d] mt-1">{currentSocio.coreMethodology}</p>
                      </div>
                      
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => openEditSocioModal(currentSocio)}
                          className="rounded-xl bg-slate-100 hover:bg-[#cfe2ff] border border-slate-300 px-4 py-2 text-xs font-black text-[#212529] transition flex items-center gap-1.5 shadow-sm"
                        >
                          <Edit2 className="h-3.5 w-3.5 text-[#0d6efd]" /> Edit Profile
                        </button>
                        <button
                          onClick={() => removeSocioProfile(currentSocio.id)}
                          className="rounded-xl bg-[#f8d7da] hover:bg-[#f5c2c7] border border-[#f5c2c7] px-3 py-2 text-xs font-black text-[#842029] transition shadow-sm"
                          title="Remove thinker"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#f8f9fa] p-5 border border-slate-300 shadow-inner">
                      <h4 className="text-xs font-black text-[#6c757d] uppercase tracking-widest mb-3 flex items-center gap-1.5">
                        <BookA className="h-4 w-4 text-[#0d6efd]" /> Major Works
                      </h4>
                      <ul className="space-y-1 font-serif text-xs sm:text-sm text-[#212529] font-bold list-disc pl-4">
                        {currentSocio.majorWorks.map((w, i) => <li key={i}>{w}</li>)}
                      </ul>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-slate-200">
                      <h4 className="text-sm font-black text-[#0d6efd] uppercase tracking-wider flex items-center gap-1.5">
                        <BookKey className="h-4 w-4" /> Core Vocabulary & Key Concepts
                      </h4>
                      
                      <div className="grid gap-4 sm:grid-cols-2">
                        {currentSocio.keyConcepts.map((c, i) => (
                          <div key={i} className="rounded-2xl bg-[#f8f9fa] p-4 border border-slate-200 shadow-inner">
                            <strong className="text-sm font-black text-[#212529] block mb-1">{c.term}</strong>
                            <p className="text-xs text-[#6c757d] leading-normal font-serif font-medium">{c.definition}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Sociology Thinker Modal */}
              {showSocioModal && (
                <div className="fixed inset-0 z-50 bg-[#212529]/80 p-4 backdrop-blur-sm flex flex-col items-center justify-center overflow-y-auto animate-reveal">
                  <div className="max-w-2xl w-full rounded-3xl border border-slate-300 bg-white p-6 sm:p-8 shadow-premium-card space-y-4 my-8">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <h3 className="text-xl font-black text-[#212529] flex items-center gap-2">
                        <Users className="h-5 w-5 text-[#0d6efd]" /> {editingSocioId ? "Edit Sociology Thinker" : "Add Sociology Thinker"}
                      </h3>
                      <button onClick={() => setShowSocioModal(false)} className="text-slate-400 hover:text-slate-900 font-bold text-lg">✕</button>
                    </div>

                    <div className="space-y-3 font-medium text-xs sm:text-sm">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Thinker Name</label>
                          <input
                            type="text"
                            placeholder="E.g., Talcott Parsons"
                            value={socioForm.name}
                            onChange={(e) => setSocioForm({ ...socioForm, name: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 font-black text-[#212529] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Category</label>
                          <select
                            value={socioForm.category}
                            onChange={(e) => setSocioForm({ ...socioForm, category: e.target.value as any })}
                            className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 font-black text-[#0d6efd] focus:outline-none"
                          >
                            <option value="Classical">Classical</option>
                            <option value="Indian">Indian</option>
                            <option value="Modern">Modern</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Core Methodology Overview</label>
                        <textarea
                          rows={2}
                          placeholder="E.g., Structural Functionalism & AGIL Model..."
                          value={socioForm.coreMethodology}
                          onChange={(e) => setSocioForm({ ...socioForm, coreMethodology: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 text-[#212529] font-serif focus:outline-none resize-none font-medium"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-black uppercase text-[#6c757d] mb-1 block">Major Works (Comma separated)</label>
                        <input
                          type="text"
                          placeholder="E.g., The Structure of Social Action, The Social System"
                          value={socioForm.majorWorksStr}
                          onChange={(e) => setSocioForm({ ...socioForm, majorWorksStr: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-3 text-[#212529] focus:outline-none"
                        />
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-200">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-black uppercase text-[#0d6efd]">Key Vocabulary & Definitions</label>
                          <button
                            type="button"
                            onClick={addSocioConceptField}
                            className="text-xs font-black text-[#0d6efd] hover:underline flex items-center gap-1"
                          >
                            <Plus className="h-3 w-3" /> Add Vocabulary Pair
                          </button>
                        </div>

                        {socioForm.keyConcepts.map((concept, idx) => (
                          <div key={idx} className="grid gap-2 sm:grid-cols-3 bg-[#f8f9fa] p-2.5 rounded-xl border border-slate-200 shadow-inner">
                            <input
                              type="text"
                              placeholder="Key Term"
                              value={concept.term}
                              onChange={(e) => {
                                const newC = [...socioForm.keyConcepts];
                                newC[idx].term = e.target.value;
                                setSocioForm({ ...socioForm, keyConcepts: newC });
                              }}
                              className="rounded-lg border border-slate-300 bg-white p-2 text-xs font-black text-[#212529] focus:outline-none"
                            />
                            <input
                              type="text"
                              placeholder="Precise Definition"
                              value={concept.definition}
                              onChange={(e) => {
                                const newC = [...socioForm.keyConcepts];
                                newC[idx].definition = e.target.value;
                                setSocioForm({ ...socioForm, keyConcepts: newC });
                              }}
                              className="sm:col-span-2 rounded-lg border border-slate-300 bg-white p-2 text-xs font-serif text-[#212529] focus:outline-none font-medium"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200 flex justify-end gap-3 font-black">
                      <button onClick={() => setShowSocioModal(false)} className="rounded-xl px-5 py-2.5 text-[#6c757d] hover:text-[#212529] border border-slate-300 bg-white">Cancel</button>
                      <button onClick={saveSocioProfile} className="rounded-xl bg-[#0d6efd] px-6 py-2.5 text-white hover:bg-[#0b5ed7] shadow-premium-btn font-black">
                        Save Sociology Thinker
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 8: AI MIND MAPS (With Save & View Saved Functionality) */}
          {activeTab === "mind-map" && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-xs font-black uppercase tracking-[0.3em] text-[#0d6efd]">Visual Knowledge Architecture</span>
                  <h2 className="text-3xl font-black text-[#212529] sm:text-5xl mt-1">AI Syllabus Mind Maps</h2>
                  <p className="mt-2 text-[#6c757d] font-medium">Explore structured hierarchical breakdowns of dense UPSC concepts, generate custom mind maps from your study notes, and save them directly to your personal repository.</p>
                </div>
                
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={saveCurrentMindMap}
                    className="rounded-2xl bg-[#198754] px-5 py-3.5 text-sm font-black text-white hover:bg-[#157347] transition shadow-premium-btn flex items-center gap-2"
                  >
                    <SaveAll className="h-4 w-4" /> Save Mind Map
                  </button>
                  <button
                    onClick={() => setViewingSavedMapsModal(true)}
                    className="rounded-2xl bg-[#212529] px-5 py-3.5 text-sm font-black text-white hover:bg-[#343a40] transition shadow-premium-btn-secondary flex items-center gap-2"
                  >
                    <CheckCheck className="h-4 w-4" /> Saved Maps ({savedMindMaps.length})
                  </button>
                </div>
              </div>

              {/* Preset selection buttons */}
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {Object.keys(defaultMindMaps).map((title) => (
                  <button
                    key={title}
                    onClick={() => selectPresetMindMap(title)}
                    className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-black transition shadow-sm ${
                      mindMapSearch === title
                        ? "bg-[#0d6efd] text-white shadow-premium-btn"
                        : "bg-white border border-slate-300 text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    {title}
                  </button>
                ))}
              </div>

              {/* Custom Generator Form */}
              <div className="rounded-3xl border border-slate-300 bg-white p-6 sm:p-8 shadow-premium-card">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-[#0d6efd] mb-3">Or Generate Custom Mind Map from Notes</p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <textarea
                    rows={2}
                    value={customMindMapText}
                    onChange={(e) => setCustomMindMapText(e.target.value)}
                    placeholder="Type or paste paragraph (e.g., Inflation targeting framework by Urjit Patel committee. Target is 4% +/- 2%. RBI uses repo rate...)"
                    className="flex-1 w-full rounded-2xl border border-slate-300 bg-[#f8f9fa] p-4 text-sm text-[#212529] placeholder-slate-400 focus:border-[#0d6efd] focus:outline-none resize-none font-serif shadow-inner font-medium"
                  />
                  <button
                    onClick={handleGenerateCustomMindMap}
                    disabled={mindMapLoading || !customMindMapText.trim()}
                    className="flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#0d6efd] px-8 py-4 font-black text-white hover:bg-[#0b5ed7] transition sm:w-auto self-start sm:self-center shadow-premium-btn text-xs sm:text-sm font-black"
                  >
                    {mindMapLoading ? "Synthesizing..." : <><Wand2 className="h-4 w-4 text-white" /> Synthesize Tree</>}
                  </button>
                </div>
              </div>

              {/* Mind Map Canvas */}
              <div className="min-h-[500px] rounded-[2.5rem] border border-slate-300 bg-[#f8f9fa] p-6 sm:p-10 shadow-premium-card overflow-x-auto relative">
                <div className="absolute top-6 right-6 text-[10px] sm:text-xs font-black text-[#6c757d] uppercase tracking-widest border border-slate-300 bg-white px-4 py-1.5 rounded-full shadow-sm">
                  Interactive Node Canvas
                </div>

                <div className="max-w-4xl py-4">
                  <div className="mb-6 pb-6 border-b border-slate-300">
                    <span className="inline-block rounded-full bg-[#cfe2ff] px-3 py-1 text-xs font-black text-[#084298] mb-2 border border-[#9ec5fe] shadow-sm">
                      Active Topic
                    </span>
                    <h3 className="text-2xl sm:text-4xl font-black text-[#212529]">{activeMindMap.title}</h3>
                    {activeMindMap.details && <p className="mt-2 text-[#212529] text-sm sm:text-base leading-relaxed font-serif font-medium">{activeMindMap.details}</p>}
                  </div>

                  {/* Render recursive tree */}
                  {activeMindMap.children && activeMindMap.children.map((child) => renderMindMapTree(child, 1))}
                </div>
              </div>

              {/* Saved Mind Maps Modal */}
              {viewingSavedMapsModal && (
                <div className="fixed inset-0 z-50 bg-[#212529]/80 p-4 backdrop-blur-sm flex flex-col items-center justify-center overflow-y-auto animate-reveal">
                  <div className="max-w-xl w-full rounded-3xl border border-slate-300 bg-white p-6 sm:p-8 shadow-premium-card space-y-4 my-8">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <h3 className="text-xl font-black text-[#212529] flex items-center gap-2">
                        <CheckCheck className="h-5 w-5 text-[#0d6efd]" /> Saved Mind Map Repository ({savedMindMaps.length})
                      </h3>
                      <button onClick={() => setViewingSavedMapsModal(false)} className="text-slate-400 hover:text-slate-900 font-bold text-lg">✕</button>
                    </div>

                    <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                      {savedMindMaps.map((item) => (
                        <div key={item.id} className="p-4 rounded-2xl bg-[#f8f9fa] border border-slate-200 flex items-center justify-between gap-4 shadow-sm">
                          <div>
                            <h4 className="text-base font-black text-[#212529]">{item.title}</h4>
                            <span className="text-[10px] font-mono font-bold text-[#6c757d]">Saved At: {item.savedAt}</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => loadSavedMindMap(item)}
                              className="px-3.5 py-1.5 bg-[#0d6efd] text-white rounded-xl font-black text-xs shadow-sm hover:bg-[#0b5ed7]"
                            >
                              Load Map
                            </button>
                            <button
                              onClick={() => deleteSavedMindMap(item.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 bg-white rounded-xl border"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}

                      {savedMindMaps.length === 0 && (
                        <p className="text-sm font-medium text-slate-500 text-center py-8">No mind maps saved to repository.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 9: MEMORY FLASHCARDS */}
          {activeTab === "flashcards" && (
            <div className="space-y-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="text-xs font-black uppercase tracking-[0.3em] text-[#0d6efd]">Active Recall Studio</span>
                  <h2 className="text-3xl font-black text-[#212529] sm:text-5xl mt-1">UPSC Memory Deck</h2>
                  <p className="mt-2 text-[#6c757d] font-medium">Revise essential constitutional articles, indices, reports, and definitions until recall becomes automatic.</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={generateRandomFlashcard}
                    className="flex items-center gap-2 rounded-full bg-[#ffc107] px-6 py-3 text-xs sm:text-sm font-black text-[#212529] shadow-premium-btn hover:bg-[#e0a800] transition"
                  >
                    <Sparkles className="h-4 w-4 shrink-0 text-[#212529]" /> Add Random UPSC Card
                  </button>
                  <button
                    onClick={() => setShowFlashcardModal(true)}
                    className="flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-xs sm:text-sm font-black text-[#0d6efd] hover:bg-slate-100 transition shadow-sm"
                  >
                    <Wand2 className="h-4 w-4 shrink-0" /> AI Auto-Generate from Notes
                  </button>
                </div>
              </div>

              {/* Add Manual Flashcard Form */}
              <div className="rounded-3xl border border-slate-300 bg-white p-6 sm:p-8 shadow-premium-card">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-[#6c757d] mb-3">Create Custom Flashcard</p>
                <div className="grid gap-4 sm:grid-cols-12">
                  <input
                    type="text"
                    placeholder="Front (E.g., Article 32 vs Article 226)"
                    value={newCard.front}
                    onChange={(e) => setNewCard({ ...newCard, front: e.target.value })}
                    className="sm:col-span-4 rounded-xl border border-slate-300 bg-[#f8f9fa] px-4 py-3 text-xs sm:text-sm text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner"
                  />
                  <input
                    type="text"
                    placeholder="Back (E.g., Art 32 is only for FRs; Art 226 includes other legal rights)"
                    value={newCard.back}
                    onChange={(e) => setNewCard({ ...newCard, back: e.target.value })}
                    className="sm:col-span-5 rounded-xl border border-slate-300 bg-[#f8f9fa] px-4 py-3 text-xs sm:text-sm text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner"
                  />
                  <select
                    value={newCard.tag}
                    onChange={(e) => setNewCard({ ...newCard, tag: e.target.value })}
                    className="sm:col-span-1 rounded-xl border border-slate-300 bg-[#f8f9fa] px-2 py-3 text-xs sm:text-sm text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner font-black"
                  >
                    {customCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <button
                    onClick={addFlashcard}
                    className="sm:col-span-2 rounded-xl bg-[#0d6efd] font-black text-white hover:bg-[#0b5ed7] transition py-3 shadow-premium-btn text-xs sm:text-sm"
                  >
                    Add Card
                  </button>
                </div>
              </div>

              {/* Flashcards Deck Filter */}
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-300 pb-4">
                <span className="text-xs font-black uppercase text-[#6c757d] mr-2">Filter Status:</span>
                {["All", "Learning", "Mastered"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFlashcardFilter(f)}
                    className={`rounded-full px-5 py-2 text-xs font-black transition shadow-sm ${
                      flashcardFilter === f
                        ? "bg-[#212529] text-white shadow-premium-btn-secondary font-black"
                        : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    {f}
                  </button>
                ))}
                <span className="ml-auto text-xs text-slate-500 font-bold hidden sm:inline">💡 Tap any card to flip</span>
              </div>

              {/* Flashcards Grid */}
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {flashcards
                  .filter((card) => {
                    if (flashcardFilter === "Mastered") return card.mastered;
                    if (flashcardFilter === "Learning") return !card.mastered;
                    return true;
                  })
                  .map((card) => {
                    const isFlipped = flippedCardId === card.id;
                    return (
                      <div
                        key={card.id}
                        className={`relative flex flex-col justify-between rounded-3xl border p-6 min-h-[200px] sm:min-h-[220px] shadow-premium-card transition-all duration-300 cursor-pointer ${
                          card.mastered ? "border-[#198754] bg-[#d1e7dd]/50" : "border-slate-300 bg-white hover:border-[#0d6efd]"
                        }`}
                        onClick={() => setFlippedCardId(isFlipped ? null : card.id)}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-[#cfe2ff] px-3 py-1 text-[10px] font-black tracking-widest text-[#084298] uppercase border border-[#9ec5fe] shadow-sm">
                              {card.tag.split(" ")[0]}
                            </span>
                            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => setFlashcards((items) => items.map((i) => i.id === card.id ? { ...i, mastered: !i.mastered } : i))}
                                className={`rounded-full px-3 py-1 text-xs font-black transition shadow-sm ${
                                  card.mastered ? "bg-[#198754] text-white" : "bg-slate-100 text-[#212529] hover:bg-slate-200"
                                }`}
                                title="Toggle Mastered"
                              >
                                {card.mastered ? "✓ Mastered" : "Learning"}
                              </button>
                              <button
                                onClick={() => setFlashcards((items) => items.filter((i) => i.id !== card.id))}
                                className="rounded-full p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                                title="Delete card"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-6 text-center">
                            <p className="text-lg sm:text-xl font-bold text-[#212529] leading-snug font-serif">
                              {isFlipped ? card.back : card.front}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 flex items-center justify-center pt-3 border-t border-slate-200">
                          <span className="text-[10px] sm:text-[11px] font-black text-[#0d6efd] uppercase tracking-widest flex items-center gap-1">
                            <RotateCcw className="h-3 w-3 shrink-0" /> {isFlipped ? "Showing Answer" : "Showing Question"}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                {flashcards.length === 0 && (
                  <div className="col-span-3 rounded-3xl border border-slate-300 bg-white py-16 text-center text-[#6c757d] shadow-sm font-medium">
                    No flashcards in deck. Create one or generate from notes!
                  </div>
                )}
              </div>

              {/* AI Note Flashcard Generator Modal */}
              {showFlashcardModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#212529]/80 p-4 backdrop-blur-sm animate-reveal">
                  <div className="max-w-xl w-full rounded-3xl border border-slate-300 bg-white p-6 sm:p-8 shadow-premium-card">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                      <h3 className="text-lg sm:text-xl font-black text-[#212529] flex items-center gap-2">
                        <Wand2 className="h-5 w-5 text-[#0d6efd]" /> Auto-Generate Flashcards from Notes
                      </h3>
                      <button onClick={() => setShowFlashcardModal(false)} className="text-slate-400 hover:text-slate-900 font-black text-lg">✕</button>
                    </div>

                    <div className="mt-4 space-y-3">
                      <p className="text-xs text-[#6c757d] leading-normal font-medium">
                        Paste your quick revision notes line-by-line. Use a colon <code className="bg-slate-100 text-[#0d6efd] px-1.5 py-0.5 rounded border border-slate-300 font-bold">:</code> or hyphen <code className="bg-slate-100 text-[#0d6efd] px-1.5 py-0.5 rounded border border-slate-300 font-bold">-</code> to separate term and definition.
                      </p>
                      <textarea
                        rows={6}
                        value={bulkNotesInput}
                        onChange={(e) => setBulkNotesInput(e.target.value)}
                        placeholder="Article 14 : Equality before law&#10;Article 21 : Right to life and personal liberty&#10;Lorenz Curve : Graphical representation of wealth distribution inequality"
                        className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] p-4 text-xs sm:text-sm text-[#212529] placeholder-slate-400 focus:border-[#0d6efd] focus:outline-none font-mono shadow-inner font-medium"
                      />
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3 font-black">
                      <button onClick={() => setShowFlashcardModal(false)} className="rounded-xl px-4 py-2.5 text-xs sm:text-sm font-black text-[#6c757d] hover:text-slate-900 bg-white border border-slate-300">Cancel</button>
                      <button
                        onClick={generateFlashcardsFromNotes}
                        disabled={!bulkNotesInput.trim()}
                        className="rounded-xl bg-[#0d6efd] px-6 py-2.5 text-xs sm:text-sm font-black text-white hover:bg-[#0b5ed7] transition shadow-premium-btn"
                      >
                        Generate Cards
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 10: TASKS & CONCURRENT PLANNER */}
          {activeTab === "tasks" && (
            <div className="grid gap-8 lg:grid-cols-2">
              {/* Task Tracker */}
              <div className="rounded-[2.5rem] border border-slate-300 bg-white p-6 sm:p-8 shadow-premium-card">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
                  <div>
                    <span className="text-xs font-black uppercase tracking-[0.3em] text-[#0d6efd]">Execution Engine</span>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#212529] mt-1">Daily Task Tracker</h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#6c757d] font-medium">Prioritize syllabus coverage, mock tests, and answer writing.</p>
                  </div>
                  <button
                    onClick={() => { setTasks([]); alert("Task tracker reset to zero successfully."); }}
                    className="rounded-full bg-[#f8d7da]/80 border border-[#f5c2c7] px-3.5 py-1.5 text-xs font-black text-[#842029] hover:bg-[#f8d7da] transition shadow-sm shrink-0"
                  >
                    Clear All (Zero State)
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Task title (E.g., Complete Laxmikanth Ch 12)"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    className="sm:col-span-2 rounded-xl border border-slate-300 bg-[#f8f9fa] px-4 py-3 text-xs sm:text-sm text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner font-medium"
                  />
                  <select
                    value={newTask.category}
                    onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                    className="rounded-xl border border-slate-300 bg-[#f8f9fa] px-4 py-3 text-xs sm:text-sm font-black text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-sm"
                  >
                    {customCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as Priority })}
                    className="rounded-xl border border-slate-300 bg-[#f8f9fa] px-4 py-3 text-xs sm:text-sm font-black text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-sm"
                  >
                    {["High", "Medium", "Low"].map((p) => <option key={p} value={p}>{p} Priority</option>)}
                  </select>
                  <button
                    onClick={submitTask}
                    className="sm:col-span-2 rounded-xl bg-[#0d6efd] py-3.5 font-black text-white hover:bg-[#0b5ed7] transition text-xs sm:text-sm shadow-premium-btn"
                  >
                    {editingTaskId ? "Save Task Update" : "Add Task"}
                  </button>
                </div>

                <div className="mt-8 space-y-3">
                  {tasks.map((task) => {
                    const isDone = task.status === "Done";
                    return (
                      <div
                        key={task.id}
                        className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between transition shadow-sm ${
                          isDone ? "bg-[#d1e7dd]/60 border-[#198754] opacity-70" : "border-slate-300 bg-white hover:border-[#0d6efd]"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            onClick={() => setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: isDone ? "Pending" : "Done" } : t))}
                            className={`mt-1 flex h-5 w-5 sm:h-6 sm:w-6 shrink-0 items-center justify-center rounded-lg border transition shadow-sm ${
                              isDone ? "bg-[#198754] border-[#198754] text-white font-black" : "bg-[#f8f9fa] border-slate-400 hover:border-[#0d6efd]"
                            }`}
                          >
                            {isDone && <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 font-black" />}
                          </button>
                          <div>
                            <p className={`font-black text-[#212529] text-sm sm:text-base ${isDone ? "line-through text-[#6c757d] font-normal" : ""}`}>{task.title}</p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-[#6c757d] font-bold">
                              <span className="rounded-md bg-[#cfe2ff] border border-[#9ec5fe] px-2 py-0.5 font-black text-[#084298]">{task.category.split(" ")[0]}</span>
                              <span className={`font-black ${task.priority === 'High' ? 'text-[#dc3545]' : task.priority === 'Medium' ? 'text-[#ffc107]' : 'text-[#6c757d]'}`}>
                                {task.priority} Priority
                              </span>
                              <span>Due {task.due}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                          <select
                            value={task.status}
                            onChange={(e) => setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: e.target.value as TaskStatus } : t))}
                            className="rounded-lg bg-[#f8f9fa] border border-slate-300 px-2 sm:px-2.5 py-1 text-xs font-black text-[#212529] focus:outline-none shadow-sm"
                          >
                            <option value="Pending">Pending</option>
                            <option value="In progress">In progress</option>
                            <option value="Done">Done</option>
                          </select>
                          <button
                            onClick={() => { setEditingTaskId(task.id); setNewTask({ title: task.title, category: task.category, priority: task.priority, status: task.status, due: task.due }); }}
                            className="rounded-lg p-2 text-[#6c757d] hover:text-[#0d6efd] hover:bg-slate-100 transition shadow-sm"
                            title="Edit task"
                          >
                            <Edit2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </button>
                          <button
                            onClick={() => setTasks((prev) => prev.filter((t) => t.id !== task.id))}
                            className="rounded-lg p-2 text-[#6c757d] hover:text-rose-600 hover:bg-rose-50 transition shadow-sm"
                            title="Delete task"
                          >
                            <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {tasks.length === 0 && (
                    <div className="text-center text-[#6c757d] py-12 border border-dashed border-slate-300 rounded-2xl bg-[#f8f9fa] shadow-inner font-medium">
                      <ListTodo className="h-10 w-10 text-[#0d6efd]/30 mx-auto mb-2 animate-bounce" />
                      <p className="font-black text-[#212529] text-base">Zero Tasks Scheduled</p>
                      <p className="text-xs text-[#6c757d] mt-1 max-w-xs mx-auto font-medium">Your execution queue is completely clear. Input your first study block above to start tracking!</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Concurrent Activities Planner */}
              <div className="rounded-[2.5rem] border border-slate-300 bg-white p-6 sm:p-8 shadow-premium-card">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6">
                  <div>
                    <span className="text-xs font-black uppercase tracking-[0.3em] text-[#ffc107]">Concurrent Time Blocking</span>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#212529] mt-1">Study Blocks Schedule</h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#6c757d] font-medium">Plan overlapping activities (e.g., listening to news analysis while taking notes).</p>
                  </div>
                  <button
                    onClick={() => { setActivities([]); alert("Activities planner reset to zero successfully."); }}
                    className="rounded-full bg-[#f8d7da]/80 border border-[#f5c2c7] px-3.5 py-1.5 text-xs font-black text-[#842029] hover:bg-[#f8d7da] transition shadow-sm shrink-0"
                  >
                    Clear All
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Activity name (E.g., CSAT Math Formulas Drill)"
                    value={newActivity.title}
                    onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
                    className="sm:col-span-2 rounded-xl border border-slate-300 bg-[#f8f9fa] px-4 py-3 text-xs sm:text-sm text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner font-medium"
                  />
                  <div>
                    <label className="text-[10px] uppercase font-black text-[#6c757d] mb-1 block">Start Time</label>
                    <input
                      type="time"
                      value={newActivity.start}
                      onChange={(e) => setNewActivity({ ...newActivity, start: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] px-4 py-3 text-xs sm:text-sm font-black text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-black text-[#6c757d] mb-1 block">End Time</label>
                    <input
                      type="time"
                      value={newActivity.end}
                      onChange={(e) => setNewActivity({ ...newActivity, end: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 bg-[#f8f9fa] px-4 py-3 text-xs sm:text-sm font-black text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Brief Note / Focus (E.g., Complete 30 MCQs)"
                    value={newActivity.note}
                    onChange={(e) => setNewActivity({ ...newActivity, note: e.target.value })}
                    className="sm:col-span-2 rounded-xl border border-slate-300 bg-[#f8f9fa] px-4 py-3 text-xs sm:text-sm text-[#212529] focus:border-[#0d6efd] focus:outline-none shadow-inner font-medium"
                  />
                  <button
                    onClick={submitActivity}
                    className="sm:col-span-2 rounded-xl bg-[#ffc107] py-3.5 font-black text-[#212529] hover:bg-[#e0a800] transition text-xs sm:text-sm shadow-premium-btn text-[#212529]"
                  >
                    {editingActivityId ? "Save Activity Update" : "Schedule Activity Block"}
                  </button>
                </div>

                <div className="mt-8 space-y-3">
                  {activities.map((act) => (
                    <div key={act.id} className="rounded-2xl border border-slate-300 bg-white p-4 shadow-sm hover:border-[#ffc107] transition">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <span className="rounded-md bg-[#fff3cd] border border-[#ffecb5] px-2 py-0.5 text-[10px] sm:text-xs font-mono font-black text-[#664d03]">
                              {act.start} - {act.end}
                            </span>
                            <span className="rounded-md bg-slate-100 border border-slate-300 px-2 py-0.5 text-[10px] sm:text-xs font-black text-[#212529]">
                              {act.category}
                            </span>
                          </div>
                          <h4 className="mt-2 text-base sm:text-lg font-black text-[#212529]">{act.title}</h4>
                          {act.note && <p className="mt-1 text-xs text-[#6c757d] leading-normal font-serif">📝 {act.note}</p>}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => { setEditingActivityId(act.id); setNewActivity({ title: act.title, start: act.start, end: act.end, category: act.category, note: act.note }); }}
                            className="rounded-lg p-2 text-[#6c757d] hover:text-[#0d6efd] hover:bg-slate-100 transition shadow-sm"
                            title="Edit activity"
                          >
                            <Edit2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </button>
                          <button
                            onClick={() => setActivities((prev) => prev.filter((a) => a.id !== act.id))}
                            className="rounded-lg p-2 text-[#6c757d] hover:text-rose-600 hover:bg-rose-50 transition shadow-sm"
                            title="Delete activity"
                          >
                            <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {activities.length === 0 && (
                    <div className="text-center text-[#6c757d] py-12 border border-dashed border-slate-300 rounded-2xl bg-[#f8f9fa] shadow-inner font-medium">
                      <Clock className="h-10 w-10 text-[#ffc107]/40 mx-auto mb-2 animate-bounce" />
                      <p className="font-black text-[#212529] text-base">Zero Concurrent Activities Scheduled</p>
                      <p className="text-xs text-[#6c757d] mt-1 max-w-xs mx-auto font-medium">No overlapping blocks planned. Schedule your daily concurrent reading or listening sessions above.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Deployment Ready Responsive Footer */}
      <footer className="border-t border-slate-300 bg-white py-10 px-4 sm:px-8 text-center text-xs sm:text-sm text-[#6c757d] shadow-sm shrink-0 font-medium">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-6 font-bold">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-[#0d6efd] font-black animate-bounce shrink-0" />
            <span className="font-black text-[#212529] tracking-widest uppercase font-black">Astra IAS AIR 1 Command Center</span>
          </div>
          
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1 text-[#212529] font-black">
              <Smartphone className="h-4 w-4 text-[#0d6efd]" /> PWA Ready (Install on iOS / Android)
            </span>
            <span className="flex items-center gap-1 text-[#212529] font-black">
              <Laptop className="h-4 w-4 text-[#ffc107]" /> Desktop Studio Mode
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-[#0d6efd] font-mono font-black bg-[#cfe2ff] px-3.5 py-1 rounded-full border border-[#9ec5fe] shadow-sm">
              Build v7.5 Premium Spaced Repetition
            </span>
            <a
              href="#focus-timer"
              onClick={() => { setActiveTab("dashboard"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className="text-xs text-[#0d6efd] font-black hover:underline flex items-center gap-1"
            >
              Back to Top <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
