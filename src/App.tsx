import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  FileText, 
  Compass, 
  Sparkles, 
  ChevronRight, 
  Plus, 
  Trash2, 
  PlusCircle, 
  ArrowRight, 
  CheckCircle, 
  AlertCircle, 
  BarChart2, 
  BookOpen, 
  Rocket, 
  RefreshCw, 
  LogOut, 
  User as UserIcon, 
  ShieldAlert, 
  Upload, 
  FileCode,
  Github,
  TrendingUp, 
  Check, 
  Copy, 
  Search, 
  Play,
  Award,
  Users,
  Eye,
  Edit,
  X,
  Database,
  Terminal,
  Lock,
  Unlock,
  RotateCcw,
  Key,
  ExternalLink,
  Download,
  Printer
} from 'lucide-react';
import { Resume, JobDescription, AnalysisResult, DashboardStats, User, ResumeVersion, Course } from './types';

export default function App() {
  // Theme state: light, dark, neutral
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'neutral'>(() => {
    return (localStorage.getItem('optiresume_theme') as 'light' | 'dark' | 'neutral') || 'dark';
  });

  // Authentication & Session States
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'guest'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [token, setToken] = useState<string>('');

  // Main UI Tab States
  const [activeTab, setActiveTab] = useState<'dashboard' | 'optimize' | 'rewriter' | 'roadmap' | 'applications' | 'manage-resumes'>('dashboard');

  // Resume management tab states
  const [mrTitle, setMrTitle] = useState('');
  const [mrContent, setMrContent] = useState('');
  const [mrEditingId, setMrEditingId] = useState<string | null>(null);
  const [mrViewingResume, setMrViewingResume] = useState<Resume | null>(null);
  const [mrSuccessMsg, setMrSuccessMsg] = useState('');
  const [mrErrorMsg, setMrErrorMsg] = useState('');

  // Candidate applications states
  const [applications, setApplications] = useState<any[]>([]);
  const [appCandidateName, setAppCandidateName] = useState('');
  const [appCandidateEmail, setAppCandidateEmail] = useState('');
  const [appCandidateResume, setAppCandidateResume] = useState('');
  const [appSelectedJobId, setAppSelectedJobId] = useState('');
  const [isSubmittingApp, setIsSubmittingApp] = useState(false);
  const [viewingAppResume, setViewingAppResume] = useState<any | null>(null);

  // Resume states
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [resumeTitle, setResumeTitle] = useState('');
  const [resumeContent, setResumeContent] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editResumeId, setEditResumeId] = useState('');
  const [editResumeTitle, setEditResumeTitle] = useState('');
  const [editResumeContent, setEditResumeContent] = useState('');
  
  // Job Description states
  const [jobs, setJobs] = useState<JobDescription[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [customJobTitle, setCustomJobTitle] = useState('');
  const [customJobCompany, setCustomJobCompany] = useState('');
  const [customJobText, setCustomJobText] = useState('');
  const [isAddingJob, setIsAddingJob] = useState(false);

  // Active Analysis & Loader States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatusText, setAnalysisStatusText] = useState('');
  const [activeAnalysis, setActiveAnalysis] = useState<AnalysisResult | null>(null);
  const [selectedVersionId, setSelectedVersionId] = useState<string>('');

  // Dashboard Metrics & Achievements
  const [stats, setStats] = useState<DashboardStats | null>(null);
  
  // Rewriter states
  const [originalBullet, setOriginalBullet] = useState('');
  const [rewrittenBullet, setRewrittenBullet] = useState<{ original: string; rewritten: string; impactCategory: string } | null>(null);
  const [isRewriting, setIsRewriting] = useState(false);
  const [rewriteHistory, setRewriteHistory] = useState<Array<{ original: string; rewritten: string; impactCategory: string }>>([]);

  // Course Recommendation states
  const [dbCourses, setDbCourses] = useState<Course[]>([]);
  const [courseSkill, setCourseSkill] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseProvider, setCourseProvider] = useState('');
  const [courseLink, setCourseLink] = useState('');
  const [courseEditingId, setCourseEditingId] = useState<string | null>(null);
  const [courseSuccess, setCourseSuccess] = useState('');
  const [courseError, setCourseError] = useState('');

  // Onboarding Setup / Guide popup
  const [showOnboarding, setShowOnboarding] = useState(true);

  // File Upload State
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');

  // Real-time highlight toggle state
  const [showHighlightedPreview, setShowHighlightedPreview] = useState(false);

  // Expanded Roadmap Gaps collapse list
  const [expandedGapSkills, setExpandedGapSkills] = useState<string[]>([]);

  // Skill progress dictionary mapping gap skill -> checklist tracking
  const [skillProgress, setSkillProgress] = useState<Record<string, {
    courseVisited: boolean;
    certCompleted: boolean;
    githubRepo: string;
    branchName: string;
    githubSynced: boolean;
    commitMessage: string;
    consoleLogs: string[];
    isSyncing: boolean;
  }>>({});

  // Active floating notifications toasts
  const [activeNotification, setActiveNotification] = useState<{
    id: string;
    title: string;
    message: string;
    type: 'badge' | 'xp' | 'success';
  } | null>(null);

  // Gamification states
  const [userStreak, setUserStreak] = useState<number>(() => {
    return Number(localStorage.getItem('resume_user_streak')) || 5;
  });
  const [userXp, setUserXp] = useState<number>(() => {
    return Number(localStorage.getItem('resume_user_xp')) || 350;
  });
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>(() => {
    const saved = localStorage.getItem('resume_unlocked_badges');
    return saved ? JSON.parse(saved) : ['scan-pathfinder'];
  });

  // Custom User Skill checklist (to dynamically upgrade ATS score for gamification!)
  const [completedAdditionalRoadmapSkills, setCompletedAdditionalRoadmapSkills] = useState<string[]>([]);

  // Search keyword filters
  const [searchQuery, setSearchQuery] = useState('');

  // Gamification & Toasts handlers
  const triggerToastNotification = (title: string, message: string, type: 'badge' | 'xp' | 'success') => {
    const id = Math.random().toString();
    setActiveNotification({ id, title, message, type });
    setTimeout(() => {
      setActiveNotification(prev => prev?.id === id ? null : prev);
    }, 4500);
  };

  const awardXp = (amount: number) => {
    setUserXp(prev => {
      const nextXp = prev + amount;
      localStorage.setItem('resume_user_xp', String(nextXp));
      triggerToastNotification("XP Earned! ✨", `+${amount} XP added to your ranking profile!`, 'xp');
      return nextXp;
    });
  };

  const unlockBadge = (badgeId: string, badgeTitle: string) => {
    setUnlockedBadges(prev => {
      if (prev.includes(badgeId)) return prev;
      const nextBadges = [...prev, badgeId];
      localStorage.setItem('resume_unlocked_badges', JSON.stringify(nextBadges));
      triggerToastNotification("Badge Unlocked! 🏆", `You have unlocked the "${badgeTitle}" badge!`, 'badge');
      return nextBadges;
    });
  };

  // Server API Base Helper
  const getAuthHeaders = () => {
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : 'Bearer system-sample-user'
    };
  };

  // Fetch all jobs, resumes, and stats
  const fetchData = async () => {
    try {
      const headers = getAuthHeaders();
      const resResumes = await fetch('/api/resumes', { headers });
      if (resResumes.ok) {
        const resumesData = await resResumes.json();
        setResumes(resumesData);
        if (resumesData.length > 0 && !selectedResumeId) {
          setSelectedResumeId(resumesData[resumesData.length - 1].id);
          const lastRes = resumesData[resumesData.length - 1];
          if (lastRes.lastAnalysis) {
            setActiveAnalysis(lastRes.lastAnalysis);
          }
        }
      }

      const resJobs = await fetch('/api/jobs', { headers });
      if (resJobs.ok) {
        const jobsData = await resJobs.json();
        setJobs(jobsData);
        if (jobsData.length > 0 && !selectedJobId) {
          setSelectedJobId(jobsData[0].id);
        }
      }

      const resApps = await fetch('/api/applications', { headers });
      if (resApps.ok) {
        const appsData = await resApps.json();
        setApplications(appsData);
      }

      const resStats = await fetch('/api/stats', { headers });
      if (resStats.ok) {
        const statsData = await resStats.json();
        setStats(statsData);
      }

      const resCourses = await fetch('/api/courses', { headers });
      if (resCourses.ok) {
        const coursesData = await resCourses.json();
        setDbCourses(coursesData);
      }
    } catch (e) {
      console.error("Failed to load initial workspace data", e);
    }
  };

  // Initialize and load default demo token or storage session
  useEffect(() => {
    const savedToken = localStorage.getItem('optiresume_token');
    const savedUser = localStorage.getItem('optiresume_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    fetchData();
  }, [token]);

  // Handle Auth submission
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
    const payload = authMode === 'login' 
      ? { email: authEmail, password: authPassword }
      : { email: authEmail, name: authName, password: authPassword };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Authentication procedure failed.");
      }

      if (authMode === 'register') {
        setAuthSuccess(`Account created for ${data.name}! You can now login.`);
        setAuthMode('login');
      } else {
        localStorage.setItem('optiresume_token', data.id);
        localStorage.setItem('optiresume_user', JSON.stringify(data));
        setToken(data.id);
        setUser(data);
        setAuthSuccess('Logged in successfully!');
        setShowOnboarding(false);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Server authentication connection failed');
    }
  };

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem('optiresume_token');
    localStorage.removeItem('optiresume_user');
    setToken('');
    setUser(null);
    setAuthMode('login');
    setResumes([]);
    setSelectedResumeId('');
    setActiveAnalysis(null);
  };

  const openEditModal = (r: Resume) => {
    setEditResumeId(r.id);
    setEditResumeTitle(r.title);
    setEditResumeContent(r.content);
    setIsEditModalOpen(true);
  };

  const handleUpdateResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editResumeTitle.trim() || !editResumeContent.trim()) return;

    try {
      const res = await fetch(`/api/resumes/${editResumeId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: editResumeTitle, content: editResumeContent })
      });
      if (res.ok) {
        const updated = await res.json();
        
        // Update local resumes state
        setResumes(prev => {
          // If a new clone was created for template, add it, otherwise replace
          const index = prev.findIndex(r => r.id === editResumeId);
          if (updated.id !== editResumeId) {
            // It was a clone
            setSelectedResumeId(updated.id);
            if (updated.lastAnalysis) {
              setActiveAnalysis(updated.lastAnalysis);
            } else {
              setActiveAnalysis(null);
            }
            return [...prev, updated];
          } else {
            // Updated in place
            if (selectedResumeId === editResumeId) {
              if (updated.lastAnalysis) {
                setActiveAnalysis(updated.lastAnalysis);
              }
            }
            return prev.map(r => r.id === editResumeId ? updated : r);
          }
        });

        setIsEditModalOpen(false);
        fetchData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update resume.");
      }
    } catch (err) {
      console.error("Could not update resume", err);
      alert("Network or database connection issue faced while saving.");
    }
  };

  // ==================== RESUME MANAGEMENT MODULE HANDLERS ====================
  const handleMrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMrSuccessMsg('');
    setMrErrorMsg('');

    // Check empty fields (client validation)
    if (!mrTitle.trim() || !mrContent.trim()) {
      setMrErrorMsg('Both resume title and content are required.');
      return;
    }

    const normTitle = mrTitle.trim().toLowerCase();

    // Check duplicate titles across local state resumes (client-side validation as requested)
    const isDuplicate = resumes.some(r => 
      r.title.trim().toLowerCase() === normTitle && r.id !== mrEditingId
    );

    if (isDuplicate) {
      setMrErrorMsg(`A resume with the title "${mrTitle.trim()}" already exists. Please provide a unique title.`);
      return;
    }

    try {
      const isEditing = !!mrEditingId;
      const url = isEditing ? `/api/resumes/${mrEditingId}` : '/api/resumes';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: mrTitle.trim(), content: mrContent.trim() })
      });

      const data = await res.json();

      if (res.ok) {
        setMrSuccessMsg(isEditing ? `"${data.title}" updated successfully!` : `"${data.title}" created and saved successfully!`);
        
        // Reset form inputs
        setMrTitle('');
        setMrContent('');
        setMrEditingId(null);
        
        // Update viewing pane detail if that exact resume was edited
        if (mrViewingResume && mrViewingResume.id === data.id) {
          setMrViewingResume(data);
        }

        // Auto-select as the main active draft
        setSelectedResumeId(data.id);

        // Fetch refreshed lists from DB
        fetchData();
      } else {
        setMrErrorMsg(data.error || 'Failed to save or validate the resume.');
      }
    } catch (err: any) {
      console.error('Error in resume repository action:', err);
      setMrErrorMsg('Connection failure during save operational task.');
    }
  };

  const handleMrCancelEdit = () => {
    setMrTitle('');
    setMrContent('');
    setMrEditingId(null);
    setMrSuccessMsg('');
    setMrErrorMsg('');
  };

  const handleMrEditClick = (resume: Resume) => {
    setMrEditingId(resume.id);
    setMrTitle(resume.title);
    setMrContent(resume.content);
    setMrSuccessMsg('');
    setMrErrorMsg('');
    // Focus the title input field
    const inputEl = document.getElementById('mr-input-title');
    if (inputEl) {
      inputEl.focus();
    }
  };

  const handleMrDeleteClick = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this resume? This cannot be undone.')) {
      return;
    }

    try {
      const res = await fetch(`/api/resumes/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (res.ok) {
        setMrSuccessMsg('Resume deleted successfully.');
        setMrErrorMsg('');
        
        // Clear viewing pane if currently viewed
        if (mrViewingResume?.id === id) {
          setMrViewingResume(null);
        }
        
        // Clear editing form if currently editing this one
        if (mrEditingId === id) {
          setMrTitle('');
          setMrContent('');
          setMrEditingId(null);
        }

        fetchData();
      } else {
        const data = await res.json();
        setMrErrorMsg(data.error || 'Failed to delete request.');
      }
    } catch (err) {
      console.error('Error deleting resume:', err);
      setMrErrorMsg('Network connection error while trying to delete.');
    }
  };

  // Create new resume template entry
  const handleCreateResume = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeTitle.trim() || !resumeContent.trim()) return;

    try {
      const res = await fetch('/api/resumes', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: resumeTitle, content: resumeContent })
      });
      if (res.ok) {
        const newRes = await res.json();
        setResumes(prev => [...prev, newRes]);
        setSelectedResumeId(newRes.id);
        setResumeTitle('');
        setResumeContent('');
        setUploadedFileName('');
        setActiveAnalysis(null);
        // Track stats update
        fetchData();
      }
    } catch (err) {
      console.error("Could not post new resume", err);
    }
  };

  // Create custom Job description target
  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customJobTitle.trim() || !customJobCompany.trim() || !customJobText.trim()) return;

    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          title: customJobTitle,
          company: customJobCompany,
          descriptionText: customJobText
        })
      });
      if (res.ok) {
        const job = await res.json();
        setJobs(prev => [...prev, job]);
        setSelectedJobId(job.id);
        setCustomJobTitle('');
        setCustomJobCompany('');
        setCustomJobText('');
        setIsAddingJob(false);
      }
    } catch (err) {
      console.error("Failed to append dynamic job entry", err);
    }
  };

  // Simulate file drag/drop file operations
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUploadedFile(e.target.files[0]);
    }
  };

  const handleUploadedFile = (file: File) => {
    setUploadedFileName(file.name);
    
    // Check if the file is text-based and read its actual contents in real-time
    const extension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (file.type === "text/plain" || extension === ".txt" || extension === ".md" || extension === ".json") {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text) {
          setResumeTitle(file.name.replace(/\.[^/.]+$/, "") + " Draft");
          setResumeContent(text);
        }
      };
      reader.readAsText(file);
    } else {
      // Parse simulated high-quality sandbox resumes based on keywords
      let matchedText = ``;
      const lowerName = file.name.toLowerCase();
      
      if (lowerName.includes('marketing') || lowerName.includes('sales')) {
        matchedText = `Sarah Jenkins
Email: sarah.j@example.com | LinkedIn: linkedin.com/in/sarahjenkins-mkt

SUMMARY
Creative Performance Marketing Specialist with 3 years of digital advertising experience. Proven capability in running Facebook and Instagram ad systems. Loves designing creative assets, composing marketing copy, and setting up campaign targets. Seeking a high-growth startup role.

CAPABILITIES
- Performance Advertising: Meta Ads, Google Ads dashboard setup, brand messaging.
- Creative: Graphic styling, email copywriting, Canva layouts.
- Communication: Pitch writing, weekly meetings, presentations.

HISTORY
Digital Ad Specialist | Horizon Creative Media | Feb 2024 - Present
- Conducted day-to-day operations for social media ad groups (primary focuses are Facebook/Insta).
- Designed copywriting assets that improved user engagement indices.
- Analyzed traffic patterns using standard dashboard reports in Google Analytics.
- Set up A/B templates testing copy images to gather optimization findings.`;
      } else if (lowerName.includes('product') || lowerName.includes('pm') || lowerName.includes('manager')) {
        matchedText = `Elena Rostova
Email: elena.rost@example.com | Phone: (555) 765-4321
San Francisco, CA | linkedin.com/in/elena-pm

PROFESSIONAL SUMMARY
Senior Product Manager with 5+ years of experience leading cross-functional teams to launch high-impact SaaS products. Exceptional skills in defining product vision, analyzing user telemetry, conducting customer interviews, and maximizing lifetime value (LTV).

TECHNICAL SKILLS
- Product Management: Agile, Scrum, PRDs, Roadmap Planning, Jira, Confluence.
- Analytics & Data: SQL, Google Analytics 4 (GA4), Mixpanel, Tableau, Hotjar.
- Marketing & Growth: SEO Strategies, HubSpot tools, Customer Funnel Analysis.

EXPERIENCE
Senior Product Manager | GrowthLab Dynamics | Mar 2023 - Present
- Led the core growth team to optimize the checkout onboarding funnel, reducing customer drop-offs and lowering CAC by 22%.
- Defined features and PRD specs for a new analytics dashboard integrated with GA4 database hooks, boosting active user retention rate by 14%.
- Utilized Google Analytics cohort models to guide feature sizing and roadmap priority slots.

Product Manager | SaaSify Solutions | Jan 2021 - Feb 2023
- Managed a line of web marketing integration plug-ins from inception to release, securing $400k in ARR within 6 months.
- Conducted regular competitive analytics and search-term SEO indexing, driving 45% increase in organic sign-up volume.

EDUCATION
B.B.A. in Management Information Systems | Tech Institute | Graduated 2020`;
      } else {
        matchedText = `Alex Rivera
Email: alex.rivera@example.com | Phone: (555) 123-4567 | Portfolio: github.com/alexrivera-dev

PROFESSIONAL SUMMARY
Passionate Full-Stack Developer with over 4 years of experience building web applications. Highly proficient in JavaScript, React, and Node.js. Enthusiastic about creating sleek front-end interfaces and robust API servers. Hardworking team player ready to contribute to a collaborative software development cycle.

SKILLS
- Programming: JavaScript, TypeScript, Python, SQL, HTML, CSS.
- Frontend: React, Redux, Tailwind CSS, Bootstrap.
- Backend: Node.js, Express, RESTful APIs, relational databases.
- Tools: Git, VS Code, Postman.

EXPERIENCE
Full Stack Developer | CloudTech Solutions | Jan 2024 - Present
- Built multiple responsive web application pages using React and Tailwind CSS.
- Created Backend REST API endpoints in Express to support user authentication and file systems.
- Maintained legacy PostgreSQL databases and fixed slow performing user queries.`;
      }
      setResumeTitle(file.name.replace(/\.[^/.]+$/, "") + " Draft");
      setResumeContent(matchedText);
    }
  };

  const loadSampleDevResume = () => {
    setResumeTitle("Alex Rivera - Full Stack Engine Draft");
    setResumeContent(`Alex Rivera
Email: alex.rivera@example.com | Phone: (555) 123-4567 | Portfolio: github.com/alexrivera-dev

PROFESSIONAL SUMMARY
Passionate Full-Stack Developer with over 4 years of experience building web applications. Highly proficient in JavaScript, React, and Node.js. Enthusiastic about creating sleek front-end interfaces and robust API servers. Hardworking team player ready to contribute to a collaborative software development cycle.

SKILLS
- Programming: JavaScript, TypeScript, Python, SQL, HTML, CSS.
- Frontend: React, Redux, Tailwind CSS, Bootstrap.
- Backend: Node.js, Express, RESTful APIs, relational databases.
- Tools: Git, VS Code, Postman, Heroku.

EXPERIENCE
Full Stack Developer | CloudTech Solutions | Jan 2024 - Present
- Built multiple responsive web application pages using React and Tailwind CSS.
- Created Backend REST API endpoints in Express to support user authentication and file systems.
- Maintained legacy PostgreSQL databases and fixed slow performing user queries.
- Worked in an agile software development crew with standups.
- Designed several user intake forms that streamlined the company onboarding flow.

Junior Software Engineer | WebDev Innovations | Jul 2022 - Dec 2023
- Supported frontend bug hunting and improved UI styles on active projects.
- Wrote basic software integration tests with Jest.
- Deployed smaller websites onto Heroku cloud and managed minor version updates.
- Assisted engineering leaders in documenting API routes.

EDUCATION
B.S. in Computer Science | State University | Graduated 2022`);
    setUploadedFileName("alex_rivera_resume.pdf");
  };

  // Perform dynamic synchronization and analysis from current input panels
  const runATSAnalysisOnCurrentPanels = async () => {
    // 1. Ensure we have resume text and job description text
    const curResumeText = resumeContent.trim();
    const curJobText = customJobText.trim();
    const curResumeTitle = resumeTitle.trim() || "My Resume Draft";
    const curJobTitle = customJobTitle.trim() || "Target Position";
    const curJobCompany = customJobCompany.trim() || "Target Company";

    if (!curResumeText) {
      alert("Please provide some resume text first inside the panel.");
      return;
    }
    if (!curJobText) {
      alert("Please provide a target job description inside the panel.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(10);
    setAnalysisStatusText("Synchronizing resume text parameters...");

    try {
      const headers = getAuthHeaders();
      let targetResumeId = selectedResumeId;

      // Create or update the resume based on current textbox contents
      if (selectedResumeId) {
        // Update existing resume in database in-place so backend reads this exact content
        const updateRes = await fetch(`/api/resumes/${selectedResumeId}`, {
          method: "PUT",
          headers,
          body: JSON.stringify({ title: curResumeTitle, content: curResumeText })
        });
        if (updateRes.ok) {
          const updated = await updateRes.json();
          targetResumeId = updated.id;
        }
      } else {
        // Create a new resume record
        const createRes = await fetch("/api/resumes", {
          method: "POST",
          headers,
          body: JSON.stringify({ title: curResumeTitle, content: curResumeText })
        });
        if (createRes.ok) {
          const newRes = await createRes.json();
          targetResumeId = newRes.id;
          setSelectedResumeId(newRes.id);
        }
      }

      setAnalysisProgress(30);
      setAnalysisStatusText("Mapping target job requirements...");

      // Update or create job description in database
      let targetJobId = selectedJobId;
      const createJobRes = await fetch("/api/jobs", {
        method: "POST",
        headers,
        body: JSON.stringify({
          title: curJobTitle,
          company: curJobCompany,
          descriptionText: curJobText
        })
      });
      if (createJobRes.ok) {
        const newJob = await createJobRes.json();
        targetJobId = newJob.id;
        setSelectedJobId(newJob.id);
      }

      setAnalysisProgress(55);
      setAnalysisStatusText("Scanning keyword alignments with Gemini NLP models...");

      // Now run analysis on that resume Id with this job description text!
      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers,
        body: JSON.stringify({
          resumeId: targetResumeId,
          jobDescriptionText: curJobText,
          targetJobTitle: curJobTitle
        })
      });

      setAnalysisProgress(85);
      setAnalysisStatusText("Assembling circular ATS score, skill recommendations, and XYZ revamps...");

      if (analyzeRes.ok) {
        const analysisData: AnalysisResult = await analyzeRes.json();
        setAnalysisProgress(100);
        setAnalysisStatusText("Completed!");

        setTimeout(() => {
          setActiveAnalysis(analysisData);
          setIsAnalyzing(false);
          awardXp(120);
          unlockBadge('scan-pathfinder', 'ATS Pathfinder');
          if (analysisData.atsScore >= 75) {
            unlockBadge('interview-ready', 'Interview Ready');
          }
          fetchData(); // reload statistics and lists
        }, 650);
      } else {
        throw new Error("Could not compute analysis pipeline successfully");
      }
    } catch (err: any) {
      console.error(err);
      setIsAnalyzing(false);
      alert("Analysis failed. Please check backend server setup and verify your Gemini config details.");
    }
  };

  // Perform Gemini AI Analyzer trigger
  const runAIsimulatorAnalysis = async () => {
    if (!selectedResumeId) return;
    
    // Locate targets text content
    const activeResume = resumes.find(r => r.id === selectedResumeId);
    const activeJob = jobs.find(j => j.id === selectedJobId);
    
    if (!activeResume || !activeJob) return;

    setIsAnalyzing(true);
    setAnalysisProgress(12);
    setAnalysisStatusText("Parsing resume text elements...");

    // Start fancy progress micro-steps to construct glowing typing feedback terminal
    const timer1 = setTimeout(() => {
      setAnalysisProgress(38);
      setAnalysisStatusText("Mapping target keyword frequencies...");
    }, 1200);

    const timer2 = setTimeout(() => {
      setAnalysisProgress(65);
      setAnalysisStatusText("Performing NLP grammar checklist checks...");
    }, 2400);

    const timer3 = setTimeout(() => {
      setAnalysisProgress(88);
      setAnalysisStatusText("Simulating Google Gemini career certification roadmap...");
    }, 3800);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          resumeId: selectedResumeId,
          jobDescriptionText: activeJob.descriptionText,
          targetJobTitle: activeJob.title
        })
      });

      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);

      if (res.ok) {
        const analysisData: AnalysisResult = await res.json();
        setAnalysisProgress(100);
        setAnalysisStatusText("Completed!");
        
        // Brief state timeout for delightful punchy transition
        setTimeout(() => {
          setActiveAnalysis(analysisData);
          setIsAnalyzing(false);
          awardXp(120);
          unlockBadge('scan-pathfinder', 'ATS Pathfinder');
          if (analysisData.atsScore >= 75) {
            unlockBadge('interview-ready', 'Interview Ready');
          }
          // Reload updated versions list and stats
          fetchData();
        }, 500);

      } else {
        throw new Error("Could not compute analysis pipeline successfully");
      }
    } catch (err: any) {
      console.error(err);
      setIsAnalyzing(false);
      alert("Analysis failed. Please check backend server setup and verify your Gemini config details.");
    }
  };

  // Handle Standalone AI bullet optimizer
  const triggerBulletRewrite = async () => {
    if (!originalBullet.trim()) return;
    
    setIsRewriting(true);
    try {
      const res = await fetch('/api/rewrite', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ bulletPoint: originalBullet })
      });
      if (res.ok) {
        const rewrittenData = await res.json();
        setRewrittenBullet(rewrittenData);
        setRewriteHistory(prev => [rewrittenData, ...prev]);
        awardXp(60);
        unlockBadge('xyz-alchemist', 'XYZ Alchemist');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsRewriting(false);
    }
  };

  // Safe delete resume handle
  const handleDeleteResume = async (id: string) => {
    if (id.startsWith('resume-sample')) {
      alert("Sample system resumes cannot be deleted.");
      return;
    }
    if (!confirm("Are you sure you want to delete this resume from your dashboard?")) return;

    try {
      const res = await fetch(`/api/resumes/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        setResumes(prev => prev.filter(r => r.id !== id));
        if (selectedResumeId === id) {
          setSelectedResumeId('');
          setActiveAnalysis(null);
        }
        fetchData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Quick switch of previous target/version statistics to view progress
  const activeResumeEntity = resumes.find(r => r.id === selectedResumeId);
  
  // Custom interactive: Acquire skill on check callback, boosts ATS score +5!
  const toggleSkillAcquiredRoadmap = (skill: string) => {
    if (completedAdditionalRoadmapSkills.includes(skill)) {
      setCompletedAdditionalRoadmapSkills(prev => prev.filter(s => s !== skill));
    } else {
      setCompletedAdditionalRoadmapSkills(prev => [...prev, skill]);
      awardXp(80);
      unlockBadge('cert-seeker', 'Cert Seeker');
    }
  };

  const handleGithubSync = (skill: string) => {
    const currentItem = skillProgress[skill] || {
      courseVisited: false,
      certCompleted: false,
      githubRepo: '',
      branchName: 'main',
      githubSynced: false,
      commitMessage: 'Boilerplate setup for ' + skill,
      consoleLogs: [],
      isSyncing: false
    };

    const repoPath = currentItem.githubRepo;
    if (!repoPath || !repoPath.trim()) {
      alert("Please input a valid GitHub repository URI first (e.g. username/repo-name).");
      return;
    }

    // Set syncing state and begin sequence
    setSkillProgress(prev => {
      const existing = prev[skill] || {
        courseVisited: false,
        certCompleted: false,
        githubRepo: '',
        branchName: 'main',
        githubSynced: false,
        commitMessage: 'Boilerplate setup for ' + skill,
        consoleLogs: [],
        isSyncing: false
      };
      return {
        ...prev,
        [skill]: {
          ...existing,
          isSyncing: true,
          consoleLogs: ["Initializing secure connection to api.github.com..."]
        }
      };
    });

    // Simulate logs updates
    setTimeout(() => {
      setSkillProgress(prev => {
        const item = prev[skill] || {
          courseVisited: false,
          certCompleted: false,
          githubRepo: '',
          branchName: 'main',
          githubSynced: false,
          commitMessage: 'Boilerplate setup for ' + skill,
          consoleLogs: [],
          isSyncing: false
        };
        return {
          ...prev,
          [skill]: {
            ...item,
            consoleLogs: [...item.consoleLogs, "✓ Connected to branch '" + item.branchName + "'", "Verifying repo structure contents...", "Reading package.json dependencies..."]
          }
        };
      });
    }, 800);

    setTimeout(() => {
      setSkillProgress(prev => {
        const item = prev[skill] || {
          courseVisited: false,
          certCompleted: false,
          githubRepo: '',
          branchName: 'main',
          githubSynced: false,
          commitMessage: 'Boilerplate setup for ' + skill,
          consoleLogs: [],
          isSyncing: false
        };
        return {
          ...prev,
          [skill]: {
            ...item,
            consoleLogs: [...item.consoleLogs, "⚙ Executing 'npm run build' production compilation...", "Files minimized: index.html, main.js (242KB)", "Synchronizing assets definitions to hosting portal..."]
          }
        };
      });
    }, 1600);

    setTimeout(() => {
      setSkillProgress(prev => {
        const item = prev[skill] || {
          courseVisited: false,
          certCompleted: false,
          githubRepo: '',
          branchName: 'main',
          githubSynced: false,
          commitMessage: 'Boilerplate setup for ' + skill,
          consoleLogs: [],
          isSyncing: false
        };
        return {
          ...prev,
          [skill]: {
            ...item,
            isSyncing: false,
            githubSynced: true,
            consoleLogs: [...item.consoleLogs, "🚀 SUCCESS! Deployed build files to custom static address.", "Check out live preview target link! [Click here to redirect]"]
          }
        };
      });
      awardXp(100);
      unlockBadge('portfolio-sync', 'Git Portfolian');
    }, 2500);
  };

  // Calculated game-enhanced current ATS indicator
  const getInteractiveATSScore = () => {
    if (!activeAnalysis) return 0;
    const base = activeAnalysis.atsScore;
    const boost = completedAdditionalRoadmapSkills.length * 4;
    return Math.min(99, base + boost);
  };

  const getInteractiveChance = () => {
    if (!activeAnalysis) return 0;
    const base = activeAnalysis.interviewProbability;
    const boost = completedAdditionalRoadmapSkills.length * 6;
    return Math.min(98, base + boost);
  };

  const renderHighlightedResume = () => {
    if (!resumeContent.trim()) {
      return (
        <div className={`p-8 border rounded-2xl text-center italic text-xs ${themeObj.muted} ${isLight ? 'bg-slate-50 shadow-xs' : 'bg-black/30'}`} style={{ borderColor: isLight ? '#cbd5e1' : 'rgba(255,255,255,0.05)' }}>
          Please insert resume content text first to preview highlights.
        </div>
      );
    }
    if (!activeAnalysis) {
      return (
        <div className={`p-8 border rounded-2xl text-center italic text-xs ${themeObj.muted} ${isLight ? 'bg-slate-50 shadow-xs' : 'bg-black/30'}`} style={{ borderColor: isLight ? '#cbd5e1' : 'rgba(255,255,255,0.05)' }}>
          No active matching scan has been computed. Trigger 'Analyze Resume' below to compute dynamic matches!
        </div>
      );
    }

    const matched = activeAnalysis.matchedKeywords || [];
    const missing = activeAnalysis.missingKeywords || [];
    const lines = resumeContent.split('\n');

    return (
      <div 
        className={`p-4 border rounded-2xl font-mono text-[11px] leading-relaxed overflow-y-auto max-h-[260px] space-y-1 ${
          isLight ? 'bg-slate-50 border-slate-350 text-slate-850' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD] text-[#423D33]' : 'bg-[#12121d] border-white/10 text-gray-300'
        }`}
      >
        {lines.map((line, lineIdx) => {
          if (!line.trim()) {
            return <div key={lineIdx} className="h-3"></div>;
          }
          // Split keeping spacing intact
          const words = line.split(/(\s+)/);
          return (
            <div key={lineIdx} className="break-words">
              {words.map((word, wordIdx) => {
                const cleanWord = word.toLowerCase().replace(/[^a-z0-9]/g, '');
                if (!cleanWord) {
                  return <span key={wordIdx}>{word}</span>;
                }

                const isMatch = matched.some(m => {
                  const mClean = m.toLowerCase().replace(/[^a-z0-9]/g, '');
                  return mClean && (cleanWord.includes(mClean) || mClean.includes(cleanWord));
                });

                if (isMatch) {
                  return (
                    <span 
                      key={wordIdx} 
                      className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-500 px-1 py-0.2 rounded font-extrabold shadow-sm inline-block mx-0.5"
                    >
                      {word}✓
                    </span>
                  );
                }

                const isMissing = missing.some(m => {
                  const mClean = m.toLowerCase().replace(/[^a-z0-9]/g, '');
                  return mClean && (cleanWord.includes(mClean) || mClean.includes(cleanWord));
                });

                if (isMissing) {
                  return (
                    <span 
                      key={wordIdx} 
                      className="bg-rose-500/15 border border-rose-500/40 text-rose-500 px-1 py-0.2 rounded font-extrabold shadow-sm animate-pulse inline-block mx-0.5"
                    >
                      {word}⚠
                    </span>
                  );
                }

                return <span key={wordIdx}>{word}</span>;
              })}
            </div>
          );
        })}
      </div>
    );
  };

  const filteredJobs = jobs.filter(j => 
    j.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    j.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getSimulatedAtsScoreOfProposal = (resumeText: string, jobDesc: string) => {
    const rawWords = resumeText.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/);
    const targetWords = jobDesc.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/);
    
    const technicalTerms = [
      "react", "typescript", "node.js", "node", "express", "tailwind", "aws", "docker", "kubernetes", 
      "postgresql", "postgres", "sql", "redis", "jest", "marketing", "ads", "meta", "google", 
      "analytics", "saas", "seo", "cohort", "growth"
    ];
    
    let matches = 0;
    let totalTechTermsInJob = 0;
    
    technicalTerms.forEach(term => {
      const inJob = targetWords.includes(term);
      if (inJob) {
        totalTechTermsInJob++;
        if (rawWords.includes(term)) {
          matches++;
        }
      }
    });
    
    if (totalTechTermsInJob === 0) return Math.floor(Math.random() * 30) + 55;
    const score = Math.round((matches / totalTechTermsInJob) * 100);
    return Math.max(45, Math.min(99, score));
  };

  const handleApplyCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appSelectedJobId) {
      alert("Please select a target job position to apply.");
      return;
    }
    if (!appCandidateName || !appCandidateEmail || !appCandidateResume) {
      alert("Please fill in all candidate details before submitting.");
      return;
    }

    setIsSubmittingApp(true);
    try {
      const selectedJob = jobs.find(j => j.id === appSelectedJobId);
      const jobDescText = selectedJob ? selectedJob.descriptionText : '';
      
      const score = getSimulatedAtsScoreOfProposal(appCandidateResume, jobDescText);

      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : 'Bearer system-sample-user'
        },
        body: JSON.stringify({
          jobId: appSelectedJobId,
          jobTitle: selectedJob ? selectedJob.title : 'Unknown Position',
          jobCompany: selectedJob ? selectedJob.company : 'Unknown Company',
          candidateName: appCandidateName,
          candidateEmail: appCandidateEmail,
          candidateResume: appCandidateResume,
          atsScore: score
        })
      });

      if (response.ok) {
        setAppCandidateName('');
        setAppCandidateEmail('');
        setAppCandidateResume('');
        await fetchData();
        alert("Success! Your candidate application has been registered, analyzed for keyword compatibility, and queued for recruiter review.");
      } else {
        const err = await response.json();
        alert(err.error || "Failed to submit candidate application.");
      }
    } catch (err: any) {
      console.error(err);
      alert("Error occurred during application dispatch.");
    } finally {
      setIsSubmittingApp(false);
    }
  };

  const handleUpdateApplicationStatus = async (appId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/applications/${appId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': token ? `Bearer ${token}` : 'Bearer system-sample-user'
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a));
      } else {
        alert("Failed to transition evaluation state.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteApplication = async (appId: string) => {
    if (!confirm("Are you sure you want to remove this applicant record?")) return;
    try {
      const response = await fetch(`/api/applications/${appId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': token ? `Bearer ${token}` : 'Bearer system-sample-user'
        }
      });
      if (response.ok) {
        setApplications(prev => prev.filter(a => a.id !== appId));
      } else {
        alert("Failed to delete applicant record.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Course Recommendation Management Handlers
  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCourseSuccess('');
    setCourseError('');

    if (!courseSkill.trim() || !courseTitle.trim() || !courseProvider.trim() || !courseLink.trim()) {
      setCourseError('All course fields (skill gap, title, provider, and link) are strictly required.');
      return;
    }

    // Client-side URL validation
    try {
      if (!courseLink.trim().startsWith('http://') && !courseLink.trim().startsWith('https://')) {
        throw new Error();
      }
      new URL(courseLink.trim());
    } catch (_) {
      setCourseError('Please enter a valid absolute course URL starting with http:// or https://');
      return;
    }

    // Client-side duplicate check (exclude current editing course)
    const normTitle = courseTitle.trim().toLowerCase();
    const normSkill = courseSkill.trim().toLowerCase();
    const isDuplicate = dbCourses.some(c => 
      c.id !== courseEditingId && 
      c.skill.toLowerCase().trim() === normSkill && 
      c.title.toLowerCase().trim() === normTitle
    );

    if (isDuplicate) {
      setCourseError(`A course titled "${courseTitle.trim()}" is already registered under the directory of "${courseSkill.trim()}". Please enter a unique course title.`);
      return;
    }

    try {
      const isEditing = !!courseEditingId;
      const url = isEditing ? `/api/courses/${courseEditingId}` : '/api/courses';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          skill: courseSkill.trim(),
          title: courseTitle.trim(),
          provider: courseProvider.trim(),
          link: courseLink.trim()
        })
      });

      const data = await res.json();

      if (res.ok) {
        setCourseSuccess(isEditing ? `"${data.title}" has been updated successfully!` : `"${data.title}" registered & saved successfully!`);
        
        // Reset form
        setCourseSkill('');
        setCourseTitle('');
        setCourseProvider('');
        setCourseLink('');
        setCourseEditingId(null);
        
        // Refresh courses
        await fetchData();
      } else {
        setCourseError(data.error || 'Failed to save course recommendation.');
      }
    } catch (err) {
      console.error('Course registration issue:', err);
      setCourseError('Connection issue: Failed to reach courses database.');
    }
  };

  const handleEditCourseClick = (course: Course) => {
    setCourseEditingId(course.id);
    setCourseSkill(course.skill);
    setCourseTitle(course.title);
    setCourseProvider(course.provider);
    setCourseLink(course.link);
    setCourseSuccess('');
    setCourseError('');
    
    // Smooth scroll to form anchored location
    const formEl = document.getElementById('course-form-anchor');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDeleteCourseClick = async (id: string, name: string) => {
    if (!window.confirm(`Are you absolutely sure you want to permanently delete "${name}" from the curriculum catalog?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/courses/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });

      if (res.ok) {
        setCourseSuccess('Course recommendation purged successfully.');
        setCourseError('');
        
        // Reset form if editing deleted course
        if (courseEditingId === id) {
          setCourseSkill('');
          setCourseTitle('');
          setCourseProvider('');
          setCourseLink('');
          setCourseEditingId(null);
        }

        await fetchData();
      } else {
        const data = await res.json();
        setCourseError(data.error || 'Failed to delete course recommendation.');
      }
    } catch (err) {
      console.error('Delete course failure:', err);
      setCourseError('Connection issue: Failed to transmit delete instruction.');
    }
  };

  // Save Resume in Plain Text format (.txt)
  const handleDownloadAsTxt = (resume: { title: string; content: string }) => {
    try {
      const element = document.createElement("a");
      const file = new Blob([resume.content], { type: 'text/plain;charset=utf-8' });
      element.href = URL.createObjectURL(file);
      const safeTitle = resume.title.toLowerCase().replace(/[^a-z0-9_-]/gi, '_');
      element.download = `${safeTitle || 'resume_export'}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } catch (err) {
      console.error("Txt download failed:", err);
      alert("Failed to trigger text download.");
    }
  };

  // Save/Print Resume in beautiful PDF format
  const handlePrintAsPdf = (resume: { title: string; content: string }) => {
    try {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        alert("Pop-ups block detected. Please allow pop-ups to print or export your resume as a beautiful PDF.");
        return;
      }

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>\${resume.title}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;550;600;700&display=swap');
            
            @page {
              size: letter;
              margin: 1.5cm;
            }
            
            body {
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              color: #1e293b;
              line-height: 1.5;
              margin: 0;
              padding: 0;
              font-size: 10pt;
              background-color: #ffffff;
            }
            
            .header {
              border-bottom: 2px solid #6366f1;
              padding-bottom: 12px;
              margin-bottom: 20px;
            }
            
            .title {
              font-size: 20pt;
              font-weight: 700;
              color: #0f172a;
              margin: 0 0 4px 0;
              letter-spacing: -0.02em;
            }
            
            .subtitle {
              font-size: 10pt;
              font-weight: 600;
              color: #4f46e5;
              text-transform: uppercase;
              letter-spacing: 0.05em;
              margin: 0 0 8px 0;
            }

            .content {
              white-space: pre-wrap;
              word-break: break-word;
              font-size: 9.5pt;
              color: #334155;
            }

            @media print {
              body {
                background: none;
                color: #000;
              }
              .no-print {
                display: none;
              }
            }

            .print-instruction-bar {
              background-color: #f8fafc;
              border-bottom: 1px solid #e2e8f0;
              padding: 12px 24px;
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-family: 'Inter', sans-serif;
              font-size: 13px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.05);
            }

            .print-btn {
              background-color: #4f46e5;
              color: white;
              border: none;
              padding: 8px 16px;
              border-radius: 6px;
              font-weight: 600;
              cursor: pointer;
              transition: background-color 0.15s;
            }

            .print-btn:hover {
              background-color: #4338ca;
            }
            
            .cancel-btn {
              background-color: #e2e8f0;
              color: #334155;
              border: none;
              padding: 8px 16px;
              border-radius: 6px;
              font-weight: 600;
              cursor: pointer;
            }
          </style>
        </head>
        <body>
          <div class="print-instruction-bar no-print">
            <div>
              <strong style="color:#0f172a">📄 Export Resume PDF Preview</strong>
              <p style="margin: 2px 0 0 0; color: #64748b; font-size: 11px;">Select "Save as PDF" to download a clean, formatted copy of your resume.</p>
            </div>
            <div style="display: flex; gap: 8px;">
              <button class="cancel-btn" onclick="window.close()">Cancel</button>
              <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
            </div>
          </div>
          
          <div style="max-width: 800px; margin: 30px auto; padding: 0 20px;">
            <div class="header">
              <h1 class="title">\${resume.title}</h1>
              <div class="subtitle">Curriculum Vitae / Professional Representative Profile</div>
            </div>
            
            <div class="content">\${resume.content}</div>
          </div>

          <script>
            window.addEventListener('load', () => {
              setTimeout(() => {
                window.print();
              }, 500);
            });
          </script>
        </body>
        </html>
      `;

      printWindow.document.write(htmlContent);
      printWindow.document.close();
    } catch (err) {
      console.error("PDF printing failed:", err);
      alert("Error preparing document for printing.");
    }
  };

  // Dynamic design tokens mapping for light, dark, neutral modes
  const isLight = themeMode === 'light';
  const isNeutral = themeMode === 'neutral';
  
  // Sync body background dynamically with the theme
  useEffect(() => {
    if (isLight) {
      document.body.style.backgroundColor = '#f8fafc';
      document.body.style.color = '#1e293b';
    } else if (isNeutral) {
      document.body.style.backgroundColor = '#FAF7F2';
      document.body.style.color = '#423D33';
    } else {
      document.body.style.backgroundColor = '#050508';
      document.body.style.color = '#f3f4f6';
    }
  }, [themeMode, isLight, isNeutral]);

  const themeObj = {
    bg: isLight ? 'bg-slate-50' : isNeutral ? 'bg-[#FAF7F2]' : 'bg-[#050508]',
    text: isLight ? 'text-slate-800' : isNeutral ? 'text-[#423D33]' : 'text-[#E0E0E6]',
    title: isLight ? 'text-slate-900 font-bold' : isNeutral ? 'text-[#3B3019] font-bold' : 'text-white font-bold',
    muted: isLight ? 'text-slate-500' : isNeutral ? 'text-[#807560]' : 'text-gray-500',
    card: isLight ? 'bg-white border border-slate-200/90 shadow-sm hover:shadow-md transition-all rounded-2xl p-6' : isNeutral ? 'bg-[#FDFCF7] border border-[#EBE3CD] shadow-sm rounded-2xl p-6 transition-all hover:shadow-md' : 'glass-card border border-white/5 rounded-2xl p-6 transition-all',
    cardBase: isLight ? 'bg-white border border-slate-200/90 shadow-sm transition-all rounded-2xl' : isNeutral ? 'bg-[#FDFCF7] border border-[#EBE3CD] shadow-sm rounded-2xl transition-all' : 'glass-card border border-white/5 rounded-2xl transition-all',
    headerBg: isLight ? 'bg-white border-b border-slate-200 text-slate-900' : isNeutral ? 'bg-[#FAF7F2]/95 border-b border-[#E6DEC9] text-[#423D33]' : 'bg-[#07070d]/80 border-b border-white/5 text-white',
    sidebarBg: isLight ? 'bg-slate-900 border-r border-slate-800 text-slate-100 shadow-xs' : isNeutral ? 'bg-[#3F392F] border-r border-[#2C271F] text-[#ECE7DC]' : 'bg-[#09090e] border-r border-white/5 text-gray-300',
    sidebarActive: isLight ? 'bg-purple-500/15 text-purple-400 border-r-4 border-purple-500 font-semibold' : isNeutral ? 'bg-[#E6DEC9]/40 text-[#fff] border-r-3 border-[#8C7A5C] font-semibold' : 'bg-purple-500/10 text-purple-400 border-r-3 border-purple-500 font-semibold',
    sidebarBtnHover: isLight ? 'text-slate-300 hover:text-white hover:bg-slate-800/60' : isNeutral ? 'text-[#CFC3AE] hover:text-[#fff] hover:bg-[#FAF7F2]/10' : 'text-gray-400 hover:text-white hover:bg-white/5',
    badge: isLight ? 'bg-slate-100 text-slate-800 border border-slate-200 px-2 py-0.5 rounded text-[11px]' : isNeutral ? 'bg-[#E6DEC9]/35 text-[#332a15] border border-[#DDD3C4] px-2 py-0.5 rounded text-[11px]' : 'bg-white/5 text-gray-300 border border-white/5 px-2 py-0.5 rounded text-[11px]',
    input: isLight ? 'bg-white border border-slate-300 text-slate-900 rounded-xl focus:border-purple-500 px-4 py-2 text-sm focus:outline-none' : isNeutral ? 'bg-[#FCFAF8] border border-[#C8BDAB] text-[#423D33] rounded-xl focus:border-[#8C7A5C] px-4 py-2 text-sm font-mono focus:outline-none' : 'bg-[#12121d] border border-white/10 text-white rounded-xl focus:border-purple-500 px-4 py-2 text-sm font-mono focus:outline-none',
    headingColor: isLight ? 'text-slate-900' : isNeutral ? 'text-[#332a15]' : 'text-white',
    tableHeaderRow: isLight ? 'bg-slate-100/80 text-slate-600 font-bold border-b border-slate-200 text-[11px] uppercase tracking-wider font-mono' : isNeutral ? 'bg-[#E6DEC9]/45 text-[#3B3019] font-bold border-b border-[#DDD3C4] text-[11px] uppercase tracking-wider font-mono' : 'bg-white/5 text-gray-400 border-b border-white/5 text-[11px] uppercase tracking-wider font-mono',
    tableRow: isLight ? 'border-b border-slate-150 hover:bg-slate-100/30' : isNeutral ? 'border-b border-[#EBE3CD]/60 hover:bg-[#FAF7F2]' : 'border-b border-white/5 hover:bg-white/[0.02]',
    formLabel: isLight ? 'text-slate-700 text-xs font-semibold' : isNeutral ? 'text-[#5A5040] text-xs font-semibold' : 'text-gray-400 text-xs font-semibold',
    subText: isLight ? 'text-slate-500' : isNeutral ? 'text-[#807560]' : 'text-gray-400',
    divider: isLight ? 'border-slate-200' : isNeutral ? 'border-[#DDD3C4]' : 'border-white/5'
  };

  if (!user || !token) {
    return (
      <div id="full-app-root" className={`min-h-screen ${themeObj.bg} ${themeObj.text} flex flex-col justify-center items-center antialiased selection:bg-purple-600/30 selection:text-white p-4 relative overflow-hidden transition-all duration-300`}>
        {/* Glow decoration */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        
        {/* Theme select controls on the login portal */}
        <div className="absolute top-4 right-4 flex items-center gap-3 bg">
          <div className={`flex items-center overflow-hidden border rounded-xl p-0.5 ${
            isLight ? 'bg-slate-100 border-slate-200' : isNeutral ? 'bg-[#E6DEC9]/45 border-[#DDD3C4]' : 'bg-white/5 border-white/5'
          }`}>
            <button 
              type="button" 
              onClick={() => { setThemeMode('light'); localStorage.setItem('optiresume_theme', 'light'); }}
              className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                themeMode === 'light' ? 'bg-purple-600 text-white shadow-xs rounded-lg' : isLight ? 'text-slate-505 hover:text-slate-800' : isNeutral ? 'text-[#807560] hover:text-[#3B3019]' : 'text-gray-400 hover:text-white'
              }`}
            >
              Light
            </button>
            <button 
              type="button" 
              onClick={() => { setThemeMode('dark'); localStorage.setItem('optiresume_theme', 'dark'); }}
              className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                themeMode === 'dark' ? 'bg-purple-600 text-white shadow-xs rounded-lg' : isLight ? 'text-slate-500 hover:text-slate-800' : isNeutral ? 'text-[#807560] hover:text-[#3B3019]' : 'text-gray-400 hover:text-white'
              }`}
            >
              Dark
            </button>
            <button 
              type="button" 
              onClick={() => { setThemeMode('neutral'); localStorage.setItem('optiresume_theme', 'neutral'); }}
              className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                themeMode === 'neutral' ? 'bg-amber-800 text-white shadow-xs rounded-lg' : isLight ? 'text-slate-500 hover:text-slate-800' : isNeutral ? 'text-[#807560] hover:text-[#3B3019]' : 'text-gray-400 hover:text-white'
              }`}
            >
              Neutral
            </button>
          </div>
        </div>

        {/* Credentials Form Box */}
        <div className={`max-w-md w-full p-8 rounded-3xl border shadow-2xl relative overflow-hidden transition-all duration-300 ${
          isLight ? 'bg-white border-slate-200' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'glass-card border-white/5'
        }`}>
          <div className="text-center space-y-3 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center font-extrabold text-2xl text-white mx-auto shadow-lg shadow-purple-900/30">
              Ω
            </div>
            <h2 className={`text-2xl font-black ${themeObj.headingColor} font-display mt-2 tracking-tight`}>
              OptiResume<span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">AI</span>
            </h2>
            <p className={`text-xs ${themeObj.muted} font-mono uppercase tracking-wider`}>
              Professional ATS Analytics Portal
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'register' && (
              <div className="space-y-1.5Packed">
                <label className={`block text-xs font-semibold ${themeObj.formLabel}`}>Full Name</label>
                <input 
                  type="text" 
                  placeholder="Alex Rivera"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className={`w-full ${themeObj.input}`}
                  required
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className={`block text-xs font-semibold ${themeObj.formLabel}`}>Email Address</label>
              <input 
                type="email" 
                placeholder="alex.rivera@example.com"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className={`w-full ${themeObj.input}`}
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className={`block text-xs font-semibold ${themeObj.formLabel}`}>Password</label>
              <input 
                type="password" 
                placeholder="••••••••"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className={`w-full ${themeObj.input}`}
                required
              />
            </div>

            {authError && (
              <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-center font-mono">
                ⚠ {authError}
              </div>
            )}

            {authSuccess && (
              <div className="p-3 text-xs bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl text-center font-mono animate-pulse">
                {authSuccess}
              </div>
            )}

            <button 
              type="submit" 
              className="w-full py-3 bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-700 hover:opacity-90 transition-all font-bold text-xs tracking-wider uppercase text-white rounded-xl shadow-lg cursor-pointer"
            >
              {authMode === 'register' ? 'Create New Account' : 'Sign In Secure Mode'}
            </button>
          </form>

          {/* Account swap & fallback action controls */}
          <div className="mt-5 pt-4 border-t border-dashed border-white/10 text-center space-y-3">
            <div className="text-xs">
              {authMode === 'register' ? (
                <>
                  <span className={`${themeObj.muted}`}>Already have an account? </span>
                  <button 
                    type="button" 
                    onClick={() => { setAuthMode('login'); setAuthError(''); setAuthSuccess(''); }}
                    className="text-purple-400 font-bold hover:underline cursor-pointer"
                  >
                    Sign in here
                  </button>
                </>
              ) : (
                <>
                  <span className={`${themeObj.muted}`}>New here? </span>
                  <button 
                    type="button" 
                    onClick={() => { setAuthMode('register'); setAuthError(''); setAuthSuccess(''); }}
                    className="text-purple-400 font-bold hover:underline cursor-pointer"
                  >
                    Create an account
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-[10px] text-gray-500 font-mono">OR</div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    setAuthError('');
                    const payload = { email: 'trial@demo.com', password: 'password' };
                    const res = await fetch('/api/auth/login', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(payload)
                    });
                    
                    let data;
                    if (res.ok) {
                      data = await res.json();
                    } else {
                      const regRes = await fetch('/api/auth/register', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: 'trial@demo.com', name: 'Demo Account', password: 'password' })
                      });
                      if (regRes.ok) {
                        const logRes = await fetch('/api/auth/login', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify(payload)
                        });
                        data = await logRes.json();
                      } else {
                        data = { id: 'system-sample-user', name: 'Demo Account', email: 'trial@demo.com' };
                      }
                    }

                    localStorage.setItem('optiresume_token', data.id);
                    localStorage.setItem('optiresume_user', JSON.stringify(data));
                    setToken(data.id);
                    setUser(data);
                    setAuthSuccess('Starting sandbox session...');
                    setShowOnboarding(false);
                  } catch (e: any) {
                    const mockDemoUser = { id: 'system-sample-user', name: 'Demo Account', email: 'trial@demo.com' };
                    localStorage.setItem('optiresume_token', 'system-sample-user');
                    localStorage.setItem('optiresume_user', JSON.stringify(mockDemoUser));
                    setToken('system-sample-user');
                    setUser(mockDemoUser);
                    setShowOnboarding(false);
                  }
                }}
                className={`w-full py-2.5 rounded-xl text-xs font-bold font-mono transition-all border cursor-pointer ${
                  isLight 
                    ? 'border-slate-300 text-slate-705 hover:bg-slate-50' 
                    : isNeutral 
                      ? 'border-[#C8BDAB] text-[#423D33] hover:bg-[#8C7A5C]/5' 
                      : 'border-white/10 hover:bg-white/5 text-gray-300'
                }`}
              >
                ⚡ Single-Click Demo / Guest Mode
              </button>
            </div>
            
            <div className="text-[10px] text-gray-500 font-mono">
              All credentials are secure. Powered by OptiResumeAI Local Session Engine.
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="full-app-root" className={`min-h-screen ${themeObj.bg} ${themeObj.text} flex flex-col antialiased selection:bg-purple-600/30 selection:text-white`}>
      
      {/* GLOWING HEAD LOGO CONTAINER TOP BAR */}
      <header className={`sticky top-0 z-40 ${themeObj.headerBg} backdrop-blur-md h-16 flex items-center justify-between px-6 lg:px-10`}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center font-bold text-white shadow-md shadow-fuchsia-900/30">
            Ω
          </div>
          <div className="flex flex-col">
            <span className={`text-lg font-bold tracking-tight ${themeObj.headingColor} font-display inline-flex items-center`}>
              OptiResume<span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">AI</span>
            </span>
            <span className="text-[10px] text-purple-450 font-mono tracking-wider uppercase -mt-1 opacity-70">ATS Matcher v3.5</span>
          </div>
        </div>

        {/* Search header utility bar */}
        <div className={`hidden md:flex items-center gap-2 max-w-sm w-full border rounded-full px-4.5 py-1.5 text-xs ${
          isLight 
            ? 'bg-slate-100/70 border-slate-200 text-slate-705' 
            : isNeutral 
              ? 'bg-[#E6DEC9]/30 border-[#DDD3C4] text-[#423D33]' 
              : 'bg-white/5 border-white/10 text-gray-400'
        }`}>
          <Search className="w-3.5 h-3.5 opacity-60" />
          <input 
            type="text" 
            placeholder="Search roles (React, Kubernetes, SaaS)..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`bg-transparent border-none outline-none w-full placeholder-gray-400 focus:outline-none ${
              isLight ? 'text-slate-850' : isNeutral ? 'text-[#423D33]' : 'text-white'
            }`}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-[10px] text-gray-500 hover:text-red-400 transition-colors font-mono font-bold cursor-pointer">Clear</button>
          )}
        </div>

        {/* Global session controllers */}
        <div className="flex items-center gap-4">
          {/* Segmented Theme Toggles */}
          <div className={`flex items-center overflow-hidden border rounded-xl p-0.5 ${
            isLight 
              ? 'bg-slate-100 border-slate-200' 
              : isNeutral 
                ? 'bg-[#E6DEC9]/45 border-[#DDD3C4]' 
                : 'bg-white/5 border-white/5'
          }`}>
            <button 
              type="button" 
              onClick={() => { setThemeMode('light'); localStorage.setItem('optiresume_theme', 'light'); }}
              className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                themeMode === 'light' 
                  ? 'bg-purple-600 text-white shadow-xs rounded-lg' 
                  : isLight 
                    ? 'text-slate-500 hover:text-slate-800' 
                    : isNeutral 
                      ? 'text-[#807560] hover:text-[#3B3019]' 
                      : 'text-gray-400 hover:text-white'
              }`}
            >
              Light
            </button>
            <button 
              type="button" 
              onClick={() => { setThemeMode('dark'); localStorage.setItem('optiresume_theme', 'dark'); }}
              className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                themeMode === 'dark' 
                  ? 'bg-purple-600 text-white shadow-xs rounded-lg' 
                  : isLight 
                    ? 'text-slate-500 hover:text-slate-800' 
                    : isNeutral 
                      ? 'text-[#807560] hover:text-[#3B3019]' 
                      : 'text-gray-400 hover:text-white'
              }`}
            >
              Dark
            </button>
            <button 
              type="button" 
              onClick={() => { setThemeMode('neutral'); localStorage.setItem('optiresume_theme', 'neutral'); }}
              className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                themeMode === 'neutral' 
                  ? 'bg-amber-850/80 bg-amber-800 text-white shadow-xs rounded-lg' 
                  : isLight 
                    ? 'text-slate-500 hover:text-slate-800' 
                    : isNeutral 
                      ? 'text-[#807560] hover:text-[#3B3019]' 
                      : 'text-gray-400 hover:text-white'
              }`}
            >
              Neutral
            </button>
          </div>

          {user ? (
            <div className={`flex items-center gap-3 border rounded-full pl-3 pr-2 py-1 ${
              isLight 
                ? 'bg-slate-100 border-slate-200' 
                : isNeutral 
                  ? 'bg-[#E6DEC9]/45 border-[#DDD3C4]' 
                  : 'bg-white/5 border-white/5'
            }`}>
              <div className="text-right">
                <div className={`text-xs font-semibold ${themeObj.headingColor} leading-3`}>{user.name}</div>
                <span className="text-[10px] text-purple-400 font-mono">
                  {user.email === 'trial@demo.com' ? 'Demo Sandbox' : 'Pro Recruiter'}
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center font-bold text-xs text-white">
                {user.name.substring(0, 2).toUpperCase()}
              </div>
              <button 
                onClick={handleLogout} 
                title="Log out of account" 
                className="p-1 px-2.5 rounded-lg text-gray-400 hover:text-rose-500 transition-colors cursor-pointer"
                id="btn-logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button 
                onClick={() => { setShowOnboarding(true); setAuthMode('login'); }} 
                className={`px-3.5 py-1.5 rounded-lg text-xs hover:opacity-85 transition-colors border ${
                  isLight 
                    ? 'border-slate-200 text-slate-700 hover:text-slate-900 bg-white' 
                    : isNeutral 
                      ? 'border-[#DDD3C4] text-[#423D33] hover:text-[#1c1810] bg-[#FDFCF7]' 
                      : 'border-white/5 text-gray-450 text-gray-400 hover:text-white'
                }`}
                id="btn-signin-nav"
              >
                Sign In
              </button>
              <button 
                onClick={() => { setShowOnboarding(true); setAuthMode('register'); }} 
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 transition-opacity cursor-pointer"
                id="btn-signup-nav"
              >
                Register
              </button>
            </div>
          )}
        </div>
      </header>

      {/* WORKSPACE MIDDLE LAYER CONTAINER */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* SIDE BAR SECTIONS */}
        <aside className={`w-full md:w-64 ${themeObj.sidebarBg} flex flex-col justify-between shrink-0`}>
          <div className="py-6 space-y-7">
            <div className="px-6">
              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest font-mono">
                Resume Analytics
              </div>
            </div>

            {/* Main Tabs Navigation */}
            <nav className="space-y-1">
              <button 
                onClick={() => setActiveTab('dashboard')}
                className={`w-full px-6 py-3.5 flex items-center gap-3 transition-all text-left text-sm cursor-pointer ${
                  activeTab === 'dashboard' 
                    ? themeObj.sidebarActive 
                    : themeObj.sidebarBtnHover
                }`}
                id="tab-dashboard"
              >
                <BarChart2 className="w-4 h-4" />
                <span>Executive Dashboard</span>
              </button>

              <button 
                onClick={() => setActiveTab('optimize')}
                className={`w-full px-6 py-3.5 flex items-center gap-3 transition-all text-left text-sm cursor-pointer ${
                  activeTab === 'optimize' 
                    ? themeObj.sidebarActive 
                    : themeObj.sidebarBtnHover
                }`}
                id="tab-optimize"
              >
                <FileCode className="w-4 h-4" />
                <span>ATS Optimizer Scan</span>
              </button>

              <button 
                onClick={() => setActiveTab('rewriter')}
                className={`w-full px-6 py-3.5 flex items-center gap-3 transition-all text-left text-sm cursor-pointer ${
                  activeTab === 'rewriter' 
                    ? themeObj.sidebarActive 
                    : themeObj.sidebarBtnHover
                }`}
                id="tab-rewriter"
              >
                <Sparkles className="w-4 h-4 text-pink-400" />
                <span>AI Bullet Rewriter</span>
              </button>

              <button 
                onClick={() => setActiveTab('roadmap')}
                className={`w-full px-6 py-3.5 flex items-center gap-3 transition-all text-left text-sm cursor-pointer ${
                  activeTab === 'roadmap' 
                    ? themeObj.sidebarActive 
                    : themeObj.sidebarBtnHover
                }`}
                id="tab-roadmap"
              >
                <Compass className="w-4 h-4" />
                <span>Career Education Path</span>
              </button>

              <button 
                onClick={() => setActiveTab('applications')}
                className={`w-full px-6 py-3.5 flex items-center gap-3 transition-all text-left text-sm cursor-pointer ${
                  activeTab === 'applications' 
                    ? themeObj.sidebarActive 
                    : themeObj.sidebarBtnHover
                }`}
                id="tab-applications"
              >
                <Users className="w-4 h-4 text-purple-400" />
                <span>Applicant Tracking</span>
              </button>

              <button 
                onClick={() => setActiveTab('manage-resumes')}
                className={`w-full px-6 py-3.5 flex items-center gap-3 transition-all text-left text-sm cursor-pointer ${
                  activeTab === 'manage-resumes' 
                    ? themeObj.sidebarActive 
                    : themeObj.sidebarBtnHover
                }`}
                id="tab-manage-resumes"
              >
                <FileText className="w-4 h-4 text-purple-400" />
                <span>Manage Resumes</span>
              </button>
            </nav>

            {/* Quick Draft Actions */}
            <div className="px-6 space-y-3">
              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest font-mono">
                My Active Drafts ({resumes.length})
              </div>
              
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {resumes.map(r => (
                  <div 
                    key={r.id} 
                    className={`group flex items-center justify-between p-2 rounded-lg text-xs transition-all cursor-pointer ${
                      selectedResumeId === r.id 
                        ? 'bg-purple-500/20 border border-purple-500/30 text-purple-200 font-semibold' 
                        : 'bg-white/5 border border-transparent text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                    onClick={() => {
                      setSelectedResumeId(r.id);
                      if (r.lastAnalysis) {
                        setActiveAnalysis(r.lastAnalysis);
                        setCompletedAdditionalRoadmapSkills([]); // Reset checkmarks for new resume
                      } else {
                        setActiveAnalysis(null);
                      }
                    }}
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <FileText className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      <span className="truncate">{r.title}</span>
                    </div>
                    
                    <div className="flex items-center gap-1 shrink-0">
                      <button 
                        onClick={(e) => { e.stopPropagation(); openEditModal(r); }}
                        className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-500 hover:text-purple-400 transition-all rounded cursor-pointer"
                        title="Edit draft title/content"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      
                      {!r.isCustomSample && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDeleteResume(r.id); }}
                          className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-500 hover:text-red-400 transition-all rounded cursor-pointer"
                          title="Delete draft"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sandbox API State Monitor Indicators */}
          <div className="p-4 bg-[#0a0a0f] border-t border-white/5 space-y-3">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-gray-500">Gemini 3.5 Engine</span>
              <span className="flex items-center gap-1 font-mono text-green-400">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
                Secure Active
              </span>
            </div>
            
            <div className="p-3 rounded-lg bg-purple-500/5 border border-purple-500/10 text-[11px] text-purple-300">
              <div className="font-semibold text-white mb-0.5">Sandbox Credit Status:</div>
              <div className="flex items-center justify-between mt-1">
                <span>Free Tier Tier API</span>
                <span>Unlimited</span>
              </div>
              <div className="w-full bg-white/5 h-1 rounded-full mt-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-full w-[100%]"></div>
              </div>
            </div>
          </div>
        </aside>

        {/* WORKSPACE DYNAMIC PANEL SCROLL VIEW */}
        <main className={`flex-1 overflow-y-auto p-4 md:p-8 space-y-6 md:space-y-8 ${
          isLight 
            ? 'bg-radial from-purple-100/10 via-slate-50 to-slate-50' 
            : isNeutral 
              ? 'bg-radial from-[#e6dec9]/15 via-[#FAF7F2] to-[#FAF7F2]' 
              : 'bg-radial from-[#120f26]/10 via-[#050508] to-[#050508]'
        }`}>
          
          {/* BANNER PRODUCERS IF NO RESUMES ARE AVAILABLE */}
          {resumes.length === 0 && (
            <div className={`${isLight ? 'bg-white border border-slate-200/80 shadow-md' : isNeutral ? 'bg-[#FDFCF7] border border-[#EBE3CD] shadow-md' : 'glass-card'} p-8 rounded-2xl text-center space-y-4 max-w-2xl mx-auto my-12`} id="empty-state-card">
              <div className="w-16 h-16 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto text-purple-400">
                <Upload className="w-8 h-8 animate-bounce" />
              </div>
              <h2 className={`text-xl font-bold font-display ${themeObj.headingColor}`}>Get Started by Loading a Resume</h2>
              <p className={`text-sm ${themeObj.muted}`}>
                To run ATS scoring algorithms and track custom skill developments, upload a file or instantly load one of our sample recruiter profiles.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <button 
                  onClick={loadSampleDevResume}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold ${
                    isLight 
                      ? 'bg-slate-100 text-slate-800 hover:bg-slate-200 border-slate-300' 
                      : isNeutral 
                        ? 'bg-[#EBE3CD]/60 text-[#3B3019] hover:bg-[#EBE3CD] border-[#DDD3C4]' 
                        : 'bg-white/10 text-white hover:bg-white/20 border-white/10'
                  } transition-all border cursor-pointer`}
                >
                  Load Sample Tech Resume
                </button>
                <button 
                  onClick={() => { setActiveTab('optimize'); }}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 transition-all text-white shadow-lg shadow-purple-950/50"
                >
                  Create Custom Draft
                </button>
              </div>
            </div>
          )}

          {/* ACTIVE ANALYZING GLOBAL PROGRESS COMPONENT */}
          {isAnalyzing && (
            <div className={`${isLight ? 'bg-white border-purple-500/30 shadow-md' : isNeutral ? 'bg-[#FDFCF7] border-purple-500/30' : 'glass-card border-glow-purple'} p-8 rounded-2xl max-w-xl mx-auto text-center space-y-5 shadow-xl border`} id="analyzing-progress-container">
              <div className="flex items-center justify-center gap-1.5 text-purple-450">
                <RefreshCw className="w-6 h-6 animate-spin text-purple-500" />
                <span className="font-bold text-lg animate-pulse tracking-wide font-display">Gemini Scanning Platform...</span>
              </div>
              
              <div className="w-full bg-black/15 rounded-full h-2.5 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 h-full transition-all duration-300"
                  style={{ width: `${analysisProgress}%` }}
                ></div>
              </div>
              
              <div className="flex justify-between text-xs text-gray-450 font-mono">
                <span>{analysisStatusText}</span>
                <span className="font-bold">{analysisProgress}%</span>
              </div>

              {/* STEP BY STEP PROGRESS STEPPER */}
              <div className="border-t border-b py-4 my-2 text-left space-y-3" style={{ borderColor: isLight ? '#cbd5e1' : isNeutral ? '#cbd5e1' : 'rgba(255,255,255,0.05)' }}>
                {[
                  { id: 1, text: "📂 Document ingest & Plaintext extraction", limit: 15 },
                  { id: 2, text: "🔎 Keyword Mapping & Frequency analysis", limit: 45 },
                  { id: 3, text: "🤖 Semantic matching with Gemini NLP metrics", limit: 60 },
                  { id: 4, text: "🧠 Missing skill-gaps curriculum drafting", limit: 80 },
                  { id: 5, text: "🎯 Final validation & recruiter polish notes", limit: 99 },
                ].map((step) => {
                  const done = analysisProgress > step.limit;
                  const active = analysisProgress <= step.limit && (step.id === 1 || analysisProgress > (step.id === 2 ? 15 : step.id === 3 ? 45 : step.id === 4 ? 60 : 80));
                  return (
                    <div key={step.id} className="flex items-center gap-2.5 text-xs transition-all">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[9px] font-black shrink-0 ${
                        done 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                          : active 
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 animate-pulse'
                            : 'bg-black/10 text-gray-500 border border-white/5'
                      }`}>
                        {done ? "✓" : step.id}
                      </div>
                      <span className={`font-mono ${
                        done 
                          ? 'text-gray-400 font-medium line-through' 
                          : active 
                            ? 'text-purple-300 font-bold' 
                            : 'text-gray-600'
                      }`}>
                        {step.text}
                      </span>
                      {active && <span className="text-[10px] text-purple-400 animate-pulse font-mono font-semibold ml-auto">processing...</span>}
                    </div>
                  );
                })}
              </div>
              
              <div className={`p-4 rounded-xl ${isLight ? 'bg-slate-50 border-slate-200 text-slate-700' : isNeutral ? 'bg-[#FAF7F2] border-[#EBE3CD] text-[#5A5040]' : 'bg-black/40 border-white/5 text-gray-400'} border text-left font-mono text-[11px] h-24 overflow-hidden relative`}>
                <div className="space-y-1">
                  <p className="text-purple-400">⚡ CLIENT: POST /api/analyze HTTP/1.1</p>
                  <p className="text-emerald-400">✔ Loaded Resume: {activeResumeEntity?.title || 'User draft'}</p>
                  <p className="text-yellow-400">ℹ Optimizing keywords using modern AI semantic parsing...</p>
                  <p className="text-fuchsia-400">✨ Extracting XYZ accomplishments metrics...</p>
                </div>
                <div className={`absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t ${isLight ? 'from-slate-50' : isNeutral ? 'from-[#FAF7F2]' : 'from-[#0d0d12]'} to-transparent pointer-events-none`}></div>
              </div>
            </div>
          )}

          {/* TAB 1: EXECUTIVE DASHBOARD */}
          {activeTab === 'dashboard' && resumes.length > 0 && !isAnalyzing && (
            <div className="space-y-6" id="view-dashboard">
              
              {/* Profile summary card */}
              <div className={`${themeObj.cardBase} p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden`}>
                <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>
                
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-fuchsia-500 flex items-center justify-center font-bold text-lg text-white">
                    {activeResumeEntity?.title.substring(0,2).toUpperCase() || "DF"}
                  </div>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-mono bg-purple-500/10 text-purple-300 px-2 py-0.5 rounded border border-purple-500/20 font-bold">
                      Active Evaluation Selection
                    </span>
                    <h1 className={`text-xl md:text-2xl font-bold whitespace-nowrap ${themeObj.headingColor} font-display mt-1`}>
                      {activeResumeEntity?.title}
                    </h1>
                    <p className={`text-xs ${themeObj.muted} mt-0.5`}>
                      Updated: {activeResumeEntity ? new Date(activeResumeEntity.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}) : '--'} | Target role: {activeAnalysis?.suggestedJobs[0]?.title || 'Multi-Stack Engineer'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto shrink-0 border-t md:border-none border-white/5 pt-3 md:pt-0">
                  <button 
                    onClick={() => {
                      if (activeResumeEntity) {
                        openEditModal(activeResumeEntity);
                      } else {
                        alert("Select a resume from the selection draft first.");
                      }
                    }}
                    className="flex-1 md:flex-initial px-4 py-2 bg-purple-600/20 hover:bg-purple-600/35 border border-purple-500/30 text-xs font-semibold text-purple-300 hover:text-white rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit / Save Resume</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('optimize')}
                    className="flex-1 md:flex-initial px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 font-bold text-xs text-white rounded-xl transition-all shadow-md shadow-purple-950"
                  >
                    Run Fresh Evaluation
                  </button>
                  <button 
                    onClick={() => {
                        if (activeResumeEntity?.lastAnalysis) {
                          alert(`Full text resume content:\n\n${activeResumeEntity.content}`);
                        } else {
                          alert("Draft has no analysis text available.");
                        }
                    }} 
                    className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-gray-300 hover:text-white rounded-xl transition-all"
                  >
                    View Source Text
                  </button>
                </div>
              </div>

              {/* BENTO GRID LEVEL 1: HIGH LEVEL KPI METRICS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Score Widget 1: ATS SCORE */}
                <div className={`${themeObj.cardBase} p-6 flex flex-col justify-between hover:border-purple-500/35 transition-all group`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${themeObj.muted} uppercase tracking-wider`}>ATS Score Rate</span>
                    <span className="p-1 px-2 text-[10px] font-bold text-green-400 bg-green-500/10 rounded-full font-mono">
                      {activeAnalysis ? '+12% Upflow' : 'Ready'}
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className={`text-4xl font-extrabold ${themeObj.headingColor} font-display tracking-tight glow-text-purple`}>
                      {activeAnalysis ? getInteractiveATSScore() : 'N/A'}
                    </span>
                    <span className="text-xs text-gray-500 font-mono">/100 Max</span>
                  </div>
                  
                  {activeAnalysis ? (
                    <div className="mt-4 space-y-1">
                      <div className="w-full bg-black/10 h-1.5 rounded-full overflow-hidden" style={{ background: isLight ? '#f1f5f9' : isNeutral ? '#e6dec9' : 'rgba(255,255,255,0.05)' }}>
                        <div 
                          className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full transition-all duration-1000"
                          style={{ width: `${getInteractiveATSScore()}%` }}
                        ></div>
                      </div>
                      <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-1">
                        <Check className="w-3.5 h-3.5 text-green-400" />
                        <span>Interactive: Boost points via skill checks!</span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-yellow-500 mt-4 leading-relaxed font-mono">
                      No matching metrics yet. Click Tab "ATS Optimizer Scan" to run.
                    </p>
                  )}
                </div>

                {/* Score Widget 2: READABILITY STATUS */}
                <div className={`${themeObj.cardBase} p-6 flex flex-col justify-between hover:border-indigo-500/30 transition-all`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${themeObj.muted} uppercase tracking-wider`}>HR Readability rating</span>
                    <span className="p-1 px-1.5 text-[10px] font-bold text-indigo-400 bg-indigo-500/10 rounded-full font-mono">
                      {activeAnalysis ? 'Clarity A+' : 'Checking'}
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className={`text-3xl font-extrabold ${themeObj.headingColor} font-display tracking-tight`}>
                      {activeAnalysis ? activeAnalysis.readabilityMetrics.clarity : 'N/A'}%
                    </span>
                    <span className="text-xs text-gray-400">Score</span>
                  </div>
                  
                  {activeAnalysis ? (
                    <div className="mt-4 space-y-1.5">
                      <div className="flex justify-between text-[10px] text-gray-550">
                        <span>Grammar: {activeAnalysis.readabilityMetrics.grammar}%</span>
                        <span>Formatting: {activeAnalysis.readabilityMetrics.formatting}%</span>
                      </div>
                      <div className="w-full bg-black/10 h-1 rounded-full overflow-hidden" style={{ background: isLight ? '#f1f5f9' : isNeutral ? '#e6dec9' : 'rgba(255,255,255,0.05)' }}>
                        <div 
                          className="bg-indigo-500 h-full"
                          style={{ width: `${activeAnalysis.readabilityMetrics.formatting}%` }}
                        ></div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 text-xs text-gray-505 text-gray-500 font-mono">Unlock with active scan sequence</div>
                  )}
                </div>

                {/* Score Widget 3: INTERVIEW CHANCE */}
                <div className={`${themeObj.cardBase} p-6 flex flex-col justify-between hover:border-pink-500/30 transition-all`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${themeObj.muted} uppercase tracking-wider`}>Job Match Prediction</span>
                    <span className="p-1 px-1.5 text-[10px] font-bold text-pink-400 bg-pink-500/10 rounded-full font-mono">
                      Probability
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className={`text-4xl font-extrabold ${themeObj.headingColor} font-display tracking-tight glow-text-indigo`}>
                      {activeAnalysis ? getInteractiveChance() : 'N/A'}%
                    </span>
                  </div>
                  
                  {activeAnalysis ? (
                    <div className="mt-4 space-y-1">
                      <div className="w-full bg-black/10 h-1.5 rounded-full overflow-hidden" style={{ background: isLight ? '#f1f5f9' : isNeutral ? '#e6dec9' : 'rgba(255,255,255,0.05)' }}>
                        <div 
                          className="bg-gradient-to-r from-indigo-500 to-pink-500 h-full"
                          style={{ width: `${getInteractiveChance()}%` }}
                        ></div>
                      </div>
                      <p className="text-[10px] text-gray-400 truncate">
                        High response probability for target roles!
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 text-xs text-gray-500">Unevaluated potential</div>
                  )}
                </div>

                {/* Score Widget 4: SKILL GAP PILLS COUNT */}
                <div className={`${themeObj.cardBase} p-6 flex flex-col justify-between`}>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${themeObj.muted} uppercase tracking-wider`}>Skill Gap Markers</span>
                    <span className="p-1 px-1.5 text-[10px] font-bold text-yellow-400 bg-yellow-500/10 rounded-full font-mono">
                      Identified
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className={`text-3xl font-extrabold ${themeObj.headingColor} font-display tracking-tight`}>
                      {activeAnalysis ? activeAnalysis.missingKeywords.length - completedAdditionalRoadmapSkills.length : 'N/A'}
                    </span>
                    <span className="text-xs text-gray-400">Missing Key Elements</span>
                  </div>
                  
                  {activeAnalysis ? (
                    <div className="mt-4 pt-1">
                      <span className="text-[10px] bg-yellow-500/10 text-yellow-500 font-semibold font-mono border border-yellow-500/25 p-1 rounded">
                        {activeAnalysis.matchedKeywords.length + completedAdditionalRoadmapSkills.length} Verified skills
                      </span>
                    </div>
                  ) : (
                    <div className="mt-4 text-xs text-gray-500">No alignment database</div>
                  )}
                </div>

              </div>

              {/* GAMIFICATION ZONE: STREAKS & ACHIEVEMENTS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="gamification-zone">
                
                {/* STREAK & LEVEL TRACKER CARD */}
                <div className={`lg:col-span-5 ${themeObj.cardBase} p-6 flex flex-col justify-between relative overflow-hidden group`}>
                  <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-all pointer-events-none">
                    <Sparkles className="w-24 h-24 text-purple-500 animate-pulse" />
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[10px] uppercase tracking-wider font-bold text-pink-400 font-mono">Engagement Level</span>
                        <h3 className={`text-sm font-bold ${themeObj.headingColor} uppercase tracking-wider font-display`}>
                          Daily Optimization Streak
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5 bg-pink-500/10 text-pink-400 px-3 py-1 rounded-full text-xs font-black font-mono">
                        <span className="animate-bounce">🔥</span> {userStreak} Days
                      </div>
                    </div>

                    <p className={`text-xs ${themeObj.muted} leading-relaxed`}>
                      Your consecutive resume editing streak keeps recruiters active on your application file! Consistent actions yield +25% response chance.
                    </p>

                    {/* Streak Week Tracker Nodes */}
                    <div className="grid grid-cols-7 gap-2.5 pt-2">
                      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => {
                        const active = idx < Math.min(7, userStreak % 7 || 5);
                        return (
                          <div key={idx} className="flex flex-col items-center gap-1">
                            <span className="text-[10px] text-gray-400 font-mono uppercase font-bold">{day}</span>
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black transition-all ${
                              active 
                                ? 'bg-gradient-to-br from-pink-500 to-purple-600 text-white shadow-md shadow-pink-500/25 ring-2 ring-pink-500/20'
                                : isLight ? 'bg-slate-100 border-slate-200 text-slate-400' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD] text-[#5A5040]' : 'bg-white/5 border-white/10 text-gray-600'
                            } border`}>
                              {active ? '✓' : '•'}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Level & Rank widget */}
                  <div className="mt-6 border-t border-white/5 pt-4 space-y-2" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                    <div className="flex justify-between items-center text-xs">
                      <span className={`font-semibold ${themeObj.headingColor}`}>
                        Rank: <span className="text-purple-400 font-bold">Level {Math.floor(userXp / 250) + 1} {userXp >= 750 ? "ATS Grandmaster" : userXp >= 450 ? "Resume Alchemist" : "Pathfinder"}</span>
                      </span>
                      <span className="text-[10px] text-gray-450 font-mono font-semibold">{userXp % 250} / 250 XP</span>
                    </div>
                    {/* XP Progress bar */}
                    <div className="w-full bg-black/15 h-2 rounded-full overflow-hidden" style={{ background: isLight ? '#f1f5f9' : isNeutral ? '#e6dec9' : 'rgba(255,255,255,0.05)' }}>
                      <div 
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all duration-700"
                        style={{ width: `${((userXp % 250) / 250) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* BADGES COLLECTION CARD */}
                <div className={`lg:col-span-7 ${themeObj.cardBase} p-6 flex flex-col justify-between`}>
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-purple-400 font-mono">Interactive Achievements</span>
                    <h3 className={`text-sm font-bold ${themeObj.headingColor} uppercase tracking-wider font-display`}>
                      Professional Badges Showcase
                    </h3>
                    <p className={`text-xs ${themeObj.muted}`}>
                      Unlock certification course nodes, upload mock portfolio structures, and optimize weak achievement bullets to earn professional badges!
                    </p>
                  </div>

                  {/* Badges Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mt-4">
                    {[
                      { id: 'scan-pathfinder', title: 'ATS Scout', desc: 'Scan any resume alignment draft', color: 'from-blue-500 to-indigo-600', icon: 'Scout' },
                      { id: 'xyz-alchemist', title: 'XYZ Alchemist', desc: 'Optimize achievement bullet using AI', color: 'from-purple-500 to-pink-500', icon: 'Alchemist' },
                      { id: 'portfolio-sync', title: 'Git Portfolian', desc: 'Link a portfolio draft repository', color: 'from-emerald-500 to-teal-500', icon: 'Git' },
                      { id: 'interview-ready', title: 'Interview-Ready', desc: 'Attain score of 75% or higher', color: 'from-yellow-500 to-amber-600', icon: 'Interview' },
                      { id: 'cert-seeker', title: 'Cert Seeker', desc: 'Inspect professional training courses', color: 'from-pink-500 to-rose-600', icon: 'Cert' },
                    ].map((badge) => {
                      const unlocked = unlockedBadges.includes(badge.id);
                      return (
                        <div 
                          key={badge.id}
                          className={`p-3 rounded-2xl border text-center flex flex-col justify-between items-center transition-all ${
                            unlocked 
                              ? `bg-black/10 border-white/10 shadow-lg shadow-black/15 scale-102 hover:scale-105` 
                              : isLight ? 'bg-slate-50 border-slate-200 opacity-60' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD] opacity-60' : 'bg-[#06060c] border-[#161622] opacity-40'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${
                            unlocked ? `bg-gradient-to-tr ${badge.color} shadow-lg` : 'bg-gray-500/10 text-gray-500'
                          }`}>
                            {badge.icon === 'Scout' ? (
                              <Compass className="w-5 h-5" />
                            ) : badge.icon === 'Alchemist' ? (
                              <Sparkles className="w-5 h-5 animate-pulse" />
                            ) : badge.icon === 'Git' ? (
                              <Github className="w-5 h-5" />
                            ) : badge.icon === 'Interview' ? (
                              <Award className="w-5 h-5" />
                            ) : (
                              <BookOpen className="w-5 h-5" />
                            )}
                          </div>
                          
                          <div className="mt-2.5">
                            <h4 className={`text-[10px] font-extrabold ${unlocked ? themeObj.headingColor : themeObj.muted} font-display leading-tight truncate`}>
                              {badge.title}
                            </h4>
                            <p className="text-[8px] text-gray-400 leading-tight block mt-0.5 max-h-8 overflow-hidden font-mono text-center">
                              {badge.desc}
                            </p>
                          </div>

                          <div className="mt-2">
                            {unlocked ? (
                              <span className="text-[8px] bg-emerald-500/10 text-emerald-400 font-mono font-semibold px-1 rounded animate-pulse">
                                ACTIVE
                              </span>
                            ) : (
                              <span className="text-[8px] bg-slate-500/10 text-gray-500 font-mono px-1 rounded">
                                LOCKED
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* BENTO LEVEL 2: DETAILED CHARTS & ACTIVE COMPARISON CHANNELS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* LEFT PORTION: REAL-TIME SVG ACCUMULATION CHART */}
                <div className={`lg:col-span-8 ${themeObj.cardBase} p-6 flex flex-col justify-between`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="space-y-1">
                      <h3 className={`text-sm font-bold ${themeObj.headingColor} uppercase tracking-wider font-display`}>Resume ATS Trend Tracker</h3>
                      <p className={`text-xs ${themeObj.muted}`}>Visualization of optimized points across draft version iterations</p>
                    </div>
                    
                    {/* Switcher details */}
                    <div className="flex items-center gap-2 text-xs">
                      <span className="flex items-center gap-1 text-purple-400">
                        <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                        ATS Score
                      </span>
                      <span className="flex items-center gap-1 text-indigo-400">
                        <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                        Interview Chance
                      </span>
                    </div>
                  </div>

                  {/* SVG Chart mapping points */}
                  <div className={`relative py-6 ${isLight ? 'bg-slate-50 border-slate-200' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-black/20 border-white/5'} rounded-xl px-4 border`}>
                    
                    {/* Render dynamic background grid lines */}
                    <div className="absolute inset-x-0 top-1/4 h-px border-t border-dashed" style={{ borderColor: isLight ? '#cbd5e1' : isNeutral ? '#cbd5e1' : 'rgba(255,255,255,0.05)' }}></div>
                    <div className="absolute inset-x-0 top-2/4 h-px border-t border-dashed" style={{ borderColor: isLight ? '#cbd5e1' : isNeutral ? '#cbd5e1' : 'rgba(255,255,255,0.05)' }}></div>
                    <div className="absolute inset-x-0 top-3/4 h-px border-t border-dashed" style={{ borderColor: isLight ? '#cbd5e1' : isNeutral ? '#cbd5e1' : 'rgba(255,255,255,0.05)' }}></div>

                    <div className="relative h-44 w-full flex items-end gap-3.5 md:gap-6 pt-6">
                      
                      {/* Version 1 bar */}
                      <div className="flex-1 flex flex-col justify-end items-center h-full group">
                        <div className="w-full max-w-[35px] bg-purple-500/20 border-t-2 border-purple-500 rounded-t-lg transition-all duration-700 ease-out h-[52%] relative">
                          <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-[#0c0c14] border border-white/10 px-2 py-0.5 rounded text-[10px] text-white font-mono z-20">
                            ATS: 52
                          </div>
                        </div>
                        <div className="w-full max-w-[35px] bg-indigo-500/10 border-t border-indigo-400 rounded-t-lg transition-all duration-700 ease-out h-[35%] mt-1"></div>
                        <span className="text-[10px] text-gray-500 mt-2 font-mono">v1 (Initial)</span>
                      </div>

                      {/* Version 2 bar */}
                      <div className="flex-1 flex flex-col justify-end items-center h-full group">
                        <div className="w-full max-w-[35px] bg-gradient-to-t from-purple-600/40 to-purple-500 border-t-2 border-purple-400 rounded-t-lg transition-all duration-700 ease-out h-[78%] relative">
                          <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-[#0c0c14] border border-white/10 px-2 py-0.5 rounded text-[10px] text-white font-mono z-20 font-bold">
                            ATS: 78
                          </div>
                        </div>
                        <div className="w-full max-w-[35px] bg-indigo-500/20 border-t border-indigo-400 rounded-t-lg transition-all duration-700 ease-out h-[75%] mt-1"></div>
                        <span className="text-[10px] text-gray-500 mt-2 font-mono">v2 (AI Sync)</span>
                      </div>

                      {/* Current Interactive state bar */}
                      <div className="flex-1 flex flex-col justify-end items-center h-full group">
                        <div 
                          className="w-full max-w-[35px] bg-gradient-to-t from-pink-600/50 via-purple-600/45 to-purple-400 border-t-2 border-purple-300 rounded-t-lg transition-all duration-500 relative shadow-lg shadow-purple-500/10"
                          style={{ height: `${getInteractiveATSScore()}%` }}
                        >
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-purple-900 border border-purple-500/40 px-2 py-0.5 rounded text-[10px] text-purple-200 font-mono z-20 font-bold scale-110">
                            {getInteractiveATSScore()}
                          </div>
                        </div>
                        <div 
                          className="w-full max-w-[35px] bg-gradient-to-t from-indigo-600/30 to-indigo-400 border-t-2 border-indigo-300 rounded-t-lg transition-all duration-500 h-[80%] mt-1"
                          style={{ height: `${getInteractiveChance()}%` }}
                        ></div>
                        <span className="text-[10px] text-purple-450 font-bold font-mono">v3 (Interactive)</span>
                      </div>

                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                    <div className={`p-3 ${isLight ? 'bg-slate-100 border-slate-200' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-white/5 border-white/5'} rounded-xl border`}>
                      <span className={`text-xs ${themeObj.muted} block`}>Baseline Version 1</span>
                      <strong className={`text-sm font-semibold ${isLight ? 'text-slate-700' : isNeutral ? 'text-[#3B3019]' : 'text-gray-300'}`}>52 ATS Score</strong>
                    </div>
                    <div className={`p-3 ${isLight ? 'bg-slate-100 border-slate-200' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-white/5 border-white/5'} rounded-xl border`}>
                      <span className={`text-xs ${themeObj.muted} block`}>Current Version Draft</span>
                      <strong className="text-sm font-semibold text-purple-400">{activeAnalysis ? getInteractiveATSScore() : '78'} Score</strong>
                    </div>
                    <div className="p-3 bg-purple-500/10 rounded-xl border border-purple-500/20">
                      <span className="text-xs text-purple-400 block font-semibold flex items-center justify-center gap-0.5">
                        <TrendingUp className="w-3 h-3 text-emerald-400" /> Improvement Rate
                      </span>
                      <strong className={`text-sm font-bold ${themeObj.headingColor}`}>+{activeAnalysis ? getInteractiveATSScore() - 52 : '26'} Points</strong>
                    </div>
                  </div>
                </div>

                {/* RIGHT PORTION: CRITICAL READABILITY FEEDBACK */}
                <div className={`lg:col-span-4 ${themeObj.cardBase} p-6 flex flex-col justify-between`}>
                  <div className="space-y-4">
                    <h3 className={`text-sm font-bold ${themeObj.headingColor} uppercase tracking-wider font-display`}>Recruiter Polish Review</h3>
                    
                    {activeAnalysis ? (
                      <div className="space-y-3">
                        <div className={`p-3 rounded-xl ${isLight ? 'bg-indigo-50 border border-indigo-200/65' : isNeutral ? 'bg-[#FCFAF8] border border-[#EBE3CD]' : 'bg-indigo-500/5 border border-indigo-500/10'} text-xs`}>
                          <span className="font-semibold text-indigo-400 block mb-1">Grammar & Tone</span>
                          <p className={`text-xs ${isLight ? 'text-slate-700' : isNeutral ? 'text-[#5A5040]' : 'text-gray-300'} leading-relaxed font-mono`}>
                            Verbal density matches mid-to-senior levels structure. Some descriptions lack operational quantification metrics.
                          </p>
                        </div>

                        <div className="space-y-2">
                          <span className={`text-xs font-semibold ${themeObj.muted} block uppercase font-mono tracking-wide`}>
                            Recruiter Critical Notes:
                          </span>
                          
                          {activeAnalysis.readabilityMetrics.feedback.map((f, i) => (
                            <div key={i} className={`flex items-start gap-2 text-xs ${isLight ? 'text-slate-700' : isNeutral ? 'text-[#423D33]' : 'text-gray-300'}`}>
                              <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full shrink-0 mt-1.5"></span>
                              <span className="leading-relaxed">{f}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-10 space-y-2">
                        <AlertCircle className="w-10 h-10 text-yellow-500/50 mx-auto" />
                        <p className="text-xs text-gray-400">Run an analysis target scan to pull customized reviewer checklists.</p>
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => setActiveTab('rewriter')}
                    className={`w-full mt-4 py-2.5 ${isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300' : isNeutral ? 'bg-[#E6DEC9]/40 hover:bg-[#E6DEC9]/60 text-[#3B3019] border-[#DDD3C4]' : 'bg-white/5 hover:bg-white/10 text-white border-white/10'} border rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                    <span>Run Bullet Points Revamper</span>
                  </button>
                </div>
              </div>

              {/* BENTO LEVEL 3: JOB COMPATIBILITY MATCHES */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 1. INTERVIEW FACTORS FACTORS */}
                <div className={`lg:col-span-2 ${themeObj.cardBase} p-6`}>
                  <h3 className={`text-sm font-bold ${themeObj.headingColor} uppercase tracking-wider font-display mb-4`}>Interview Probability Analysis</h3>
                  
                  {activeAnalysis ? (
                    <div className="space-y-3.5">
                      {activeAnalysis.interviewFactors.map((fact, idx) => (
                        <div key={idx} className={`flex gap-3 text-xs p-3.5 rounded-xl ${isLight ? 'bg-purple-500/5 border-purple-250/20' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-purple-500/5 border-white/5'} border items-center`}>
                          {idx === 0 ? (
                            <CheckCircle className="w-4.5 h-4.5 text-green-400 shrink-0" />
                          ) : idx === 1 ? (
                            <AlertCircle className="w-4.5 h-4.5 text-yellow-400 shrink-0" />
                          ) : (
                            <Award className="w-4.5 h-4.5 text-indigo-400 shrink-0" />
                          )}
                          <p className={`leading-relaxed font-mono ${isLight ? 'text-slate-800' : isNeutral ? 'text-[#3B3019]' : 'text-gray-300'}`}>{fact}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className={`text-xs ${themeObj.muted} py-6 text-center`}>Unevaluated. Load standard job profile and execute scanner.</p>
                  )}
                </div>

                {/* 2. SUGGESTED JOBS SEEDS */}
                <div className={`${themeObj.cardBase} p-6`}>
                  <h3 className={`text-sm font-bold ${themeObj.headingColor} uppercase tracking-wider font-display mb-4`}>Position Compatibility Matches</h3>
                  
                  <div className="space-y-3">
                    {activeAnalysis ? (
                      activeAnalysis.suggestedJobs.map((jobMatch, idx) => (
                        <div key={idx} className={`p-3.5 rounded-xl ${isLight ? 'bg-slate-50 hover:bg-slate-100 border-slate-200' : isNeutral ? 'bg-[#FCFAF8] hover:bg-[#EBE3CD]/20 border-[#EBE3CD]' : 'bg-white/5 border-white/5 hover:bg-white/10'} border flex justify-between items-center transition-all`}>
                          <div>
                            <span className={`text-xs ${themeObj.muted}`}>{jobMatch.company}</span>
                            <h4 className={`text-xs font-bold ${themeObj.headingColor} font-display`}>{jobMatch.title}</h4>
                          </div>
                          
                          <div className="text-right">
                            <span className="text-xs font-bold text-emerald-500">{jobMatch.matchRate}% Match</span>
                            <span className={`text-[10px] block ${themeObj.muted}`}>ATS score threshold</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6">
                        <p className={`text-xs ${themeObj.muted}`}>Scan for suggested positions matches...</p>
                      </div>
                    )}

                    <div className={`p-3 mt-2 rounded-xl ${isLight ? 'bg-pink-100/50 border-pink-200 text-pink-700' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD] text-[#5A5040]' : 'bg-pink-500/5 border-pink-500/10 text-pink-300'} border flex justify-between items-center text-xs`}>
                      <span>Market Position Rating:</span>
                      <strong className={`${isLight ? 'text-pink-900' : isNeutral ? 'text-[#3B3019]' : 'text-white'} font-mono`}>Top 4% for Node.js</strong>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: ATS OPTIMIZER SCANNER */}
          {activeTab === 'optimize' && !isAnalyzing && (
            <div className="space-y-6 animate-fadeIn" id="view-optimize">
              
              <div className="relative p-6 rounded-3xl overflow-hidden bg-gradient-to-r from-blue-900/40 via-indigo-950/40 to-purple-900/40 border border-indigo-500/20 shadow-md">
                <div className="absolute -right-12 -top-12 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl"></div>
                <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl"></div>
                <div className="relative space-y-1.5">
                  <span className="px-2.5 py-1 text-[10px] uppercase font-mono tracking-widest font-semibold bg-indigo-500/20 text-indigo-300 rounded max-w-max block">
                    ⚡ INTUITIVE NLP ANALYZER
                  </span>
                  <h1 className="text-2xl font-black bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent font-display">
                    Resume Analyzer & ATS Optimizer
                  </h1>
                  <p className={`text-xs ${isLight ? 'text-slate-600' : isNeutral ? 'text-[#807560]' : 'text-gray-300'} max-w-2xl leading-relaxed`}>
                     Compare draft achievements with target job qualifications dynamically. Type or paste your files inside the two visual panels to calculate accurate live match metrics, recover critical skill gaps, and implement Google-grade XYZ formula improvements.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* PANEL 1: INTERACTIVE RESUME TEXT */}
                <div className={`${isLight ? 'bg-white border border-slate-200/90 shadow-sm' : isNeutral ? 'bg-[#FCFAF8] border border-[#EBE3CD]' : 'bg-[#0b0b14] border border-white/5'} rounded-3xl p-6 transition-all shadow-md flex flex-col justify-between border-t-4 border-t-indigo-500`}>
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></div>
                        <span className={`text-xs font-bold ${themeObj.headingColor} uppercase tracking-wider font-display`}>
                          Resume Text Profile
                        </span>
                      </div>
                      
                      <button 
                        onClick={loadSampleDevResume}
                        className="text-[10px] px-2.5 py-1 font-semibold rounded-lg bg-indigo-500/10 hover:bg-indigo-500/25 text-indigo-400 transition-all font-mono cursor-pointer text-right max-w-max"
                      >
                        📂 Preload Sandbox Demo
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <div className="flex-1">
                          <label className={`text-[10px] font-bold ${themeObj.muted} block mb-1 uppercase tracking-wide`}>Active Draft Profile:</label>
                          <select 
                            value={selectedResumeId}
                            onChange={(e) => {
                              setSelectedResumeId(e.target.value);
                              const r = resumes.find(res => res.id === e.target.value);
                              if (r) {
                                setResumeTitle(r.title);
                                setResumeContent(r.content);
                                if (r.lastAnalysis) {
                                  setActiveAnalysis(r.lastAnalysis);
                                } else {
                                  setActiveAnalysis(null);
                                }
                              } else {
                                setActiveAnalysis(null);
                              }
                            }}
                            className={`w-full ${isLight ? 'bg-slate-50 border-slate-350 text-slate-900' : isNeutral ? 'bg-[#FCFAF8] border-[#C8BDAB] text-[#423D33]' : 'bg-[#12121d] border-white/10 text-white'} border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-purple-500 shadow-xs`}
                          >
                            <option value="">-- Start from clean sandbox copy --</option>
                            {resumes.map(r => (
                              <option key={r.id} value={r.id}>{r.title}</option>
                            ))}
                          </select>
                        </div>
                        
                        <div className="w-full sm:w-1/3">
                          <label className={`text-[10px] font-bold ${themeObj.muted} block mb-1 uppercase tracking-wide`}>Title Label:</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Resume v4"
                            value={resumeTitle || "My Resume Draft"}
                            onChange={(e) => setResumeTitle(e.target.value)}
                            className={`w-full ${isLight ? 'bg-slate-50 border-slate-350 text-slate-900' : isNeutral ? 'bg-[#FCFAF8] border-[#C8BDAB] text-[#423D33]' : 'bg-[#12121d] border-white/10 text-white'} border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-purple-500 shadow-xs`}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <div className="flex items-center gap-3">
                            <label className={`text-[10px] font-bold ${themeObj.muted} uppercase tracking-wide`}>Resume Content:</label>
                            {activeAnalysis && (
                              <div className="flex items-center gap-1 border border-white/10 rounded-lg p-0.5 bg-black/10">
                                <button
                                  type="button"
                                  onClick={() => setShowHighlightedPreview(false)}
                                  className={`text-[9px] px-2 py-0.5 rounded font-black transition-all cursor-pointer ${!showHighlightedPreview ? 'bg-purple-600 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                                >
                                  Editor Mode
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setShowHighlightedPreview(true)}
                                  className={`text-[9px] px-2 py-0.5 rounded font-black transition-all cursor-pointer ${showHighlightedPreview ? 'bg-purple-500/30 text-purple-300' : 'text-gray-500 hover:text-gray-300'}`}
                                >
                                  Preview Highlights
                                </button>
                              </div>
                            )}
                          </div>
                          {resumeContent && (
                            <span className="text-[9px] font-mono text-indigo-400">
                              {resumeContent.length} chars
                            </span>
                          )}
                        </div>
                        
                        {showHighlightedPreview ? (
                          renderHighlightedResume()
                        ) : (
                          <textarea 
                            placeholder="Paste details of your professional experience write-ups, active education details, technical stack list, or other achievements here to scan dynamic matches..."
                            rows={11}
                            value={resumeContent}
                            onChange={(e) => setResumeContent(e.target.value)}
                            className={`w-full ${isLight ? 'bg-slate-50 border-slate-350 text-slate-800 focus:bg-white' : isNeutral ? 'bg-[#FAF8F5] border-[#C8BDAB] text-[#423D33]' : 'bg-[#12121d] border-white/10 text-white focus:bg-[#151522]'} border rounded-2xl px-4 py-3.5 text-xs focus:outline-none focus:border-indigo-500 font-mono transition-all shadow-inner placeholder:text-gray-500 pr-5`}
                          ></textarea>
                        )}
                      </div>

                      {/* File Upload zone tucked in beautifully */}
                      <div 
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        className={`border border-dashed rounded-xl p-3 text-center transition-all cursor-pointer ${
                          isLight 
                            ? 'border-slate-300 hover:bg-indigo-50/50' 
                            : isNeutral 
                              ? 'border-[#C8BDAB] hover:bg-[#8C7A5C]/5' 
                              : 'border-white/10 bg-[#12121d]/30 hover:border-purple-500/20'
                        } ${dragActive ? 'border-indigo-500 bg-indigo-500/5' : ''}`}
                        onClick={() => document.getElementById('file-upload-input')?.click()}
                      >
                        <input 
                          type="file" 
                          id="file-upload-input" 
                          className="hidden" 
                          accept=".pdf,.docx,.txt"
                          onChange={handleFileChange} 
                        />
                        <div className="flex items-center justify-center gap-2">
                          <Upload className="w-4 h-4 text-indigo-400 shrink-0" />
                          <span className={`text-[10px] font-semibold ${isLight ? 'text-slate-700' : isNeutral ? 'text-[#423D33]' : 'text-gray-300'}`}>
                            {uploadedFileName ? `Attached File: ${uploadedFileName}` : 'Drag & drop PDF / DOCX file to auto-populate'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* PANEL 2: INTERACTIVE JOB DESCRIPTION */}
                <div className={`${isLight ? 'bg-white border border-slate-200/90 shadow-sm' : isNeutral ? 'bg-[#FCFAF8] border border-[#EBE3CD]' : 'bg-[#0b0b14] border border-white/5'} rounded-3xl p-6 transition-all shadow-md flex flex-col justify-between border-t-4 border-t-purple-500`}>
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse"></div>
                        <span className={`text-xs font-bold ${themeObj.headingColor} uppercase tracking-wider font-display`}>
                          Target Job Requirements
                        </span>
                      </div>
                      
                      {!isAddingJob ? (
                        <button 
                          onClick={() => setIsAddingJob(true)}
                          className="text-[10px] px-2.5 py-1 font-semibold rounded-lg bg-purple-500/10 hover:bg-purple-500/25 text-purple-400 transition-all font-mono cursor-pointer text-right max-w-max"
                        >
                          ➕ Standard New Template
                        </button>
                      ) : (
                        <button 
                          onClick={() => setIsAddingJob(false)}
                          className="text-[10px] px-2.5 py-1 font-semibold rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all font-mono cursor-pointer text-right max-w-max"
                        >
                          Cancel Form
                        </button>
                      )}
                    </div>

                    <div className="space-y-3">
                      
                      {/* Job Selection Controls */}
                      {!isAddingJob ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className={`text-[10px] font-bold ${themeObj.muted} block mb-1 uppercase tracking-wide`}>Benchmark Targets:</label>
                            <select 
                              value={selectedJobId}
                              onChange={(e) => {
                                setSelectedJobId(e.target.value);
                                const j = jobs.find(job => job.id === e.target.value);
                                if (j) {
                                  setCustomJobTitle(j.title);
                                  setCustomJobCompany(j.company || '');
                                  setCustomJobText(j.descriptionText);
                                }
                              }}
                              className={`w-full ${isLight ? 'bg-slate-50 border-slate-350 text-slate-900' : isNeutral ? 'bg-[#FCFAF8] border-[#C8BDAB] text-[#423D33]' : 'bg-[#12121d] border-white/10 text-white'} border rounded-xl px-3 py-2 text-xs focus:outline-none`}
                            >
                              <option value="">-- Direct typing custom job --</option>
                              {jobs.map(j => (
                                <option key={j.id} value={j.id}>{j.title} at {j.company || "Company"}</option>
                              ))}
                            </select>
                          </div>
                          
                          <div>
                            <label className={`text-[10px] font-bold ${themeObj.muted} block mb-1 uppercase tracking-wide`}>Role / Company Label:</label>
                            <div className="flex gap-1.5">
                              <input 
                                type="text" 
                                placeholder="Role" 
                                value={customJobTitle || "Backend Architect"}
                                onChange={(e) => setCustomJobTitle(e.target.value)}
                                className={`w-full ${isLight ? 'bg-slate-50 border-slate-350 text-slate-900' : isNeutral ? 'bg-[#FCFAF8] border-[#C8BDAB] text-[#423D33]' : 'bg-[#12121d] border-white/10 text-white'} border rounded-xl px-2.5 py-2 text-xs focus:outline-none`}
                              />
                              <input 
                                type="text" 
                                placeholder="Company" 
                                value={customJobCompany || "Global Corp"}
                                onChange={(e) => setCustomJobCompany(e.target.value)}
                                className={`w-full ${isLight ? 'bg-slate-50 border-slate-350 text-slate-900' : isNeutral ? 'bg-[#FCFAF8] border-[#C8BDAB] text-[#423D33]' : 'bg-[#12121d] border-white/10 text-white'} border rounded-xl px-2.5 py-2 text-xs focus:outline-none`}
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* Add Position Form inline */
                        <div className={`p-3 rounded-xl border ${isLight ? 'bg-indigo-50/20 border-slate-300' : isNeutral ? 'bg-[#FAF8F5] border-[#DDD3C4]' : 'bg-white/5 border-white/10'} grid grid-cols-1 sm:grid-cols-2 gap-2`}>
                          <input 
                            type="text" 
                            placeholder="Target Position Title"
                            value={customJobTitle}
                            onChange={(e) => setCustomJobTitle(e.target.value)}
                            className={`w-full ${isLight ? 'bg-white border-slate-350 text-slate-900' : isNeutral ? 'bg-[#FCFAF8] border-[#C8BDAB] text-[#423D33]' : 'bg-[#12121d] border-white/10 text-white'} border rounded-xl px-3 py-1.5 text-xs focus:outline-none`}
                          />
                          <input 
                            type="text" 
                            placeholder="Hiring Company Name"
                            value={customJobCompany}
                            onChange={(e) => setCustomJobCompany(e.target.value)}
                            className={`w-full ${isLight ? 'bg-white border-slate-350 text-slate-900' : isNeutral ? 'bg-[#FCFAF8] border-[#C8BDAB] text-[#423D33]' : 'bg-[#12121d] border-white/10 text-white'} border rounded-xl px-3 py-1.5 text-xs focus:outline-none`}
                          />
                          <div className="sm:col-span-2 flex gap-2 pt-1 border-t mt-1" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                            <button 
                              onClick={handleCreateJob}
                              disabled={!customJobTitle || !customJobText}
                              className="px-4 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 font-bold text-xs rounded-lg text-white disabled:opacity-40 shadow-xs"
                            >
                              Add Position Target
                            </button>
                            <button 
                              onClick={() => setIsAddingJob(false)}
                              className="px-3 py-1.5 bg-slate-500/20 hover:bg-slate-500/30 text-xs rounded-lg"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className={`text-[10px] font-bold ${themeObj.muted} uppercase tracking-wide`}>Job Specifications & Keywords:</label>
                          {customJobText && (
                            <span className="text-[9px] font-mono text-purple-400">
                              {customJobText.length} chars
                            </span>
                          )}
                        </div>
                        <textarea 
                          placeholder="Paste target job responsibilities, checklist requirements, roles, active tech profiles, or ideal parameters here to calculate compatibility..."
                          rows={11}
                          value={customJobText}
                          onChange={(e) => {
                            setCustomJobText(e.target.value);
                          }}
                          className={`w-full ${isLight ? 'bg-slate-50 border-slate-350 text-slate-800 focus:bg-white' : isNeutral ? 'bg-[#FAF8F5] border-[#C8BDAB] text-[#423D33]' : 'bg-[#12121d] border-white/10 text-white focus:bg-[#151522]'} border rounded-2xl px-4 py-3.5 text-xs focus:outline-none focus:border-purple-500 font-mono transition-all shadow-inner placeholder:text-gray-500 pr-5`}
                        ></textarea>
                      </div>

                      {/* Small Quick-clear helper */}
                      <div className="flex justify-end pt-1">
                        <button 
                          onClick={() => { setCustomJobText(""); setResumeContent(""); }}
                          className="text-[10px] text-gray-550 hover:text-red-500 transition-all flex items-center gap-1 cursor-pointer"
                        >
                          🧹 Clear Sandbox Panels
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* GLOWING BUTTON BELOW PANELS */}
              <div className="flex justify-center pt-2">
                <button 
                  onClick={runATSAnalysisOnCurrentPanels}
                  disabled={!resumeContent.trim() || !customJobText.trim()}
                  className="px-10 py-4 text-sm font-extrabold uppercase tracking-widest text-white rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:via-indigo-500 hover:to-purple-500 shadow-[0_0_20px_rgba(79,70,229,0.45)] hover:shadow-[0_0_35px_rgba(139,92,246,0.7)] transform hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 disabled:opacity-40 disabled:hover:scale-100 disabled:shadow-none flex items-center justify-center gap-2.5 cursor-pointer"
                  id="btn-trigger-analysis"
                >
                  <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
                  <span>Analyze Resume</span>
                </button>
              </div>

              {/* RESULTS CARD LAYOUT */}
              <div className="space-y-6">
                {activeAnalysis ? (
                  <div className={`${isLight ? 'bg-white border border-slate-200/90 shadow-lg' : isNeutral ? 'bg-[#FCFAF8] border border-[#EBE3CD]' : 'bg-[#0b0b14]/90 border border-white/5'} rounded-3xl p-6 md:p-8 transition-all relative overflow-hidden`} id="active-results-container">
                    
                    {/* Background glows */}
                    <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="absolute left-0 bottom-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>

                    {/* Gradient Header badge */}
                    <div className="border-b pb-6 mb-6" style={{ borderColor: isLight ? '#cbd5e1' : isNeutral ? '#ebdcb7' : 'rgba(255,255,255,0.05)' }}>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 px-3 py-1 text-[10px] font-bold uppercase tracking-widest bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/25">
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                            SCAN COMPLETE & OPTIMIZED
                          </span>
                          <h2 className={`text-xl font-black ${themeObj.headingColor} tracking-tight font-display`}>
                            Recruiter Match Report
                          </h2>
                          <p className={`text-xs ${themeObj.muted}`}>
                            Based on target profile: <strong className="text-indigo-400 font-mono text-[11px]">{customJobTitle || "Benchmark position"} ({customJobCompany || "Platform partner"})</strong>
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-3 bg-indigo-500/5 px-4 py-2 rounded-2xl border border-indigo-500/10">
                          <span className="text-[10px] font-bold font-mono text-indigo-400 uppercase">SYSTEM ENGINE:</span>
                          <span className="text-xs font-extrabold text-[#3b82f6] dark:text-[#8b5cf6]">Gemini-3.5-Flash</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      
                      {/* circular ATS score visualization - COLUMN 1 */}
                      <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 border rounded-2xl" style={{ borderColor: isLight ? '#cbd5e1' : isNeutral ? '#ebdcb7' : "rgba(255,255,255,0.05)" }}>
                        <div className="space-y-4 text-center w-full flex flex-col items-center">
                          <span className={`text-[10px] font-bold ${themeObj.muted} font-mono uppercase tracking-widest`}>
                            Calculated Match Index
                          </span>
                          
                          {/* Rich circular animated gauge */}
                          <div className="relative flex items-center justify-center" style={{ width: 140, height: 140 }}>
                            <svg className="transform -rotate-90" width={140} height={140}>
                              {/* Background gray ring */}
                              <circle
                                cx={70}
                                cy={70}
                                r={60}
                                className="stroke-slate-200 dark:stroke-white/10"
                                strokeWidth={10}
                                fill="transparent"
                              />
                              {/* Foreground progress circle */}
                              <circle
                                cx={70}
                                cy={70}
                                r={60}
                                stroke="url(#glowingAtsGradient)"
                                strokeWidth={10}
                                strokeDasharray={376.99} // 2 * Math.PI * 60
                                strokeDashoffset={376.99 - (getInteractiveATSScore() / 100) * 376.99}
                                strokeLinecap="round"
                                fill="transparent"
                                className="transition-all duration-1000 ease-out"
                              />
                              <defs>
                                <linearGradient id="glowingAtsGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                  <stop offset="0%" stopColor="#3b82f6" /> {/* Blue */}
                                  <stop offset="60%" stopColor="#8b5cf6" /> {/* Purple */}
                                  <stop offset="100%" stopColor="#ec4899" /> {/* Pink */}
                                </linearGradient>
                              </defs>
                            </svg>
                            <div className="absolute flex flex-col items-center justify-center">
                              <span className={`text-4xl font-extrabold tracking-tighter ${isLight ? "text-slate-850" : isNeutral ? "text-[#3B3019]" : "text-white"}`}>
                                {getInteractiveATSScore()}%
                              </span>
                              <span className="text-[8px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-widest">
                                ATS SCORE
                              </span>
                            </div>
                          </div>

                          {/* Secondary Readability indicator */}
                          <div className="w-full text-center space-y-2 pt-2 border-t" style={{ borderColor: isLight ? '#cbd5e1' : isNeutral ? '#ebdcb7' : 'rgba(255,255,255,0.05)' }}>
                            <div className="flex items-center justify-between text-xs px-2">
                              <span className={themeObj.muted}>Clarity & Formatting:</span>
                              <strong className={`${isLight ? 'text-slate-805' : isNeutral ? 'text-[#3B3019]' : 'text-[#a78bfa]'}`}>{activeAnalysis.readabilityScore}%</strong>
                            </div>
                            <div className="w-full bg-slate-300 dark:bg-white/5 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${activeAnalysis.readabilityScore}%` }}></div>
                            </div>
                          </div>

                          <div className={`p-3 rounded-xl mt-2 text-center w-full ${isLight ? 'bg-indigo-50/70 border border-slate-205 text-indigo-800' : isNeutral ? 'bg-[#FCFAF8] border border-[#EBE3CD] text-[#5A5040]' : 'bg-indigo-500/5 border border-indigo-500/10 text-indigo-400'} text-[11px] leading-relaxed font-mono`}>
                             💡 <strong className="font-bold">Match Summary:</strong> Click missing core keyword tags below once acquired to upgrade the live score dynamically.
                          </div>
                        </div>
                      </div>

                      {/* circular ATS score visualization - COLUMN 2/3 */}
                      <div className="lg:col-span-8 space-y-6">
                        
                        {/* SKILL SUGGESTIONS SECTION */}
                        <div className="space-y-4">
                          <h3 className={`text-xs font-bold uppercase tracking-widest font-mono flex items-center gap-1.5 ${themeObj.headingColor}`}>
                            <Compass className="w-4.5 h-4.5 text-blue-500" />
                            Skill Suggestions & Keywords Match
                          </h3>

                          <div className="space-y-3">
                            {/* MATCHED SKILLS PILLS */}
                            <div>
                              <span className={`text-[10px] font-bold uppercase ${themeObj.muted} block mb-1.5`}>
                                Matched/In-use Skills ({activeAnalysis.matchedKeywords.length + completedAdditionalRoadmapSkills.length})
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {activeAnalysis.matchedKeywords.map((kw, i) => (
                                  <span 
                                    key={i} 
                                    className="px-2.5 py-1 bg-emerald-500/10 text-emerald-650 dark:text-emerald-400 border border-emerald-500/15 rounded-full font-mono text-[10px] flex items-center gap-1"
                                  >
                                    <span className="w-1.5 h-1.5 bg-emerald-450 rounded-full font-bold"></span>
                                    {kw}
                                  </span>
                                ))}
                                {completedAdditionalRoadmapSkills.map((kw, i) => (
                                  <span 
                                    key={i} 
                                    className="px-2.5 py-1 bg-indigo-500/15 text-indigo-650 dark:text-indigo-300 border border-indigo-500/20 rounded-full font-mono text-[10px] flex items-center gap-1 animate-pulse"
                                  >
                                    <Check className="w-3 h-3 text-emerald-450 shrink-0" />
                                    {kw} (Acquired)
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* MISSING CORE SKILLS */}
                            <div>
                              <span className={`text-[10px] font-bold uppercase ${themeObj.muted} block mb-1.5`}>
                                Suggested/Missing Gaps ({activeAnalysis.missingKeywords.length - completedAdditionalRoadmapSkills.length})
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {activeAnalysis.missingKeywords
                                  .filter(kw => !completedAdditionalRoadmapSkills.includes(kw))
                                  .map((kw, i) => (
                                    <span 
                                      key={i} 
                                      className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/15 rounded-full font-mono text-[10px] flex items-center gap-1.5 cursor-pointer hover:scale-[1.02] transform transition-all shadow-xs"
                                      onClick={() => toggleSkillAcquiredRoadmap(kw)}
                                      title="Click to toggle skill as checklist completed and inspect instant match score projection upgrades!"
                                    >
                                      <span className="w-1.5 h-1.5 bg-rose-400 rounded-full shrink-0"></span>
                                      <span className="font-semibold">{kw}</span>
                                      <span className="text-[9px] bg-rose-500/16 text-rose-800 dark:text-rose-300 px-1 py-0.2 rounded font-sans font-black">+5 Score</span>
                                    </span>
                                  ))}
                              </div>
                              <p className={`text-[9.5px] mt-1.5 ${themeObj.muted} font-mono italic`}>
                                💡 Tip: Close skills gaps! Tap missing tags above to learn item parameters and trigger live ATS upgraded score forecasts.
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* IMPROVEMENT TIPS & CHECKS */}
                        <div className="space-y-4 pt-4 border-t" style={{ borderColor: isLight ? '#cbd5e1' : isNeutral ? '#ebdcb7' : 'rgba(255,255,255,0.05)' }}>
                          <h3 className={`text-xs font-bold uppercase tracking-widest font-mono flex items-center gap-1.5 ${themeObj.headingColor}`}>
                            <Award className="w-4.5 h-4.5 text-purple-500" />
                            ATS Readability Improvement Tips
                          </h3>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            
                            {/* TIPS SECTION: FORMATTING CRITIQUES */}
                            <div className={`p-4 rounded-xl ${isLight ? 'bg-slate-50 border-slate-200' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-white/5 border-white/5'} border space-y-3`}>
                              <span className="text-[10px] font-bold uppercase text-indigo-400 tracking-wider font-mono block">Recruiter Review Board:</span>
                              
                              <div className="space-y-2">
                                {activeAnalysis.readabilityMetrics.feedback.map((tip, idx) => (
                                  <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700 dark:text-gray-300">
                                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full shrink-0 mt-1.5 animate-pulse"></span>
                                    <p className="leading-relaxed font-sans">{tip}</p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* TIPS SECTION: XYZ QUANTIFICATIONS BULLETS */}
                            <div className={`p-4 rounded-xl ${isLight ? 'bg-slate-50 border-slate-200' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-white/5 border-white/5'} border space-y-3`}>
                              <span className="text-[10px] font-bold uppercase text-purple-400 tracking-wider font-mono block">Quantified Metric Improvements:</span>
                              
                              <div className="space-y-2">
                                {activeAnalysis.quantifiedAchievements.map((rew, i) => (
                                  <div key={i} className="p-2.5 rounded-lg bg-purple-500/5 border border-purple-500/10 space-y-1">
                                    <div className="flex justify-between items-center text-[8.5px] font-mono hover:underline text-rose-500 line-through">
                                      <span>Original:</span>
                                      <span>"{rew.original}"</span>
                                    </div>
                                    <div className="text-[10px] font-sans leading-tight text-emerald-500 font-bold">
                                      ✨ Google XYZ Formulated:
                                    </div>
                                    <div className={`text-[10.5px] font-mono leading-relaxed italic ${isLight ? 'text-slate-800' : isNeutral ? 'text-[#3B3019]' : 'text-slate-200'} select-all`}>
                                      "{rew.rewritten}"
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                          </div>
                        </div>

                      </div>

                    </div>

                  </div>
                ) : (
                  /* EMPTY STATE RESULTS */
                  <div className={`${themeObj.cardBase} p-12 text-center space-y-4`} id="empty-results-fallback">
                    <Compass className="w-12 h-12 text-indigo-500/40 shrink-0 mx-auto animate-pulse" />
                    <div className="space-y-1 max-w-md mx-auto">
                      <h3 className={`text-sm font-bold uppercase tracking-wider font-display ${themeObj.headingColor}`}>Awaiting scanner parameters</h3>
                      <p className={`text-xs ${themeObj.muted}`}>
                        Pasted copy-paste fields are saved dynamically relative to active templates. Modify experience lines inside the two input box panels above and select <strong className="text-purple-400">Analyze Resume</strong> to launch evaluation algorithms.
                      </p>
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 3: AI RESUME BULLET WRITER */}
          {activeTab === 'rewriter' && (
            <div className="space-y-6" id="view-rewriter">
              
              <div className="space-y-1">
                <h1 className={`text-2xl font-extrabold ${themeObj.headingColor} font-display bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent`}>
                  XYZ Achievement Bullet Revampers
                </h1>
                <p className={`text-sm ${themeObj.muted}`}>
                  Formulate elite impact bullets: Accomplished [X], measured by [Y], through activity [Z].
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* PLAYGROUND EDITOR PANEL */}
                <div className={`lg:col-span-7 ${themeObj.cardBase} p-6 space-y-4`}>
                  <div className="flex justify-between items-center border-b pb-3" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                    <span className="text-xs font-bold text-white uppercase tracking-wider font-display">
                      Enter Weak Achievement Line
                    </span>
                    <button 
                      onClick={() => setOriginalBullet("Responsible for building React forms and fixing system SQL errors.")}
                      className="text-[10px] text-purple-400 hover:text-white font-mono"
                    >
                      Use Weak Spec Template
                    </button>
                  </div>

                  <div className="space-y-4">
                    <textarea 
                      placeholder="e.g., 'I made a dashboard and added multiple features.'..."
                      rows={4}
                      value={originalBullet}
                      onChange={(e) => setOriginalBullet(e.target.value)}
                      className={`w-full ${isLight ? 'bg-white border-slate-350 text-slate-800' : isNeutral ? 'bg-[#FCFAF8] border-[#C8BDAB] text-[#423D33]' : 'bg-[#12121d] border-white/10 text-white'} border rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-purple-500 font-mono`}
                    ></textarea>

                    <button 
                      onClick={triggerBulletRewrite}
                      disabled={isRewriting || !originalBullet.trim()}
                      className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 font-bold text-xs tracking-wider uppercase text-white rounded-xl transition-all shadow-md shadow-purple-950 flex items-center justify-center gap-1.5"
                    >
                      {isRewriting ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Gemini rewriting bullet...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-pink-300" />
                          <span>Optimize Achievement Metric</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* ACTIVE REWRITTEN ACHIEVEMENT CONTAINER */}
                  {rewrittenBullet && (
                    <div className={`mt-6 p-5 rounded-2xl ${isLight ? 'bg-purple-50/70 border-purple-200 shadow-sm' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-purple-500/10 border-purple-500/20'} border relative space-y-4 animate-shimmer`} id="rewritten-bullet-card">
                      <span className="absolute top-3 right-4 text-[9px] bg-purple-500/30 text-purple-600 dark:text-purple-200 font-mono rounded px-2 py-0.5 uppercase font-bold">
                        {rewrittenBullet.impactCategory} Impact
                      </span>

                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider block">Before (Weak line):</span>
                        <p className={`text-xs ${isLight ? 'text-slate-600' : isNeutral ? 'text-[#807560]' : 'text-gray-400'} italic font-mono leading-relaxed`}>
                          "{rewrittenBullet.original}"
                        </p>
                      </div>

                      <div className="space-y-1.5 border-t border-white/5 pt-3">
                        <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider block flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> High Impact Rewrite (Google XYZ structure):
                        </span>
                        <p className={`text-sm ${themeObj.headingColor} font-semibold leading-relaxed font-sans select-all`}>
                          "{rewrittenBullet.rewritten}"
                        </p>
                      </div>

                      <div className="flex gap-2 justify-end pt-2">
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(rewrittenBullet.rewritten);
                            alert("Copied to clipboard!");
                          }}
                          className={`px-3.5 py-1.5 ${isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300' : isNeutral ? 'bg-[#E6DEC9]/40 hover:bg-[#E6DEC9]/60 text-[#3B3019] border-[#DDD3C4]' : 'bg-white/5 hover:bg-white/10 text-white border-white/10'} border rounded-lg text-[11px] font-mono flex items-center gap-1 cursor-pointer`}
                        >
                          <Copy className="w-3 h-3" /> Copy Line
                        </button>
                        
                        <button 
                          onClick={() => {
                            // Find active draft and append or alert
                            if (activeResumeEntity) {
                              setResumeContent(prev => prev + `\n- ${rewrittenBullet.rewritten}`);
                              alert(`Appended directly to current resume draft: "${activeResumeEntity.title}"!`);
                            } else {
                              alert("Please create or choose an active resume draft on the Optimize panel.");
                            }
                          }}
                          className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 rounded-lg text-[11px] font-bold text-white flex items-center gap-1"
                        >
                          <PlusCircle className="w-3 h-3" /> Append to draft
                        </button>
                      </div>
                    </div>
                  )}

                </div>

                {/* HISTORICAL WORK RECORD GUIDE PANEL */}
                <div className="lg:col-span-5 space-y-6">
                  
                  <div className={`${themeObj.cardBase} p-6 space-y-4`}>
                    <h3 className={`text-sm font-bold ${themeObj.headingColor} uppercase tracking-wider font-display`}>
                      Why does the Google XYZ formula work?
                    </h3>
                    <p className={`text-xs ${themeObj.muted} leading-relaxed font-mono`}>
                      Applicant Tracking Systems (ATS) identify context verbs and target metrics over simple descriptions. 
                      Instead of mentioning "responsible for tracking accounts" write exactly what metrics changed after your code deployment.
                    </p>

                    <div className={`p-3.5 rounded-xl ${isLight ? 'bg-slate-50 border-slate-200' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-black/30 border-white/5'} border space-y-2.5`}>
                      <div className={`text-xs ${isLight ? 'text-slate-700' : isNeutral ? 'text-[#3B3019]' : 'text-gray-300'}`}>
                        <strong className="text-purple-500 block">X: Accomplishment</strong>
                        <em>Engineered a custom memory cache...</em>
                      </div>
                      <div className={`text-xs ${isLight ? 'text-slate-700' : isNeutral ? 'text-[#3B3019]' : 'text-gray-300'}`}>
                        <strong className="text-pink-500 block">Y: Quantified Metric Result</strong>
                        <em>minimizing downstream cloud load times by 45%...</em>
                      </div>
                      <div className={`text-xs ${isLight ? 'text-slate-700' : isNeutral ? 'text-[#3B3019]' : 'text-gray-300'}`}>
                        <strong className="text-indigo-500 block">Z: Practical Methodology</strong>
                        <em>by integrating a secure local Redis database.</em>
                      </div>
                    </div>
                  </div>

                  {rewriteHistory.length > 0 && (
                    <div className={`${themeObj.cardBase} p-5 space-y-3`}>
                      <span className={`text-[11px] font-bold ${themeObj.muted} uppercase tracking-widest font-mono block`}>
                        Recent Playground Runs ({rewriteHistory.length})
                      </span>
                      <div className="space-y-2.5 max-h-48 overflow-y-auto">
                        {rewriteHistory.map((hist, i) => (
                          <div key={i} className={`p-2.5 rounded ${isLight ? 'bg-slate-50 border border-slate-200' : isNeutral ? 'bg-[#FCFAF8] border border-[#EBE3CD]' : 'bg-white/5'} text-[11px] space-y-1`}>
                            <span className="text-gray-500 block font-mono">Original: {hist.original}</span>
                            <span className={`font-semibold ${themeObj.headingColor} font-sans`}>Optimized: {hist.rewritten}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>

              </div>

            </div>
          )}

          {/* TAB 4: CAREER MILESTONES & ROADMAPS */}
          {activeTab === 'roadmap' && (
            <div className="space-y-6" id="view-roadmap">
              
              <div className="space-y-1">
                <h1 className={`text-2xl font-extrabold ${themeObj.headingColor} font-display glow-text-indigo`}>
                  Missing Skills Training Roadmaps
                </h1>
                <p className={`text-sm ${themeObj.muted}`}>
                  Targeted learning paths, real recommended certification courses, and practical portfolio architectures.
                </p>
              </div>

              {activeAnalysis ? (
                <div className="space-y-6 animate-fadeIn">
                  {/* INTERACTIVE GUIDE: HOW TO COMPLETE ROADMAP */}
                  <div className={`${themeObj.cardBase} p-6 border-purple-500/20 shadow-lg relative overflow-hidden`} id="interactive-roadmap-guide">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center border-b pb-4 mb-4" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-purple-600 text-white px-2 py-0.5 rounded-full font-mono uppercase font-bold tracking-wider">Certified Program Guide</span>
                          <span className="text-xs text-purple-400 font-mono font-bold animate-pulse">● Live Interactive Study Track</span>
                        </div>
                        <h2 className={`text-md md:text-lg font-bold ${themeObj.headingColor} font-display mt-1`}>
                          🎓 Roadmap Academy: How to Complete Your Career Milestone Gaps
                        </h2>
                        <p className={`text-xs ${themeObj.muted}`}>
                          Follow this 3-step masterclass to eliminate all resume gaps, boost your search score, and export your updated profile.
                        </p>
                      </div>

                      {/* Tracker Progress */}
                      {(() => {
                        const closed = completedAdditionalRoadmapSkills.length;
                        const total = activeAnalysis.missingKeywords.length;
                        const pct = Math.round((closed / total) * 100) || 0;
                        return (
                          <div className={`p-4 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-200' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-black/30 border-white/5'} shrink-0 text-right min-w-[200px]`}>
                            <div className="flex justify-between items-center mb-1 text-xs">
                              <span className={`${themeObj.formLabel} font-mono`}>Track Closed:</span>
                              <strong className={`${themeObj.headingColor} font-bold`}>{closed} / {total} Gaps</strong>
                            </div>
                            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden mb-1.5">
                              <div className="bg-purple-500 h-full transition-all duration-500" style={{ width: `${pct}%` }}></div>
                            </div>
                            <span className="text-[10px] font-mono block text-purple-400 font-semibold text-center md:text-right">
                              {pct === 100 
                                ? "🎉 100% Closed! Resume fully optimized!" 
                                : pct >= 50 
                                  ? `🚀 Good progress! ${pct}% Optimized` 
                                  : `✏️ Step-by-Step progress: ${pct}% Done`}
                            </span>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Step Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-sans pt-1">
                      <div className={`p-3.5 rounded-xl border ${isLight ? 'bg-slate-50/50 border-slate-150' : 'bg-white/5 border-white/5'}`}>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-xs font-mono">1</span>
                          <span className={`text-xs font-bold ${themeObj.headingColor}`}>Explore Materials</span>
                        </div>
                        <p className={`text-[11px] ${themeObj.text} leading-relaxed`}>
                          Expand any skill gap module below and click <strong>"Top Syllabus Picks"</strong> to view curriculum platforms like Coursera & Udemy.
                        </p>
                      </div>

                      <div className={`p-3.5 rounded-xl border ${isLight ? 'bg-slate-50/50 border-slate-150' : 'bg-white/5 border-white/5'}`}>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="w-5 h-5 rounded-full bg-pink-500/20 text-pink-400 flex items-center justify-center font-bold text-xs font-mono">2</span>
                          <span className={`text-xs font-bold ${themeObj.headingColor}`}>Build & Deploy Code</span>
                        </div>
                        <p className={`text-[11px] ${themeObj.text} leading-relaxed`}>
                          Code the <strong>"Portfolio Builder Blueprint"</strong> project, push to GitHub, and sync your repository link with the sandbox to simulate a live deployment.
                        </p>
                      </div>

                      <div className={`p-3.5 rounded-xl border ${isLight ? 'bg-slate-50/50 border-slate-150' : 'bg-white/5 border-white/5'}`}>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs font-mono">3</span>
                          <span className={`text-xs font-bold ${themeObj.headingColor}`}>Graduate Gaps</span>
                        </div>
                        <p className={`text-[11px] ${themeObj.text} leading-relaxed`}>
                          Click <strong>"Confirm Skill Gaps Are Met"</strong> once you master the tech. This instantly upgrades your mock-projected interactive ATS score by <strong>+5 PTS</strong> and awards <strong>+80 XP</strong>!
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    {/* LEFT DETAILED PATHWAYS */}
                    <div className="lg:col-span-8 space-y-6">
                    
                    <div className={`${themeObj.cardBase} p-6`}>
                      <div className="flex items-center justify-between border-b pb-4 mb-6" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                        <span className={`text-xs font-bold ${themeObj.headingColor} uppercase tracking-wider font-display`}>
                          Milestone Curriculum Milestones
                        </span>
                        <span className="text-xs text-purple-400 font-mono">
                          {completedAdditionalRoadmapSkills.length} / {activeAnalysis.missingKeywords.length} Gaps Closed
                        </span>
                      </div>

                      <div className="space-y-8 relative pl-6 border-l border-white/10">
                        {activeAnalysis.careerRoadmap.milestones.map((ms, idx) => (
                          <div key={idx} className="relative space-y-4">
                            
                            {/* Milestone absolute dot design */}
                            <div className="absolute -left-[31px] top-1 w-4.5 h-4.5 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 border border-[#050508] flex items-center justify-center text-[10px] text-white font-bold font-mono">
                              {idx + 1}
                            </div>

                            <div className="space-y-1">
                              <span className="text-xs text-purple-400 uppercase font-mono tracking-wider block">
                                {ms.phase}
                              </span>
                              <div className="flex flex-wrap gap-2 pt-1">
                                {ms.skills.map((sk, kIdx) => (
                                  <span key={kIdx} className={`px-2 py-0.5 ${isLight ? 'bg-slate-100 border-slate-200' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-white/5 border-white/5'} border rounded text-xs font-mono ${isLight ? 'text-slate-800' : isNeutral ? 'text-[#3B3019]' : 'text-gray-350'}`}>
                                    {sk}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <ul className="space-y-2">
                              {ms.actionItems.map((item, actIdx) => (
                                <li key={actIdx} className={`flex items-start gap-2.5 text-xs ${isLight ? 'text-slate-700' : isNeutral ? 'text-[#423D33]' : 'text-gray-300'}`}>
                                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                  <span className="leading-relaxed">{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* COURSES AND PROJECT SPECIFICATIONS */}
                    <div className="space-y-4">
                      <span className={`text-xs font-bold ${themeObj.muted} uppercase tracking-widest font-mono block`}>
                        Recommended Education Gaps Courses & Projects
                      </span>

                      <div className="grid grid-cols-1 gap-4">
                        {activeAnalysis.skillGaps.map((gap, idx) => {
                          const isExpanded = expandedGapSkills.includes(gap.skill);
                          const progressInfo = skillProgress[gap.skill] || {
                            courseVisited: false,
                            certCompleted: false,
                            githubRepo: '',
                            branchName: 'main',
                            githubSynced: false,
                            commitMessage: 'Boilerplate setup for ' + gap.skill,
                            consoleLogs: [],
                            isSyncing: false
                          };

                          // Calculate progress bar percentage
                          const isAcquired = completedAdditionalRoadmapSkills.includes(gap.skill);
                          let percent = 0;
                          if (progressInfo.courseVisited) percent += 33;
                          if (progressInfo.githubSynced) percent += 33;
                          if (isAcquired) percent += 34;

                          // Helper mapping of skills to industry-grade professional certifications
                          const getCertificationForSkill = (skillName: string) => {
                            const name = skillName.toLowerCase();
                            if (name.includes('react') || name.includes('frontend') || name.includes('javascript') || name.includes('typescript')) {
                              return { title: 'Meta Front-End Developer Professional Certificate', provider: 'Meta & Coursera' };
                            } else if (name.includes('node') || name.includes('express') || name.includes('backend') || name.includes('api')) {
                              return { title: 'IBM Back-End Development Professional Certificate', provider: 'IBM & Coursera' };
                            } else if (name.includes('aws') || name.includes('cloud') || name.includes('docker') || name.includes('kubernetes')) {
                              return { title: 'AWS Certified Solutions Architect Associate', provider: 'Amazon Web Services' };
                            } else if (name.includes('sql') || name.includes('postgres') || name.includes('database') || name.includes('data')) {
                              return { title: 'Google Advanced Data Analytics Professional Certificate', provider: 'Google & Coursera' };
                            } else {
                              return { title: 'Google Project Management Professional Certification', provider: 'Google & Coursera' };
                            }
                          };

                          const cert = getCertificationForSkill(gap.skill);

                          return (
                            <div 
                              key={idx} 
                              className={`p-5 ${themeObj.cardBase} hover:border-purple-500/25 transition-all space-y-4`}
                            >
                              {/* HEADER ROW */}
                              <div className="flex justify-between items-center cursor-pointer" onClick={() => {
                                setExpandedGapSkills(prev => 
                                  prev.includes(gap.skill) 
                                    ? prev.filter(s => s !== gap.skill) 
                                    : [...prev, gap.skill]
                                );
                              }}>
                                <div className="space-y-1 flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className={`text-xs font-black ${themeObj.headingColor} font-display uppercase tracking-wider block`}>
                                      {gap.skill}
                                    </span>
                                    <span className={`text-[9px] uppercase font-mono rounded px-1.5 py-0.5 border ${
                                      isAcquired ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-rose-500/10 text-rose-455 border-rose-500/25'
                                    }`}>
                                      {isAcquired ? 'Acquired' : 'Pending'}
                                    </span>
                                  </div>
                                  
                                  {/* PROGRESS BAR RATIO */}
                                  <div className="flex items-center gap-2 w-full max-w-[280px] pt-1">
                                    <div className="flex-1 bg-black/10 h-1.5 rounded-full overflow-hidden" style={{ background: isLight ? '#f1f5f9' : isNeutral ? '#e6dec9' : 'rgba(255,255,255,0.05)' }}>
                                      <div 
                                        className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full transition-all"
                                        style={{ width: `${percent}%` }}
                                      ></div>
                                    </div>
                                    <span className="text-[9px] font-mono font-bold text-purple-400 shrink-0">
                                      {percent}% Complete
                                    </span>
                                  </div>
                                </div>

                                <button className={`text-xs px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                                  isExpanded ? 'bg-purple-500/15 border-purple-500/30 text-purple-305' : 'border-white/10 text-gray-400 hover:text-white'
                                }`}>
                                  {isExpanded ? "Collapse Details" : "Expand Roadmap Workspace"}
                                </button>
                              </div>

                              {/* ACCORDION EXPANDABLE WORKSPACE */}
                              {isExpanded && (
                                <div className="mt-4 pt-4 border-t border-white/5 space-y-4 animate-fadeIn" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                                  
                                  {/* 1. COURSES & CERTIFICATIONS BLOCK */}
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {(() => {
                                      const linkedDbCourses = dbCourses.filter(c => c.skill.toLowerCase().trim() === gap.skill.toLowerCase().trim());
                                      const combinedCourses: Array<{ title: string; provider: string; link: string; id?: string }> = [...gap.courses];
                                      linkedDbCourses.forEach(dbCourse => {
                                        if (!combinedCourses.some(cc => cc.title.toLowerCase().trim() === dbCourse.title.toLowerCase().trim())) {
                                          combinedCourses.push(dbCourse);
                                        }
                                      });

                                      if (combinedCourses.length === 0) return null;

                                      return (
                                        <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-150' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-black/30 border-white/5'} space-y-2`}>
                                          <span className="text-[10px] text-purple-400 font-bold block font-mono uppercase tracking-wide">Top Syllabus Picks:</span>
                                          {combinedCourses.map((course, cIdx) => (
                                            <a 
                                              key={cIdx} 
                                              href={course.link && course.link !== '#' ? course.link : undefined}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              onClick={() => {
                                                setSkillProgress(prev => ({
                                                  ...prev,
                                                  [gap.skill]: {
                                                    ...(prev[gap.skill] || {
                                                      courseVisited: false,
                                                      certCompleted: false,
                                                      githubRepo: '',
                                                      branchName: 'main',
                                                      githubSynced: false,
                                                      commitMessage: 'Boilerplate setup for ' + gap.skill,
                                                      consoleLogs: [],
                                                      isSyncing: false
                                                    }),
                                                    courseVisited: true
                                                  }
                                                }));
                                                awardXp(30);
                                                unlockBadge('cert-seeker', 'Cert Seeker');
                                              }}
                                              className="p-2.5 bg-purple-500/5 hover:bg-purple-500/10 border border-purple-500/15 rounded-lg text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center justify-between gap-1.5 cursor-pointer transition-all block text-left"
                                            >
                                              <div className="flex items-center gap-2 flex-1">
                                                <BookOpen className="w-4 h-4 text-purple-400 shrink-0" />
                                                <div className="font-sans">
                                                  <span>{course.title}</span>
                                                  <span className="text-[10px] text-gray-555 block mt-0.5">Offered by {course.provider} (Click to open)</span>
                                                </div>
                                              </div>
                                              <ChevronRight className="w-4 h-4 text-purple-400/50 shrink-0" />
                                            </a>
                                          ))}
                                        </div>
                                      );
                                    })()}

                                    {/* CERTIFICATION PREVIEW */}
                                    <div className={`p-3 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-150' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-black/30 border-white/5'} space-y-2 flex flex-col justify-between`}>
                                      <div>
                                        <span className="text-[10px] text-yellow-500 font-bold block font-mono uppercase tracking-wide">Recommended Career Credential:</span>
                                        <div className="flex items-start gap-2 pt-1">
                                          <Award className="w-7 h-7 text-yellow-500 shrink-0 mt-0.5" />
                                          <div>
                                            <h4 className={`text-xs font-bold leading-tight ${themeObj.headingColor}`}>{cert.title}</h4>
                                            <p className="text-[9px] text-gray-500">{cert.provider}</p>
                                          </div>
                                        </div>
                                      </div>
                                      <span className="text-[9px] text-gray-500 italic font-mono block mt-2">
                                        Acquiring this certification boosts recruitment matching multipliers by +1.4x!
                                      </span>
                                    </div>
                                  </div>

                                  {/* 2. PORTFOLIO BUILDER TASK WITH GITHUB INTEGRATION */}
                                  {gap.projects.length > 0 && (
                                    <div className={`p-4 rounded-xl border ${isLight ? 'bg-slate-50 border-slate-150' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-black/40 border-white/5'} space-y-3`}>
                                      
                                      <div className="flex justify-between items-center border-b pb-2" style={{ borderColor: isLight ? '#cbd5e1' : isNeutral ? '#cbd5e1' : 'rgba(255,255,255,0.05)' }}>
                                        <span className="text-[10px] text-pink-500 font-bold font-mono uppercase tracking-wide">Portfolio Builder Blueprint:</span>
                                        <span className="text-[9px] bg-pink-500/10 text-pink-500 px-1.5 py-0.5 border border-pink-500/20 rounded font-mono font-bold uppercase">Complexity: {gap.projects[0].complexity}</span>
                                      </div>

                                      <div className="space-y-1">
                                        <h4 className={`text-xs font-bold ${themeObj.headingColor}`}>{gap.projects[0].title}</h4>
                                        <p className={`text-[11px] ${themeObj.muted} leading-relaxed font-mono`}>{gap.projects[0].description}</p>
                                      </div>

                                      {/* GITHUB INTEGRATION FORM */}
                                      <div className="pt-2 border-t border-dashed" style={{ borderColor: isLight ? '#cbd5e1' : isNeutral ? '#cbd5e1' : 'rgba(255,255,255,0.05)' }}>
                                        <span className="text-[10px] text-gray-400 font-mono block mb-2 uppercase">GitHub Upload & Static Deployment:</span>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                          
                                          <div className="space-y-1">
                                            <label className="text-[9px] text-gray-500 uppercase font-bold font-mono">Repository Host URI</label>
                                            <div className="relative">
                                              <span className="absolute left-2.5 top-1.5 text-xs text-gray-600 font-mono">github.com/</span>
                                              <input 
                                                required
                                                type="text"
                                                placeholder="username/repos-uri"
                                                disabled={progressInfo.githubSynced || progressInfo.isSyncing}
                                                value={progressInfo.githubRepo}
                                                onChange={(e) => {
                                                  const val = e.target.value;
                                                  setSkillProgress(prev => ({
                                                    ...prev,
                                                    [gap.skill]: {
                                                      ...(prev[gap.skill] || {
                                                        courseVisited: false,
                                                        certCompleted: false,
                                                        githubRepo: '',
                                                        branchName: 'main',
                                                        githubSynced: false,
                                                        commitMessage: 'Boilerplate setup for ' + gap.skill,
                                                        consoleLogs: [],
                                                        isSyncing: false
                                                      }),
                                                      githubRepo: val
                                                    }
                                                  }));
                                                }}
                                                className={`w-full pl-[92px] pr-3 py-1 text-xs border rounded-lg focus:outline-none focus:border-pink-500 font-mono ${themeObj.input}`}
                                              />
                                            </div>
                                          </div>

                                          <div className="space-y-1">
                                            <label className="text-[9px] text-gray-500 uppercase font-bold font-mono">Selected Branch</label>
                                            <select 
                                              value={progressInfo.branchName}
                                              disabled={progressInfo.githubSynced || progressInfo.isSyncing}
                                              onChange={(e) => {
                                                const val = e.target.value;
                                                setSkillProgress(prev => ({
                                                  ...prev,
                                                  [gap.skill]: {
                                                    ...(prev[gap.skill] || {
                                                      courseVisited: false,
                                                      certCompleted: false,
                                                      githubRepo: '',
                                                      branchName: 'main',
                                                      githubSynced: false,
                                                      commitMessage: 'Boilerplate setup for ' + gap.skill,
                                                      consoleLogs: [],
                                                      isSyncing: false
                                                    }),
                                                    branchName: val
                                                  }
                                                }));
                                              }}
                                              className={`w-full px-3 py-1 text-xs border border-white/5 rounded-lg focus:outline-none focus:border-pink-500 font-mono h-[26px] ${themeObj.input}`}
                                            >
                                              <option value="main">main</option>
                                              <option value="master">master</option>
                                              <option value="production">production</option>
                                            </select>
                                          </div>

                                        </div>

                                        {/* Deployment terminal display if syncing or sync complete */}
                                        {(progressInfo.isSyncing || progressInfo.githubSynced) && (
                                          <div className="mt-3 p-3 bg-black rounded-lg border border-white/10 font-mono text-[10px] space-y-1 text-emerald-400">
                                            <div className="flex justify-between items-center text-gray-500 border-b border-white/5 pb-1 mb-1 font-bold">
                                              <span>BUILD LOGS / DEPLOYMENT WORKFLOW</span>
                                              <span className="text-pink-400 animate-pulse">{progressInfo.isSyncing ? "EXECUTING COMPILER..." : "COMPILATION SUCCESSFUL"}</span>
                                            </div>
                                            {progressInfo.consoleLogs.map((logLine, lIdx) => (
                                              <div key={lIdx} className="leading-relaxed">
                                                {logLine}
                                              </div>
                                            ))}
                                          </div>
                                        )}

                                        {/* BUTTONS ROW */}
                                        <div className="mt-3 flex justify-end">
                                          <button 
                                            disabled={progressInfo.githubSynced || progressInfo.isSyncing}
                                            onClick={() => handleGithubSync(gap.skill)}
                                            className={`px-4 py-1.5 rounded-xl font-bold text-xs font-mono uppercase tracking-wide flex items-center gap-1.5 cursor-pointer ${
                                              progressInfo.githubSynced 
                                                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-extrabold' 
                                                : progressInfo.isSyncing 
                                                  ? 'bg-pink-500/10 text-pink-400 border border-pink-500/25 animate-pulse'
                                                  : 'bg-pink-600 hover:bg-pink-500 hover:shadow-lg hover:shadow-pink-900/10 text-white font-extrabold'
                                            }`}
                                          >
                                            <Github className="w-4 h-4 shrink-0" />
                                            {progressInfo.githubSynced ? "Live Build Synchronized ✓" : progressInfo.isSyncing ? "Analyzing & Compiling..." : "Deploy Portfolio via GitHub webhook"}
                                          </button>
                                        </div>

                                      </div>

                                    </div>
                                  )}

                                </div>
                              )}

                              {/* CLOSE GAP MAIN ACTION TRIGGER BUTTON */}
                              <button 
                                onClick={() => toggleSkillAcquiredRoadmap(gap.skill)}
                                className={`w-full mt-2 py-2 border rounded-xl text-xs font-bold transition-all uppercase cursor-pointer ${
                                  isAcquired
                                    ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-650'
                                    : isLight 
                                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-305' 
                                      : isNeutral 
                                        ? 'bg-[#E6DEC9]/40 hover:bg-[#E6DEC9]/60 text-[#3B3019] border-[#DDD3C4]' 
                                        : 'bg-white/5 hover:bg-white/10 border-white/10 text-gray-300 hover:text-white'
                                }`}
                              >
                                {isAcquired ? (
                                  <span className="flex items-center justify-center gap-1 text-[11px]">
                                    <Check className="w-4.5 h-4.5 text-emerald-550" /> Skill Fully Confirmed Closed! (+80 XP)
                                  </span>
                                ) : (
                                  "Confirm Skill Gaps Are Met"
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>

                  {/* RIGHT EDUCATIONAL PERFORMANCE METRIC PANEL */}
                  <div className="lg:col-span-4 space-y-6">
                    
                    <div className={`${themeObj.cardBase} p-6 text-center space-y-4`}>
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-600 flex items-center justify-center mx-auto text-white">
                        <Rocket className="w-6 h-6 animate-pulse" />
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest font-mono">
                          Target Score Upgrade Projection
                        </span>
                        <h3 className={`text-lg font-bold ${themeObj.headingColor} font-display`}>Gap Closure Potentials</h3>
                        <p className={`text-xs ${themeObj.muted} leading-relaxed font-mono`}>
                          Acquiring missing keywords on your curriculum milestones increases interview response rates by 2.4x.
                        </p>
                      </div>

                      <div className={`p-4 rounded-xl ${isLight ? 'bg-slate-50 border-slate-200' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD]' : 'bg-black/30 border-white/5'} border space-y-3.5`}>
                        <div className="flex justify-between items-center text-xs">
                          <span className={`${themeObj.muted}`}>Current ATS Score:</span>
                          <span className={`font-bold ${themeObj.headingColor}`}>{getInteractiveATSScore()}/100</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span>Skills checklist upgrade:</span>
                          <span className="text-emerald-400 font-mono font-bold">+{completedAdditionalRoadmapSkills.length * 5} Points achieved</span>
                        </div>
                        <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-emerald-500 h-full transition-all duration-300"
                            style={{ width: `${getInteractiveATSScore()}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>
              </div>
              ) : (
                <div className={`${themeObj.cardBase} p-12 text-center space-y-3`}>
                  <Compass className="w-12 h-12 text-gray-500/70 mx-auto" />
                  <h3 className={`text-sm font-semibold ${themeObj.headingColor} uppercase tracking-widest font-mono`}>Roadmap Staged</h3>
                  <p className={`text-xs ${themeObj.muted} max-w-sm mx-auto`}>
                    Choose and analyze a resume template against a target description on the Scan tab to automatically map out customized job milestones and practical exercises.
                  </p>
                </div>
              )}

              {/* COURSE CATALOG REGISTRATION SECTION */}
              <div className="border-t pt-8 mt-10" style={{ borderColor: isLight ? '#cbd5e1' : isNeutral ? '#cbd5e1' : 'rgba(255,255,255,0.05)' }}>
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                  
                  {/* LEFT COLUMN: COURSE MANUAL SUBMISSION FORM */}
                  <div className="xl:col-span-5" id="course-form-anchor">
                    <div className={`${themeObj.cardBase} p-6 space-y-4`}>
                      <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                        <BookOpen className="w-5 h-5 text-purple-400 shrink-0" />
                        <div>
                          <h3 className={`text-md font-bold ${themeObj.headingColor} font-display`}>
                            {courseEditingId ? 'Edit Recommended Course' : 'Register New Recommendation'}
                          </h3>
                          <p className={`text-[10px] ${themeObj.muted}`}>
                            Manually index courses to augment curriculum directories
                          </p>
                        </div>
                      </div>

                      {courseSuccess && (
                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-semibold animate-fadeIn">
                          {courseSuccess}
                        </div>
                      )}

                      {courseError && (
                        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-455 rounded-xl text-xs font-mono animate-fadeIn">
                          {courseError}
                        </div>
                      )}

                      <form onSubmit={handleCourseSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                          <label className={themeObj.formLabel}>Link to Specific Skill Gap / Keyword</label>
                          <input 
                            type="text"
                            placeholder="e.g., React, SQL, TypeScript, Docker, Node.js"
                            value={courseSkill}
                            onChange={(e) => setCourseSkill(e.target.value)}
                            className={`w-full ${themeObj.input} p-2 text-xs bg-transparent`}
                            required
                          />
                          <p className={`text-[10px] ${themeObj.muted}`}>
                            Must line up with the target missing skill name block
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <label className={themeObj.formLabel}>Course Title</label>
                          <input 
                            type="text"
                            placeholder="e.g., React: The Ultimate Guide 2026"
                            value={courseTitle}
                            onChange={(e) => setCourseTitle(e.target.value)}
                            className={`w-full ${themeObj.input} p-2 text-xs bg-transparent`}
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className={themeObj.formLabel}>Educational Provider</label>
                          <input 
                            type="text"
                            placeholder="e.g., Coursera, Udemy, Pluralsight, MIT OpenCourseWare"
                            value={courseProvider}
                            onChange={(e) => setCourseProvider(e.target.value)}
                            className={`w-full ${themeObj.input} p-2 text-xs bg-transparent`}
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className={themeObj.formLabel}>External Course URL Link</label>
                          <input 
                            type="url"
                            placeholder="https://www.coursera.org/specializations/react..."
                            value={courseLink}
                            onChange={(e) => setCourseLink(e.target.value)}
                            className={`w-full ${themeObj.input} p-2 text-xs bg-transparent`}
                            required
                          />
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                          <button 
                            type="submit" 
                            className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs uppercase rounded-xl tracking-wider cursor-pointer font-sans transition-all"
                          >
                            {courseEditingId ? 'Apply Update ✓' : 'Register Course Record'}
                          </button>
                          {courseEditingId && (
                            <button 
                              type="button" 
                              onClick={() => {
                                setCourseEditingId(null);
                                setCourseSkill('');
                                setCourseTitle('');
                                setCourseProvider('');
                                setCourseLink('');
                                setCourseSuccess('');
                                setCourseError('');
                              }}
                              className={`px-3 py-2 border rounded-xl text-xs font-bold transition-all uppercase cursor-pointer ${
                                isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-350' : 'bg-white/5 hover:bg-white/10 text-gray-300'
                              }`}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </form>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: LIST OF ALL REGISTERED COURSES (CARD LAYOUT) */}
                  <div className="xl:col-span-7 space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className={`text-md font-bold ${themeObj.headingColor} font-display`}>
                          Course Recommendation Marketplace Catalog
                        </h3>
                        <p className={`text-xs ${themeObj.muted}`}>
                          Comprehensive catalogue of registered upskilling programs
                        </p>
                      </div>
                      <span className={`text-xs ${themeObj.badge} font-mono font-bold`}>
                        {dbCourses.length} Programs Registered
                      </span>
                    </div>

                    {dbCourses.length === 0 ? (
                      <div className={`${themeObj.cardBase} p-12 text-center space-y-2.5`}>
                        <BookOpen className="w-8 h-8 text-gray-500/50 mx-auto" />
                        <p className={`text-xs ${themeObj.muted}`}>
                          No custom course recommendations have been indexed yet. Use the form to seed your first training modules!
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[580px] overflow-y-auto pr-2 space-y-0">
                        {dbCourses.map((course) => (
                          <div 
                            key={course.id} 
                            className={`${themeObj.card} flex flex-col justify-between hover:border-purple-500/25 transition-all space-y-4 group`}
                          >
                            <div className="space-y-2">
                              {/* Metadata Badge */}
                              <div className="flex justify-between items-start gap-1">
                                <span className="text-[9px] bg-purple-500/15 border border-purple-500/25 text-purple-400 font-extrabold font-mono rounded px-2 py-0.5 uppercase">
                                  {course.skill}
                                </span>
                                
                                {/* CRUD Action Controls */}
                                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                                  <button 
                                    onClick={() => handleEditCourseClick(course)}
                                    className="p-1 text-gray-500 hover:text-purple-400 transition-colors cursor-pointer"
                                    title="Edit program detail"
                                  >
                                    <Edit className="w-3.5 h-3.5" />
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteCourseClick(course.id, course.title)}
                                    className="p-1 text-gray-500 hover:text-rose-455 transition-colors cursor-pointer"
                                    title="Purge program"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              <div className="space-y-0.5">
                                <h4 className={`text-xs font-bold leading-tight ${themeObj.headingColor} group-hover:text-purple-300 transition-colors font-sans`}>
                                  {course.title}
                                </h4>
                                <p className={`text-[10px] ${themeObj.muted}`}>
                                  by <span className="underline">{course.provider}</span>
                                </p>
                              </div>
                            </div>

                            {/* Direct External Click Link */}
                            <a 
                              href={course.link && course.link !== '#' ? course.link : undefined}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 self-start font-mono transition-all"
                            >
                              <span>Enter Upskill Campus</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* TAB 5: APPLICANT TRACKING */}
          {activeTab === 'applications' && (
            <div className="space-y-6" id="view-applications">
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className={`text-2xl font-bold tracking-tight ${themeObj.headingColor} font-display`}>
                    Applicant Tracking Center
                  </h2>
                  <p className={`text-xs ${themeObj.muted} font-mono mt-0.5`}>
                    Simulate candidates applying to published jobs and manage the hiring pipeline using automated ATS keywords scoring.
                  </p>
                </div>
              </div>

              {/* CRM Pipeline Stats Row */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className={`${themeObj.card} p-4.5 text-center flex flex-col justify-center`}>
                  <span className={`text-[10px] font-bold ${themeObj.muted} uppercase tracking-wider font-mono`}>Total Candidates</span>
                  <h3 className={`text-2.5xl font-extrabold ${themeObj.headingColor} mt-1`}>{applications.length}</h3>
                </div>
                <div className={`${themeObj.card} p-4.5 text-center flex flex-col justify-center border-l-3 border-yellow-500/50`}>
                  <span className="text-[10px] font-bold text-yellow-500 uppercase tracking-wider font-mono">Reviewing</span>
                  <h3 className={`text-2.5xl font-extrabold ${themeObj.headingColor} mt-1`}>
                    {applications.filter(a => a.status === 'Reviewing' || !a.status).length}
                  </h3>
                </div>
                <div className={`${themeObj.card} p-4.5 text-center flex flex-col justify-center border-l-3 border-emerald-500/50`}>
                  <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider font-mono font-bold">Shortlisted</span>
                  <h3 className={`text-2.5xl font-extrabold ${themeObj.headingColor} mt-1`}>
                    {applications.filter(a => a.status === 'Shortlisted').length}
                  </h3>
                </div>
                <div className={`${themeObj.card} p-4.5 text-center flex flex-col justify-center border-l-3 border-purple-500/50`}>
                  <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider font-mono">Interviews</span>
                  <h3 className={`text-2.5xl font-extrabold ${themeObj.headingColor} mt-1`}>
                    {applications.filter(a => a.status === 'Interview').length}
                  </h3>
                </div>
                <div className={`${themeObj.card} p-4.5 text-center flex flex-col justify-center border-l-3 border-rose-500/50`}>
                  <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider font-mono">Rejected</span>
                  <h3 className={`text-2.5xl font-extrabold ${themeObj.headingColor} mt-1`}>
                    {applications.filter(a => a.status === 'Rejected').length}
                  </h3>
                </div>
              </div>

              {/* Main Workspace split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left Side: Submit Application Form */}
                <div className="lg:col-span-12 xl:col-span-5 space-y-4">
                  <div className={themeObj.card}>
                    <div className="flex items-center gap-2 border-b pb-3 mb-4" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                      <Users className="w-5 h-5 text-purple-400 shrink-0" />
                      <div>
                        <h4 className={`text-sm font-bold ${themeObj.headingColor}`}>Apply as a Candidate</h4>
                        <p className={`text-[10px] ${themeObj.muted}`}>Submit a simulated resume to see instant ATS matching</p>
                      </div>
                    </div>

                    <form onSubmit={handleApplyCandidate} className="space-y-4">
                      {/* Job Selection */}
                      <div className="space-y-1.5">
                        <label className={themeObj.formLabel}>Target Published Position</label>
                        <select 
                          value={appSelectedJobId}
                          onChange={(e) => setAppSelectedJobId(e.target.value)}
                          className={`w-full ${themeObj.input} p-2 text-xs bg-transparent`}
                          required
                        >
                          <option value="" className="text-gray-900">-- Choose Listed Position --</option>
                          {jobs.map(j => (
                            <option key={j.id} value={j.id} className="text-gray-900">
                              {j.title} ({j.company})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Fast sandbox pre-loader */}
                      <div className="space-y-1">
                        <label className={`text-[9px] ${themeObj.muted} font-mono block uppercase`}>Fast Sandbox Templates</label>
                        <div className="flex flex-wrap gap-1.5">
                          <button 
                            type="button"
                            onClick={() => {
                              setAppCandidateName("Alex Rivera");
                              setAppCandidateEmail("alex.rivera@example.com");
                              setAppCandidateResume(`Alex Rivera resume text matching React, Node, Web, Backend REST endpoints, SQL query optimization.`);
                              if (jobs.length > 0) setAppSelectedJobId(jobs[0].id);
                            }}
                            className="text-[10px] bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 px-2 py-1 rounded text-purple-300 font-mono transition-colors cursor-pointer"
                          >
                            + Dev (Alex)
                          </button>
                          <button 
                            type="button"
                            onClick={() => {
                              setAppCandidateName("Sarah Jenkins");
                              setAppCandidateEmail("sarah.j@example.com");
                              setAppCandidateResume(`Sarah Jenkins performance marketer with Meta Ads, Google Ads A/B testing campaign setup capabilities.`);
                              if (jobs.length > 1) setAppSelectedJobId(jobs[1].id);
                            }}
                            className="text-[10px] bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/20 px-2 py-1 rounded text-pink-300 font-mono transition-colors cursor-pointer"
                          >
                            + Marketer (Sarah)
                          </button>
                          <button 
                            type="button"
                            onClick={() => {
                              setAppCandidateName("Lia Dupont");
                              setAppCandidateEmail("lia.dupont@sales.org");
                              setAppCandidateResume(`Senior SaaS acquisition lead. GA4 Certified expert, SQL cohort queries, Google analytics funnel optimization, SEO and organic cluster modeling.`);
                              if (jobs.length > 1) setAppSelectedJobId(jobs[1].id);
                            }}
                            className="text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 px-2 py-1 rounded text-emerald-300 font-mono transition-colors cursor-pointer"
                          >
                            + SEO Expert (Lia)
                          </button>
                        </div>
                      </div>

                      {/* Name */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        <div className="space-y-1.5">
                          <label className={themeObj.formLabel}>Full Name</label>
                          <input 
                            type="text"
                            value={appCandidateName}
                            onChange={(e) => setAppCandidateName(e.target.value)}
                            placeholder="John Doe"
                            className={`w-full ${themeObj.input}`}
                            required
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className={themeObj.formLabel}>Email Address</label>
                          <input 
                            type="email"
                            value={appCandidateEmail}
                            onChange={(e) => setAppCandidateEmail(e.target.value)}
                            placeholder="john.doe@example.com"
                            className={`w-full ${themeObj.input}`}
                            required
                          />
                        </div>
                      </div>

                      {/* Resume text */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <label className={themeObj.formLabel}>Pasted Resume Details (Jargon, Work, Skills)</label>
                          <span className={`text-[10px] ${themeObj.muted} font-mono`}>
                            {appCandidateResume.length} chars
                          </span>
                        </div>
                        <textarea 
                          rows={6}
                          value={appCandidateResume}
                          onChange={(e) => setAppCandidateResume(e.target.value)}
                          placeholder="Paste or write the resumes content. Be sure to include target keyword phrases (React, AWS, SEO, Google Ads) to compute higher ATS metrics!"
                          className={`w-full ${themeObj.input} font-sans leading-relaxed resize-none p-3`}
                          required
                        />
                      </div>

                      <button 
                        type="submit"
                        disabled={isSubmittingApp}
                        className="w-full mt-2 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                      >
                        {isSubmittingApp ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : "Submit Candidate Application"}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Right Side: Recruiter Track Grid Table */}
                <div className="lg:col-span-12 xl:col-span-7 space-y-4">
                  <div className={themeObj.card}>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3 mb-4" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                      <div>
                        <h4 className={`text-sm font-bold ${themeObj.headingColor}`}>Recruiter Active Candidates List</h4>
                        <p className={`text-[10px] ${themeObj.muted}`}>Instantly filter, delete, and control candidate statuses from the secure workspace database</p>
                      </div>
                      <span className={`text-[10px] font-mono ${themeObj.badge}`}>
                        Live cache: {applications.length} Records
                      </span>
                    </div>

                    {applications.length === 0 ? (
                      <div className="text-center py-10 space-y-2">
                        <Users className="w-8 h-8 text-gray-600 mx-auto opacity-40" />
                        <h5 className={`text-xs font-bold ${themeObj.muted} uppercase`}>No applications submitted yet</h5>
                        <p className="text-[11px] text-gray-500 max-w-xs mx-auto">
                          Use the candidate apply panel on the left to register sandbox resumes and analyze automated ATS metrics.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className={themeObj.tableHeaderRow}>
                              <th className="p-3 text-xs">Applicant Name</th>
                              <th className="p-3 text-xs">Position Applied</th>
                              <th className="p-3 text-xs text-center">ATS Match</th>
                              <th className="p-3 text-xs">Review Status</th>
                              <th className="p-3 text-xs text-center">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {applications.map(app => (
                              <tr key={app.id} className={themeObj.tableRow}>
                                <td className="p-3 whitespace-nowrap">
                                  <div className="font-semibold text-xs text-purple-300" style={{ color: isLight ? '#1e293b' : isNeutral ? '#3b3019' : '#e0e0e6' }}>
                                    {app.candidateName}
                                  </div>
                                  <div className={`text-[10px] ${themeObj.muted} font-mono truncate max-w-[120px]`}>
                                    {app.candidateEmail}
                                  </div>
                                </td>
                                <td className="p-3 text-xs">
                                  <div className="font-medium truncate max-w-[140px]" style={{ color: isLight ? '#334155' : isNeutral ? '#4a3f2d' : '#e0e0e6' }}>{app.jobTitle}</div>
                                  <div className={`text-[10px] ${themeObj.muted}`}>{app.jobCompany}</div>
                                </td>
                                <td className="p-3 text-center whitespace-nowrap">
                                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                                    app.atsScore >= 75
                                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                      : app.atsScore >= 55
                                        ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                  }`}>
                                    {app.atsScore}%
                                  </span>
                                </td>
                                <td className="p-3">
                                  <select
                                    value={app.status || 'Reviewing'}
                                    onChange={(e) => handleUpdateApplicationStatus(app.id, e.target.value as any)}
                                    className={`px-1.5 py-1 text-[11px] font-bold rounded-md bg-transparent border cursor-pointer focus:outline-none ${
                                      app.status === 'Shortlisted' 
                                        ? 'text-emerald-400 border-emerald-500/20' 
                                        : app.status === 'Interview'
                                          ? 'text-purple-400 border-purple-500/20'
                                          : app.status === 'Rejected'
                                            ? 'text-rose-400 border-rose-500/20'
                                            : 'text-yellow-500 border-yellow-500/20'
                                    }`}
                                    style={{ background: isLight ? '#ffffff' : isNeutral ? '#fcfbf9' : '#12121e' }}
                                  >
                                    <option value="Reviewing" className="text-gray-950 font-bold bg-white">Reviewing</option>
                                    <option value="Shortlisted" className="text-emerald-650 font-bold bg-white">Shortlisted</option>
                                    <option value="Interview" className="text-purple-650 font-bold bg-white">Interview</option>
                                    <option value="Rejected" className="text-rose-650 font-bold bg-white">Rejected</option>
                                  </select>
                                </td>
                                <td className="p-3 text-center whitespace-nowrap">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button
                                      onClick={() => setViewingAppResume(app)}
                                      className="p-1 text-gray-400 hover:text-purple-400 transition-colors cursor-pointer"
                                      title="Read full submitted Resume text"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteApplication(app.id)}
                                      className="p-1 text-gray-550 hover:text-rose-400 transition-colors cursor-pointer"
                                      title="Delete application record"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: RESUME MANAGEMENT REPOSITORY */}
          {activeTab === 'manage-resumes' && (
            <div className="space-y-6" id="view-manage-resumes">
              <div>
                <h2 className={`text-2xl font-bold tracking-tight ${themeObj.headingColor} font-display flex items-center gap-2`}>
                  <FileText className="w-6 h-6 text-purple-500 animate-pulse" />
                  Resume Repository Manager
                </h2>
                <p className={`text-xs ${themeObj.muted} font-mono mt-0.5`}>
                  Secure, full-stack resume manager. Add, edit, persist, and delete resume documents from your private cloud storage file.
                </p>
              </div>

              {/* QUICK METRICS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`${themeObj.cardBase} p-4 flex flex-col justify-between`}>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${themeObj.muted}`}>Total Documents</span>
                  <span className={`text-2xl font-extrabold ${themeObj.headingColor} font-display mt-2`}>
                    {resumes.length} Drafts
                  </span>
                </div>
                <div className={`${themeObj.cardBase} p-4 flex flex-col justify-between`}>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${themeObj.muted}`}>Duplicate Protection</span>
                  <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1 mt-2">
                    <CheckCircle className="w-4 h-4" /> Active (Client & Server)
                  </span>
                </div>
                <div className={`${themeObj.cardBase} p-4 flex flex-col justify-between`}>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${themeObj.muted}`}>Cloud Sync State</span>
                  <span className="text-xs font-semibold text-purple-400 flex items-center gap-1 mt-2 font-mono">
                    Ready (data/db.json)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans">
                
                {/* LEFT: FORM FOR ADDING / EDITING */}
                <div className="lg:col-span-12 xl:col-span-5 space-y-4">
                  <div className={`${themeObj.cardBase} p-6 space-y-4 relative overflow-hidden`} id="mr-form-anchor">
                    <div className="border-b pb-3 flex justify-between items-center" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                      <div className="flex items-center gap-2">
                        <PlusCircle className="w-5 h-5 text-purple-400" />
                        <h3 className={`text-base font-bold ${themeObj.headingColor}`}>
                          {mrEditingId ? 'Edit Saved Resume' : 'Add New Resume'}
                        </h3>
                      </div>
                      {mrEditingId && (
                        <span className="text-[9px] bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded border border-amber-500/20 font-mono">
                          Editing Mode
                        </span>
                      )}
                    </div>

                    <form onSubmit={handleMrSubmit} className="space-y-4">
                      
                      {/* INLINE STATUS BAR MESSAGES */}
                      {mrSuccessMsg && (
                        <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex items-center gap-2 font-mono" id="mr-success-banner">
                          <CheckCircle className="w-4 h-4 shrink-0" />
                          <span>{mrSuccessMsg}</span>
                        </div>
                      )}
                      
                      {mrErrorMsg && (
                        <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl flex items-center gap-2 font-mono" id="mr-error-banner">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{mrErrorMsg}</span>
                        </div>
                      )}

                      <div className="space-y-1">
                        <label htmlFor="mr-input-title" className={`block text-xs font-semibold ${themeObj.formLabel}`}>
                          Resume Title
                        </label>
                        <input 
                          id="mr-input-title"
                          type="text"
                          placeholder="e.g. Alex Rivera - Staff DevOps Lead Draft"
                          value={mrTitle}
                          onChange={(e) => setMrTitle(e.target.value)}
                          className={`w-full px-4 py-2 border rounded-xl text-sm font-sans focus:outline-none focus:border-purple-500 ${themeObj.input}`}
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <label className={`block text-xs font-semibold ${themeObj.formLabel}`}>
                            Resume Content (Source Details/Plain Text)
                          </label>
                          <span className={`text-[10px] ${themeObj.muted} font-mono`}>
                            {mrContent.length} characters
                          </span>
                        </div>
                        <textarea 
                          rows={12}
                          placeholder="Paste chronological job descriptions, skills, summaries, certificates & accomplishments..."
                          value={mrContent}
                          onChange={(e) => setMrContent(e.target.value)}
                          className={`w-full px-4 py-3 border rounded-xl font-mono text-xs focus:outline-none focus:border-purple-500 ${
                            isLight 
                              ? 'bg-slate-50 border-slate-300 text-slate-800' 
                              : isNeutral 
                                ? 'bg-[#FAF7F2] border-[#C8BDAB] text-[#423D33]' 
                                : 'bg-[#12121d] border-white/10 text-white'
                          }`}
                          required
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <button 
                          type="submit"
                          className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 font-bold text-xs text-white rounded-xl transition-all shadow-md shadow-purple-900/30 cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>{mrEditingId ? 'Save Document Changes' : 'Register Resume Record'}</span>
                        </button>
                        {mrEditingId && (
                          <button 
                            type="button"
                            onClick={handleMrCancelEdit}
                            className={`px-4 py-2.5 border rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                              isLight 
                                ? 'border-slate-350 bg-white text-slate-700 hover:bg-slate-50' 
                                : isNeutral 
                                  ? 'border-[#DDD3C4] bg-[#FDFCF7] text-[#5A5040] hover:bg-[#E6DEC9]/40' 
                                  : 'border-white/15 bg-white/5 text-gray-300 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </form>
                  </div>
                </div>

                {/* RIGHT: REGISTERED DRAFTS GRID LIST */}
                <div className="lg:col-span-12 xl:col-span-7 space-y-4">
                  <div className={`${themeObj.cardBase} p-6 space-y-4`}>
                    <div className="flex justify-between items-center" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                      <h3 className={`text-base font-bold ${themeObj.headingColor}`}>
                        My Saved Profiles ({resumes.length})
                      </h3>
                      <span className={`text-[10px] ${themeObj.muted} font-mono`}>
                        Synchronized Local Database Storage
                      </span>
                    </div>

                    {resumes.length === 0 ? (
                      <div className="text-center py-12 border border-dashed rounded-2xl border-white/10 space-y-3">
                        <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto text-gray-400">
                          <FileText className="w-6 h-6" />
                        </div>
                        <p className={`text-xs ${themeObj.muted} font-medium`}>
                          No saved resumes found in database storage files.
                        </p>
                        <button 
                          onClick={loadSampleDevResume}
                          disabled={isAnalyzing}
                          className="px-4 py-1.5 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-[10px] uppercase font-bold tracking-wider rounded-lg border border-purple-500/20"
                        >
                          Seed Sample Tech Profile
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3.5">
                        {resumes.map((r) => {
                          const isActiveEvaluation = selectedResumeId === r.id;
                          const dateRaw = new Date(r.createdAt);
                          const dateStr = dateRaw.toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          });
                          
                          return (
                            <div 
                              key={r.id}
                              className={`p-4 rounded-xl border transition-all ${
                                isActiveEvaluation 
                                  ? 'bg-purple-500/10 border-purple-500/40 shadow-sm' 
                                  : isLight 
                                    ? 'bg-white hover:bg-slate-100 border-slate-200' 
                                    : isNeutral 
                                      ? 'bg-[#E6DEC9]/20 hover:bg-[#E6DEC9]/40 border-[#EBE3CD]' 
                                      : 'bg-white/5 hover:bg-white/10 border-white/5'
                              }`}
                            >
                              <div className="flex flex-col sm:flex-row justify-between items-start gap-2.5">
                                <div className="space-y-1 truncate max-w-full">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className={`font-bold text-sm ${themeObj.headingColor} truncate`}>
                                      {r.title}
                                    </span>
                                    {r.isCustomSample && (
                                      <span className="shrink-0 text-[8px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-1.5 py-0.5 rounded font-mono font-bold uppercase scale-90">
                                        System Draft
                                      </span>
                                    )}
                                    {isActiveEvaluation && (
                                      <span className="shrink-0 text-[8px] bg-purple-500/25 text-purple-200 border border-purple-500/40 px-1.5 py-0.5 rounded font-mono font-bold uppercase scale-90">
                                        Active Selection
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-x-2 text-[10px] text-gray-450 font-mono">
                                    <span>Updated: {dateStr}</span>
                                    <span>•</span>
                                    <span>{r.content.length} chars</span>
                                    <span>•</span>
                                    <span>{r.content.split(/\s+/).filter(Boolean).length} words</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                                  <button 
                                    onClick={() => setMrViewingResume(r)}
                                    className="px-2.5 py-1.5 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 rounded-lg text-[10px] font-bold tracking-wide transition-all border border-indigo-500/20 cursor-pointer flex items-center gap-1"
                                    title="View Plaintext Copy Pane"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>View</span>
                                  </button>
                                  
                                  <button 
                                    onClick={() => handleDownloadAsTxt(r)}
                                    className="px-2 py-1.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 rounded-lg transition-all border border-sky-500/15 cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                                    title="Download text file (.txt)"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>Txt</span>
                                  </button>
                                  
                                  <button 
                                    onClick={() => handlePrintAsPdf(r)}
                                    className="px-2 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded-lg transition-all border border-purple-500/15 cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                                    title="Export print styled PDF"
                                  >
                                    <Printer className="w-3.5 h-3.5" />
                                    <span>PDF</span>
                                  </button>
                                  
                                  <button 
                                    onClick={() => handleMrEditClick(r)}
                                    className="px-2.5 py-1.5 bg-yellow-500/15 hover:bg-yellow-500/25 text-yellow-400 rounded-lg text-[10px] font-bold tracking-wide transition-all border border-yellow-500/20 cursor-pointer flex items-center gap-1"
                                    title="Load Draft form"
                                  >
                                    <Edit className="w-3.5 h-3.5" />
                                    <span>Edit</span>
                                  </button>
                                  
                                  {!r.isCustomSample && (
                                    <button 
                                      onClick={() => handleMrDeleteClick(r.id)}
                                      className="px-2.5 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 rounded-lg text-[10px] font-bold tracking-wide transition-all border border-rose-500/20 cursor-pointer flex items-center gap-1"
                                      title="Purge profile"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>Delete</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* COMPREHENSIVE PLAINTEXT INSPECTION PANEL WIDGET */}
                  {mrViewingResume && (
                    <div className={`${themeObj.cardBase} p-6 space-y-4`} id="mr-viewing-pane">
                      <div className="flex justify-between items-center border-b pb-3" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                        <div>
                          <span className="text-[10px] tracking-wider font-mono uppercase bg-purple-500/10 text-purple-300 px-2 py-0.5 rounded border border-purple-500/20 font-bold">
                            Document Reader Inspecting Pane
                          </span>
                          <h4 className={`text-base font-bold ${themeObj.headingColor} mt-1.5`}>
                            {mrViewingResume.title}
                          </h4>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(mrViewingResume.content);
                              alert("Resume plain text copied successfully!");
                            }}
                            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-gray-300 hover:text-white rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Text</span>
                          </button>
                          
                          <button 
                            onClick={() => handleDownloadAsTxt(mrViewingResume)}
                            className="px-3 py-1.5 bg-sky-600/15 hover:bg-sky-600/25 border border-sky-500/20 text-xs text-sky-400 hover:text-sky-300 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                            title="Download Plain Text Document (.txt)"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Text (.txt)</span>
                          </button>
                          
                          <button 
                            onClick={() => handlePrintAsPdf(mrViewingResume)}
                            className="px-3 py-1.5 bg-purple-600/15 hover:bg-purple-600/25 border border-purple-500/20 text-xs text-purple-400 hover:text-purple-300 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                            title="Print or Export PDF Layout (.pdf)"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>PDF (.pdf)</span>
                          </button>
                          
                          <button 
                            onClick={() => setMrViewingResume(null)}
                            className={`p-1.5 rounded-lg hover:bg-white/10 transition-all cursor-pointer ${themeObj.muted}`}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <pre className={`p-4 rounded-xl border text-xs font-mono leading-relaxed max-h-96 overflow-y-auto whitespace-pre-wrap ${
                        isLight 
                          ? 'bg-slate-50 border-slate-300 text-slate-800' 
                          : isNeutral 
                            ? 'bg-[#FAF7F2] border-[#C8BDAB] text-[#423D33]' 
                            : 'bg-black/35 border-white/5 text-gray-300'
                      }`}>
                        {mrViewingResume.content}
                      </pre>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* CANDIDATE RESUME MODAL VIEW OVERLAY */}
          {viewingAppResume && (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
              <div className={`max-w-xl w-full ${isLight ? 'bg-white' : isNeutral ? 'bg-[#FCFAF8]' : 'bg-[#0e0e16]'} border ${themeObj.divider} rounded-2xl p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto`}>
                <div className="flex justify-between items-start border-b pb-3" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                  <div>
                    <h3 className={`text-base font-bold ${themeObj.headingColor}`}>{viewingAppResume.candidateName}</h3>
                    <p className="text-xs text-purple-400 font-mono">{viewingAppResume.candidateEmail}</p>
                  </div>
                  <span className={`px-2.5 py-1.5 rounded-xl font-bold font-mono text-xs ${
                    viewingAppResume.atsScore >= 75
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                      : viewingAppResume.atsScore >= 55
                        ? 'bg-yellow-500/15 text-yellow-500 border border-yellow-500/20'
                        : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                  }`}>
                    Match: {viewingAppResume.atsScore}%
                  </span>
                </div>
                
                <div className="space-y-1">
                  <span className="text-[10px] text-gray-500 font-mono uppercase block">Target Applied Job:</span>
                  <div className="text-xs font-semibold text-purple-400">
                    {viewingAppResume.jobTitle} • <span className="opacity-70 text-gray-400">{viewingAppResume.jobCompany}</span>
                  </div>
                </div>

                <div className="space-y-1 p-4 rounded-xl border" style={{ background: isLight ? '#f8fafc' : isNeutral ? '#fcfbfa' : 'rgba(0,0,0,0.2)', borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                  <span className={`text-[10px] ${themeObj.muted} font-mono uppercase block mb-1`}>Submitted Resume Text:</span>
                  <pre className={`text-xs whitespace-pre-wrap font-sans leading-relaxed ${themeObj.text} max-h-64 overflow-y-auto pr-2`}>
                    {viewingAppResume.candidateResume}
                  </pre>
                </div>

                <div className="flex justify-end gap-2 border-t pt-3" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
                  <button 
                    onClick={() => setViewingAppResume(null)}
                    className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 font-bold text-white rounded-xl text-xs cursor-pointer"
                  >
                    Close Resume
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* FOOTER METADATA INDICATORS */}
      <footer className="bg-[#030305] border-t border-white/5 p-4 text-center text-xs text-gray-500 font-mono flex flex-col sm:flex-row justify-between items-center px-6 lg:px-10 shrink-0 gap-3">
        <span>© 2026 OptiResumeAI Platform. Proudly built with Google Gemini 3.5 Flash Model capabilities.</span>
        <div className="flex gap-4">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block"></span>
            Server: Connected http://localhost:3000
          </span>
          <span className="text-purple-400 hover:underline cursor-pointer" onClick={() => setShowOnboarding(true)}>
            Onboarding Tutorial Map
          </span>
        </div>
      </footer>

      {/* PORTAL OVERLAY: PREMIUM ONBOARDING & AUTHENTICATION TUTORIAL SCREEN */}
      {showOnboarding && (
        <div className={`fixed inset-0 z-50 ${isLight ? 'bg-slate-900/60' : isNeutral ? 'bg-[#3B3019]/60' : 'bg-[#040407]/90'} backdrop-blur-md flex items-center justify-center p-4`}>
          <div className={`${isLight ? 'bg-white border-purple-500/25 shadow-2xl' : isNeutral ? 'bg-[#FCFAF8] border-[#EBE3CD] shadow-2xl' : 'glass-card border-glow-purple shadow-2xl'} border max-w-xl w-full p-6 md:p-8 rounded-3xl space-y-6 relative overflow-hidden`}>
            <div className="absolute -left-20 -top-20 w-60 h-60 bg-purple-500/10 rounded-full blur-2xl"></div>
            
            <div className="text-center space-y-2">
               <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center font-bold text-lg text-white mx-auto shadow-md">
                Ω
              </div>
              <h2 className={`text-2xl font-extrabold ${themeObj.headingColor} font-display mt-2 tracking-tight`}>
                OptiResumeAI <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Onboarding Setup</span>
              </h2>
              <p className={`text-xs ${themeObj.muted} max-w-sm mx-auto leading-relaxed font-mono`}>
                Maximize recruiter matching scores using deep neural language keyword architectures.
              </p>
            </div>

            {/* QUICK PRESET SELECTS */}
            <div className="grid grid-cols-2 gap-3.5">
              <div 
                onClick={() => {
                  loadSampleDevResume();
                  setActiveTab('optimize');
                  setShowOnboarding(false);
                }}
                className="p-3.5 rounded-2xl bg-[#12121e]/55 border border-white/5 hover:border-purple-500/35 transition-all text-center cursor-pointer group"
              >
                <FileCode className="w-5 h-5 text-purple-400 mx-auto group-hover:scale-110 transition-transform mb-1.5" />
                <strong className="text-xs text-white block">Tech Engineer</strong>
                <span className="text-[10px] text-gray-500 font-mono mt-0.5 block leading-tight">React, Node, Postgres</span>
              </div>

              <div 
                onClick={() => {
                  setResumeTitle("Sarah Jenkins - Marketing Specialist");
                  setResumeContent(`Sarah Jenkins
Email: sarah.j@example.com | LinkedIn: linkedin.com/in/sarahjenkins-mkt

SUMMARY
Enthusiastic and creative Marketing Specialist with 3 years of digital advertising experience. Proven capability in running Facebook and Instagram ad systems. Loves designing creative assets, composing marketing copy, and setting up campaign targets. Seeking a high-growth startup role.

CAPABILITIES
- Performance Advertising: Meta Ads, Google Ads dashboard setup, brand messaging.
- Creative: Graphic styling, email copywriting, Canva layouts.
- Communication: Pitch writing, weekly meetings, presentations.

HISTORY
Digital Ad Specialist | Horizon Creative Media | Feb 2024 - Present
- Conducted day-to-day operations for social media ad groups (primary focuses are Facebook/Insta).
- Designed cute text copywriting assets that improved user engagement indices.
- Analyzed traffic patterns using standard dashboard reports in Google Analytics.
- Set up A/B templates testing copy images to gather optimization findings.`);
                  setUploadedFileName("sarah_marketing_lead.pdf");
                  setActiveTab('optimize');
                  setShowOnboarding(false);
                }}
                className="p-3.5 rounded-2xl bg-[#12121e]/55 border border-white/5 hover:border-fuchsia-500/35 transition-all text-center cursor-pointer group"
              >
                <Briefcase className="w-5 h-5 text-fuchsia-400 mx-auto group-hover:scale-110 transition-transform mb-1.5" />
                <strong className="text-xs text-white block font-display">Sales Marketing</strong>
                <span className="text-[10px] text-gray-500 font-mono mt-0.5 block leading-tight">SEO, CPC campaigns, GA4</span>
              </div>
            </div>

            {/* SECURE LOCAL DB USER AUTH CONTAINER FORM INTAKE */}
            <form onSubmit={handleAuth} className="space-y-4 border-t border-white/5 pt-5">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest font-mono">
                  {authMode === 'login' ? 'Authentication Check' : authMode === 'register' ? 'Register Private Profile' : 'Guest Mode'}
                </span>
                
                <div className="text-[10px] space-x-2">
                  <button 
                    type="button" 
                    onClick={() => { setAuthMode('login'); setAuthError(''); }}
                    className={`underline cursor-pointer ${authMode === 'login' ? 'text-purple-400 font-semibold' : 'text-gray-500'}`}
                  >
                    Login
                  </button>
                  <span className="text-gray-700">|</span>
                  <button 
                    type="button" 
                    onClick={() => { setAuthMode('register'); setAuthError(''); }}
                    className={`underline cursor-pointer ${authMode === 'register' ? 'text-purple-400 font-semibold' : 'text-gray-500'}`}
                  >
                    Register
                  </button>
                  <span className="text-gray-700">|</span>
                  <button 
                    type="button" 
                    onClick={() => { setShowOnboarding(false); setAuthError(''); }}
                    className="text-gray-500 hover:text-white"
                  >
                    Skip to Sandbox Guest
                  </button>
                </div>
              </div>

              {authError && (
                <div className="p-2 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-center font-mono">
                  ⚠ Error: {authError}
                </div>
              )}

              {authSuccess && (
                <div className="p-2 text-xs bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg text-center font-mono animate-pulse">
                  {authSuccess}
                </div>
              )}

              {authMode !== 'guest' && (
                <div className="space-y-3">
                  {authMode === 'register' && (
                    <div>
                      <label className="text-[10px] text-gray-400 block mb-1">Full Name:</label>
                      <input 
                        type="text" 
                        placeholder="Alex Rivera"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        className="w-full bg-[#12121e] border border-white/10 rounded-xl px-4 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 font-mono"
                        required
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-gray-400 block mb-1">Email Address:</label>
                      <input 
                        type="email" 
                        placeholder="alex.rivera@example.com"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        className="w-full bg-[#12121e] border border-white/10 rounded-xl px-4 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-400 block mb-1">Password:</label>
                      <input 
                        type="password" 
                        placeholder="••••••••"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className="w-full bg-[#12121e] border border-white/10 rounded-xl px-4 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 font-mono"
                        required
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="w-full py-2.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-700 hover:opacity-90 transition-all font-bold text-xs tracking-wider uppercase text-white rounded-xl shadow-lg"
                  >
                    {authMode === 'login' ? 'Sign In Secure Mode' : 'Create New Profile'}
                  </button>
                  
                  <div className="text-[9px] text-gray-500 text-center font-mono">
                    Locked to server data data/db.json. Fast secure sandbox authentication active.
                  </div>
                </div>
              )}
            </form>

            <button 
              onClick={() => { setShowOnboarding(false); setAuthError(''); }}
              className="absolute top-3 right-4 text-gray-500 hover:text-white transition-colors"
              title="Close Tutorial Portal Overlay"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* EDIT RESUME MODAL DIALOG PORTAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div 
            className={`w-full max-w-2xl rounded-2xl shadow-xl border overflow-hidden transition-all duration-300 transform scale-100 ${
              isLight ? 'bg-white border-slate-200' : isNeutral ? 'bg-[#FCFAF8] border-[#E6DEC9]' : 'bg-[#0d0d14] border-white/10'
            }`}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b animate-none" style={{ borderColor: isLight ? '#e2e8f0' : isNeutral ? '#ddd3c4' : 'rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-purple-400" />
                <h3 className={`text-base font-bold ${themeObj.headingColor}`}>Edit Resume Title & Source Text</h3>
              </div>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className={`p-1.5 rounded-lg hover:bg-white/10 transition-all cursor-pointer ${themeObj.muted}`}
                type="button"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateResume} className="p-6 space-y-4">
              <div>
                <label className={`block text-xs font-semibold mb-1 ${themeObj.formLabel}`}>
                  Resume Title
                </label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Senior Frontend Developer Draft"
                  value={editResumeTitle}
                  onChange={(e) => setEditResumeTitle(e.target.value)}
                  className={`w-full px-4 py-2 text-sm border rounded-xl focus:outline-none focus:border-purple-500 font-sans ${themeObj.input}`}
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1 ${themeObj.formLabel}`}>
                  Resume Content (Source Code / Plain Text / Chronological CV)
                </label>
                <textarea 
                  required
                  rows={14}
                  placeholder="Paste details, history skills and content lines directly..."
                  value={editResumeContent}
                  onChange={(e) => setEditResumeContent(e.target.value)}
                  className={`w-full px-4 py-3 text-xs border rounded-xl focus:outline-none focus:border-purple-500 font-mono ${
                    isLight 
                      ? 'bg-slate-50 border-slate-300 text-slate-800' 
                      : isNeutral 
                        ? 'bg-[#FAF7F2] border-[#C8BDAB] text-[#423D33]' 
                        : 'bg-[#12121d] border-white/15 text-white'
                  }`}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className={`px-4 py-2 border rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isLight 
                      ? 'border-slate-350 bg-white text-slate-700 hover:bg-slate-50' 
                      : isNeutral 
                        ? 'border-[#DDD3C4] bg-[#FDFCF7] text-[#5A5040] hover:bg-[#E6DEC9]/40' 
                        : 'border-white/10 bg-white/5 text-gray-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 font-bold text-xs text-white rounded-xl transition-all shadow-md shadow-purple-900/30 cursor-pointer"
                >
                  Save Workspace Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FLOATING TOAST NOTIFICATION */}
      {activeNotification && (
        <div 
          className="fixed bottom-6 right-6 z-50 max-w-sm p-4 rounded-2xl shadow-2xl border text-white flex items-start gap-3 animate-slideIn" 
          style={{
            background: activeNotification.type === 'badge' ? 'linear-gradient(135deg, #7c3aed, #db2777)' : activeNotification.type === 'xp' ? 'linear-gradient(135deg, #2563eb, #4f46e5)' : '#059669',
            borderColor: 'rgba(255, 255, 255, 0.2)'
          }}
          id="toast-notification"
        >
          <div className="p-1.5 bg-white/10 rounded-xl">
            {activeNotification.type === 'badge' ? (
              <Award className="w-5 h-5 text-yellow-300 animate-bounce" />
            ) : activeNotification.type === 'xp' ? (
              <Sparkles className="w-5 h-5 text-emerald-300 animate-pulse" />
            ) : (
              <CheckCircle className="w-5 h-5 text-white" />
            )}
          </div>
          <div className="space-y-0.5 flex-1">
            <h4 className="text-xs font-black tracking-wide uppercase font-display">{activeNotification.title}</h4>
            <p className="text-[11px] text-white/90 leading-relaxed font-mono">{activeNotification.message}</p>
          </div>
          <button 
            className="text-white/60 hover:text-white p-0.5 rounded cursor-pointer animate-pulse"
            onClick={() => setActiveNotification(null)}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
}
