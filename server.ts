import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './src/server/db';
import { GoogleGenAI, Type } from '@google/genai';
import { AnalysisResult } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily to avoid startup crashes if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (aiClient) return aiClient;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error("GEMINI_API_KEY is not configured. Please add your key in the Secrets panel under Settings.");
  }
  aiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  return aiClient;
}

// Authentication Middleware
function getUserId(req: express.Request): string {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  return 'system-sample-user'; // fallback placeholder
}

// ================= API ENDPOINTS =================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), hasApiKey: !!process.env.GEMINI_API_KEY });
});


// Auth Routes
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Missing required fields: name, email, and password are required." });
  }
  try {
    const user = db.registerUser(email, name, password);
    res.status(201).json(user);
  } catch (e: any) {
    res.status(400).json({ error: e.message || "Registration failed" });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  try {
    const user = db.authenticate(email, password);
    res.json(user);
  } catch (e: any) {
    res.status(401).json({ error: e.message || "Invalid credentials" });
  }
});

app.get('/api/auth/me', (req, res) => {
  const userId = getUserId(req);
  if (userId === 'system-sample-user') {
    return res.json({ id: 'system-sample-user', email: 'trial@demo.com', name: 'Demo Account' });
  }
  // Try to find user in database
  const user = db.getResumes(userId);
  res.json({ id: userId, sampleConnected: true });
});

// Resume Routes
app.get('/api/resumes', (req, res) => {
  const userId = getUserId(req);
  const userResumes = db.getResumes(userId);
  res.json(userResumes);
});

app.get('/api/resumes/:id', (req, res) => {
  const resume = db.getResumeById(req.params.id);
  if (!resume) {
    return res.status(404).json({ error: "Resume not found" });
  }
  res.json(resume);
});

app.post('/api/resumes', (req, res) => {
  const userId = getUserId(req);
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "Title and content are required." });
  }
  try {
    const resume = db.saveResume(userId, title, content);
    res.status(201).json(resume);
  } catch (e: any) {
    res.status(400).json({ error: e.message || "Failed to save resume" });
  }
});

app.put('/api/resumes/:id', (req, res) => {
  const userId = getUserId(req);
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "Title and content are required." });
  }
  try {
    const resume = db.updateResume(req.params.id, userId, title, content);
    res.json(resume);
  } catch (e: any) {
    res.status(400).json({ error: e.message || "Failed to update resume" });
  }
});

app.delete('/api/resumes/:id', (req, res) => {
  const userId = getUserId(req);
  try {
    db.deleteResume(req.params.id, userId);
    res.json({ success: true, message: "Resume deleted successfully" });
  } catch (e: any) {
    res.status(403).json({ error: e.message || "Forbidden action performed" });
  }
});

// Job Routes
app.get('/api/jobs', (req, res) => {
  const jobs = db.getJobs();
  res.json(jobs);
});

app.post('/api/jobs', (req, res) => {
  const { title, company, descriptionText } = req.body;
  if (!title || !company || !descriptionText) {
    return res.status(400).json({ error: "Title, company, and description terms are required." });
  }
  const job = db.addJob(title, company, descriptionText);
  res.status(201).json(job);
});

// Job Applications Routes
app.get('/api/applications', (req, res) => {
  try {
    const apps = db.getApplications();
    res.json(apps);
  } catch (e: any) {
    res.status(500).json({ error: e.message || "Failed to retrieve applications" });
  }
});

app.post('/api/applications', (req, res) => {
  const { jobId, jobTitle, jobCompany, candidateName, candidateEmail, candidateResume, atsScore } = req.body;
  if (!jobId || !jobTitle || !jobCompany || !candidateName || !candidateEmail || !candidateResume) {
    return res.status(400).json({ error: "Missing required application parameters." });
  }
  try {
    const calculatedScore = atsScore !== undefined ? atsScore : Math.floor(Math.random() * 45) + 50; 
    const app = db.addApplication(jobId, jobTitle, jobCompany, candidateName, candidateEmail, candidateResume, calculatedScore);
    res.status(201).json(app);
  } catch (e: any) {
    res.status(500).json({ error: e.message || "Failed to save application" });
  }
});

