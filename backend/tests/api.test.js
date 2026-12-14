import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import app from "../src/app.js";
import { setPoolForTesting } from "../src/config/db.js";
import { seedDatabaseIfEmpty } from "../src/db/seedData.js";

/**
 * Lightweight in-memory MySQL query simulator supporting the exact SQL queries
 * used across Jobs&Talentz Express controllers so all routes, JWT auth, RBAC,
 * validation, and PDF uploads can be verified without requiring a running mysqld daemon.
 */
function createMockMysqlPool() {
  const tables = {
    users: [],
    employer_profiles: [],
    job_listings: [],
    uploaded_documents: [],
    applications: [],
  };

  const nowStr = () => new Date().toISOString().slice(0, 19).replace("T", " ");

  async function execute(sqlRaw, params = []) {
    const sql = sqlRaw.replace(/\s+/g, " ").trim();
    const upper = sql.toUpperCase();

    if (upper === "SELECT 1 AS OK") {
      return [[{ ok: 1 }]];
    }

    if (upper === "SELECT COUNT(*) AS CNT FROM USERS") {
      return [[{ cnt: tables.users.length }]];
    }

    // --- USERS ---
    if (upper.startsWith("INSERT INTO USERS")) {
      const hasStaticRole = upper.includes("'JOB_SEEKER'") || upper.includes("'EMPLOYER'");
      if (hasStaticRole) {
        const role = upper.includes("'EMPLOYER'") ? "employer" : "job_seeker";
        const [id, email, password_hash, full_name, phone, location, headline, skills] =
          role === "job_seeker"
            ? params
            : [params[0], params[1], params[2], params[3], params[4], params[5], params[6], ""];
        tables.users.push({
          id,
          email,
          password_hash,
          full_name,
          role,
          phone: phone ?? "",
          location: location ?? "",
          headline: headline ?? "",
          bio: "",
          skills: skills ?? "",
          experience_summary: "",
          education_summary: "",
          created_at: nowStr(),
          updated_at: nowStr(),
        });
      } else {
        const [
          id,
          email,
          password_hash,
          full_name,
          role,
          phone,
          location,
          headline,
          bio,
          skills,
          experience_summary,
          education_summary,
        ] = params;
        tables.users.push({
          id,
          email,
          password_hash,
          full_name,
          role,
          phone,
          location,
          headline,
          bio,
          skills,
          experience_summary,
          education_summary,
          created_at: nowStr(),
          updated_at: nowStr(),
        });
      }
      return [{ affectedRows: 1 }];
    }

    if (upper.includes("FROM USERS WHERE EMAIL = ?")) {
      const row = tables.users.find((u) => u.email === params[0]);
      return [row ? [{ ...row }] : []];
    }

    if (upper.includes("FROM USERS WHERE ID = ?")) {
      const row = tables.users.find((u) => u.id === params[0]);
      return [row ? [{ ...row }] : []];
    }

    if (upper.startsWith("UPDATE USERS SET FULL_NAME = ?, PHONE = ?, LOCATION = ?, HEADLINE = ?")) {
      const [full_name, phone, location, headline, bio, skills, exp, edu, id] = params;
      const u = tables.users.find((x) => x.id === id);
      if (u) {
        Object.assign(u, {
          full_name,
          phone,
          location,
          headline,
          bio,
          skills,
          experience_summary: exp,
          education_summary: edu,
          updated_at: nowStr(),
        });
      }
      return [{ affectedRows: u ? 1 : 0 }];
    }

    if (upper.startsWith("UPDATE USERS SET FULL_NAME = ?, PHONE = ?, LOCATION = ?, UPDATED_AT")) {
      const [full_name, phone, location, id] = params;
      const u = tables.users.find((x) => x.id === id);
      if (u) Object.assign(u, { full_name, phone, location, updated_at: nowStr() });
      return [{ affectedRows: u ? 1 : 0 }];
    }

    // --- EMPLOYER PROFILES ---
    if (upper.startsWith("INSERT INTO EMPLOYER_PROFILES")) {
      if (params.length === 9) {
        const [
          id,
          user_id,
          company_name,
          industry,
          company_size,
          website,
          location,
          founded_year,
          description,
        ] = params;
        tables.employer_profiles.push({
          id,
          user_id,
          company_name,
          industry,
          company_size,
          website,
          location,
          founded_year,
          description,
          created_at: nowStr(),
          updated_at: nowStr(),
        });
      } else {
        const [id, user_id, company_name, industry, company_size, website, location, description] =
          params;
        tables.employer_profiles.push({
          id,
          user_id,
          company_name,
          industry,
          company_size,
          website,
          location,
          founded_year: null,
          description,
          created_at: nowStr(),
          updated_at: nowStr(),
        });
      }
      return [{ affectedRows: 1 }];
    }

    if (upper.includes("FROM EMPLOYER_PROFILES WHERE USER_ID = ?")) {
      const row = tables.employer_profiles.find((e) => e.user_id === params[0]);
      return [row ? [{ ...row }] : []];
    }

    if (upper.includes("FROM EMPLOYER_PROFILES WHERE ID = ?")) {
      const row = tables.employer_profiles.find((e) => e.id === params[0]);
      return [row ? [{ ...row }] : []];
    }

    if (upper.startsWith("UPDATE EMPLOYER_PROFILES SET")) {
      const [company_name, industry, company_size, website, location, founded_year, description, id] =
        params;
      const e = tables.employer_profiles.find((x) => x.id === id);
      if (e) {
        Object.assign(e, {
          company_name,
          industry,
          company_size,
          website,
          location,
          founded_year,
          description,
          updated_at: nowStr(),
        });
      }
      return [{ affectedRows: e ? 1 : 0 }];
    }

    if (upper === "SELECT COUNT(*) AS CNT FROM EMPLOYER_PROFILES") {
      return [[{ cnt: tables.employer_profiles.length }]];
    }

    if (upper.includes("FROM EMPLOYER_PROFILES E LEFT JOIN JOB_LISTINGS J")) {
      const rows = tables.employer_profiles.slice(0, 3).map((e) => ({
        id: e.id,
        company_name: e.company_name,
        industry: e.industry,
        location: e.location,
        company_size: e.company_size,
        open_count: tables.job_listings.filter(
          (j) => j.employer_id === e.id && j.status === "Open"
        ).length,
      }));
      return [rows];
    }

    // --- JOB LISTINGS ---
    if (upper.startsWith("INSERT INTO JOB_LISTINGS")) {
      const [
        id,
        employer_id,
        title,
        company_name,
        category,
        description,
        location,
        employment_type,
        salary_range,
        qualifications,
        skills_required,
        application_deadline,
        status,
        date_posted,
      ] = params;
      tables.job_listings.push({
        id,
        employer_id,
        title,
        company_name,
        category,
        description,
        location,
        employment_type,
        salary_range,
        qualifications,
        skills_required,
        application_deadline,
        status: status || "Open",
        date_posted: date_posted || nowStr(),
        updated_at: nowStr(),
      });
      return [{ affectedRows: 1 }];
    }

    if (upper === "SELECT COUNT(*) AS CNT FROM JOB_LISTINGS WHERE STATUS = 'OPEN'") {
      return [[{ cnt: tables.job_listings.filter((j) => j.status === "Open").length }]];
    }

    if (upper.includes("FROM JOB_LISTINGS J LEFT JOIN APPLICATIONS A ON J.ID = A.JOB_ID WHERE J.STATUS = 'OPEN'")) {
      const rows = tables.job_listings
        .filter((j) => j.status === "Open")
        .slice(0, 6)
        .map((j) => ({
          ...j,
          applicant_count: tables.applications.filter((a) => a.job_id === j.id).length,
        }));
      return [rows];
    }

    if (upper.includes("FROM JOB_LISTINGS J LEFT JOIN APPLICATIONS A ON J.ID = A.JOB_ID WHERE J.EMPLOYER_ID = ?")) {
      const rows = tables.job_listings
        .filter((j) => j.employer_id === params[0] && j.status === "Open")
        .map((j) => ({
          ...j,
          applicant_count: tables.applications.filter((a) => a.job_id === j.id).length,
        }));
      return [rows];
    }

    if (upper.includes("FROM JOB_LISTINGS J INNER JOIN EMPLOYER_PROFILES E ON J.EMPLOYER_ID = E.ID") && upper.includes("WHERE J.ID = ?")) {
      const j = tables.job_listings.find((x) => x.id === params[0]);
      if (!j) return [[]];
      const e = tables.employer_profiles.find((x) => x.id === j.employer_id);
      return [
        [
          {
            ...j,
            comp_id: e.id,
            comp_user_id: e.user_id,
            comp_name: e.company_name,
            comp_industry: e.industry,
            comp_size: e.company_size,
            comp_website: e.website,
            comp_location: e.location,
            comp_founded_year: e.founded_year,
            comp_description: e.description,
            applicant_count: tables.applications.filter((a) => a.job_id === j.id).length,
          },
        ],
      ];
    }

    if (upper.includes("FROM JOB_LISTINGS J INNER JOIN EMPLOYER_PROFILES E ON J.EMPLOYER_ID = E.ID")) {
      let list = [...tables.job_listings];
      let pIdx = 0;
      if (upper.includes("J.EMPLOYER_ID = ?")) {
        const empId = params[pIdx++];
        list = list.filter((j) => j.employer_id === empId);
      }
      if (upper.includes("J.STATUS = 'OPEN'")) {
        list = list.filter((j) => j.status === "Open");
      } else if (upper.includes("J.STATUS = ?")) {
        const st = params[pIdx++];
        list = list.filter((j) => j.status === st);
      }
      if (upper.includes("LOWER(J.TITLE) LIKE ?")) {
        const needle = params[pIdx].replace(/%/g, "");
        pIdx += 5;
        list = list.filter(
          (j) =>
            j.title.toLowerCase().includes(needle) ||
            j.company_name.toLowerCase().includes(needle) ||
            j.description.toLowerCase().includes(needle) ||
            j.skills_required.toLowerCase().includes(needle) ||
            j.category.toLowerCase().includes(needle)
        );
      }
      if (upper.includes("LOWER(J.LOCATION) LIKE ?")) {
        const loc = params[pIdx++].replace(/%/g, "");
        list = list.filter((j) => j.location.toLowerCase().includes(loc));
      }
      if (upper.includes("J.EMPLOYMENT_TYPE = ?")) {
        const et = params[pIdx++];
        list = list.filter((j) => j.employment_type === et);
      }
      if (upper.includes("J.CATEGORY = ?")) {
        const cat = params[pIdx++];
        list = list.filter((j) => j.category === cat);
      }

      const rows = list.map((j) => {
        const e = tables.employer_profiles.find((x) => x.id === j.employer_id);
        return {
          ...j,
          company_industry: e?.industry ?? "",
          company_size: e?.company_size ?? "",
          applicant_count: tables.applications.filter((a) => a.job_id === j.id).length,
        };
      });
      return [rows];
    }

    if (upper.includes("FROM JOB_LISTINGS WHERE ID = ?")) {
      const j = tables.job_listings.find((x) => x.id === params[0]);
      return [j ? [{ ...j }] : []];
    }

    if (upper.startsWith("UPDATE JOB_LISTINGS SET COMPANY_NAME = ?")) {
      const [company_name, employer_id] = params;
      for (const j of tables.job_listings) {
        if (j.employer_id === employer_id) j.company_name = company_name;
      }
      return [{ affectedRows: 1 }];
    }

    if (upper.startsWith("UPDATE JOB_LISTINGS SET TITLE = ?")) {
      const [
        title,
        company_name,
        category,
        description,
        location,
        employment_type,
        salary_range,
        qualifications,
        skills_required,
        application_deadline,
        status,
        id,
      ] = params;
      const j = tables.job_listings.find((x) => x.id === id);
      if (j) {
        Object.assign(j, {
          title,
          company_name,
          category,
          description,
          location,
          employment_type,
          salary_range,
          qualifications,
          skills_required,
          application_deadline,
          status,
          updated_at: nowStr(),
        });
      }
      return [{ affectedRows: j ? 1 : 0 }];
    }

    if (upper.startsWith("DELETE FROM JOB_LISTINGS WHERE ID = ?")) {
      const idx = tables.job_listings.findIndex(
        (x) => x.id === params[0] && x.employer_id === params[1]
      );
      if (idx >= 0) tables.job_listings.splice(idx, 1);
      return [{ affectedRows: idx >= 0 ? 1 : 0 }];
    }

    // --- DOCUMENTS ---
    if (upper.startsWith("INSERT INTO UPLOADED_DOCUMENTS")) {
      if (params.length === 9) {
        const [
          id,
          user_id,
          original_file_name,
          mime_type,
          file_size_bytes,
          storage_provider,
          storage_key,
          file_content_base64,
          is_default_cv,
        ] = params;
        tables.uploaded_documents.push({
          id,
          user_id,
          original_file_name,
          mime_type,
          file_size_bytes,
          storage_provider,
          storage_key,
          file_content_base64,
          is_default_cv,
          uploaded_at: nowStr(),
        });
      } else {
        const [
          id,
          user_id,
          original_file_name,
          file_size_bytes,
          storage_provider,
          storage_key,
          file_content_base64,
          is_default_cv,
        ] = params;
        tables.uploaded_documents.push({
          id,
          user_id,
          original_file_name,
          mime_type: "application/pdf",
          file_size_bytes,
          storage_provider,
          storage_key,
          file_content_base64,
          is_default_cv,
          uploaded_at: nowStr(),
        });
      }
      return [{ affectedRows: 1 }];
    }

    if (upper.startsWith("UPDATE UPLOADED_DOCUMENTS SET IS_DEFAULT_CV = 0")) {
      for (const d of tables.uploaded_documents) {
        if (d.user_id === params[0]) d.is_default_cv = 0;
      }
      return [{ affectedRows: 1 }];
    }

    if (upper.includes("FROM UPLOADED_DOCUMENTS WHERE USER_ID = ?")) {
      return [tables.uploaded_documents.filter((d) => d.user_id === params[0])];
    }

    if (upper.includes("FROM UPLOADED_DOCUMENTS WHERE ID = ? AND USER_ID = ?")) {
      const d = tables.uploaded_documents.find(
        (x) => x.id === params[0] && x.user_id === params[1]
      );
      return [d ? [{ ...d }] : []];
    }

    if (upper.includes("FROM UPLOADED_DOCUMENTS WHERE ID = ?")) {
      const d = tables.uploaded_documents.find((x) => x.id === params[0]);
      return [d ? [{ ...d }] : []];
    }

    if (upper.startsWith("DELETE FROM UPLOADED_DOCUMENTS WHERE ID = ?")) {
      const idx = tables.uploaded_documents.findIndex(
        (x) => x.id === params[0] && x.user_id === params[1]
      );
      if (idx >= 0) tables.uploaded_documents.splice(idx, 1);
      return [{ affectedRows: idx >= 0 ? 1 : 0 }];
    }

    // --- APPLICATIONS ---
    if (upper.startsWith("INSERT INTO APPLICATIONS")) {
      if (params.length === 11) {
        const [
          id,
          job_id,
          applicant_id,
          cv_document_id,
          cover_letter,
          portfolio_url,
          expected_salary,
          years_of_experience,
          availability,
          status,
          employer_notes,
        ] = params;
        tables.applications.push({
          id,
          job_id,
          applicant_id,
          cv_document_id,
          cover_letter,
          portfolio_url,
          expected_salary,
          years_of_experience,
          availability,
          status,
          employer_notes,
          applied_at: nowStr(),
          updated_at: nowStr(),
        });
      } else {
        const [
          id,
          job_id,
          applicant_id,
          cv_document_id,
          cover_letter,
          portfolio_url,
          expected_salary,
          years_of_experience,
          availability,
        ] = params;
        tables.applications.push({
          id,
          job_id,
          applicant_id,
          cv_document_id,
          cover_letter,
          portfolio_url,
          expected_salary,
          years_of_experience,
          availability,
          status: "Pending",
          employer_notes: "",
          applied_at: nowStr(),
          updated_at: nowStr(),
        });
      }
      return [{ affectedRows: 1 }];
    }

    if (upper.includes("FROM APPLICATIONS WHERE JOB_ID = ? AND APPLICANT_ID = ?")) {
      const a = tables.applications.find(
        (x) => x.job_id === params[0] && x.applicant_id === params[1]
      );
      return [a ? [{ ...a }] : []];
    }

    if (upper.includes("FROM APPLICATIONS WHERE CV_DOCUMENT_ID = ?")) {
      const a = tables.applications.find((x) => x.cv_document_id === params[0]);
      return [a ? [{ ...a }] : []];
    }

    if (upper.includes("WHERE A.CV_DOCUMENT_ID = ? AND E.USER_ID = ?")) {
      const [docId, empUserId] = params;
      const match = tables.applications.find((a) => {
        if (a.cv_document_id !== docId) return false;
        const job = tables.job_listings.find((j) => j.id === a.job_id);
        const emp = job && tables.employer_profiles.find((e) => e.id === job.employer_id);
        return emp?.user_id === empUserId;
      });
      return [match ? [{ application_id: match.id }] : []];
    }

    if (upper.includes("WHERE A.APPLICANT_ID = ?")) {
      const applicantId = params[0];
      const statusFilter = params[1];
      const rows = tables.applications
        .filter(
          (a) =>
            a.applicant_id === applicantId && (!statusFilter || a.status === statusFilter)
        )
        .map((a) => {
          const j = tables.job_listings.find((x) => x.id === a.job_id);
          const d = tables.uploaded_documents.find((x) => x.id === a.cv_document_id);
          return {
            ...a,
            cv_file_name: d?.original_file_name ?? "",
            cv_file_size: d?.file_size_bytes ?? 0,
            job_title: j?.title ?? "",
            company_name: j?.company_name ?? "",
            job_location: j?.location ?? "",
            employment_type: j?.employment_type ?? "",
            salary_range: j?.salary_range ?? "",
            job_status: j?.status ?? "Open",
            employer_id: j?.employer_id ?? "",
          };
        });
      return [rows];
    }

    if (upper.includes("WHERE J.EMPLOYER_ID = ?") && upper.includes("FROM APPLICATIONS A")) {
      const empId = params[0];
      const rows = tables.applications
        .filter((a) => {
          const j = tables.job_listings.find((x) => x.id === a.job_id);
          return j?.employer_id === empId;
        })
        .map((a) => {
          const j = tables.job_listings.find((x) => x.id === a.job_id);
          const d = tables.uploaded_documents.find((x) => x.id === a.cv_document_id);
          const u = tables.users.find((x) => x.id === a.applicant_id);
          return {
            ...a,
            job_title: j.title,
            job_location: j.location,
            employment_type: j.employment_type,
            cv_file_name: d.original_file_name,
            cv_file_size: d.file_size_bytes,
            applicant_name: u.full_name,
            applicant_email: u.email,
            applicant_phone: u.phone,
            applicant_location: u.location,
            applicant_headline: u.headline,
            applicant_bio: u.bio,
            applicant_skills: u.skills,
            applicant_experience: u.experience_summary,
            applicant_education: u.education_summary,
          };
        });
      return [rows];
    }

    if (upper.includes("FROM APPLICATIONS A INNER JOIN JOB_LISTINGS J ON A.JOB_ID = J.ID WHERE A.ID = ?")) {
      const a = tables.applications.find((x) => x.id === params[0]);
      if (!a) return [[]];
      const j = tables.job_listings.find((x) => x.id === a.job_id);
      return [[{ id: a.id, employer_id: j.employer_id }]];
    }

    if (upper.startsWith("UPDATE APPLICATIONS SET STATUS = ?")) {
      const id = params[params.length - 1];
      const a = tables.applications.find((x) => x.id === id);
      if (a) {
        a.status = params[0];
        if (params.length === 3) a.employer_notes = params[1];
        a.updated_at = nowStr();
      }
      return [{ affectedRows: a ? 1 : 0 }];
    }

    if (upper.includes("FROM APPLICATIONS WHERE ID = ?")) {
      const a = tables.applications.find((x) => x.id === params[0]);
      return [a ? [{ ...a }] : []];
    }

    throw new Error(`Unhandled mock SQL query: ${sql}`);
  }

  return { execute, query: execute };
}

