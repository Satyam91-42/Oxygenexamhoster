const express = require('express');
const cors = require('cors');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'oxygenexam_enterprise_secret_2026';
const PORTAL_DOMAIN = process.env.PORTAL_DOMAIN || 'lpu.oxygenexam.io';

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// =========================================================================
// 1. PERSISTENT SERVER STORAGE (DB + PROCTORING VIDEO UPLOADS)
// =========================================================================
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');
const UPLOAD_DIR = path.join(__dirname, 'uploads', 'recordings');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const safeId = String(req.params.id || Date.now()).replace(/[^a-zA-Z0-9_-]/g, '');
    cb(null, `${safeId}_${Date.now()}.webm`);
  }
});
const uploadVideo = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

const DEFAULT_STUDENTS = [
  { id: 'STU-101', email: 'stu-101', name: 'Student 01 (Batch A)', rollId: 'STU-101', password: 'Oxy@101', domain: PORTAL_DOMAIN, active: true },
  { id: 'STU-102', email: 'stu-102', name: 'Student 02 (Batch A)', rollId: 'STU-102', password: 'Oxy@102', domain: PORTAL_DOMAIN, active: true },
  { id: 'STU-103', email: 'stu-103', name: 'Student 03 (Batch A)', rollId: 'STU-103', password: 'Oxy@103', domain: PORTAL_DOMAIN, active: true },
  { id: 'STU-104', email: 'stu-104', name: 'Student 04 (Batch A)', rollId: 'STU-104', password: 'Oxy@104', domain: PORTAL_DOMAIN, active: true },
  { id: 'STU-105', email: 'stu-105', name: 'Student 05 (Batch A)', rollId: 'STU-105', password: 'Oxy@105', domain: PORTAL_DOMAIN, active: true },
  { id: 'STU-106', email: 'stu-106', name: 'Student 06 (Batch B)', rollId: 'STU-106', password: 'Oxy@106', domain: PORTAL_DOMAIN, active: true },
  { id: 'STU-107', email: 'stu-107', name: 'Student 07 (Batch B)', rollId: 'STU-107', password: 'Oxy@107', domain: PORTAL_DOMAIN, active: true },
  { id: 'STU-108', email: 'stu-108', name: 'Student 08 (Batch B)', rollId: 'STU-108', password: 'Oxy@108', domain: PORTAL_DOMAIN, active: true },
  { id: 'STU-109', email: 'stu-109', name: 'Student 09 (Batch B)', rollId: 'STU-109', password: 'Oxy@109', domain: PORTAL_DOMAIN, active: true },
  { id: 'STU-110', email: 'stu-110', name: 'Student 10 (Batch B)', rollId: 'STU-110', password: 'Oxy@110', domain: PORTAL_DOMAIN, active: true }
];

const CODING_PROBLEMS = [
  {
    id: 'code-1',
    title: 'Sum of Even Numbers',
    difficulty: 'Easy',
    description: 'Read an integer N followed by N space-separated integers from standard input. Print the sum of all even numbers.',
    sampleInput: '5\n1 2 3 4 6',
    sampleOutput: '12',
    testCases: [
      { input: '5\n1 2 3 4 6', expected: '12', hidden: false },
      { input: '4\n1 3 5 7', expected: '0', hidden: false },
      { input: '6\n10 -2 5 8 11 4', expected: '20', hidden: true }
    ],
    starter: {
      python: 'n = int(input())\nnums = list(map(int, input().split()))\n# Print sum of all even numbers\nprint(sum(x for x in nums if x % 2 == 0))\n',
      cpp: '#include <iostream>\nusing namespace std;\nint main() {\n    int n, x, sum = 0;\n    cin >> n;\n    for (int i = 0; i < n; i++) {\n        cin >> x;\n        if (x % 2 == 0) sum += x;\n    }\n    cout << sum << endl;\n    return 0;\n}\n',
      java: 'import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int sum = 0;\n        for (int i = 0; i < n; i++) {\n            int x = sc.nextInt();\n            if (x % 2 == 0) sum += x;\n        }\n        System.out.println(sum);\n    }\n}\n'
    }
  },
  {
    id: 'code-2',
    title: 'Palindrome String Check',
    difficulty: 'Easy',
    description: 'Read a single word S from standard input. Print YES if S is a palindrome (case-insensitive), otherwise print NO.',
    sampleInput: 'Level',
    sampleOutput: 'YES',
    testCases: [
      { input: 'Level', expected: 'YES', hidden: false },
      { input: 'Oxygen', expected: 'NO', hidden: false },
      { input: 'RaceCar', expected: 'YES', hidden: true }
    ],
    starter: {
      python: 's = input().strip().lower()\nprint("YES" if s == s[::-1] else "NO")\n',
      cpp: '#include <iostream>\n#include <algorithm>\n#include <cctype>\nusing namespace std;\nint main() {\n    string s;\n    cin >> s;\n    for (char &c : s) c = tolower(c);\n    string r = s;\n    reverse(r.begin(), r.end());\n    cout << (s == r ? "YES" : "NO") << endl;\n    return 0;\n}\n',
      java: 'import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next().toLowerCase();\n        String r = new StringBuilder(s).reverse().toString();\n        System.out.println(s.equals(r) ? "YES" : "NO");\n    }\n}\n'
    }
  }
];

