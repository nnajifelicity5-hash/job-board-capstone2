import bcrypt from "bcryptjs";
import { count } from "drizzle-orm";
import { executeRawSql, getDbClient, type AppDatabase } from "./index";
import {
  applications,
  employerProfiles,
  jobListings,
  uploadedDocuments,
  users,
} from "./schema";
import { buildSamplePdfBuffer } from "./seed-data";

type GlobalBootstrap = typeof globalThis & {
  __tbInitPromise?: Promise<void>;
};

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  headline TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  skills TEXT NOT NULL DEFAULT '',
  experience_summary TEXT NOT NULL DEFAULT '',
  education_summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS employer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  industry TEXT NOT NULL,
  company_size TEXT NOT NULL DEFAULT '11-50 employees',
  website TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL,
  founded_year INTEGER,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS job_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id UUID NOT NULL REFERENCES employer_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  company_name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT NOT NULL,
  employment_type TEXT NOT NULL,
  salary_range TEXT NOT NULL,
  qualifications TEXT NOT NULL,
  skills_required TEXT NOT NULL,
  application_deadline TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  date_posted TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS uploaded_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  original_file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes INTEGER NOT NULL,
  storage_provider TEXT NOT NULL,
  storage_key TEXT NOT NULL,
  file_content_base64 TEXT,
  is_default_cv BOOLEAN NOT NULL DEFAULT FALSE,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES job_listings(id) ON DELETE CASCADE,
  applicant_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cv_document_id UUID NOT NULL REFERENCES uploaded_documents(id) ON DELETE RESTRICT,
  cover_letter TEXT NOT NULL,
  portfolio_url TEXT NOT NULL DEFAULT '',
  expected_salary TEXT NOT NULL DEFAULT '',
  years_of_experience TEXT NOT NULL DEFAULT '',
  availability TEXT NOT NULL DEFAULT 'Immediate',
  status TEXT NOT NULL DEFAULT 'Pending',
  employer_notes TEXT NOT NULL DEFAULT '',
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS applications_job_applicant_unique
  ON applications(job_id, applicant_id);