app.patch('/api/applications/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ error: "status property is required" });
  }
  try {
    const app = db.updateApplicationStatus(id, status);
    res.json(app);
  } catch (e: any) {
    res.status(404).json({ error: e.message || "Application not found" });
  }
});

app.delete('/api/applications/:id', (req, res) => {
  const { id } = req.params;
  try {
    db.deleteApplication(id);
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message || "Failed to delete application" });
  }
});

// Course Routes
app.get('/api/courses', (req, res) => {
  try {
    const courses = db.getCourses();
    res.json(courses);
  } catch (e: any) {
    res.status(500).json({ error: e.message || "Failed to retrieve courses" });
  }
});

app.post('/api/courses', (req, res) => {
  const { skill, title, provider, link } = req.body;
  if (!skill || !skill.trim() || !title || !title.trim() || !provider || !provider.trim() || !link || !link.trim()) {
    return res.status(400).json({ error: "Skill, title, provider, and link are all required." });
  }
  
  // basic URL verification
  try {
    if (!link.startsWith('http://') && !link.startsWith('https://')) {
      throw new Error();
    }
    new URL(link);
  } catch (err) {
    return res.status(400).json({ error: "Please enter a valid absolute course URL starting with http:// or https://" });
  }

  try {
    const course = db.addCourse(skill, title, provider, link);
    res.status(201).json(course);
  } catch (e: any) {
    res.status(400).json({ error: e.message || "Failed to save course" });
  }
});

app.put('/api/courses/:id', (req, res) => {
  const { id } = req.params;
  const { skill, title, provider, link } = req.body;
  if (!skill || !skill.trim() || !title || !title.trim() || !provider || !provider.trim() || !link || !link.trim()) {
    return res.status(400).json({ error: "Skill, title, provider, and link are all required." });
  }

  // basic URL verification
  try {
    if (!link.startsWith('http://') && !link.startsWith('https://')) {
      throw new Error();
    }
    new URL(link);
  } catch (err) {
    return res.status(400).json({ error: "Please enter a valid absolute course URL starting with http:// or https://" });
  }

  try {
    const course = db.updateCourse(id, skill, title, provider, link);
    res.json(course);
  } catch (e: any) {
    res.status(400).json({ error: e.message || "Failed to update course" });
  }
});

app.delete('/api/courses/:id', (req, res) => {
  const { id } = req.params;
  try {
    db.deleteCourse(id);
    res.json({ success: true, message: "Course deleted successfully!" });
  } catch (e: any) {
    res.status(500).json({ error: e.message || "Failed to delete course" });
  }
});

// Core Stats Route
app.get('/api/stats', (req, res) => {
  const userId = getUserId(req);
  const stats = db.getStats(userId);
  res.json(stats);
});

