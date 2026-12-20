const projectRoot = "https://github.com/varunigabv2025/"
export const person = {
  name: process.env.NEXT_PUBLIC_DISPLAY_NAME?.trim(),
  role: "AI/ML & Software Developer",
  intro: "I build search tools, machine learning pipelines and backend systems. Explore the code, the experiments and the trade-offs.",
  skills: ["Python", "Java", "C", "C++", "Go", "JavaScript", "TypeScript", "SQL", "NumPy", "Pandas", "Git", "GitHub Actions"]
}
// Only fields explicitly intended for the public export belong here.
export const publicProfile = {
  name: person.name,
  github: process.env.NEXT_PUBLIC_CONTACT_GITHUB?.trim(),
  linkedin: process.env.NEXT_PUBLIC_CONTACT_LINKEDIN?.trim(),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim(),
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim()
}
export type Project = {
  id:string; name:string; repo:string; domain:string; status:string; stack:string[]
  concepts:string[]; summary:string; challenge:string; focus:string; work:string; design:string
  result:string; evidence:string; steps:[string,string][]; demo?:string; tests?:string
}
export const projects:Project[] = [
  {
    id:"research",name:"ResearchMate AI",repo:"ResearchMateAI",domain:"Information retrieval",status:"MVP",
    stack:["Next.js","FastAPI","Python","PostgreSQL","pgvector","Qwen3","BM25","Pytest"],
    concepts:["Hybrid retrieval","Rank fusion","Reranking","RAG"],
    summary:"Compare two to five research papers, ask a question and jump to the page that supports the answer.",
    challenge:"A paper can use a different phrase for the same idea. Semantic search helps with synonyms, but can miss an exact acronym.",
    focus:"Search and citations",work:"I built the comparison and citation workflow and added keyword retrieval and cross-encoder reranking to the search pipeline.",
    design:"Reciprocal rank fusion combines two ranked lists without assuming their scores use the same scale. A cross-encoder can then read the question alongside each candidate passage.",
    result:"On the project’s small PA-EIS benchmark, reranking raised Hit Rate@5 from 55.6% to 66.7%. Mean reciprocal rank fell from 0.534 to 0.448 and CPU latency rose from 337 ms to 4,177 ms. Hybrid search is the better default for an interactive session.",
    evidence:"backend/app/services/retrieval_service.py",tests:"Backend tests with Pytest",
    steps:[["Papers","Split the papers into passages and keep the page references."],["Search","BM25 finds terms while Qwen3 embeddings capture meaning."],["Rerank","Fuse both lists, then optionally rescore the top 20 passages."],["Cite","Return the answer with page references for inspection."]]
  },
  {
    id:"skillgap",name:"SkillGap Intelligence Engine",repo:"Skillgap",domain:"Applied machine learning",status:"Local build",
    stack:["Python","scikit-learn","FastAPI","PostgreSQL","React","Pytest","Docker"],
    concepts:["Classification","Cross-validation","Feature importance","Prerequisite graphs"],
    summary:"Turn a self-assessment into a learning plan with a clear reason for each recommendation.",
    challenge:"A career prediction alone gives a student little guidance about what to study next.",
    focus:"Model selection",work:"I compared seven classifiers, tuned the selected pipeline with GridSearchCV and built skill reports, explanations and learning roadmaps.",
    design:"Training folds handle model selection. A separate rules engine compares a profile with the chosen role, so students can pick a different goal from the model’s suggestion.",
    result:"I evaluated the selected model on held-out synthetic data. That measures agreement with the data generator. Real career outcomes remain untested.",
    evidence:"src/skillgap/train_model.py",tests:"Pytest, PostgreSQL integration checks and browser tests in CI",
    steps:[["Profile","Prepare assessed scores and impute missing fields inside the pipeline."],["Compare","Compare seven models with cross-validation on training data."],["Gaps","Weight missing skills against the student’s chosen role."],["Plan","Order tasks by prerequisites and available study time."]]
  },
  {
    id:"gotask",name:"GoTask",repo:"concurrent-job-processor",domain:"Concurrent systems",status:"Render demo",
    stack:["Go","REST APIs","JavaScript"],concepts:["Goroutines","Channels","Worker pools","Concurrency","Graceful shutdown"],
    demo:"https://concurrent-job-processor-3ic4.onrender.com",
    summary:"Follow a text job from an HTTP request through a bounded queue to a pool of Go workers.",
    challenge:"What happens if a new job arrives while the server is shutting down or the queue is full?",
    focus:"Job processing",work:"I implemented the worker pool, job tracking, retries, shutdown handling and a dashboard served by the Go application.",
    design:"A lock coordinates submission with channel closure. A fixed worker count bounds parallel work. Jobs live in memory, so a process restart loses their history.",
    result:"Tests cover concurrent submissions, capacity, deadlines and submissions during shutdown. The server accepts Render’s PORT and an explicit address override.",
    evidence:"worker/pool.go",tests:"Go concurrency tests and a documented race detector command",
    steps:[["Submit","Validate the requested text operation and assign a job ID."],["Queue","Send accepted work to a buffered channel. Reject work when full."],["Workers","An available goroutine takes a job and retries simulated failures within a limit."],["Result","Store the final state in memory for the dashboard and API."]]
  },
  {
    id:"access",name:"AccessMap AI",repo:"AccessAI",domain:"Geospatial software",status:"Prototype",
    stack:["Next.js","TypeScript","Express","PostGIS","OSRM","OpenStreetMap","FastAPI"],
    concepts:["Spatial matching","Route ranking","Computer vision"],
    summary:"Compare wheelchair routes using travel time, reported barriers and the quality of available map evidence.",
    challenge:"The shortest route may contain stairs. Missing sidewalk data can make a route look clearer than it really is.",
    focus:"Route scoring",work:"I built a prototype that ranks OSRM alternatives with map data, community reports and image evidence.",
    design:"PostGIS associates evidence with road segments. The scorer tracks coverage and confidence separately from accessibility.",
    result:"The prototype supports three preferences and marks unevaluated routes as unknown. It cannot guarantee that a path is passable.",
    evidence:"backend/src/routes/route-accessibility.service.ts",tests:"Repository audit reports 74 backend tests passed, with separate vision tests unresolved",
    steps:[["Routes","Request candidate paths from OSRM."],["Match","Associate nearby segments with reports, imagery and map tags."],["Assess","Track how much of each route has meaningful evidence."],["Rank","Compare candidates by time, accessibility or a balance of both."]]
  },
  {
    id:"vision",name:"SentryLight",repo:"SentryLight",domain:"Computer vision",status:"In progress",
    stack:["Python","PyTorch","ResNet18"],concepts:["Computer vision","Transfer learning","Model evaluation"],
    summary:"Test whether a vision model can tell ambulances and police vehicles apart in still images.",
    challenge:"Both classes can share lights, markings and similar vehicle shapes. Overall accuracy can hide uneven class performance.",
    focus:"Training and evaluation",work:"I fine-tuned ResNet18 for two classes and evaluated the baseline using accuracy and macro F1.",
    design:"The evaluation script scores a separate test split. Macro F1 gives each class equal weight, even when the class counts differ.",
    result:"The initial classifier reached 95.63% accuracy and 0.9365 macro F1 on 252 test images. Video and field performance remain unverified.",
    evidence:"training/evaluate_ambulance_police.py",
    steps:[["Images","Validate the two-class image dataset."],["Train","Fine-tune a pretrained ResNet18 classifier."],["Predict","Select between ambulance and police vehicle."],["Evaluate","Measure accuracy and macro F1 on 252 held-out images."]]
  }
]
export type Entry = Pick<Project,"name"|"repo"|"stack"|"status"|"summary"|"concepts"|"demo"|"tests">
type PortfolioRecord=Entry & {
  contribution?:string
  sections:[string,string][]
}
export const archive:PortfolioRecord[] = [
  {name:"MiniLedger",repo:"MiniLedger",status:"Web demo · Android build",stack:["React Native","Expo","Express","TypeScript","PostgreSQL"],concepts:["JWT","Receipts"],
   summary:"Track loans to friends, attach receipt photos and see which repayments are overdue.",demo:"https://miniledger-mobile.vercel.app/",
   sections:[["Ledger design","The Expo app shares an Express API across Android and web. PostgreSQL stores loan records, due dates and repayment timestamps. Overdue loans appear first so the next follow-up is easy to find."],["Try the demo","Choose “Try Demo Account” to explore sample loans without a phone number. The demo is shared, so other visitors can change its records."]]},
  {name:"Feedants Competition Platform",repo:"Feedant",status:"Technical assignment",stack:["React Native","Expo","TypeScript","Express","MongoDB"],concepts:["Transactions","Atomic counters"],
   summary:"Artists can discover competitions, register for available places, submit videos and track their entries through review.",tests:"Project README reports 29 tests across seven suites",
   sections:[["Preventing overbooking","Two people can request the last place at the same time. A MongoDB transaction checks registration status and updates the available count only if capacity remains."],["Test coverage","The repository reports 29 tests across seven suites, including registration, concurrent requests and submissions."]]},
  {name:"SkillHive AI",repo:"SkillHive",status:"Hackathon · team project",stack:["Express","SQLite","JavaScript"],concepts:["Resume parsing","GitHub evidence"],
   summary:"SkillHive compares a résumé with a job description and checks which skills have supporting evidence in public GitHub repositories.",
   contribution:"I developed the backend résumé analyzer and GitHub verification for ATS-style scoring, skill-gap roadmaps and the Trust Score. I also integrated SkillSwap.",
   sections:[["Checking a skill","The backend inspects repository languages, topics and dependency files. It compares these signals with résumé claims to calculate a Trust Score."],["Matching teammates","A Trust Score of 50 unlocks SkillSwap. The demo uses sample profiles to match people who can teach each other complementary skills."]]},
  {name:"ResolveAI",repo:"Autonomous-customer-care-ai",status:"Support application",stack:["Python","Streamlit","FAISS"],concepts:["RAG","Escalation"],
   summary:"ResolveAI answers customer questions using company documents and passes unresolved tickets to a human agent.",
   sections:[["Finding an answer","FAISS retrieves relevant passages from the knowledge base. The assistant uses those passages to draft a response and shows the source documents."],["Human handoff","Customers can track their tickets and rate replies. Agents review escalations and suggested answers. Administrators maintain the knowledge base and monitor feedback."]]},
  {name:"GitHub Intelligence Analyzer",repo:"Github-analyser",status:"Repository project",stack:["FastAPI","Python","Next.js"],concepts:["Evidence extraction","Grounded generation"],
   summary:"Turn public GitHub activity into a developer profile that connects engineering strengths and skill gaps to repository evidence.",
   sections:[["Finding evidence","The FastAPI service looks for signals such as test frameworks, CI workflows and container configuration. Each finding gets an identifier that the analysis can cite."],["Checking recommendations","The service checks cited identifiers and technology names against the collected evidence. The Next.js interface presents the findings and suggests projects to practise missing skills."]]}
]
export const all:Entry[] = [...projects,...archive]
export const source = (p:{repo:string}) => projectRoot+p.repo
export const experience = [
  {date:"Applied AI",name:"Support automation",detail:archive[3].summary,repo:archive[3].repo},
  {date:"Web development",name:"Code-O-Fiesta",detail:"I developed the frontend for a three-round coding contest that included a maze challenge.",repo:"Code-O-Fiesta"}
]
export const achievements = [
  {date:"Finalist",name:"BLACKBOX",detail:"I qualified for the in-person round.",repo:""},
  {date:"July 2026",name:"Build with Gemma Hackathon",detail:"I contributed to SkillHive AI with my team.",repo:"SkillHive"},
  {date:"September 2026",name:"Innovation Unbound · TechnoVIT",detail:"I participated with Resilience Engine, a team project about managing irregular income.",repo:"-ResilienceEngine"},
  {date:"December 2026",name:"GoTask on Render",detail:"I adapted the Go server to bind to the port supplied by Render while keeping local CLI options.",repo:"concurrent-job-processor"}
]
export const credentials = [
  {title:"Supervised Machine Learning: Regression and Classification",issuer:"DeepLearning.AI · Coursera",date:"September 2026",url:""},
  {title:"Python (Basic)",issuer:"HackerRank",date:"December 2025",url:""},
  {title:"SQL (Basic)",issuer:"HackerRank",date:"December 2026",url:""}
]
