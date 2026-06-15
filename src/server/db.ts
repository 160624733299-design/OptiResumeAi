import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { User, Resume, JobDescription, DashboardStats, AnalysisResult, JobApplication, Course } from '../types';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

// Helper to hash password using node native crypto (SHA-256)
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export interface DBStructure {
  users: Record<string, User & { passwordHash: string }>;
  resumes: Record<string, Resume>;
  jobs: Record<string, JobDescription>;
  applications?: Record<string, JobApplication>;
  courses?: Record<string, Course>;
}

// Initial Seeding Data
const DEFAULT_JOBS: Record<string, JobDescription> = {
  "job-1": {
    id: "job-1",
    title: "Senior Full-Stack Developer",
    company: "Apex Global Tech",
    descriptionText: `Position: Senior Full-Stack Developer (React, Node.js, Cloud)
Location: Remote / Hybrid

We are looking for an Senior Full Stack React/Node Engineer to scale our SaaS product.
Key Requirements & Keywords:
- Core tech stack: React, TypeScript, Node.js, Express, Tailwind CSS.
- Heavy focus on AWS (ECS, S3, CloudFront), Docker containerization, Kubernetes.
- Databases: PostgreSQL, MongoDB, Redis caching.
- Practice of CI/CD pipelines (GitHub Actions, Jenkins), Test-driven development (TDD) with Jest.
- Performance optimization: Webpack/Vite bundlers, browser paint rendering cycles, slow database query optimization.
- Agile Scrum management and mentoring junior engineers.
- Quantifiable business accomplishments: high system uptime (99.99%), reducing latency, scaling database infrastructure.`,
    createdAt: new Date().toISOString()
  },
  "job-2": {
    id: "job-2",
    title: "SaaS Growth Marketing Lead",
    company: "SaaSify Metrics",
    descriptionText: `Position: Growth Marketing Lead
Location: San Francisco, CA / Remote

About the role:
We need a SaaS Growth Marketer to drive product engagement, acquisition, and lower CAC.
Key Requirements & Keywords:
- Strong experience with digital acquisition: Google Ads, Meta Ads, LinkedIn Campaign Manager.
- Focus on Analytics tools: Google Analytics 4 (GA4), Mixpanel, Amplitude, Hotjar.
- Mandatory: SQL queries for database user cohort analysis, segmentation.
- Key skills: Customer Acquisition Cost (CAC), Lifetime Value (LTV) modeling, Churn recovery campaigns, A/B Testing, HubSpot marketing automation.
- SEO mastery (Semrush, organic keywords, domain authority) and Content marketing Strategy.
- Managing an ad budget of $50k+/month and presenting visual dashboards to C-suite executive staff.`,
    createdAt: new Date().toISOString()
  }
};

