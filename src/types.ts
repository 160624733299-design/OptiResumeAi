export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface Course {
  id: string;
  skill: string;      // Linked skill gap, e.g. "Docker / Kubernetes"
  title: string;
  provider: string;
  link: string;
  createdAt: string;
}

export interface SkillGap {
  skill: string;
  category: 'technical' | 'soft' | 'tool';
  missing: boolean;
  courses: Array<{ title: string; provider: string; link: string }>;
  projects: Array<{ title: string; description: string; complexity: 'Beginner' | 'Intermediate' | 'Advanced' }>;
}

export interface ReadabilityMetrics {
  clarity: number; // 0-100
  grammar: number; // 0-100
  formatting: number; // 0-100
  feedback: string[];
}

export interface RewrittenAchievement {
  original: string;
  rewritten: string;
  impactCategory: string; // e.g., "Revenue", "Efficiency", "Scale"
}

export interface AnalysisResult {
  atsScore: number;
  readabilityScore: number;
  readabilityMetrics: ReadabilityMetrics;
  matchedKeywords: string[];
  missingKeywords: string[];
  skillGaps: SkillGap[];
  interviewProbability: number; // 0-100
  interviewFactors: string[];
  suggestedJobs: Array<{ title: string; company: string; matchRate: number }>;
  careerRoadmap: {
    milestones: Array<{
      phase: string;
      skills: string[];
      actionItems: string[];
    }>;
  };
  quantifiedAchievements: RewrittenAchievement[];
}

export interface ResumeVersion {
  id: string;
  resumeId: string;
  version: number;
  atsScore: number;
  readabilityScore: number;
  interviewProbability: number;
  targetJobTitle?: string;
  createdAt: string;
}

export interface Resume {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: string;
  isCustomSample?: boolean;
  versions?: ResumeVersion[];
  lastAnalysis?: AnalysisResult;
}

export interface JobDescription {
  id: string;
  title: string;
  company: string;
  descriptionText: string;
  createdAt: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  jobCompany: string;
  candidateName: string;
  candidateEmail: string;
  candidateResume: string;
  atsScore: number;
  status: 'Reviewing' | 'Shortlisted' | 'Interview' | 'Rejected';
  createdAt: string;
}

export interface DashboardStats {
  averageAts: number;
  averageReadability: number;
  skillsAcquired: number;
  skillsGapCount: number;
  interviewReadyRate: number;
  historicalTrend: Array<{
    date: string;
    ats: number;
    readability: number;
    interviewChance: number;
    version: number;
  }>;
}
