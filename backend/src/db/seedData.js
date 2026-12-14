import crypto from "node:crypto";
import bcrypt from "bcryptjs";

/**
 * Generates a valid minimal PDF buffer for seeded Nigerian CVs.
 */
export function buildSamplePdfBuffer(candidateName, subtitle, bodyLines) {
  const escapePdfText = (text) =>
    text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");

  const streamOps = [
    "BT",
    "/F1 20 Tf",
    "54 740 Td",
    `(${escapePdfText(candidateName)}) Tj`,
    "/F1 12 Tf",
    "0 -24 Td",
    `(${escapePdfText(subtitle)}) Tj`,
    "0 -14 Td",
    "(____________________________________________________________________) Tj",
    "/F1 11 Tf",
  ];

  for (const line of bodyLines) {
    streamOps.push("0 -18 Td");
    streamOps.push(`(${escapePdfText(line)}) Tj`);
  }
  streamOps.push("ET");

  const contentStream = streamOps.join("\n");
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(contentStream, "utf8")} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, "utf8");
}

function toMysqlDatetime(date) {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

export async function seedDatabaseIfEmpty(pool) {
  const [countRows] = await pool.execute("SELECT COUNT(*) AS cnt FROM users");
  const userCount = Number(countRows[0]?.cnt ?? 0);
  if (userCount > 0) {
    return false;
  }

  const [employerHash, seekerHash] = await Promise.all([
    bcrypt.hash("Employer123!", 10),
    bcrypt.hash("Seeker123!", 10),
  ]);

  const emp1Id = crypto.randomUUID();
  const emp2Id = crypto.randomUUID();
  const emp3Id = crypto.randomUUID();
  const seeker1Id = crypto.randomUUID();
  const seeker2Id = crypto.randomUUID();

  const usersData = [
    [
      emp1Id,
      "hr@nairaflow.ng",
      employerHash,
      "Chinedu Okafor",
      "employer",
      "+234 803 412 8890",
      "Victoria Island, Lagos",
      "Head of Talent Acquisition at NairaFlow Systems",
      "",
      "",
      "",
      "",
    ],
    [
      emp2Id,
      "talent@heliosdiagnostics.ng",
      employerHash,
      "Amina Bello",
      "employer",
      "+234 809 554 2103",
      "Wuse II, Abuja",
      "People Operations Lead at Helios Clinical Diagnostics",
      "",
      "",
      "",
      "",
    ],
    [
      emp3Id,
      "careers@lekkifreight.ng",
      employerHash,
      "Tunde Adeyemi",
      "employer",
      "+234 802 771 6409",
      "Ikeja, Lagos",
      "Recruitment Lead at Lekki Freight & Logistics",
      "",
      "",
      "",
      "",
    ],
    [
      seeker1Id,
      "chukwuemeka.obi@example.com",
      seekerHash,
      "Chukwuemeka Obi",
      "job_seeker",
      "+234 813 245 6701",
      "Yaba, Lagos",
      "Senior Full-Stack Engineer | TypeScript, React, Next.js & PostgreSQL",
      "Product-minded software engineer with 6+ years building high-throughput Nigerian fintech platforms, payment APIs, and responsive web applications.",
      "TypeScript, React, Next.js, Node.js, MySQL, PostgreSQL, Tailwind CSS, Docker",
      "Senior Software Engineer at PayStackr Lagos (2022–Present): Led merchant checkout & onboarding architecture serving 1.2M monthly active users. Full-Stack Developer at KoboPulse (2020–2022): Built settlement dashboards and REST APIs.",
      "B.Sc. in Computer Science, University of Lagos (UNILAG)",
    ],
    [
      seeker2Id,
      "zainab.musa@example.com",
      seekerHash,
      "Zainab Musa",
      "job_seeker",
      "+234 805 918 3342",
      "Maitama, Abuja",
      "Lead Product Designer | Enterprise SaaS & Design Systems",
      "UX/UI designer passionate about accessible African digital products, research-driven workflows, and scalable component libraries.",
      "Figma, Design Systems, UX Research, Prototyping, Accessibility, HTML/CSS",
      "Senior Product Designer at CivicPay Abuja (2021–Present): Redesigned enterprise workflow tools, improving task completion by 34%.",
      "B.Tech in Industrial Design, Federal University of Technology, Minna",
    ],
  ];

  for (const row of usersData) {
    await pool.execute(
      `INSERT INTO users (
        id, email, password_hash, full_name, role, phone, location,
        headline, bio, skills, experience_summary, education_summary
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      row
    );
  }

  const comp1Id = crypto.randomUUID();
  const comp2Id = crypto.randomUUID();
  const comp3Id = crypto.randomUUID();

  const companies = [
    [
      comp1Id,
      emp1Id,
      "NairaFlow Systems",
      "FinTech & Digital Payments",
      "201-500 employees",
      "https://nairaflow.example.ng",
      "Plot 14 Adeola Odeku Street, Victoria Island, Lagos",
      2019,
      "NairaFlow Systems builds developer-first payment rails, instant Naira settlement APIs, and automated treasury infrastructure for businesses across Nigeria and West Africa.",
    ],
    [
      comp2Id,
      emp2Id,
      "Helios Clinical Diagnostics",
      "HealthTech & Clinical AI",
      "51-200 employees",
      "https://heliosdiagnostics.example.ng",
      "28 Aminu Kano Crescent, Wuse II, Abuja",
      2021,
      "Helios Clinical Diagnostics partners with hospitals and diagnostic centres across Nigeria to streamline laboratory reporting and patient care coordination.",
    ],
    [
      comp3Id,
      emp3Id,
      "Lekki Freight & Logistics",
      "Supply Chain & Enterprise SaaS",
      "501-1,000 employees",
      "https://lekkifreight.example.ng",
      "12 Obafemi Awolowo Way, Ikeja, Lagos",
      2016,
      "Lekki Freight & Logistics powers real-time cargo visibility, port clearance automation, and fleet routing across Lagos, Abuja, Port Harcourt, and Kano.",
    ],
  ];

  for (const row of companies) {
    await pool.execute(
      `INSERT INTO employer_profiles (
        id, user_id, company_name, industry, company_size, website, location, founded_year, description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      row
    );
  }

  const daysFromNow = (days) =>
    toMysqlDatetime(new Date(Date.now() + days * 24 * 60 * 60 * 1000));
  const daysAgo = (days) =>
    toMysqlDatetime(new Date(Date.now() - days * 24 * 60 * 60 * 1000));

  const jobIds = Array.from({ length: 10 }, () => crypto.randomUUID());

  const jobs = [
    [
      jobIds[0],
      comp1Id,
      "Senior Full-Stack Software Engineer",
      "NairaFlow Systems",
      "Software Engineering",
      "Join NairaFlow's Core Platform team in Victoria Island to architect scalable web applications, high-reliability Naira payment APIs, and internal developer tooling.\n\nYou will collaborate closely with product managers and designers to take features from technical specification through production rollout, observability, and iteration.",
      "Victoria Island, Lagos",
      "Full-time",
      "₦750,000 - ₦1,100,000 / month",
      "5+ years of production experience in TypeScript, React, Node.js, and relational databases (MySQL/PostgreSQL). Proven track record owning end-to-end architecture.",
      "TypeScript, React, Node.js, MySQL, REST APIs, System Design",
      daysFromNow(35),
      "Open",
      daysAgo(2),
    ],
    [
      jobIds[1],
      comp1Id,
      "Staff Product Designer (Design Systems)",
      "NairaFlow Systems",
      "Product & Design",
      "Lead the evolution of NairaFlow's enterprise design system and merchant dashboard experiences. Establish interaction patterns, accessibility standards, and partner with frontend engineers.",
      "Remote (Nigeria)",
      "Remote",
      "₦600,000 - ₦850,000 / month",
      "4+ years designing B2B SaaS or fintech products. Deep proficiency in Figma, component tokens, WCAG accessibility, and user research.",
      "Figma, Design Systems, UX Research, Prototyping, Accessibility",
      daysFromNow(28),
      "Open",
      daysAgo(4),
    ],
    [
      jobIds[2],
      comp1Id,
      "Analytics Engineer",
      "NairaFlow Systems",
      "Data & Analytics",
      "Transform raw transactional and payment telemetry into clean, well-tested data models that power executive reporting, fraud monitoring, and growth experimentation.",
      "Victoria Island, Lagos",
      "Full-time",
      "₦550,000 - ₦780,000 / month",
      "3+ years working with SQL, dbt, and modern cloud data warehouses. Strong understanding of dimensional modeling and data quality testing.",
      "SQL, MySQL, Python, dbt, Data Modeling, BI Dashboards",
      daysFromNow(21),
      "Open",
      daysAgo(5),
    ],
    [
      jobIds[3],
      comp2Id,
      "Backend Platform Engineer (Node.js & MySQL)",
      "Helios Clinical Diagnostics",
      "Software Engineering",
      "Design NDPR-compliant healthcare APIs, audit logging pipelines, and multi-tenant services that connect diagnostic laboratories with clinics across Nigeria.",
      "Wuse II, Abuja",
      "Full-time",
      "₦650,000 - ₦950,000 / month",
      "3+ years of backend engineering experience in Node.js/Express, strong MySQL optimization skills, and familiarity with security best practices.",
      "Node.js, Express, MySQL, Security, API Design, Cloud",
      daysFromNow(30),
      "Open",
      daysAgo(1),
    ],
    [
      jobIds[4],
      comp2Id,
      "Growth Marketing Manager",
      "Helios Clinical Diagnostics",
      "Marketing & Growth",
      "Own B2B demand generation, lifecycle email programs, and hospital partnership campaigns across digital channels in Nigeria.",
      "Remote (Nigeria)",
      "Remote",
      "₦450,000 - ₦650,000 / month",
      "4+ years in B2B SaaS or healthcare marketing with hands-on ownership of paid acquisition, attribution, and CRM automation.",
      "B2B Marketing, SEO/SEM, HubSpot, Analytics, Content Strategy",
      daysFromNow(25),
      "Open",
      daysAgo(6),
    ],
    [
      jobIds[5],
      comp2Id,
      "Financial Operations Associate",
      "Helios Clinical Diagnostics",
      "Finance & Operations",
      "Support monthly close, vendor billing, revenue forecasting, and FIRS tax compliance reporting as Helios scales across new states.",
      "Wuse II, Abuja",
      "Part-time",
      "₦280,000 - ₦380,000 / month",
      "Bachelor's degree in Finance or Accounting (ICAN/ACCA is a plus) and 2+ years in financial operations or audit.",
      "Financial Modeling, Excel, Reconciliation, SaaS Metrics, IFRS",
      daysFromNow(18),
      "Open",
      daysAgo(7),
    ],
    [
      jobIds[6],
      comp3Id,
      "Enterprise Account Executive",
      "Lekki Freight & Logistics",
      "Sales & Business",
      "Partner with major Nigerian FMCG and manufacturing leaders to modernize freight tracking and port clearance workflows using Lekki Freight SaaS.",
      "Ikeja, Lagos",
      "Full-time",
      "₦500,000 / month + Commission",
      "4+ years closing enterprise B2B contracts across West Africa with a consistent history of exceeding sales targets.",
      "Enterprise Sales, Negotiation, CRM, Solution Selling, B2B",
      daysFromNow(40),
      "Open",
      daysAgo(3),
    ],
    [
      jobIds[7],
      comp3Id,
      "Technical Recruiter (Contract)",
      "Lekki Freight & Logistics",
      "Human Resources",
      "Manage full-cycle technical recruiting for our Lagos and remote engineering teams, partnering directly with hiring managers on sourcing and structured interviews.",
      "Lekki Phase 1, Lagos",
      "Contract",
      "₦350,000 - ₦480,000 / month",
      "3+ years of technical recruiting experience in high-growth Nigerian technology organizations.",
      "Technical Sourcing, ATS Management, Candidate Experience, Screening",
      daysFromNow(15),
      "Open",
      daysAgo(8),
    ],
    [
      jobIds[8],
      comp3Id,
      "Software Engineering Intern",
      "Lekki Freight & Logistics",
      "Software Engineering",
      "Work alongside senior engineers for 12 weeks (SIWES / NYSC / Graduate Track) to build customer-facing features in React, TypeScript, and logistics telemetry APIs.",
      "Ikeja, Lagos",
      "Internship",
      "₦120,000 / month",
      "Currently pursuing or recently completed a B.Sc. in Computer Science or related field with solid fundamentals in web development.",
      "JavaScript, TypeScript, React, Git, SQL",
      daysFromNow(45),
      "Open",
      daysAgo(2),
    ],
    [
      jobIds[9],
      comp1Id,
      "Customer Success Lead",
      "NairaFlow Systems",
      "Customer Success",
      "Guide enterprise merchant onboarding, run quarterly business reviews, and drive long-term adoption for NairaFlow's strategic accounts in the South-South region.",
      "Port Harcourt, Rivers",
      "Full-time",
      "₦420,000 - ₦600,000 / month",
      "3+ years in B2B customer success or account management within fintech or enterprise software.",
      "Account Management, Onboarding, QBRs, Stakeholder Communication",
      daysFromNow(22),
      "Open",
      daysAgo(5),
    ],
  ];

  for (const row of jobs) {
    await pool.execute(
      `INSERT INTO job_listings (
        id, employer_id, title, company_name, category, description, location,
        employment_type, salary_range, qualifications, skills_required,
        application_deadline, status, date_posted
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      row
    );
  }

  const chukwuemekaPdf = buildSamplePdfBuffer(
    "Chukwuemeka Obi - Curriculum Vitae",
    "Senior Full-Stack Software Engineer | Yaba, Lagos, Nigeria | chukwuemeka.obi@example.com",
    [
      "SUMMARY",
      "6+ years building TypeScript, React, Node.js, and MySQL/PostgreSQL web platforms.",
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

  const doc1Id = crypto.randomUUID();
  const doc2Id = crypto.randomUUID();

  await pool.execute(
    `INSERT INTO uploaded_documents (
      id, user_id, original_file_name, mime_type, file_size_bytes,
      storage_provider, storage_key, file_content_base64, is_default_cv
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      doc1Id,
      seeker1Id,
      "Chukwuemeka_Obi_CV.pdf",
      "application/pdf",
      chukwuemekaPdf.byteLength,
      "database",
      "seed/chukwuemeka_obi_cv.pdf",
      chukwuemekaPdf.toString("base64"),
      1,
    ]
  );

  await pool.execute(
    `INSERT INTO uploaded_documents (
      id, user_id, original_file_name, mime_type, file_size_bytes,
      storage_provider, storage_key, file_content_base64, is_default_cv
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      doc2Id,
      seeker2Id,
      "Zainab_Musa_Portfolio_CV.pdf",
      "application/pdf",
      zainabPdf.byteLength,
      "database",
      "seed/zainab_musa_cv.pdf",
      zainabPdf.toString("base64"),
      1,
    ]
  );

  const seedApps = [
    [
      crypto.randomUUID(),
      jobIds[0],
      seeker1Id,
      doc1Id,
      "I am excited to apply for the Senior Full-Stack Software Engineer role at NairaFlow Systems. Over the past 6 years in Lagos I have led React, Node.js, and SQL architectures at scale and would love to bring that experience to your Core Platform team.",
      "https://github.com/chukwuemeka-obi-demo",
      "₦900,000 / month",
      "6 years",
      "2 weeks notice",
      "Shortlisted",
      "Strong full-stack + SQL background. Schedule technical architecture round.",
    ],
    [
      crypto.randomUUID(),
      jobIds[3],
      seeker1Id,
      doc1Id,
      "Helios Clinical Diagnostics' mission aligns deeply with my background building secure Node.js and relational database APIs. Attached is my CV for your consideration.",
      "https://github.com/chukwuemeka-obi-demo",
      "₦800,000 / month",
      "6 years",
      "1 month notice",
      "Under Review",
      "Reviewing backend security and NDPR compliance experience.",
    ],
    [
      crypto.randomUUID(),
      jobIds[1],
      seeker2Id,
      doc2Id,
      "I have led enterprise design systems for Nigerian fintech teams and would be thrilled to elevate NairaFlow's component library and accessibility standards.",
      "https://zainabmusa.design.example.ng",
      "₦750,000 / month",
      "5 years",
      "Immediate",
      "Pending",
      "",
    ],
  ];

  for (const row of seedApps) {
    await pool.execute(
      `INSERT INTO applications (
        id, job_id, applicant_id, cv_document_id, cover_letter, portfolio_url,
        expected_salary, years_of_experience, availability, status, employer_notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      row
    );
  }

  return true;
}