describe("Jobs&Talentz Express + MySQL API", () => {
  let server;
  let baseUrl;
  let mockPool;

  before(async () => {
    mockPool = createMockMysqlPool();
    setPoolForTesting(mockPool);
    await seedDatabaseIfEmpty(mockPool);

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  async function api(path, { method = "GET", token, json, formData } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    let body;
    if (json !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(json);
    } else if (formData) {
      body = formData;
    }
    return fetch(`${baseUrl}${path}`, { method, headers, body });
  }

  it("returns healthy status and seeded Nigerian jobs", async () => {
    const health = await api("/api/health");
    assert.equal(health.status, 200);
    const hJson = await health.json();
    assert.equal(hJson.status, "ok");
    assert.equal(hJson.database, "mysql");

    const overview = await api("/api/jobs/overview");
    assert.equal(overview.status, 200);
    const ovJson = await overview.json();
    assert.equal(ovJson.openJobsCount, 10);
    assert.equal(ovJson.companiesCount, 3);
    assert.ok(ovJson.featuredJobs[0].salaryRange.includes("₦"));
  });

  it("supports employer registration, job CRUD, seeker registration, PDF upload, duplicate guard, CV RBAC, and status sync", async () => {
    // 1. Register Employer
    const empReg = await api("/api/auth/register/employer", {
      method: "POST",
      json: {
        fullName: "Ngozi Nwosu",
        email: "ngozi@lagostech.ng",
        password: "Password123!",
        phone: "+234 803 555 0101",
        companyName: "LagosTech Innovations",
        industry: "Cloud Software",
        companySize: "51-200 employees",
        website: "https://lagostech.example.ng",
        companyLocation: "Lekki Phase 1, Lagos",
        companyDescription:
          "LagosTech Innovations builds modern fintech and business automation tools for Nigerian enterprises.",
      },
    });
    assert.equal(empReg.status, 201);
    const empData = await empReg.json();
    assert.ok(empData.token);
    const empToken = empData.token;

    // 2. Post a Job
    const postJob = await api("/api/jobs", {
      method: "POST",
      token: empToken,
      json: {
        title: "Backend Node.js Engineer",
        category: "Software Engineering",
        location: "Lekki Phase 1, Lagos",
        employmentType: "Full-time",
        salaryRange: "₦650,000 - ₦900,000 / month",
        description:
          "Build high-performance Express and MySQL REST APIs powering payment workflows across Nigeria.",
        qualifications: "3+ years Node.js and MySQL experience.",
        skillsRequired: "Node.js, Express, MySQL, JWT",
        applicationDeadline: new Date(Date.now() + 20 * 86400000).toISOString(),
        status: "Open",
      },
    });
    assert.equal(postJob.status, 201);
    const { job: createdJob } = await postJob.json();

    // 3. Search & filter
    const searchRes = await api(
      `/api/jobs?q=Backend&location=Lekki&employmentType=Full-time&category=${encodeURIComponent(
        "Software Engineering"
      )}`
    );
    assert.equal(searchRes.status, 200);
    const searchData = await searchRes.json();
    assert.equal(searchData.jobs.length, 1);
    assert.equal(searchData.jobs[0].id, createdJob.id);

    // 4. Register Job Seeker
    const seekerReg = await api("/api/auth/register/job-seeker", {
      method: "POST",
      json: {
        fullName: "Ibrahim Yusuf",
        email: "ibrahim.yusuf@example.com",
        password: "Password123!",
        phone: "+234 809 111 2233",
        location: "Abuja",
        headline: "Backend JavaScript Developer",
        skills: "Node.js, Express, MySQL",
      },
    });
    assert.equal(seekerReg.status, 201);
    const { token: seekerToken } = await seekerReg.json();

    // 5. RBAC check: seeker cannot create job
    const blockedJob = await api("/api/jobs", {
      method: "POST",
      token: seekerToken,
      json: {
        title: "Blocked Job",
        category: "Software Engineering",
        location: "Lagos",
        employmentType: "Full-time",
        salaryRange: "₦200,000 / month",
        description: "Should be rejected by role middleware.",
        qualifications: "None needed.",
        skillsRequired: "None",
        applicationDeadline: new Date(Date.now() + 10 * 86400000).toISOString(),
      },
    });
    assert.equal(blockedJob.status, 403);

    // 6. Invalid PDF rejected, valid PDF accepted
    const badFd = new FormData();
    badFd.append("file", new Blob(["not pdf"], { type: "text/plain" }), "bad.txt");
    const badUpload = await api("/api/documents", {
      method: "POST",
      token: seekerToken,
      formData: badFd,
    });
    assert.equal(badUpload.status, 400);

    const goodFd = new FormData();
    goodFd.append(
      "file",
      new Blob(["%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF\n"], {
        type: "application/pdf",
      }),
      "Ibrahim_Yusuf_CV.pdf"
    );
    goodFd.append("isDefaultCv", "true");
    const goodUpload = await api("/api/documents", {
      method: "POST",
      token: seekerToken,
      formData: goodFd,
    });
    assert.equal(goodUpload.status, 201);
    const { document: cvDoc } = await goodUpload.json();

    // 7. Apply & block duplicate application
    const applyRes = await api("/api/applications", {
      method: "POST",
      token: seekerToken,
      json: {
        jobId: createdJob.id,
        cvDocumentId: cvDoc.id,
        coverLetter:
          "I have 4 years of production experience building Node.js, Express, and MySQL APIs in Abuja and Lagos.",
        expectedSalary: "₦750,000 / month",
        yearsOfExperience: "4 years",
        availability: "Immediate",
      },
    });
    assert.equal(applyRes.status, 201);
    const { application: createdApp } = await applyRes.json();

    const dupRes = await api("/api/applications", {
      method: "POST",
      token: seekerToken,
      json: {
        jobId: createdJob.id,
        cvDocumentId: cvDoc.id,
        coverLetter: "Duplicate attempt that should be rejected with 409 Conflict.",
      },
    });
    assert.equal(dupRes.status, 409);

    // 8. CV privacy: unrelated seeded employer (hr@nairaflow.ng) gets 403, target employer gets 200
    const nairaLogin = await api("/api/auth/login", {
      method: "POST",
      json: { email: "hr@nairaflow.ng", password: "Employer123!" },
    });
    assert.equal(nairaLogin.status, 200);
    const { token: nairaToken } = await nairaLogin.json();

    const forbiddenDoc = await api(`/api/documents/${cvDoc.id}`, {
      token: nairaToken,
    });
    assert.equal(forbiddenDoc.status, 403);

    const allowedDoc = await api(`/api/documents/${cvDoc.id}`, {
      token: empToken,
    });
    assert.equal(allowedDoc.status, 200);
    assert.equal(allowedDoc.headers.get("content-type"), "application/pdf");

    // 9. Employer updates application status -> Job Seeker sees update
    const patchApp = await api(`/api/applications/${createdApp.id}`, {
      method: "PATCH",
      token: empToken,
      json: {
        status: "Shortlisted",
        employerNotes: "Strong Node.js + MySQL background.",
      },
    });
    assert.equal(patchApp.status, 200);

    const seekerApps = await api("/api/applications", { token: seekerToken });
    assert.equal(seekerApps.status, 200);
    const seekerAppsJson = await seekerApps.json();
    assert.equal(seekerAppsJson.applications[0].status, "Shortlisted");
  });
});
