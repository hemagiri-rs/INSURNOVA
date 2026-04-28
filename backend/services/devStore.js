const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const dataDir = path.join(__dirname, '..', 'data');
const storePath = path.join(dataDir, 'dev-store.json');

const defaultStore = {
  users: [],
  policies: [],
  claims: [],
  events: []
};

const demoAccount = {
  email: 'demo@insurnova.com',
  password: 'Demo@123456',
  name: 'InsurNova Demo User',
  platform: 'Swiggy',
  trust_score: 78,
  role: 'user'
};

async function ensureStore() {
  await fs.mkdir(dataDir, { recursive: true });

  try {
    await fs.access(storePath);
  } catch {
    await fs.writeFile(storePath, JSON.stringify(defaultStore, null, 2), 'utf8');
  }
}

async function readStore() {
  await ensureStore();
  const raw = await fs.readFile(storePath, 'utf8');
  return JSON.parse(raw);
}

async function writeStore(store) {
  await ensureStore();
  await fs.writeFile(storePath, JSON.stringify(store, null, 2), 'utf8');
}

function createId() {
  return crypto.randomUUID();
}

function sanitizeUser(user) {
  if (!user) return null;

  return {
    _id: user._id,
    id: user._id,
    name: user.name,
    email: user.email,
    platform: user.platform,
    trust_score: user.trust_score,
    role: user.role,
    active_policy: user.active_policy,
    createdAt: user.createdAt
  };
}

function sanitizePolicy(policy) {
  if (!policy) return null;

  return {
    _id: policy._id,
    id: policy._id,
    user: policy.user,
    premium: policy.premium,
    coverage: policy.coverage,
    status: policy.status,
    covered_events: policy.covered_events,
    start_date: policy.start_date,
    end_date: policy.end_date,
    claims_made: policy.claims_made,
    total_payout: policy.total_payout,
    createdAt: policy.createdAt,
    updatedAt: policy.updatedAt
  };
}

async function findUserByEmail(email) {
  const store = await readStore();
  return store.users.find((user) => user.email === email.toLowerCase()) || null;
}

async function findUserById(id) {
  const store = await readStore();
  return store.users.find((user) => user._id === id || user.id === id) || null;
}

async function createUser({ name, email, password, platform, trust_score = 75, role = 'user' }) {
  const store = await readStore();
  const now = new Date().toISOString();
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = {
    _id: createId(),
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    platform: platform || 'Other',
    trust_score,
    role,
    active_policy: null,
    createdAt: now
  };

  store.users.push(user);
  await writeStore(store);
  return user;
}

async function createPolicy({ userId, premium, coverage, status = 'inactive', covered_events = ['rain', 'heat', 'pollution', 'curfew'] }) {
  const store = await readStore();
  const now = new Date().toISOString();

  const policy = {
    _id: createId(),
    user: userId,
    premium,
    coverage,
    status,
    covered_events,
    start_date: null,
    end_date: null,
    claims_made: 0,
    total_payout: 0,
    createdAt: now,
    updatedAt: now
  };

  store.policies.push(policy);
  await writeStore(store);
  return policy;
}

async function updateUser(id, updates) {
  const store = await readStore();
  const index = store.users.findIndex((user) => user._id === id || user.id === id);
  if (index === -1) return null;

  store.users[index] = {
    ...store.users[index],
    ...updates
  };

  await writeStore(store);
  return store.users[index];
}

async function savePolicy(policy) {
  const store = await readStore();
  const index = store.policies.findIndex((item) => item._id === policy._id || item.id === policy.id);

  if (index === -1) {
    store.policies.push(policy);
  } else {
    store.policies[index] = policy;
  }

  await writeStore(store);
  return policy;
}

async function findLatestPolicyForUser(userId) {
  const store = await readStore();
  const policies = store.policies.filter((policy) => policy.user === userId && policy.status !== 'cancelled');
  return policies.length > 0 ? policies[policies.length - 1] : null;
}

async function findActivePolicyForUser(userId) {
  const store = await readStore();
  return store.policies.find((policy) => policy.user === userId && policy.status === 'active') || null;
}

async function getUserClaims(userId) {
  const store = await readStore();
  return store.claims.filter((claim) => claim.user === userId);
}

async function getRecentClaims(userId, limit = 5) {
  const store = await readStore();
  return store.claims
    .filter((claim) => claim.user === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit);
}

async function seedDemoData() {
  const store = await readStore();
  const existingDemoUser = store.users.find((user) => user.email === demoAccount.email);

  if (existingDemoUser) {
    return existingDemoUser;
  }

  const user = await createUser({
    name: demoAccount.name,
    email: demoAccount.email,
    password: demoAccount.password,
    platform: demoAccount.platform,
    trust_score: demoAccount.trust_score,
    role: demoAccount.role
  });

  const policy = await createPolicy({
    userId: user._id,
    premium: 500,
    coverage: 50000,
    status: 'inactive',
    covered_events: ['rain', 'heat', 'pollution', 'curfew']
  });

  await updateUser(user._id, {
    active_policy: policy._id
  });

  return user;
}

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  createPolicy,
  updateUser,
  savePolicy,
  findLatestPolicyForUser,
  findActivePolicyForUser,
  getUserClaims,
  getRecentClaims,
  sanitizeUser,
  sanitizePolicy,
  readStore,
  writeStore,
  seedDemoData,
  demoAccount
};