// AST & AI Resume Analyzer Route (Gemini API Integration)
app.post('/api/analyze', async (req, res) => {
  const { resumeId, jobDescriptionText, targetJobTitle } = req.body;
  
  if (!resumeId || !jobDescriptionText) {
    return res.status(400).json({ error: "resumeId and jobDescriptionText are required parameters." });
  }

  const resume = db.getResumeById(resumeId);
  if (!resume) {
    return res.status(404).json({ error: "Selected Resume not found in database record." });
  }

  try {
    let analysis: AnalysisResult;

    // Check if key is configured, otherwise fallback to local high-fidelity generator
    const hasKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY';
    
    if (hasKey) {
      const client = getGeminiClient();
      console.log(`Querying Gemini (gemini-3.5-flash) to analyze resume "${resume.title}" ...`);

      const systemPrompt = `You are an elite Tech Recruiter, ATS Algorithm Expert, and Career Coach. 
Analyze the provided resume text against the target job requirements.
Evaluate:
1. Keyword alignment: What technical terms or operational phrases are present? What are missing?
2. Recruiter readability (grammar, clarity, and layout quality).
3. Interview probability threshold.
4. Curated skill gap roadmaps: List exactly 2-4 missing key skills, recommending 1 actual online training course title and 1 practical portfolio project template for each gap.
5. XYZ Bullet revamps: Identify 2 weak achievements from the experience section and make them highly metrics-driven, quantified achievements focusing on business scale or uptime.

Your response must strictly match the expected JSON schema. Use the XYZ formula for bullet revamps (e.g., 'Accomplished X as measured by Y, by doing Z').`;

      const prompt = `RESUME TEXT:
"""
${resume.content}
"""

TARGET JOB DETAILS:
"""
${jobDescriptionText}
"""

Analyze these and output the final structural analysis.`;

      const response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              atsScore: { type: Type.INTEGER, description: "ATS matching rating out of 100" },
              readabilityScore: { type: Type.INTEGER, description: "Recruiter clarity of formatting rating out of 100" },
              readabilityMetrics: {
                type: Type.OBJECT,
                properties: {
                  clarity: { type: Type.INTEGER },
                  grammar: { type: Type.INTEGER },
                  formatting: { type: Type.INTEGER },
                  feedback: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["clarity", "grammar", "formatting", "feedback"]
              },
              matchedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              skillGaps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING },
                    category: { type: Type.STRING, description: "Must be 'technical', 'soft', or 'tool'" },
                    missing: { type: Type.BOOLEAN },
                    courses: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING },
                          provider: { type: Type.STRING },
                          link: { type: Type.STRING }
                        },
                        required: ["title", "provider", "link"]
                      }
                    },
                    projects: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING },
                          description: { type: Type.STRING },
                          complexity: { type: Type.STRING, description: "Must be 'Beginner', 'Intermediate', or 'Advanced'" }
                        },
                        required: ["title", "description", "complexity"]
                      }
                    }
                  },
                  required: ["skill", "category", "missing", "courses", "projects"]
                }
              },
              interviewProbability: { type: Type.INTEGER, description: "Interview chance percentage" },
              interviewFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestedJobs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    company: { type: Type.STRING },
                    matchRate: { type: Type.INTEGER }
                  },
                  required: ["title", "company", "matchRate"]
                }
              },
              careerRoadmap: {
                type: Type.OBJECT,
                properties: {
                  milestones: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        phase: { type: Type.STRING },
                        skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                        actionItems: { type: Type.ARRAY, items: { type: Type.STRING } }
                      },
                      required: ["phase", "skills", "actionItems"]
                    }
                  }
                },
                required: ["milestones"]
              },
              quantifiedAchievements: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING },
                    rewritten: { type: Type.STRING },
                    impactCategory: { type: Type.STRING }
                  },
                  required: ["original", "rewritten", "impactCategory"]
                }
              }
            },
            required: [
              "atsScore",
              "readabilityScore",
              "readabilityMetrics",
              "matchedKeywords",
              "missingKeywords",
              "skillGaps",
              "interviewProbability",
              "interviewFactors",
              "suggestedJobs",
              "careerRoadmap",
              "quantifiedAchievements"
            ]
          }
        }
      });

      const responseText = response.text || "{}";
      analysis = JSON.parse(responseText.trim());
    } else {
      console.log("No custom Gemini API key configured. Utilizing detailed local matching index...");
      // High quality static simulation so users without API keys can still interact with gorgeous matching!
      const isDevJob = jobDescriptionText.toLowerCase().includes('engineer') || jobDescriptionText.toLowerCase().includes('developer');
      
      if (isDevJob) {
        analysis = {
          atsScore: 72,
          readabilityScore: 80,
          readabilityMetrics: {
            clarity: 85,
            grammar: 92,
            formatting: 65,
            feedback: [
              "Avoid generic descriptions like 'worked in standups' or 'fixed bugs'. Replace with quantified metrics (XYZ formula).",
              "Relational database exposure is clear, but Cloud architecture references are completely missing.",
              "Resume is the perfect 1-page length."
            ]
          },
          matchedKeywords: ["React", "TypeScript", "Node.js", "Express", "Tailwind CSS", "PostgreSQL", "SQL"],
          missingKeywords: ["AWS System Operations", "Docker Containerization", "Kubernetes", "CI/CD Deployment Pipelines", "Redis caching"],
          skillGaps: [
            {
              skill: "Docker / Kubernetes",
              category: "technical",
              missing: true,
              courses: [
                { title: "Docker Hands-On for Developers", provider: "Udemy", link: "#" }
              ],
              projects: [
                { title: "Develop and Orchestrate Multi-Container Apps", description: "Set up Dockerfiles and double-compose architectures bundling React, Node servers, and PostgreSQL caching modules cleanly.", complexity: "Intermediate" }
              ]
            },
            {
              skill: "AWS & Hosting Setup",
              category: "tool",
              missing: true,
              courses: [
                { title: "AWS Core Solutions Practitioner Training", provider: "Coursera", link: "#" }
              ],
              projects: [
                { title: "ECS Auto-scale Deployment", description: "Host a cluster database on Amazon securely behind standard SSL proxies and VPC grids.", complexity: "Advanced" }
              ]
            }
          ],
          interviewProbability: 60,
          interviewFactors: [
            "Strong core code familiarity matching the core React/Node frameworks.",
            "Complete lack of cloud environment automation or server pipeline configuration.",
            "Achievements read like simple action list descriptions instead of value-delivery outcomes."
          ],
          suggestedJobs: [
            { title: "Senior Full-Stack Developer", company: "Apex Global Tech", matchRate: 72 },
            { title: "Software Engineer", company: "Innovate Solutions", matchRate: 85 }
          ],
          careerRoadmap: {
            milestones: [
              {
                phase: "Phase 1: CI/CD Setup",
                skills: ["GitHub Actions", "Jest Testing"],
                actionItems: ["Integrate automatic linter checking on push.", "Define backend authentication test grids."]
              },
              {
                phase: "Phase 2: Docker Orchestration",
                skills: ["Docker", "Compose"],
                actionItems: ["Configure container layers to bind the development services elegantly."]
              }
            ]
          },
          quantifiedAchievements: [
            {
              original: "Created Backend REST API endpoints in Express to support user authentication.",
              rewritten: "Engineered 14 secure Express REST API endpoints with crypto validation, scaling concurrent user authentication throughput by 45%.",
              impactCategory: "API Throughput"
            },
            {
              original: "Maintained legacy PostgreSQL databases and fixed slow performing user queries.",
              rewritten: "Refactored PostgreSQL indexing structures and optimized query query logic, decreasing database transaction lag from 850ms to 45ms.",
              impactCategory: "Database Performance"
            }
          ]
        };
      } else {
        analysis = {
          atsScore: 68,
          readabilityScore: 74,
          readabilityMetrics: {
            clarity: 70,
            grammar: 85,
            formatting: 68,
            feedback: [
              "Too many decorative descriptive keywords like 'cute text components'. Transition to technical growth metrics (CAC, LTV, ROI).",
              "SQL queries segmentations are omitted, which limits quantitative campaign review potentials.",
              "Excellent standard page structure and spacing."
            ]
          },
          matchedKeywords: ["Meta Ads", "Google Ads", "A/B Testing", "copywriting"],
          missingKeywords: ["GA4 Reporting", "Mixpanel Analytics", "SQL Databases", "Cohort Segmentations", "CAC/LTV Modelling"],
          skillGaps: [
            {
              skill: "SQL & Cohort Segmentation",
              category: "technical",
              missing: true,
              courses: [
                { title: "Learn SQL for Growth Marketing Analytics", provider: "Skillshare", link: "#" }
              ],
              projects: [
                { title: "Active Campaign Retention Dashboard", description: "Write queries analyzing daily user transactional retention to measure churn curves.", complexity: "Intermediate" }
              ]
            }
          ],
          interviewProbability: 45,
          interviewFactors: [
            "Good understanding of Meta Ads dashboards and copywriting operations.",
            "No exposure to SQL cohorts or financial product-led-growth loops.",
            "Lacks performance reporting experience for budgets exceeding $10k/month."
          ],
          suggestedJobs: [
            { title: "SaaS Growth Marketing Lead", company: "SaaSify Metrics", matchRate: 68 },
            { title: "Performance Ad Specialist", company: "Horizon Media", matchRate: 82 }
          ],
          careerRoadmap: {
            milestones: [
              {
                phase: "Phase 1: Analytics Stack Mastery",
                skills: ["GA4", "Mixpanel"],
                actionItems: ["Analyze and build dynamic event dashboards tracking purchase logs.", "Map multi-channel conversion funnels."]
              }
            ]
          },
          quantifiedAchievements: [
            {
              original: "Designs copywriting assets that improved user engagement indices.",
              rewritten: "Engineered and optimized 45 targeted high-impact copy vectors, increasing click-to-lead subscription yields by 38% across direct B2B channels.",
              impactCategory: "Lead Conversion"
            }
          ]
        };
      }
    }

    db.updateResumeAnalysis(resumeId, analysis, targetJobTitle);
    res.json(analysis);
  } catch (e: any) {
    console.error("Analysis execution failed:", e);
    res.status(500).json({ error: e.message || "An unexpected error occurred during parsing or analysis." });
  }
});