`;

async function seedIfEmpty(db: AppDatabase): Promise<void> {
  const [{ value: userCount }] = await db.select({ value: count() }).from(users);
  if (Number(userCount) > 0) {
    return;
  }

  const [employerHash, seekerHash] = await Promise.all([
    bcrypt.hash("Employer123!", 10),
    bcrypt.hash("Seeker123!", 10),
  ]);

  const [empUser1, empUser2, empUser3, seeker1, seeker2] = await db
    .insert(users)
    .values([
      {
        email: "hr@nairaflow.ng",
        passwordHash: employerHash,
        fullName: "Chinedu Okafor",
        role: "employer",
        phone: "+234 803 412 8890",
        location: "Victoria Island, Lagos",
        headline: "Head of Talent Acquisition at NairaFlow Systems",
      },
      {
        email: "talent@heliosdiagnostics.ng",
        passwordHash: employerHash,
        fullName: "Amina Bello",
        role: "employer",
        phone: "+234 809 554 2103",
        location: "Wuse II, Abuja",
        headline: "People Operations Lead at Helios Clinical Diagnostics",
      },
      {
        email: "careers@lekkifreight.ng",
        passwordHash: employerHash,
        fullName: "Tunde Adeyemi",
        role: "employer",
        phone: "+234 802 771 6409",
        location: "Ikeja, Lagos",
        headline: "Recruitment Lead at Lekki Freight & Logistics",
      },
      {
        email: "chukwuemeka.obi@example.com",
        passwordHash: seekerHash,
        fullName: "Chukwuemeka Obi",
        role: "job_seeker",
        phone: "+234 813 245 6701",
        location: "Yaba, Lagos",
        headline: "Senior Full-Stack Engineer | TypeScript, React, Next.js & PostgreSQL",
        bio: "Product-minded software engineer with 6+ years building high-throughput Nigerian fintech platforms, payment APIs, and responsive web applications.",
        skills: "TypeScript, React, Next.js, Node.js, PostgreSQL, Tailwind CSS, GraphQL, Docker",
        experienceSummary:
          "Senior Software Engineer at PayStackr Lagos (2022–Present): Led merchant checkout & onboarding architecture serving 1.2M monthly active users. Full-Stack Developer at KoboPulse (2020–2022): Built settlement dashboards and REST APIs.",
        educationSummary: "B.Sc. in Computer Science, University of Lagos (UNILAG)",
      },
      {
        email: "zainab.musa@example.com",
        passwordHash: seekerHash,
        fullName: "Zainab Musa",
        role: "job_seeker",
        phone: "+234 805 918 3342",
        location: "Maitama, Abuja",
        headline: "Lead Product Designer | Enterprise SaaS & Design Systems",
        bio: "UX/UI designer passionate about accessible African digital products, research-driven workflows, and scalable component libraries.",
        skills: "Figma, Design Systems, UX Research, Prototyping, Accessibility, HTML/CSS",
        experienceSummary:
          "Senior Product Designer at CivicPay Abuja (2021–Present): Redesigned enterprise workflow tools, improving task completion by 34%.",
        educationSummary: "B.Tech in Industrial Design, Federal University of Technology, Minna",
      },
    ])
    .returning();

  const [nairaFlow, helios, lekkiFreight] = await db
    .insert(employerProfiles)
    .values([
      {
        userId: empUser1.id,
        companyName: "NairaFlow Systems",
        industry: "FinTech & Digital Payments",
        companySize: "201-500 employees",
        website: "https://nairaflow.example.ng",
        location: "Plot 14 Adeola Odeku Street, Victoria Island, Lagos",
        foundedYear: 2019,
        description:
          "NairaFlow Systems builds developer-first payment rails, instant Naira settlement APIs, and automated treasury infrastructure for businesses across Nigeria and West Africa.",
      },
      {
        userId: empUser2.id,
        companyName: "Helios Clinical Diagnostics",
        industry: "HealthTech & Clinical AI",
        companySize: "51-200 employees",
        website: "https://heliosdiagnostics.example.ng",
        location: "28 Aminu Kano Crescent, Wuse II, Abuja",
        foundedYear: 2021,
        description:
          "Helios Clinical Diagnostics partners with hospitals and diagnostic centres across Nigeria to streamline laboratory reporting and patient care coordination.",
      },
      {
        userId: empUser3.id,
        companyName: "Lekki Freight & Logistics",
        industry: "Supply Chain & Enterprise SaaS",
        companySize: "501-1,000 employees",
        website: "https://lekkifreight.example.ng",
        location: "12 Obafemi Awolowo Way, Ikeja, Lagos",
        foundedYear: 2016,
        description:
          "Lekki Freight & Logistics powers real-time cargo visibility, port clearance automation, and fleet routing across Lagos, Abuja, Port Harcourt, and Kano.",
      },
    ])
    .returning();

  const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const insertedJobs = await db
    .insert(jobListings)
    .values([
      {
        employerId: nairaFlow.id,
        title: "Senior Full-Stack Software Engineer",
        companyName: nairaFlow.companyName,
        category: "Software Engineering",
        description:
          "Join NairaFlow's Core Platform team in Victoria Island to architect scalable web applications, high-reliability Naira payment APIs, and internal developer tooling.\n\nYou will collaborate closely with product managers and designers to take features from technical specification through production rollout, observability, and iteration.",
        location: "Victoria Island, Lagos",
        employmentType: "Full-time",
        salaryRange: "₦750,000 - ₦1,100,000 / month",
        qualifications:
          "5+ years of production experience in TypeScript, React/Next.js, and relational databases (PostgreSQL). Proven track record owning end-to-end architecture and mentoring engineers.",
        skillsRequired: "TypeScript, Next.js, React, PostgreSQL, REST APIs, System Design",
        applicationDeadline: daysFromNow(35),
        status: "Open",
        datePosted: daysAgo(2),
      },
      {
        employerId: nairaFlow.id,
        title: "Staff Product Designer (Design Systems)",
        companyName: nairaFlow.companyName,
        category: "Product & Design",
        description:
          "Lead the evolution of NairaFlow's enterprise design system and merchant dashboard experiences. You will establish interaction patterns, accessibility standards, and partner with frontend engineers to ship polished interfaces.",
        location: "Remote (Nigeria)",
        employmentType: "Remote",
        salaryRange: "₦600,000 - ₦850,000 / month",
        qualifications:
          "4+ years designing B2B SaaS or fintech products. Deep proficiency in Figma, component tokens, WCAG accessibility, and user research.",
        skillsRequired: "Figma, Design Systems, UX Research, Prototyping, Accessibility",
        applicationDeadline: daysFromNow(28),
        status: "Open",
        datePosted: daysAgo(4),
      },
      {
        employerId: nairaFlow.id,
        title: "Analytics Engineer",
        companyName: nairaFlow.companyName,
        category: "Data & Analytics",
        description:
          "Transform raw transactional and payment telemetry into clean, well-tested data models that power executive reporting, fraud monitoring, and growth experimentation.",
        location: "Victoria Island, Lagos",
        employmentType: "Full-time",
        salaryRange: "₦550,000 - ₦780,000 / month",
        qualifications:
          "3+ years working with SQL, dbt, and modern cloud data warehouses. Strong understanding of dimensional modeling and data quality testing.",
        skillsRequired: "SQL, PostgreSQL, Python, dbt, Data Modeling, BI Dashboards",
        applicationDeadline: daysFromNow(21),
        status: "Open",
        datePosted: daysAgo(5),
      },
      {
        employerId: helios.id,
        title: "Backend Platform Engineer (Node.js & PostgreSQL)",
        companyName: helios.companyName,
        category: "Software Engineering",
        description:
          "Design NDPR-compliant healthcare APIs, audit logging pipelines, and multi-tenant services that connect diagnostic laboratories with clinics across Nigeria.",
        location: "Wuse II, Abuja",
        employmentType: "Full-time",
        salaryRange: "₦650,000 - ₦950,000 / month",
        qualifications:
          "3+ years of backend engineering experience in Node.js/TypeScript or Go, strong PostgreSQL optimization skills, and familiarity with security best practices.",
        skillsRequired: "Node.js, TypeScript, PostgreSQL, Security, API Design, Cloud",
        applicationDeadline: daysFromNow(30),
        status: "Open",
        datePosted: daysAgo(1),
      },
      {
        employerId: helios.id,
        title: "Growth Marketing Manager",
        companyName: helios.companyName,
        category: "Marketing & Growth",
        description:
          "Own B2B demand generation, lifecycle email programs, and hospital partnership campaigns across digital channels in Nigeria.",
        location: "Remote (Nigeria)",
        employmentType: "Remote",
        salaryRange: "₦450,000 - ₦650,000 / month",
        qualifications:
          "4+ years in B2B SaaS or healthcare marketing with hands-on ownership of paid acquisition, attribution, and CRM automation.",
        skillsRequired: "B2B Marketing, SEO/SEM, HubSpot, Analytics, Content Strategy",
        applicationDeadline: daysFromNow(25),
        status: "Open",
        datePosted: daysAgo(6),
      },
      {
        employerId: helios.id,
        title: "Financial Operations Associate",
        companyName: helios.companyName,
        category: "Finance & Operations",
        description:
          "Support monthly close, vendor billing, revenue forecasting, and FIRS tax compliance reporting as Helios scales across new states.",
        location: "Wuse II, Abuja",
        employmentType: "Part-time",
        salaryRange: "₦280,000 - ₦380,000 / month",
        qualifications:
          "Bachelor's degree in Finance or Accounting (ICAN/ACCA is a plus) and 2+ years in financial operations or audit.",
        skillsRequired: "Financial Modeling, Excel, Reconciliation, SaaS Metrics, IFRS",
        applicationDeadline: daysFromNow(18),
        status: "Open",
        datePosted: daysAgo(7),
      },
      {
        employerId: lekkiFreight.id,
        title: "Enterprise Account Executive",
        companyName: lekkiFreight.companyName,
        category: "Sales & Business",
        description:
          "Partner with major Nigerian FMCG and manufacturing leaders to modernize freight tracking and port clearance workflows using Lekki Freight SaaS.",
        location: "Ikeja, Lagos",
        employmentType: "Full-time",
        salaryRange: "₦500,000 / month + Commission",
        qualifications:
          "4+ years closing enterprise B2B contracts across West Africa with a consistent history of exceeding sales targets.",
        skillsRequired: "Enterprise Sales, Negotiation, CRM, Solution Selling, B2B",
        applicationDeadline: daysFromNow(40),
        status: "Open",
        datePosted: daysAgo(3),
      },
      {
        employerId: lekkiFreight.id,
        title: "Technical Recruiter (Contract)",
        companyName: lekkiFreight.companyName,
        category: "Human Resources",
        description:
          "Manage full-cycle technical recruiting for our Lagos and remote engineering teams, partnering directly with hiring managers on sourcing and structured interviews.",
        location: "Lekki Phase 1, Lagos",
        employmentType: "Contract",
        salaryRange: "₦350,000 - ₦480,000 / month",
        qualifications:
          "3+ years of technical recruiting experience in high-growth Nigerian technology organizations.",
        skillsRequired: "Technical Sourcing, ATS Management, Candidate Experience, Screening",
        applicationDeadline: daysFromNow(15),
        status: "Open",
        datePosted: daysAgo(8),
      },
      {
        employerId: lekkiFreight.id,
        title: "Software Engineering Intern",
        companyName: lekkiFreight.companyName,
        category: "Software Engineering",
        description:
          "Work alongside senior engineers for 12 weeks (SIWES / NYSC / Graduate Track) to build customer-facing features in React, TypeScript, and logistics telemetry APIs.",
        location: "Ikeja, Lagos",
        employmentType: "Internship",
        salaryRange: "₦120,000 / month",
        qualifications:
          "Currently pursuing or recently completed a B.Sc. in Computer Science or related field with solid fundamentals in web development.",
        skillsRequired: "JavaScript, TypeScript, React, Git, SQL",
        applicationDeadline: daysFromNow(45),
        status: "Open",
        datePosted: daysAgo(2),
      },
      {
        employerId: nairaFlow.id,
        title: "Customer Success Lead",
        companyName: nairaFlow.companyName,
        category: "Customer Success",
        description:
          "Guide enterprise merchant onboarding, run quarterly business reviews, and drive long-term adoption for NairaFlow's strategic accounts in the South-South region.",
        location: "Port Harcourt, Rivers",
        employmentType: "Full-time",
        salaryRange: "₦420,000 - ₦600,000 / month",
        qualifications:
          "3+ years in B2B customer success or account management within fintech or enterprise software.",
        skillsRequired: "Account Management, Onboarding, QBRs, Stakeholder Communication",
        applicationDeadline: daysFromNow(22),
        status: "Open",
        datePosted: daysAgo(5),
      },
    ])
    .returning();

  // Create valid sample PDF CVs in database storage provider so downloads always work anywhere
  const chukwuemekaPdf = buildSamplePdfBuffer(
    "Chukwuemeka Obi - Curriculum Vitae",
    "Senior Full-Stack Software Engineer | Yaba, Lagos, Nigeria | chukwuemeka.obi@example.com",
    [
      "SUMMARY",
      "6+ years building TypeScript, React, Next.js, and PostgreSQL web platforms.",
      "",
      "EXPERIENCE",
      "Senior Software Engineer - PayStackr Lagos (2022 - Present)",
      "- Architected multi-tenant merchant workflows serving 1.2M monthly active users.",
      "- Reduced API p95 latency by 42% through query optimization and caching.",
      "Full-Stack Developer - KoboPulse (2020 - 2022)",
      "- Delivered real-time Naira settlement dashboards and automated CSV/PDF exports.",
      "",
      "EDUCATION",
      "B.Sc. Computer Science - University of Lagos (UNILAG)",
    ]
  );

  const zainabPdf = buildSamplePdfBuffer(
    "Zainab Musa - Curriculum Vitae",
    "Lead Product Designer | Maitama, Abuja, Nigeria | zainab.musa@example.com",
    [
      "SUMMARY",
      "Product designer focused on enterprise design systems and accessible workflows.",
      "",
      "EXPERIENCE",
      "Senior Product Designer - CivicPay Abuja (2021 - Present)",
      "- Built a unified Figma and React token library adopted by 8 product squads.",
      "- Conducted 50+ customer usability interviews to simplify onboarding.",
      "",
      "EDUCATION",
      "B.Tech Industrial Design - Federal University of Technology, Minna",
    ]
  );

  const [chukwuemekaDoc, zainabDoc] = await db
    .insert(uploadedDocuments)
    .values([
      {
        userId: seeker1.id,
        originalFileName: "Chukwuemeka_Obi_CV.pdf",
        mimeType: "application/pdf",
        fileSizeBytes: chukwuemekaPdf.byteLength,
        storageProvider: "database",
        storageKey: "seed/chukwuemeka_obi_cv.pdf",
        fileContentBase64: chukwuemekaPdf.toString("base64"),
        isDefaultCv: true,
      },
      {
        userId: seeker2.id,
        originalFileName: "Zainab_Musa_Portfolio_CV.pdf",
        mimeType: "application/pdf",
        fileSizeBytes: zainabPdf.byteLength,
        storageProvider: "database",
        storageKey: "seed/zainab_musa_cv.pdf",
        fileContentBase64: zainabPdf.toString("base64"),
        isDefaultCv: true,
      },
    ])
    .returning();

  // Seed initial applications so both Job Seeker and Employer dashboards show live status tracking
  await db.insert(applications).values([
    {
      jobId: insertedJobs[0].id, // Senior Full-Stack at NairaFlow
      applicantId: seeker1.id,
      cvDocumentId: chukwuemekaDoc.id,
      coverLetter:
        "I am excited to apply for the Senior Full-Stack Software Engineer role at NairaFlow Systems. Over the past 6 years in Lagos I have led Next.js and PostgreSQL architectures at scale and would love to bring that experience to your Core Platform team.",
      portfolioUrl: "https://github.com/chukwuemeka-obi-demo",
      expectedSalary: "₦900,000 / month",
      yearsOfExperience: "6 years",
      availability: "2 weeks notice",
      status: "Shortlisted",
      employerNotes: "Strong Next.js + PostgreSQL background. Schedule technical architecture round.",
    },
    {
      jobId: insertedJobs[3].id, // Backend Platform Engineer at Helios
      applicantId: seeker1.id,
      cvDocumentId: chukwuemekaDoc.id,
      coverLetter:
        "Helios Clinical Diagnostics' mission aligns deeply with my background building secure Node.js and PostgreSQL APIs. Attached is my CV for your consideration.",
      portfolioUrl: "https://github.com/chukwuemeka-obi-demo",
      expectedSalary: "₦800,000 / month",
      yearsOfExperience: "6 years",
      availability: "1 month notice",
      status: "Under Review",
      employerNotes: "Reviewing backend security and NDPR compliance experience.",
    },
    {
      jobId: insertedJobs[1].id, // Staff Product Designer at NairaFlow
      applicantId: zainabDoc.userId,
      cvDocumentId: zainabDoc.id,
      coverLetter:
        "I have led enterprise design systems for Nigerian fintech teams and would be thrilled to elevate NairaFlow's component library and accessibility standards.",
      portfolioUrl: "https://zainabmusa.design.example.ng",
      expectedSalary: "₦750,000 / month",
      yearsOfExperience: "5 years",
      availability: "Immediate",
      status: "Pending",
      employerNotes: "",
    },
  ]);
}

export async function ensureDb(): Promise<AppDatabase> {
  const db = getDbClient();
  const g = globalThis as GlobalBootstrap;
  if (!g.__tbInitPromise) {
    g.__tbInitPromise = (async () => {
      await executeRawSql(SCHEMA_SQL);
      await seedIfEmpty(db);
    })().catch((err) => {
      g.__tbInitPromise = undefined;
      throw err;
    });
  }
  await g.__tbInitPromise;
  return db;
}
