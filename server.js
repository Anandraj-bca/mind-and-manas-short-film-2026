const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const REGISTRATIONS_FILE = path.join(DATA_DIR, 'registrations.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

const DISTRICTS = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore',
  'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram',
  'Kanyakumari', 'Karaikal', 'Karur', 'Krishnagiri', 'Madurai',
  'Mayiladuthurai', 'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur',
  'Puducherry', 'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem',
  'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni', 'Thiruvallur',
  'Thiruvarur', 'Thoothukkudi', 'Tiruchirappalli', 'Tirunelveli', 'Tirupathur',
  'Tiruppur', 'Tiruvannamalai', 'Vellore', 'Viluppuram', 'Virudhunagar',
  'Other District / State'
];

const YEARS_OF_STUDY = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  'Postgraduate (PG)',
  'Research / Other'
];

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(REGISTRATIONS_FILE)) {
    fs.writeFileSync(REGISTRATIONS_FILE, JSON.stringify([], null, 2), 'utf8');
  }
}

function readRegistrations() {
  ensureStorage();
  try {
    const raw = fs.readFileSync(REGISTRATIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRegistrations(list) {
  ensureStorage();
  fs.writeFileSync(REGISTRATIONS_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function isValidEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val || '').trim());
}

function isValidPhone(val) {
  const digits = String(val || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function validateRegistration(data) {
  const errors = [];

  if (!data.collegeName || String(data.collegeName).trim().length < 2) {
    errors.push('Name of College / Institution is required.');
  }
  if (!data.district || !DISTRICTS.includes(String(data.district).trim())) {
    errors.push('Please select a valid District.');
  }
  if (!data.department || String(data.department).trim().length < 2) {
    errors.push('Department is required.');
  }
  if (!data.institutionAddress || String(data.institutionAddress).trim().length < 5) {
    errors.push('Institution Address is required.');
  }

  if (!data.leaderName || String(data.leaderName).trim().length < 2) {
    errors.push('Team Leader Name is required.');
  }
  if (!isValidPhone(data.leaderMobile)) {
    errors.push('A valid Team Leader Mobile Number (10+ digits) is required.');
  }
  if (!isValidEmail(data.leaderEmail)) {
    errors.push('A valid Team Leader Email Address is required.');
  }
  if (!data.yearOfStudy || !YEARS_OF_STUDY.includes(String(data.yearOfStudy).trim())) {
    errors.push('Please select a valid Year of Study.');
  }

  const teamSize = Number(data.teamSize);
  if (!Number.isInteger(teamSize) || teamSize < 1 || teamSize > 5) {
    errors.push('Number of Students in the Team must be between 1 and 5.');
  } else {
    for (let i = 2; i <= teamSize; i++) {
      const memberName = String(data[`member${i}`] || '').trim();
      if (memberName.length < 2) {
        errors.push(`Team Member ${i} – Name is required for a team of ${teamSize} students.`);
      }
    }
  }

  if (!data.facultyName || String(data.facultyName).trim().length < 2) {
    errors.push('Faculty Coordinator Name is required.');
  }
  if (!data.facultyDesignation || String(data.facultyDesignation).trim().length < 2) {
    errors.push('Faculty Coordinator Designation is required.');
  }
  if (!isValidPhone(data.facultyContact)) {
    errors.push('A valid Faculty Coordinator Contact Number (10+ digits) is required.');
  }
  if (!isValidEmail(data.facultyEmail)) {
    errors.push('A valid Faculty Coordinator Email Address is required.');
  }

  if (data.readGuidelines !== 'Yes') {
    errors.push('Please confirm "Yes" to having read and understood the competition guidelines.');
  }
  if (data.confirmAccurate !== 'Yes') {
    errors.push('Please confirm "Yes" that the information provided is accurate.');
  }

  return errors;
}

function generateId() {
  const digits = crypto.randomInt(1000, 9999);
  return `MM-2026-${digits}`;
}

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function handleApi(req, res, pathname, query) {
  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === 'GET' && pathname === '/api/meta') {
    return sendJson(res, 200, {
      districts: DISTRICTS,
      yearsOfStudy: YEARS_OF_STUDY
    });
  }

  if (req.method === 'GET' && pathname === '/api/stats') {
    const registrations = readRegistrations();
    const byDistrict = {};
    let totalStudents = 0;
    for (const item of registrations) {
      byDistrict[item.district] = (byDistrict[item.district] || 0) + 1;
      totalStudents += Number(item.teamSize) || 1;
    }
    return sendJson(res, 200, {
      totalTeams: registrations.length,
      totalStudents,
      districtsRepresented: Object.keys(byDistrict).length,
      byDistrict
    });
  }

  if (req.method === 'GET' && pathname === '/api/registrations.csv') {
    const registrations = readRegistrations();
    const headers = [
      'Registration ID', 'Registered At', 'College / Institution', 'District', 'Department',
      'Institution Address', 'Team Leader', 'Leader Mobile', 'Leader Email', 'Year of Study',
      'Team Size', 'Member 2', 'Member 3', 'Member 4', 'Member 5',
      'Faculty Coordinator', 'Designation', 'Faculty Contact', 'Faculty Email', 'Status'
    ];
    const rows = registrations.map(r => [
      r.id, r.submittedAt, r.collegeName, r.district, r.department,
      r.institutionAddress, r.leaderName, r.leaderMobile, r.leaderEmail, r.yearOfStudy,
      r.teamSize, r.member2, r.member3, r.member4, r.member5,
      r.facultyName, r.facultyDesignation, r.facultyContact, r.facultyEmail, r.status
    ]);
    const csv = [headers, ...rows].map(row => row.map(csvEscape).join(',')).join('\n');
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="mind-manas-2026-registrations.csv"'
    });
    return res.end(csv);
  }

  if (req.method === 'GET' && pathname === '/api/registrations') {
    const q = (query.get('q') || '').trim().toLowerCase();
    const registrations = readRegistrations();
    if (!q) {
      return sendJson(res, 200, {
        registrations: registrations.slice(0, 20).map(r => ({
          id: r.id,
          collegeName: r.collegeName,
          district: r.district,
          department: r.department,
          leaderName: r.leaderName,
          teamSize: r.teamSize,
          status: r.status,
          submittedAt: r.submittedAt
        }))
      });
    }
    const match = registrations.find(
      r =>
        r.id.toLowerCase() === q ||
        (r.leaderEmail && r.leaderEmail.toLowerCase() === q) ||
        (r.leaderMobile && r.leaderMobile.replace(/\D/g, '') === q.replace(/\D/g, '') && q.replace(/\D/g, '').length >= 10)
    );
    if (!match) {
      return sendJson(res, 404, { error: 'No registration found for that Registration ID, Email, or Mobile Number.' });
    }
    return sendJson(res, 200, { registration: match });
  }

  if (req.method === 'POST' && pathname === '/api/registrations') {
    return parseBody(req)
      .then(async data => {
        const errors = validateRegistration(data);
        if (errors.length > 0) {
          return sendJson(res, 400, { error: errors[0], errors });
        }

        const registrations = readRegistrations();
        let id = generateId();
        while (registrations.some(r => r.id === id)) {
          id = generateId();
        }

        const teamSize = Number(data.teamSize);
        const passTheme = ['royal', 'gold', 'emerald', 'violet'].includes(data.passTheme) ? data.passTheme : 'royal';
        const record = {
          id,
          passTheme,
          collegeName: String(data.collegeName).trim(),
          district: String(data.district).trim(),
          department: String(data.department).trim(),
          institutionAddress: String(data.institutionAddress).trim(),
          leaderName: String(data.leaderName).trim(),
          leaderMobile: String(data.leaderMobile).trim(),
          leaderEmail: String(data.leaderEmail).trim(),
          yearOfStudy: String(data.yearOfStudy).trim(),
          teamSize,
          member2: teamSize >= 2 ? String(data.member2 || '').trim() : '',
          member3: teamSize >= 3 ? String(data.member3 || '').trim() : '',
          member4: teamSize >= 4 ? String(data.member4 || '').trim() : '',
          member5: teamSize >= 5 ? String(data.member5 || '').trim() : '',
          facultyName: String(data.facultyName).trim(),
          facultyDesignation: String(data.facultyDesignation).trim(),
          facultyContact: String(data.facultyContact).trim(),
          facultyEmail: String(data.facultyEmail).trim(),
          readGuidelines: 'Yes',
          confirmAccurate: 'Yes',
          status: 'Registered · Awaiting Submission Instructions',
          submittedAt: new Date().toISOString()
        };

        registrations.unshift(record);
        writeRegistrations(registrations);

        let sheetSynced = false;
        let emailSent = false;
        const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;
        if (scriptUrl) {
          try {
            const upstream = await fetch(scriptUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(record)
            });
            const resData = await upstream.json();
            sheetSynced = Boolean(resData.ok);
            emailSent = Boolean(resData.emailSent);
          } catch {
            // Local JSON copy already saved
          }
        }
        return sendJson(res, 201, { registration: record, sheetSynced, emailSent });
      })
      .catch(err => sendJson(res, 400, { error: err.message }));
  }

  return sendJson(res, 404, { error: 'API route not found' });
}

function serveStatic(res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.normalize(path.join(PUBLIC_DIR, safePath));
  if (!resolved.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(resolved, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (urlObj.pathname.startsWith('/api/')) {
    return handleApi(req, res, urlObj.pathname, urlObj.searchParams);
  }
  return serveStatic(res, urlObj.pathname);
});

ensureStorage();
server.listen(PORT, () => {
  console.log(`Mind & Manas Short Film Competition 2026 server running at http://localhost:${PORT}`);
});