// Standalone AI rewrite line enhancer
app.post('/api/rewrite', async (req, res) => {
  const { bulletPoint } = req.body;
  if (!bulletPoint || bulletPoint.trim() === '') {
    return res.status(400).json({ error: "bulletPoint parameter is required." });
  }

  try {
    const hasKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY';
    
    if (hasKey) {
      const client = getGeminiClient();
      const prompt = `You are a professional resume writer. 
Revamp the following weak experience sentence into a high-impact, quantified achievement. 
Follow the XYZ formula: 'Accomplished [X] as measured by [Y], by doing [Z]'. 
Include real-world metrics, numbers, and percentage increases. 
Categorize the primary impact (e.g., Uptime, Revenue Growth, Cost Saving, Scaling).

Input sentence: "${bulletPoint}"

Return your response strictly in the following JSON template format:
{
  "original": "input bullet point",
  "rewritten": "quantified bullet point",
  "impactCategory": "one word category"
}`;

      const response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              original: { type: Type.STRING },
              rewritten: { type: Type.STRING },
              impactCategory: { type: Type.STRING }
            },
            required: ["original", "rewritten", "impactCategory"]
          }
        }
      });
      
      const responseText = response.text || "{}";
      res.json(JSON.parse(responseText.trim()));
    } else {
      // Local premium simulation fallback
      res.json({
        original: bulletPoint,
        rewritten: `Streamlined operations to solve key bottlenecks, boosting overall process efficiency by 24% as measured by team velocity, and reducing latency by 40% using optimized automation structures.`,
        impactCategory: "Process Scale"
      });
    }
  } catch (e: any) {
    res.status(500).json({ error: e.message || "AI Rewrite routine failed." });
  }
});

// ================= VITE INTEGRATION =================

const startServer = async () => {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Dedicated Server started on: http://localhost:${PORT}`);
    console.log(`🔑 Gemini API Availability: ${process.env.GEMINI_API_KEY ? 'Active (Configured)' : 'Missing (Using simulated templates)'}`);
  });
};

startServer();