function ensureDb() {
  if (!fs.existsSync(DB_PATH)) {
    const adminEmail = (process.env.ADMIN_EMAIL || 'satyamofficaljhaji@gmail.com').toLowerCase();
    const adminPass = process.env.ADMIN_PASSWORD || 'Admin@2026';
    const initial = {
      admins: [
        {
          email: adminEmail,
          name: process.env.ADMIN_NAME || 'Satyam Kumar Jha',
          passwordHash: bcrypt.hashSync(adminPass, 10),
          role: 'Super Admin',
          domain: PORTAL_DOMAIN,
          isPrimary: true,
          createdAt: new Date().toISOString()
        }
      ],
      students: DEFAULT_STUDENTS,
      audits: [],
      customQuestions: { cpp: [], java: [], python: [] },
      policy: { pin: '2026', maxStrikes: 3, requireCamera: true, scheduleStart: '', scheduleEnd: '' }
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
  }
}

function readDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

// =========================================================================
// 2. AUTH MIDDLEWARE
// =========================================================================
function requireAuth(role) {
  return (req, res, next) => {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : (req.query.token || null);
    if (!token) return res.status(401).json({ error: 'Authentication required' });
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      if (role && payload.role !== role) return res.status(403).json({ error: 'Forbidden' });
      req.user = payload;
      next();
    } catch (e) {
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }
  };
}

// =========================================================================
// 3. REAL-WORLD MULTI-LANGUAGE CODE EXECUTION ENGINE (PYTHON / C++ / JAVA)
// =========================================================================
function runProcess(cmd, args, stdinText, cwd, timeoutMs = 3500) {
  return new Promise((resolve) => {
    const start = Date.now();
    const child = execFile(cmd, args, { cwd, timeout: timeoutMs, maxBuffer: 256 * 1024 }, (err, stdout, stderr) => {
      const ms = Date.now() - start;
      if (err) {
        return resolve({
          ok: false,
          stdout: (stdout || '').trim(),
          stderr: err.killed ? 'Time Limit Exceeded (3.5s)' : ((stderr || err.message || 'Runtime Error').trim()),
          ms
        });
      }
      resolve({ ok: true, stdout: (stdout || '').trim(), stderr: (stderr || '').trim(), ms });
    });
    if (stdinText !== undefined && child.stdin) {
      child.stdin.write(String(stdinText));
      child.stdin.end();
    }
  });
}