const DEFAULT_RESUMES: Record<string, Resume> = {
  "resume-sample-dev": {
    id: "resume-sample-dev",
    userId: "system-sample-user",
    title: "Alex Rivera - Full Stack Engineer (Sample)",
    content: `Alex Rivera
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
B.S. in Computer Science | State University | Graduated 2022`,
    createdAt: new Date().toISOString(),
    isCustomSample: true,
    versions: [
      {
        id: "v-sample-1",
        resumeId: "resume-sample-dev",
        version: 1,
        atsScore: 52,
        readabilityScore: 68,
        interviewProbability: 35,
        targetJobTitle: "Senior Full-Stack Developer",
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "v-sample-2",
        resumeId: "resume-sample-dev",
        version: 2,
        atsScore: 78,
        readabilityScore: 82,
        interviewProbability: 75,
        targetJobTitle: "Senior Full-Stack Developer",
        createdAt: new Date().toISOString()
      }
    ],
    lastAnalysis: {
      atsScore: 78,
      readabilityScore: 82,
      readabilityMetrics: {
        clarity: 85,
        grammar: 90,
        formatting: 71,
        feedback: [
          "Formatting is clean but lacks distinct section dividers.",
          "Formatting contains good font hierarchy, but summary has weak, non-quantifiable lines.",
          "Resume length is appropriate (1 page)."
        ]
      },
      matchedKeywords: ["React", "TypeScript", "Node.js", "Express", "Tailwind CSS", "PostgreSQL", "RESTful APIs", "SQL", "Git"],
      missingKeywords: ["AWS", "ECS", "Docker", "Kubernetes", "CI/CD", "Redis", "Jest", "Vite", "Performance optimization"],
      skillGaps: [
        {
          skill: "Docker / Kubernetes",
          category: "technical",
          missing: true,
          courses: [
            { title: "Docker & Kubernetes: The Practical Guide", provider: "Udemy (Max Schwarzmüller)", link: "#" },
            { title: "Getting Started with Containerization", provider: "Coursera", link: "#" }
          ],
          projects: [
            { title: "Dockerize a Multi-service App", description: "Containerize a React-Node-Postgres full stack app, write a docker-compose.yml, and run locally.", complexity: "Intermediate" }
          ]
        },
        {
          skill: "AWS & Cloud Deployments",
          category: "tool",
          missing: true,
          courses: [
            { title: "AWS Certified Developer Associate", provider: "A Cloud Guru / Udemy", link: "#" }
          ],
          projects: [
            { title: "Deploy via AWS ECS", description: "Deploy your containerized service to AWS ECS with load balancing and secure environment variable injection.", complexity: "Advanced" }
          ]
        },
        {
          skill: "CI/CD Pipelines",
          category: "technical",
          missing: true,
          courses: [
            { title: "GitHub Actions Tutorial", provider: "YouTube (TechWorld with Nana)", link: "#" }
          ],
          projects: [
            { title: "Auto-testing & Deploy Actions", description: "Write a GitHub workflow that runs linters and Jest on pull request, and deploys to AWS on merge.", complexity: "Intermediate" }
          ]
        },
        {
          skill: "React",
          category: "technical",
          missing: false,
          courses: [],
          projects: []
        },
        {
          skill: "Node.js",
          category: "technical",
          missing: false,
          courses: [],
          projects: []
        }
      ],
      interviewProbability: 75,
      interviewFactors: [
        "Strong core languages (React, Node, TypeScript) align with our key product stack.",
        "Missing automated pipeline (CI/CD) and cloud orchestration tools matches key risk highlights on standard operations checklists.",
        "Achievements are descriptive but lack metric-driven revenue or operational impact stats."
      ],
      suggestedJobs: [
        { title: "Senior Full-Stack Developer", company: "Apex Global Tech", matchRate: 78 },
        { title: "Full-Stack Web Architect", company: "CloudSphere Labs", matchRate: 72 }
      ],
      careerRoadmap: {
        milestones: [
          {
            phase: "Phase 1: CI/CD & Testing",
            skills: ["Jest", "GitHub Actions"],
            actionItems: ["Add unit tests to current endpoints.", "Create workflow files to automatically lint and test on commits."]
          },
          {
            phase: "Phase 2: Dockerization",
            skills: ["Docker", "docker-compose"],
            actionItems: ["Create a Dockerfile for backend.", "Combine database and API server in docker-compose.yml configuration."]
          },
          {
            phase: "Phase 3: AWS Hosting",
            skills: ["AWS ECS", "S3", "CloudFront"],
            actionItems: ["Store UI assets in S3 Buckets.", "Serve with CloudFront CDN distribution cache policies."]
          }
        ]
      },
      quantifiedAchievements: [
        {
          original: "Built multiple responsive web application pages using React and Tailwind CSS.",
          rewritten: "Engineered 12 responsive web application layers in React and Tailwind CSS, reducing page load latency by 35% and improving mobile click-through rate by 18%.",
          impactCategory: "Performance"
        },
        {
          original: "Maintained legacy PostgreSQL databases and fixed slow performing user queries.",
          rewritten: "Re-indexed historical indices and refactored relational joins in PostgreSQL databases, reducing transaction latency by 42% for 2M+ read calls/day.",
          impactCategory: "Database Scale"
        }
      ]
    }
  },
  "resume-sample-mkt": {
    id: "resume-sample-mkt",
    userId: "system-sample-user",
    title: "Sarah Jenkins - Marketing Specialist (Sample)",
    content: `Sarah Jenkins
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
- Set up A/B templates testing copy images to gather optimization findings.

Marketing Assistant | FreshBites Commerce | Oct 2022 - Jan 2024
- Supported senior ad experts in tracking spreadsheet metrics.
- Crafted regular email marketing newsletters via Mailchimp templates.
- Coordinated with product directors to post announcements on central channels.

ACADEMICS
B.A. in Visual Communications | City College | Graduated 202 digital`,
    createdAt: new Date().toISOString(),
    isCustomSample: true,
    versions: [
      {
        id: "v-sample-mkt-1",
        resumeId: "resume-sample-mkt",
        version: 1,
        atsScore: 48,
        readabilityScore: 70,
        interviewProbability: 28,
        targetJobTitle: "SaaS Growth Marketing Lead",
        createdAt: new Date().toISOString()
      }
    ],
    lastAnalysis: {
      atsScore: 48,
      readabilityScore: 70,
      readabilityMetrics: {
        clarity: 78,
        grammar: 92,
        formatting: 65,
        feedback: [
          "Resume tone feels rather junior for a Lead role.",
          "Completely lacks data metrics (only mentions 'cute copy' or 'optimization findings' without CPA, LTV, ROI, or organic traffic percentages).",
          "Includes very few analytical skills (SQL, cohort, Semrush, Mixpanel are entirely missing)."
        ]
      },
      matchedKeywords: ["Meta Ads", "Google Ads", "A/B Testing", "copywriting"],
      missingKeywords: ["GA4", "Mixpanel", "SQL", "Cohort analysis", "CAC", "LTV", "HubSpot", "SEO Mastery", "Semrush"],
      skillGaps: [
        {
          skill: "SQL Analytics",
          category: "technical",
          missing: true,
          courses: [
            { title: "SQL for Business Analysis", provider: "Coursera (Duke University)", link: "#" }
          ],
          projects: [
            { title: "User Retention Cohort Dashboard", description: "Write analytical queries on a simulated customer database to calculate monthly active user (MAU) cohorts and average LTV metrics.", complexity: "Intermediate" }
          ]
        },
        {
          skill: "SEO & organic traffic toolsets",
          category: "tool",
          missing: true,
          courses: [
            { title: "SEO Certification Prep Course", provider: "HubSpot Academy", link: "#" }
          ],
          projects: [
            { title: "SaaS Organic Traffic Strategy", description: "Formulate a keyword research document using Semrush (or freemium alternatives) mapping high-intent cluster topics for high domain ranking potentials.", complexity: "Beginner" }
          ]
        },
        {
          skill: "B2B SaaS Growth Metrics",
          category: "technical",
          missing: true,
          courses: [
            { title: "Growth Series Program", provider: "Reforge", link: "#" }
          ],
          projects: [
            { title: "Financial CAC / LTV Matrix Model", description: "Build a Google Sheet or Excel performance model tracking pay-per-click conversion metrics, onboarding funnels, and customer lifetime trajectories.", complexity: "Intermediate" }
          ]
        }
      ],
      interviewProbability: 28,
      interviewFactors: [
        "Matches base PPC digital ad platforms (Meta, Google Ads).",
        "Extremely low density on essential SaaS analytics tooling (GA4, Mixpanel, Amplitude).",
        "No evidence of SQL queries or complex analytics datasets which are critical to performance campaigns."
      ],
      suggestedJobs: [
        { title: "SaaS Growth Marketing Lead", company: "SaaSify Metrics", matchRate: 48 },
        { title: "PPC Advertising Specialist", company: "SparkDigital Agency", matchRate: 68 }
      ],
      careerRoadmap: {
        milestones: [
          {
            phase: "Phase 1: Analytics & Metrics Mastery",
            skills: ["GA4", "CAC/LTV Math", "HubSpot"],
            actionItems: ["Complete GA4 advanced reporting tracks.", "Learn core SaaS financial modeling constraints (payback periods, cohort analytics)."]
          },
          {
            phase: "Phase 2: Technical Tooling (SQL)",
            skills: ["SELECT Queries", "JOINs", "GROUP BY"],
            actionItems: ["Master database lookup sequences to analyze user sign-up trends directly."]
          }
        ]
      },
      quantifiedAchievements: [
        {
          original: "Designed cute text copywriting assets that improved user engagement indices.",
          rewritten: "Authored 45 targeted high-intent copy assets for marketing campaigns, increasing average scroll engagement rates by 28% and boosting aggregate CTR by 1.6%.",
          impactCategory: "Engagement"
        },
        {
          original: "Set up A/B templates testing copy images to gather optimization findings.",
          rewritten: "Conducted 14 iterative A/B testing sets optimizing image vectors and headings, reducing average Cost-Per-Acquisition (CPA) by 19% across Meta campaigns.",
          impactCategory: "Acquisition Cost"
        }
      ]
    }
  }
};

