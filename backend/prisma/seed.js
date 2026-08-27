'use strict';

// This script is generated with cursor.
// All avatars are imported from https://www.dicebear.com/.

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const PASSWORD = "123123";

const positionTypeSeeds = [
  ["Barista",                 "Prepare beverages and support cafe operations."],
  ["Cashier",                 "Handle checkout and customer payments."],
  ["Warehouse Associate",    "Pick, pack, and move inventory safely."],
  ["Line Cook",              "Prepare menu items during active service periods."],
  ["Server",                 "Serve guests and coordinate table-side support."],
  ["Receptionist",           "Welcome visitors and manage front desk tasks."],
  ["Delivery Driver",        "Deliver goods along assigned local routes."],
  ["Cleaner",                "Maintain sanitation and facility cleanliness."],
  ["Administrative Assistant","Support scheduling and office workflows."],
  ["Customer Support Agent", "Handle customer tickets and follow-ups."],
  ["Data Entry Clerk",       "Input and validate structured records."],
  ["Stock Associate",        "Restock shelves and maintain inventory levels."],
];

function makeRegular(i) {
  return {
    role: "regular",
    email: `regular${i}@csc309.utoronto.ca`,
    password: PASSWORD,
    activated: i <= 22,
    regular: {
      create: {
        firstName: `Regular${i}`,
        lastName: "User",
        birthday: `199${i % 10}-0${(i % 9) + 1}-1${i % 9}`,
        phoneNumber: `416555${String(1000 + i).slice(-4)}`,
        postalAddress: `${100 + i} College St, Toronto, ON`,
        suspended: i === 19,
        available: i % 3 !== 0,
        biography: `I am regular user ${i} and open to temporary shifts.`,
        avatar: `https://api.dicebear.com/9.x/initials/svg?seed=regular${i}`,
        resume: i <= 20 ? `resume-regular-${i}.pdf` : null,
      },
    },
  };
}

function makeBusiness(i) {
  return {
    role: "business",
    email: `business${i}@csc309.utoronto.ca`,
    password: PASSWORD,
    activated: i <= 13,
    business: {
      create: {
        businessName: `Business ${i} Inc.`,
        ownerName: `Owner ${i}`,
        phoneNumber: `647555${String(2000 + i).slice(-4)}`,
        postalAddress: `${200 + i} King St W, Toronto, ON`,
        lat: 43.64 + i * 0.005,
        lon: -79.4 + i * 0.004,
        verified: i % 4 !== 0,
        avatar: `https://api.dicebear.com/9.x/shapes/svg?seed=business${i}`,
        biography: `Business ${i} hires temporary staff for peak periods.`,
      },
    },
  };
}

const HOUR = 60 * 60 * 1000;
const DAY  = 24 * HOUR;
const NEGOTIATION_WINDOW_MS = 900 * 1000;