async function evaluateCode(language, sourceCode, testCases) {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'oxycode_'));
  try {
    let runCmd = null;
    let runArgs = [];

    if (language === 'python') {
      const f = path.join(workDir, 'main.py');
      fs.writeFileSync(f, sourceCode);
      runCmd = 'python3';
      runArgs = [f];
    } else if (language === 'cpp') {
      const src = path.join(workDir, 'main.cpp');
      const bin = path.join(workDir, 'main_bin');
      fs.writeFileSync(src, sourceCode);
      const comp = await runProcess('g++', ['-O2', '-std=c++17', src, '-o', bin], '', workDir, 8000);
      if (!comp.ok) {
        return { compiled: false, compileError: comp.stderr, results: [] };
      }
      runCmd = bin;
      runArgs = [];
    } else if (language === 'java') {
      const src = path.join(workDir, 'Main.java');
      fs.writeFileSync(src, sourceCode);
      const comp = await runProcess('javac', [src], '', workDir, 10000);
      if (!comp.ok) {
        return { compiled: false, compileError: comp.stderr, results: [] };
      }
      runCmd = 'java';
      runArgs = ['-Xmx128m', '-cp', workDir, 'Main'];
    } else {
      return { compiled: false, compileError: 'Unsupported language', results: [] };
    }

    const results = [];
    for (const tc of testCases) {
      const out = await runProcess(runCmd, runArgs, tc.input, workDir, 3500);
      const passed = out.ok && out.stdout.trim() === String(tc.expected).trim();
      results.push({
        hidden: Boolean(tc.hidden),
        input: tc.hidden ? '(Hidden)' : tc.input,
        expected: tc.hidden ? '(Hidden)' : tc.expected,
        actual: tc.hidden ? (passed ? 'Matched' : 'Wrong Answer') : (out.ok ? out.stdout : out.stderr),
        passed,
        ms: out.ms
      });
    }
    return { compiled: true, compileError: null, results };
  } finally {
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch (e) {}
  }
}

// =========================================================================
// 4. API ROUTES
// =========================================================================
app.get('/api/health', (req, res) => {
  res.json({ ok: true, mode: 'enterprise', domain: PORTAL_DOMAIN });
});

app.post('/api/auth/login', (req, res) => {
  const { role, email, password, domain } = req.body || {};
  const idInput = String(email || '').trim().toLowerCase();
  const passInput = String(password || '');
  const db = readDb();

  if (role === 'admin') {
    const admin = db.admins.find((a) => a.email.toLowerCase() === idInput);
    if (!admin || !bcrypt.compareSync(passInput, admin.passwordHash)) {
      return res.status(401).json({ error: 'Invalid Admin Email or Password.' });
    }
    const user = { role: 'admin', email: admin.email, name: admin.name, rollId: admin.role || 'Admin', domain: domain || admin.domain };
    const token = jwt.sign(user, JWT_SECRET, { expiresIn: '12h' });
    return res.json({ ok: true, token, user });
  }

  const stu = db.students.find((s) => s.id.toLowerCase() === idInput || s.rollId.toLowerCase() === idInput);
  if (!stu || stu.password !== passInput) {
    return res.status(401).json({ error: 'Invalid Student User ID or Password.' });
  }
  if (stu.active === false) {
    return res.status(403).json({ error: 'This Student ID has been locked by the Admin.' });
  }
  const user = { role: 'student', email: stu.id, name: stu.name, rollId: stu.rollId, domain: domain || stu.domain };
  const token = jwt.sign(user, JWT_SECRET, { expiresIn: '12h' });
  res.json({ ok: true, token, user });
});

// Student Bootstrap (history + policy + custom questions + coding problems)
app.get('/api/student/bootstrap', requireAuth('student'), (req, res) => {
  const db = readDb();
  const history = db.audits
    .filter((a) => a.rollId === req.user.rollId)
    .map(({ recordingFilename, violationSnapshot, ...safeForStudent }) => safeForStudent);
  res.json({
    history,
    policy: db.policy,
    customQuestions: db.customQuestions,
    codingProblems: CODING_PROBLEMS.map(({ testCases, ...p }) => ({
      ...p,
      visibleTests: testCases.filter((t) => !t.hidden)
    }))
  });
});