const DEFAULT_COURSES: Record<string, Course> = {
  "c-1": {
    id: "c-1",
    skill: "Docker / Kubernetes",
    title: "Docker & Kubernetes: Complete Practical Guide",
    provider: "Udemy",
    link: "https://www.udemy.com/course/docker-kubernetes-the-practical-guide/",
    createdAt: new Date().toISOString()
  },
  "c-2": {
    id: "c-2",
    skill: "AWS & Hosting Setup",
    title: "AWS Cloud Practitioner and Systems Specialty",
    provider: "Coursera",
    link: "https://www.coursera.org/professional-certificates/aws-cloud-technology-consultant",
    createdAt: new Date().toISOString()
  },
  "c-3": {
    id: "c-3",
    skill: "CI/CD Pipelines",
    title: "GitHub Actions Automation Workflow Bootcamp",
    provider: "Eduonix",
    link: "https://github.com/features/actions",
    createdAt: new Date().toISOString()
  },
  "c-4": {
    id: "c-4",
    skill: "SQL & Cohort Segmentation",
    title: "SQL Analytics for Product Growth & Cohorts",
    provider: "Udemy",
    link: "https://www.udemy.com/course/sql-for-marketers/",
    createdAt: new Date().toISOString()
  }
};

export class Database {
  private data: DBStructure;