async function seedData() {
  await prisma.negotiation.deleteMany();
  await prisma.interest.deleteMany();
  await prisma.qualification.deleteMany();
  await prisma.job.deleteMany();
  await prisma.positionType.deleteMany();
  await prisma.admin.deleteMany();
  await prisma.business.deleteMany();
  await prisma.regular.deleteMany();
  await prisma.account.deleteMany();

  for (let i = 1; i <= 24; i++) await prisma.account.create({ data: makeRegular(i) });
  for (let i = 1; i <= 14; i++) await prisma.account.create({ data: makeBusiness(i) });
  for (let i = 1; i <= 2; i++) {
    await prisma.account.create({
      data: {
        role: "admin",
        email: `admin${i}@csc309.utoronto.ca`,
        password: PASSWORD,
        activated: true,
        admin: { create: { utorid: `admin${i}` } },
      },
    });
  }

  for (let i = 0; i < positionTypeSeeds.length; i++) {
    await prisma.positionType.create({
      data: {
        name: positionTypeSeeds[i][0],
        description: positionTypeSeeds[i][1],
        hidden: i === 0,
        numQualified: 0,
      },
    });
  }

  const regulars      = await prisma.regular.findMany({ orderBy: { accountId: "asc" }, include: { account: true } });
  const businesses    = await prisma.business.findMany({ orderBy: { accountId: "asc" }, include: { account: true } });
  const positionTypes = await prisma.positionType.findMany({ orderBy: { id: "asc" } });
  const now = Date.now();

  const activatedRegs   = regulars.filter(r => r.account.activated);
  const verifiedBizs    = businesses.filter(b => b.account.activated && b.verified);
  const unverifiedBizs  = businesses.filter(b => !b.verified || !b.account.activated);

  // Every activated regular gets 2–3 qualifications across statuses.
  // First qual is always approved so the user can browse jobs.
  const qualStatuses = ["created", "revised", "submitted", "approved", "rejected"];
  let qualIdx = 0;
  for (const reg of activatedRegs) {
    const numQuals = 8 + (reg.accountId % 2);   // 8 or 9 quals each
    for (let q = 0; q < numQuals; q++) {
      const pt = positionTypes[(reg.accountId + q) % positionTypes.length];
      // First 6 quals always approved (broad job eligibility + more candidates per PT).
      // Remaining cycle through all 5 statuses for admin queue testing.
      const status = q < 6 ? "approved" : qualStatuses[(qualIdx + q) % qualStatuses.length];
      await prisma.qualification.create({
        data: {
          userId: reg.accountId,
          positionTypeId: pt.id,
          status,
          note: status === "rejected"
            ? "Please upload a legible certificate."
            : `Qual ${qualIdx + 1} for ${pt.name}.`,
          document: `qualification-doc-${qualIdx + 1}.pdf`,
        },
      });
      qualIdx++;
    }
  }
  // Add a few for non-activated users too (admin queue testing)
  for (const reg of regulars.filter(r => !r.account.activated)) {
    const pt = positionTypes[reg.accountId % positionTypes.length];
    await prisma.qualification.create({
      data: {
        userId: reg.accountId,
        positionTypeId: pt.id,
        status: "submitted",
        note: "Submitted before activation.",
        document: `qualification-doc-inactive-${reg.accountId}.pdf`,
      },
    });
  }

  // Every verified business gets at least 4 jobs across all statuses.
  // Unverified businesses get 0–1 jobs for negative-path testing.
  const jobStatusSets = ["open", "open", "open", "open", "filled", "completed", "expired", "canceled"];
  const jobs = [];
  let jobSeq = 0;

  for (const biz of verifiedBizs) {
    for (let j = 0; j < jobStatusSets.length; j++) {
      const status = jobStatusSets[j % jobStatusSets.length];
      const pt = positionTypes[(biz.accountId + j) % positionTypes.length];
      const futureDay = (2 + j * 2 + biz.accountId % 5);
      let startMs, worker = null;

      switch (status) {
        case "open":
          startMs = now + futureDay * DAY;
          break;
        case "filled":
          startMs = now - 1 * HOUR;
          worker = activatedRegs[jobSeq % activatedRegs.length];
          break;
        case "completed":
          startMs = now - (10 + j) * DAY;
          worker = activatedRegs[(jobSeq + 3) % activatedRegs.length];
          break;
        case "expired":
          startMs = now - (3 + j) * DAY;
          break;
        case "canceled":
          startMs = now + (futureDay + 3) * DAY;
          break;
      }

      const endMs = startMs + (4 + (j % 5)) * HOUR;

      const job = await prisma.job.create({
        data: {
          positionTypeId: pt.id,
          businessId: biz.accountId,
          workerId: worker?.accountId ?? null,
          status,
          salaryMin: 18 + (jobSeq % 8),
          salaryMax: 26 + (jobSeq % 12),
          startTime: new Date(startMs),
          endTime: new Date(endMs),
          note: `Seed ${status} job #${jobSeq + 1} — ${pt.name} at ${biz.businessName}.`,
        },
      });
      jobs.push(job);
      jobSeq++;
    }
  }

  // Ensure every worker assigned to a filled/completed job has an approved
  // qualification for that job's position type (the getJob endpoint checks this).
  for (const job of jobs) {
    if (!job.workerId) continue;
    const existing = await prisma.qualification.findFirst({
      where: { userId: job.workerId, positionTypeId: job.positionTypeId, status: "approved" },
    });
    if (!existing) {
      await prisma.qualification.create({
        data: {
          userId: job.workerId,
          positionTypeId: job.positionTypeId,
          status: "approved",
          note: `Auto-approved for assigned ${positionTypes.find(p => p.id === job.positionTypeId)?.name} job.`,
          document: `qualification-doc-auto-${job.workerId}-${job.positionTypeId}.pdf`,
        },
      });
    }
  }

  // Give unverified businesses 1 open job each (tests "not verified" guard)
  for (const biz of unverifiedBizs.filter(b => b.account.activated)) {
    const pt = positionTypes[biz.accountId % positionTypes.length];
    const job = await prisma.job.create({
      data: {
        positionTypeId: pt.id,
        businessId: biz.accountId,
        status: "open",
        salaryMin: 20,
        salaryMax: 30,
        startTime: new Date(now + 7 * DAY),
        endTime: new Date(now + 7 * DAY + 5 * HOUR),
        note: `Unverified business job — ${pt.name}.`,
      },
    });
    jobs.push(job);
  }

  // We create negotiation interests first so we know which jobs will become
  // "filled" (via success negotiations) and can exclude them from the
  // general interest pool — otherwise invitations point to non-open jobs.
  const allQuals = await prisma.qualification.findMany({ where: { status: "approved" } });
  const approvedPtByUser = new Map();
  for (const q of allQuals) {
    if (!approvedPtByUser.has(q.userId)) approvedPtByUser.set(q.userId, new Set());
    approvedPtByUser.get(q.userId).add(q.positionTypeId);
  }

  const usedPairs = new Set();
  const allInterests = [];
  function pairKey(jid, cid) { return `${jid}:${cid}`; }

  async function createInterest(job, reg, candInt, bizInt) {
    if (!job) return null;
    const key = pairKey(job.id, reg.accountId);
    if (usedPairs.has(key)) return null;
    usedPairs.add(key);
    const int = await prisma.interest.create({
      data: {
        jobId: job.id,
        candidateId: reg.accountId,
        businessId: job.businessId,
        candidateInterested: candInt,
        businessInterested: bizInt,
      },
    });
    allInterests.push(int);
    return int;
  }

  // Pick distinct open jobs for negotiations — these may become filled.
  const negOpenJobs = jobs.filter(j => j.status === "open");
  const negStatuses = ["active", "success", "failed", "expired"];
  const jobsFilledByNeg = new Set();   // job IDs that success negs will fill
  const activeNegCandidates = new Set();
  const activeNegBusinesses = new Set();
  const activeNegJobs = new Set();
  let negIdx = 0;
  const negInterests = [];   // interests created specifically for negotiations

  for (let ni = 0; ni < 20 && ni < negOpenJobs.length; ni++) {
    const status = negStatuses[negIdx % negStatuses.length];
    const job = negOpenJobs[ni];

    // Find a qualified candidate for this job
    let reg = null;
    for (let attempt = 0; attempt < activatedRegs.length; attempt++) {
      const candidate = activatedRegs[(ni * 3 + attempt) % activatedRegs.length];
      const ptIds = approvedPtByUser.get(candidate.accountId);
      if (!ptIds || !ptIds.has(job.positionTypeId)) continue;
      // For active negotiations, enforce one-per-candidate/business/job
      if (status === "active") {
        if (activeNegCandidates.has(candidate.accountId) ||
            activeNegBusinesses.has(job.businessId)) continue;
      }
      reg = candidate;
      break;
    }
    if (!reg) continue;

    const interest = await createInterest(job, reg, true, true);
    if (!interest) continue;
    negInterests.push({ interest, status });

    if (status === "active") {
      activeNegCandidates.add(reg.accountId);
      activeNegBusinesses.add(job.businessId);
      activeNegJobs.add(job.id);
    }
    if (status === "success") {
      jobsFilledByNeg.add(job.id);
    }
    negIdx++;
  }

  // Now actually create the negotiation records
  for (let i = 0; i < negInterests.length; i++) {
    const { interest, status } = negInterests[i];

    let baseMs, expiresAtMs;
    switch (status) {
      case "active":
        baseMs = now - (i + 1) * 60 * 1000;
        expiresAtMs = baseMs + NEGOTIATION_WINDOW_MS;
        break;
      case "expired":
        baseMs = now - 3 * HOUR - i * 10 * 60 * 1000;
        expiresAtMs = baseMs + NEGOTIATION_WINDOW_MS;
        break;
      case "failed":
        baseMs = now - 8 * HOUR - i * 10 * 60 * 1000;
        expiresAtMs = baseMs + NEGOTIATION_WINDOW_MS;
        break;
      case "success":
        baseMs = now - (24 + i) * HOUR;
        expiresAtMs = baseMs + NEGOTIATION_WINDOW_MS;
        break;
    }

    await prisma.negotiation.create({
      data: {
        interestId: interest.id,
        jobId: interest.jobId,
        status,
        createdAt: new Date(baseMs),
        updatedAt: new Date(baseMs),
        expiresAt: new Date(expiresAtMs),
        candidateDecision: status === "success" ? "accept" : status === "failed" ? "decline" : null,
        businessDecision: status === "success" ? "accept" : null,
      },
    });

    if (status === "success") {
      await prisma.job.update({
        where: { id: interest.jobId },
        data: {
          status: "filled",
          workerId: interest.candidateId,
          startTime: new Date(now - 1 * HOUR),
          endTime: new Date(now + 5 * HOUR),
        },
      });
    }
  }

  // Exclude jobs that were filled by success negotiations — they are no
  // longer "open" so clicking them would 404 for regular users.
  const safeOpenJobs = jobs.filter(j => j.status === "open" && !jobsFilledByNeg.has(j.id));

  function findQualifiedJob(reg, offset) {
    const ptIds = approvedPtByUser.get(reg.accountId);
    if (!ptIds || ptIds.size === 0) return null;
    for (let attempt = 0; attempt < safeOpenJobs.length; attempt++) {
      const job = safeOpenJobs[(offset + attempt) % safeOpenJobs.length];
      const key = pairKey(job.id, reg.accountId);
      if (ptIds.has(job.positionTypeId) && !usedPairs.has(key)) return job;
    }
    return null;
  }

  // For every activated regular: 4 own-interests, 4 mutuals, 6 invitations
  for (let ri = 0; ri < activatedRegs.length; ri++) {
    const reg = activatedRegs[ri];

    for (let k = 0; k < 4; k++) {
      const mj = findQualifiedJob(reg, ri * 7 + k);
      await createInterest(mj, reg, true, true);
    }
    for (let k = 0; k < 4; k++) {
      const pj = findQualifiedJob(reg, ri * 11 + k + 50);
      await createInterest(pj, reg, true, null);
    }
    for (let k = 0; k < 10; k++) {
      const ij = findQualifiedJob(reg, ri * 13 + k + 100);
      await createInterest(ij, reg, null, true);
    }
  }

  // Second pass: ensure every activated regular has at least 1 invitation.
  // If no unused job slot is available, convert an existing interest into an
  // invitation. We never touch the specific interest tied to a negotiation.
  const negInterestIds = new Set(negInterests.map(ni => ni.interest.id));
  for (let ri = 0; ri < activatedRegs.length; ri++) {
    const reg = activatedRegs[ri];
    const hasInvitation = allInterests.some(
      int => int.candidateId === reg.accountId && int.businessInterested === true &&
        (int.candidateInterested === null || int.candidateInterested === false)
    );
    if (hasInvitation) continue;

    const invJob = findQualifiedJob(reg, ri * 7);
    if (invJob) {
      await createInterest(invJob, reg, null, true);
    } else {
      // No free job slot — flip an existing interest into an invitation.
      // Prefer a "candidate applied" (c:true b:null) on a non-filled job.
      const convertible = allInterests.find(
        int => int.candidateId === reg.accountId && !negInterestIds.has(int.id) &&
          int.candidateInterested === true && int.businessInterested === null
      );
      if (convertible) {
        await prisma.interest.update({
          where: { id: convertible.id },
          data: { candidateInterested: null, businessInterested: true },
        });
        convertible.candidateInterested = null;
        convertible.businessInterested = true;
      } else {
        // Last resort: flip any non-negotiation-bound mutual into invitation
        const fallback = allInterests.find(
          int => int.candidateId === reg.accountId && !negInterestIds.has(int.id) &&
            int.candidateInterested === true && int.businessInterested === true
        );
        if (fallback) {
          await prisma.interest.update({
            where: { id: fallback.id },
            data: { candidateInterested: null },
          });
          fallback.candidateInterested = null;
        }
      }
    }
  }

  // For every verified business: extra interests on their own open jobs
  // At least 6 per job to produce 2 pages at LIMIT=5
  for (let bi = 0; bi < verifiedBizs.length; bi++) {
    const biz = verifiedBizs[bi];
    const bizOpenJobs = safeOpenJobs.filter(j => j.businessId === biz.accountId);
    for (let j = 0; j < bizOpenJobs.length; j++) {
      const job = bizOpenJobs[j];
      for (let k = 0; k < 12; k++) {
        let reg = null;
        for (let attempt = 0; attempt < activatedRegs.length; attempt++) {
          const candidate = activatedRegs[(bi * 3 + j * 7 + k * 11 + attempt) % activatedRegs.length];
          const ptIds = approvedPtByUser.get(candidate.accountId);
          const key = pairKey(job.id, candidate.accountId);
          if (ptIds && ptIds.has(job.positionTypeId) && !usedPairs.has(key)) {
            reg = candidate;
            break;
          }
        }
        if (!reg) continue;

        const patterns = [
          [true, true],
          [true, null],
          [null, true],
          [false, true],
          [true, true],
          [true, null],
          [null, true],
          [true, true],
          [true, null],
          [true, true],
          [null, true],
          [true, null],
        ];
        const [ci, bii] = patterns[k % patterns.length];
        await createInterest(job, reg, ci, bii);
      }
    }
  }

  // Top-up pass: ensure every open job has at least 6 candidate-interested entries.
  // First try creating new interests; if all pairs used, upgrade existing
  // invitation-only interests (candidateInterested=null) to mutual.
  const allOpenJobs = jobs.filter(j => j.status === "open" && !jobsFilledByNeg.has(j.id));
  for (const job of allOpenJobs) {
    let currentCount = allInterests.filter(
      i => i.jobId === job.id && i.candidateInterested === true
    ).length;
    if (currentCount >= 6) continue;
    // Try new pairs first
    for (let attempt = 0; attempt < activatedRegs.length && currentCount < 6; attempt++) {
      const reg = activatedRegs[attempt];
      const ptIds = approvedPtByUser.get(reg.accountId);
      if (!ptIds || !ptIds.has(job.positionTypeId)) continue;
      const key = pairKey(job.id, reg.accountId);
      if (usedPairs.has(key)) continue;
      await createInterest(job, reg, true, true);
      currentCount++;
    }
    // If still short, upgrade invitation-only interests to mutual,
    // but only if the candidate will still have >=6 invitations after losing this one.
    if (currentCount < 6) {
      const upgradeable = allInterests.filter(
        i => i.jobId === job.id && (i.candidateInterested === null || i.candidateInterested === false)
          && !negInterestIds.has(i.id)
      );
      for (const int of upgradeable) {
        if (currentCount >= 6) break;
        const userInvCount = allInterests.filter(
          i => i.candidateId === int.candidateId && i.businessInterested === true
            && (i.candidateInterested === null || i.candidateInterested === false)
        ).length;
        if (userInvCount <= 6) continue;
        await prisma.interest.update({ where: { id: int.id }, data: { candidateInterested: true } });
        int.candidateInterested = true;
        currentCount++;
      }
    }
  }

  /* ── refresh lastActiveAt so candidates are discoverable ────────── */
  // The candidates endpoint filters out users whose lastActiveAt is older
  // than AVAILABILITY_TIMEOUT (5 min). Stamp all activated regulars as
  // "just now" so the window starts fresh after seeding.
  await prisma.regular.updateMany({
    where: { account: { activated: true } },
    data: { lastActiveAt: new Date() },
  });

  for (const pt of positionTypes) {
    const byUser = await prisma.qualification.groupBy({
      by: ["userId"],
      where: { positionTypeId: pt.id, status: "approved" },
    });
    await prisma.positionType.update({
      where: { id: pt.id },
      data: { numQualified: byUser.length },
    });
  }

  const counts = {
    accounts: await prisma.account.count(),
    positionTypes: await prisma.positionType.count(),
    qualifications: await prisma.qualification.count(),
    jobs: await prisma.job.count(),
    interests: await prisma.interest.count(),
    negotiations: await prisma.negotiation.count(),
  };
  console.log("Seed complete:", counts);
}

seedData().finally(() => prisma.$disconnect());