// Real Live Code Execution Endpoint (Python / C++ / Java)
app.post('/api/code/run', requireAuth('student'), async (req, res) => {
  const { problemId, language, code } = req.body || {};
  const problem = CODING_PROBLEMS.find((p) => p.id === problemId) || CODING_PROBLEMS[0];
  if (!code || !String(code).trim()) {
    return res.status(400).json({ error: 'Code cannot be empty.' });
  }
  const evalResult = await evaluateCode(language, String(code), problem.testCases);
  const passedCount = evalResult.results.filter((r) => r.passed).length;
  res.json({
    ok: true,
    problemId: problem.id,
    language,
    compiled: evalResult.compiled,
    compileError: evalResult.compileError,
    passedCount,
    totalTests: problem.testCases.length,
    results: evalResult.results
  });
});

// Submit Proctored Exam Report (syncs immediately to Admin Portal across devices!)
app.post('/api/exams/submit', requireAuth('student'), (req, res) => {
  const record = req.body;
  if (!record || !record.id) return res.status(400).json({ error: 'Invalid exam submission.' });
  const db = readDb();
  record.rollId = req.user.rollId;
  record.candidateEmail = req.user.email;
  record.receivedAtServer = new Date().toISOString();
  db.audits.unshift(record);
  writeDb(db);
  res.json({ ok: true, id: record.id });
});

// Upload Real Proctoring Video (.webm) from Student Device -> Stored exclusively for Admin!
app.post('/api/exams/:id/recording', requireAuth('student'), uploadVideo.single('video'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No video file uploaded.' });
  const db = readDb();
  const audit = db.audits.find((a) => a.id === req.params.id);
  if (audit) {
    audit.hasRecording = true;
    audit.recordingFilename = req.file.filename;
    audit.recordingSizeKb = Math.max(1, Math.round(req.file.size / 1024));
    writeDb(db);
  }
  res.json({ ok: true, filename: req.file.filename, sizeKb: Math.max(1, Math.round(req.file.size / 1024)) });
});

// Admin Dashboard (all students' real reports, recordings, snapshots, accounts)
app.get('/api/admin/dashboard', requireAuth('admin'), (req, res) => {
  const db = readDb();
  res.json({
    admins: db.admins.map(({ passwordHash, ...a }) => a),
    students: db.students,
    audits: db.audits,
    policy: db.policy,
    customQuestions: db.customQuestions
  });
});

// Admin-ONLY Video Streaming / Download Route (Students get 403 Forbidden!)
app.get('/api/admin/recording/:filename', requireAuth('admin'), (req, res) => {
  const safeName = path.basename(req.params.filename);
  const fullPath = path.join(UPLOAD_DIR, safeName);
  if (!fs.existsSync(fullPath)) return res.status(404).json({ error: 'Recording file not found on server.' });
  res.sendFile(fullPath);
});

app.post('/api/admin/students', requireAuth('admin'), (req, res) => {
  const { name, id, password } = req.body || {};
  const cleanId = String(id || '').trim().toUpperCase();
  if (!name || !cleanId || !password || String(password).length < 4) {
    return res.status(400).json({ error: 'Name, Student ID, and 4+ char password required.' });
  }
  const db = readDb();
  if (db.students.some((s) => s.id.toUpperCase() === cleanId)) {
    return res.status(409).json({ error: 'Student ID already exists.' });
  }
  db.students.push({ id: cleanId, name: String(name).trim(), rollId: cleanId, password: String(password).trim(), domain: req.user.domain || PORTAL_DOMAIN, active: true });
  writeDb(db);
  res.json({ ok: true });
});

app.patch('/api/admin/students/:id/toggle', requireAuth('admin'), (req, res) => {
  const db = readDb();
  const stu = db.students.find((s) => s.id.toUpperCase() === String(req.params.id).toUpperCase());
  if (!stu) return res.status(404).json({ error: 'Student not found.' });
  stu.active = stu.active === false ? true : false;
  writeDb(db);
  res.json({ ok: true, active: stu.active });
});