  constructor() {
    this.data = { users: {}, resumes: {}, jobs: {}, applications: {}, courses: {} };
    this.init();
  }

  private init() {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }

    if (!fs.existsSync(DB_FILE)) {
      // Seed initial mock DB
      this.data = {
        users: {
          "system-sample-user": {
            id: "system-sample-user",
            email: "trial@demo.com",
            name: "Demo Account",
            passwordHash: hashPassword("demo123"),
            createdAt: new Date().toISOString()
          }
        },
        resumes: DEFAULT_RESUMES,
        jobs: DEFAULT_JOBS,
        applications: {},
        courses: DEFAULT_COURSES
      };
      this.seedDefaultApplications();
      this.save();
    } else {
      try {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
        
        if (!this.data.applications) {
          this.data.applications = {};
        }
        if (!this.data.courses || Object.keys(this.data.courses).length === 0) {
          this.data.courses = DEFAULT_COURSES;
          this.save();
        }
        if (Object.keys(this.data.applications).length === 0) {
          this.seedDefaultApplications();
          this.save();
        }
      } catch (e) {
        console.error("Failed to read database, resetting with template", e);
        this.data = { users: {}, resumes: {}, jobs: {}, applications: {}, courses: DEFAULT_COURSES };
        this.seedDefaultApplications();
        this.save();
      }
    }
  }

  private seedDefaultApplications() {
    if (!this.data.applications) {
      this.data.applications = {};
    }
    
    this.data.applications["app-1"] = {
      id: "app-1",
      jobId: "job-1",
      jobTitle: "Senior Full-Stack Developer",
      jobCompany: "Apex Global Tech",
      candidateName: "Alex Rivera",
      candidateEmail: "alex.rivera@example.com",
      candidateResume: "Alex Rivera resume text matching React, Node, Web, Backend REST endpoints, SQL query optimization.",
      atsScore: 78,
      status: "Shortlisted",
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    };
    
    this.data.applications["app-2"] = {
      id: "app-2",
      jobId: "job-1",
      jobTitle: "Senior Full-Stack Developer",
      jobCompany: "Apex Global Tech",
      candidateName: "Jordan Vance",
      candidateEmail: "jordan.vance@example.com",
      candidateResume: "Junior developer. Understand HTML and basic style, but no professional Javascript, Express, or Databases experience.",
      atsScore: 52,
      status: "Reviewing",
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    };
    
    this.data.applications["app-3"] = {
      id: "app-3",
      jobId: "job-2",
      jobTitle: "SaaS Growth Marketing Lead",
      jobCompany: "SaaSify Metrics",
      candidateName: "Sarah Jenkins",
      candidateEmail: "sarah.j@example.com",
      candidateResume: "Sarah Jenkins performance marketer with Meta Ads, Google Ads A/B testing campaign setup capabilities.",
      atsScore: 48,
      status: "Reviewing",
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
    };

    this.data.applications["app-4"] = {
      id: "app-4",
      jobId: "job-2",
      jobTitle: "SaaS Growth Marketing Lead",
      jobCompany: "SaaSify Metrics",
      candidateName: "Lia Dupont",
      candidateEmail: "lia.dupont@sales.org",
      candidateResume: "Senior SaaS acquisition lead. GA4 Certified expert, SQL cohort queries, Google analytics funnel optimization, SEO and organic cluster modeling.",
      atsScore: 88,
      status: "Interview",
      createdAt: new Date().toISOString()
    };
  }

  private save() {
    fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
  }

  // Application Operations
  public getApplications(): JobApplication[] {
    if (!this.data.applications) {
      this.data.applications = {};
    }
    return Object.values(this.data.applications);
  }

  public addApplication(
    jobId: string,
    jobTitle: string,
    jobCompany: string,
    candidateName: string,
    candidateEmail: string,
    candidateResume: string,
    atsScore: number
  ): JobApplication {
    if (!this.data.applications) {
      this.data.applications = {};
    }
    const id = 'app-' + Math.random().toString(36).substr(2, 9);
    const application: JobApplication = {
      id,
      jobId,
      jobTitle,
      jobCompany,
      candidateName,
      candidateEmail,
      candidateResume,
      atsScore,
      status: 'Reviewing',
      createdAt: new Date().toISOString()
    };
    this.data.applications[id] = application;
    this.save();
    return application;
  }

  public updateApplicationStatus(id: string, status: 'Reviewing' | 'Shortlisted' | 'Interview' | 'Rejected'): JobApplication {
    if (!this.data.applications) {
      this.data.applications = {};
    }
    const app = this.data.applications[id];
    if (!app) {
      throw new Error("Application not found");
    }
    app.status = status;
    this.save();
    return app;
  }

  public deleteApplication(id: string): void {
    if (!this.data.applications) {
      this.data.applications = {};
    }
    delete this.data.applications[id];
    this.save();
  }

  // Auth Operations
  public registerUser(email: string, name: string, passwordPlain: string): User {
    const normEmail = email.toLowerCase().trim();
    if (this.data.users[normEmail]) {
      throw new Error("A user with this email already exists");
    }

    const userId = 'u-' + Math.random().toString(36).substr(2, 9);
    const passwordHash = hashPassword(passwordPlain);
    const user: User = {
      id: userId,
      email: normEmail,
      name,
      createdAt: new Date().toISOString()
    };

    // Index by email for simple lookup
    this.data.users[normEmail] = {
      ...user,
      passwordHash
    };
    this.save();
    return user;
  }

  public authenticate(email: string, passwordPlain: string): User {
    const normEmail = email.toLowerCase().trim();
    const user = this.data.users[normEmail];
    
    if (!user) {
      throw new Error("Invalid email or password");
    }

    const hash = hashPassword(passwordPlain);
    if (user.passwordHash !== hash) {
      throw new Error("Invalid email or password");
    }

    const { passwordHash, ...userClean } = user;
    return userClean;
  }

  public getUserByEmail(email: string): User | null {
    const user = this.data.users[email.toLowerCase().trim()];
    if (!user) return null;
    const { passwordHash, ...userClean } = user;
    return userClean;
  }

  // Resume Operations
  public getResumes(userId: string): Resume[] {
    return Object.values(this.data.resumes).filter(
      r => r.userId === userId || r.userId === 'system-sample-user'
    );
  }

  public getResumeById(id: string): Resume | null {
    return this.data.resumes[id] || null;
  }

  public saveResume(userId: string, title: string, content: string): Resume {
    const normalizedTitle = title.trim().toLowerCase();
    const isDuplicate = Object.values(this.data.resumes).some(
      r => r.userId === userId && r.title.trim().toLowerCase() === normalizedTitle
    );
    if (isDuplicate) {
      throw new Error(`A resume with the title "${title}" already exists.`);
    }

    const id = 'res-' + Math.random().toString(36).substr(2, 9);
    const now = new Date().toISOString();
    
    const resume: Resume = {
      id,
      userId,
      title,
      content,
      createdAt: now,
      versions: []
    };

    this.data.resumes[id] = resume;
    this.save();
    return resume;
  }

  public updateResume(id: string, userId: string, title: string, content: string): Resume {
    let resume = this.data.resumes[id];
    if (!resume) {
      throw new Error("Resume not found");
    }

    const normalizedTitle = title.trim().toLowerCase();
    const isDuplicate = Object.values(this.data.resumes).some(
      r => r.userId === userId && r.id !== id && r.title.trim().toLowerCase() === normalizedTitle
    );
    if (isDuplicate) {
      throw new Error(`A resume with the title "${title}" already exists.`);
    }

    if (resume.userId === 'system-sample-user' && userId !== 'system-sample-user') {
      const newId = 'res-' + Math.random().toString(36).substr(2, 9);
      const cloned: Resume = {
        ...resume,
        id: newId,
        userId: userId,
        title,
        content,
        createdAt: new Date().toISOString()
      };
      this.data.resumes[newId] = cloned;
      this.save();
      return cloned;
    }

    resume.title = title;
    resume.content = content;
    resume.createdAt = new Date().toISOString();
    this.save();
    return resume;
  }

  public updateResumeAnalysis(resumeId: string, analysis: AnalysisResult, targetJobTitle?: string) {
    const resume = this.data.resumes[resumeId];
    if (!resume) throw new Error("Resume not found");

    resume.lastAnalysis = analysis;
    
    // Add to versions tracking
    if (!resume.versions) resume.versions = [];
    
    const nextVerNum = resume.versions.length + 1;
    const newVersion = {
      id: 'v-' + Math.random().toString(36).substr(2, 9),
      resumeId,
      version: nextVerNum,
      atsScore: analysis.atsScore,
      readabilityScore: analysis.readabilityScore,
      interviewProbability: analysis.interviewProbability,
      targetJobTitle,
      createdAt: new Date().toISOString()
    };

    resume.versions.push(newVersion);
    this.save();
  }

  public deleteResume(id: string, userId: string) {
    const resume = this.data.resumes[id];
    if (!resume) return;
    if (resume.userId !== userId) {
      throw new Error("Unauthorized deletion request passed");
    }
    delete this.data.resumes[id];
    this.save();
  }

  // Job Operations
  public getJobs(): JobDescription[] {
    return Object.values(this.data.jobs);
  }

  public addJob(title: string, company: string, descriptionText: string): JobDescription {
    const id = 'job-' + Math.random().toString(36).substr(2, 9);
    const job: JobDescription = {
      id,
      title,
      company,
      descriptionText,
      createdAt: new Date().toISOString()
    };
    this.data.jobs[id] = job;
    this.save();
    return job;
  }

  public getStats(userId: string): DashboardStats {
    const userResumes = Object.values(this.data.resumes).filter(
      r => r.userId === userId || r.userId === 'system-sample-user'
    );

    let totalAts = 0;
    let totalReadability = 0;
    let count = 0;
    let skillsAcquired = 0;
    let skillsGapCount = 0;
    let readyResumes = 0;

    const historicalTrend: DashboardStats['historicalTrend'] = [];

    userResumes.forEach((res, resIdx) => {
      if (res.lastAnalysis) {
        totalAts += res.lastAnalysis.atsScore;
        totalReadability += res.lastAnalysis.readabilityScore;
        count++;

        // Gap calculations
        const matched = res.lastAnalysis.matchedKeywords?.length || 0;
        const missing = res.lastAnalysis.missingKeywords?.length || 0;
        skillsAcquired += matched;
        skillsGapCount += missing;

        if (res.lastAnalysis.atsScore >= 75) {
          readyResumes++;
        }
      }

      // Populate history details from all versions
      if (res.versions && res.versions.length > 0) {
        res.versions.forEach((v) => {
          historicalTrend.push({
            date: new Date(v.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            ats: v.atsScore,
            readability: v.readabilityScore,
            interviewChance: v.interviewProbability,
            version: v.version
          });
        });
      }
    });

    // Sort historical trend by date
    historicalTrend.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Fallback default history if empty
    if (historicalTrend.length === 0) {
      historicalTrend.push(
        { date: "Oct 12", ats: 45, readability: 60, interviewChance: 20, version: 1 },
        { date: "Nov 02", ats: 58, readability: 68, interviewChance: 40, version: 2 },
        { date: "Dec 06", ats: 75, readability: 82, interviewChance: 78, version: 3 }
      );
    }

    return {
      averageAts: count > 0 ? Math.round(totalAts / count) : 0,
      averageReadability: count > 0 ? Math.round(totalReadability / count) : 0,
      skillsAcquired,
      skillsGapCount,
      interviewReadyRate: count > 0 ? Math.round((readyResumes / count) * 100) : 0,
      historicalTrend
    };
  }

  public getCourses(): Course[] {
    if (!this.data.courses) {
      this.data.courses = {};
    }
    return Object.values(this.data.courses);
  }

  public addCourse(skill: string, title: string, provider: string, link: string): Course {
    if (!this.data.courses) {
      this.data.courses = {};
    }
    
    // Check duplicate (same title case-insensitive under the same skill gap)
    const normTitle = title.trim().toLowerCase();
    const normSkill = skill.trim().toLowerCase();
    const isDuplicate = Object.values(this.data.courses).some(
      c => c.skill.trim().toLowerCase() === normSkill && c.title.trim().toLowerCase() === normTitle
    );
    if (isDuplicate) {
      throw new Error(`A course with the title "${title.trim()}" already exists for the "${skill.trim()}" skill gap.`);
    }

    const id = 'course-' + Math.random().toString(36).substr(2, 9);
    const course: Course = {
      id,
      skill: skill.trim(),
      title: title.trim(),
      provider: provider.trim(),
      link: link.trim(),
      createdAt: new Date().toISOString()
    };
    
    this.data.courses[id] = course;
    this.save();
    return course;
  }

  public updateCourse(id: string, skill: string, title: string, provider: string, link: string): Course {
    if (!this.data.courses || !this.data.courses[id]) {
      throw new Error("Course not found");
    }

    // Check duplicate (same title case-insensitive under the same skill gap, excluding current id)
    const normTitle = title.trim().toLowerCase();
    const normSkill = skill.trim().toLowerCase();
    const isDuplicate = Object.values(this.data.courses).some(
      c => c.id !== id && c.skill.trim().toLowerCase() === normSkill && c.title.trim().toLowerCase() === normTitle
    );
    if (isDuplicate) {
      throw new Error(`A course with the title "${title.trim()}" already exists for the "${skill.trim()}" skill gap.`);
    }

    const course = this.data.courses[id];
    course.skill = skill.trim();
    course.title = title.trim();
    course.provider = provider.trim();
    course.link = link.trim();
    
    this.save();
    return course;
  }

  public deleteCourse(id: string): void {
    if (this.data.courses && this.data.courses[id]) {
      delete this.data.courses[id];
      this.save();
    }
  }
}

export const db = new Database();