app.post('/api/admin/admins', requireAuth('admin'), (req, res) => {
  const { name, email, password, role } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!name || !cleanEmail || !password || String(password).length < 4) {
    return res.status(400).json({ error: 'Valid name, email, and 4+ char password required.' });
  }
  const db = readDb();
  if (db.admins.some((a) => a.email.toLowerCase() === cleanEmail)) {
    return res.status(409).json({ error: 'Admin email already exists.' });
  }
  db.admins.push({
    email: cleanEmail,
    name: String(name).trim(),
    passwordHash: bcrypt.hashSync(String(password), 10),
    role: role || 'Exam Proctor',
    domain: req.user.domain || PORTAL_DOMAIN,
    isPrimary: false,
    createdAt: new Date().toISOString()
  });
  writeDb(db);
  res.json({ ok: true });
});

app.delete('/api/admin/admins/:email', requireAuth('admin'), (req, res) => {
  const target = String(req.params.email || '').toLowerCase();
  const db = readDb();
  const found = db.admins.find((a) => a.email.toLowerCase() === target);
  if (found && found.isPrimary) return res.status(400).json({ error: 'Cannot remove primary Super Admin.' });
  db.admins = db.admins.filter((a) => a.email.toLowerCase() !== target);
  writeDb(db);
  res.json({ ok: true });
});

app.put('/api/admin/policy', requireAuth('admin'), (req, res) => {
  const db = readDb();
  db.policy = { ...db.policy, ...(req.body || {}) };
  writeDb(db);
  res.json({ ok: true, policy: db.policy });
});

app.post('/api/admin/questions', requireAuth('admin'), (req, res) => {
  const { track, questionObj } = req.body || {};
  const db = readDb();
  if (!db.customQuestions[track]) return res.status(400).json({ error: 'Invalid track.' });
  db.customQuestions[track].unshift({ id: `custom_${Date.now()}`, ...questionObj });
  writeDb(db);
  res.json({ ok: true });
});

// Bulk Question Import (CSV / JSON array)
app.post('/api/admin/questions/bulk', requireAuth('admin'), (req, res) => {
  const { items } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Provide a non-empty list of questions.' });
  }
  const db = readDb();
  let added = 0;
  items.forEach((it, idx) => {
    const t = String(it.track || 'cpp').toLowerCase();
    if (!db.customQuestions[t]) return;
    if (!it.question || !Array.isArray(it.options) || it.options.length < 4) return;
    db.customQuestions[t].unshift({
      id: `bulk_${Date.now()}_${idx}`,
      topic: String(it.topic || 'General').trim(),
      difficulty: ['Easy', 'Medium', 'Hard'].includes(it.difficulty) ? it.difficulty : 'Medium',
      question: String(it.question).trim(),
      code: it.code ? String(it.code) : null,
      options: it.options.slice(0, 4).map((o) => String(o).trim()),
      correct: Math.min(3, Math.max(0, parseInt(it.correct, 10) || 0)),
      explanation: String(it.explanation || 'Verified by Admin.').trim()
    });
    added += 1;
  });
  writeDb(db);
  res.json({ ok: true, added });
});

// Batch Leaderboard (top score per student across all attempts)
app.get('/api/leaderboard', requireAuth(), (req, res) => {
  const db = readDb();
  const bestByStudent = {};
  db.audits.forEach((a) => {
    const key = a.rollId || a.candidateName;
    if (!bestByStudent[key] || a.percentage > bestByStudent[key].percentage ||
        (a.percentage === bestByStudent[key].percentage && a.timeTakenSec < bestByStudent[key].timeTakenSec)) {
      bestByStudent[key] = {
        name: a.candidateName,
        rollId: a.rollId || 'ID',
        trackId: a.trackId,
        percentage: a.percentage,
        timeTakenSec: a.timeTakenSec,
        violations: a.violations || 0,
        timestamp: a.timestamp
      };
    }
  });
  const ranked = Object.values(bestByStudent)
    .sort((a, b) => (b.percentage - a.percentage) || (a.timeTakenSec - b.timeTakenSec))
    .slice(0, 10);
  res.json({ ok: true, leaderboard: ranked });
});

app.listen(PORT, () => {
  ensureDb();
  console.log(`OxygenExam Enterprise running on port ${PORT} (Domain: ${PORTAL_DOMAIN})`);
});
