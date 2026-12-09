const crypto = require('crypto');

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
  '1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year',
  'Postgraduate (PG)', 'Research / Other'
];

const PASS_THEMES = {
  royal: { name: 'Royal NCB Crest', bg: '#1e1b4b', accent: '#f59e0b' },
  gold: { name: 'Cinema Gold', bg: '#1c1917', accent: '#fbbf24' },
  emerald: { name: 'Healthy Choices Emerald', bg: '#064e3b', accent: '#34d399' },
  violet: { name: 'Mind & Manas Violet', bg: '#2e1065', accent: '#c084fc' }
};

function isValidEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val || '').trim());
}

function isValidPhone(val) {
  const digits = String(val || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function validateRegistration(data) {
  const errors = [];
  if (!data.collegeName || String(data.collegeName).trim().length < 2) errors.push('Name of College / Institution is required.');
  if (!data.district || !DISTRICTS.includes(String(data.district).trim())) errors.push('Please select a valid District.');
  if (!data.department || String(data.department).trim().length < 2) errors.push('Department is required.');
  if (!data.institutionAddress || String(data.institutionAddress).trim().length < 5) errors.push('Institution Address is required.');
  if (!data.leaderName || String(data.leaderName).trim().length < 2) errors.push('Team Leader Name is required.');
  if (!isValidPhone(data.leaderMobile)) errors.push('A valid Team Leader Mobile Number (10+ digits) is required.');
  if (!isValidEmail(data.leaderEmail)) errors.push('A valid Team Leader Email Address is required.');
  if (!data.yearOfStudy || !YEARS_OF_STUDY.includes(String(data.yearOfStudy).trim())) errors.push('Please select a valid Year of Study.');

  const teamSize = Number(data.teamSize);
  if (!Number.isInteger(teamSize) || teamSize < 1 || teamSize > 5) {
    errors.push('Number of Students in the Team must be between 1 and 5.');
  } else {
    for (let i = 2; i <= teamSize; i++) {
      if (String(data[`member${i}`] || '').trim().length < 2) {
        errors.push(`Team Member ${i} – Name is required for a team of ${teamSize} students.`);
      }
    }
  }

  if (!data.facultyName || String(data.facultyName).trim().length < 2) errors.push('Faculty Coordinator Name is required.');
  if (!data.facultyDesignation || String(data.facultyDesignation).trim().length < 2) errors.push('Faculty Coordinator Designation is required.');
  if (!isValidPhone(data.facultyContact)) errors.push('A valid Faculty Coordinator Contact Number (10+ digits) is required.');
  if (!isValidEmail(data.facultyEmail)) errors.push('A valid Faculty Coordinator Email Address is required.');
  if (data.readGuidelines !== 'Yes') errors.push('Please confirm "Yes" to having read and understood the competition guidelines.');
  if (data.confirmAccurate !== 'Yes') errors.push('Please confirm "Yes" that the information provided is accurate.');
  return errors;
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPassEmailHtml(record) {
  const theme = PASS_THEMES[record.passTheme] || PASS_THEMES.royal;
  const members = [record.member2, record.member3, record.member4, record.member5].filter(Boolean);
  const rosterHtml = [record.leaderName + ' (Team Leader)', ...members]
    .map(m => `<li style="margin:4px 0;">${escapeHtml(m)}</li>`)
    .join('');

  return `
    <div style="font-family:Arial,sans-serif;background:#f8fafc;padding:24px;color:#0f172a;">
      <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
        <div style="background:${theme.bg};color:#fff;padding:22px;border-bottom:4px solid ${theme.accent};">
          <div style="font-size:11px;letter-spacing:1.4px;color:${theme.accent};font-weight:700;">AN INITIATIVE OF THE NARCOTICS CONTROL BUREAU (NCB)</div>
          <h2 style="margin:6px 0 2px;">Mind &amp; Manas Short Film Competition 2026</h2>
          <div style="font-size:13px;color:#cbd5e1;">Official Team Registration Pass &middot; ${escapeHtml(theme.name)}</div>
        </div>
        <div style="padding:22px;">
          <p>Thank you for registering for the <strong>Mind &amp; Manas Short Film Competition 2026</strong>.</p>
          <p style="color:#475569;">Your team registration has been received successfully. Further instructions regarding the competition and short film submission will be communicated to the registered team leader.</p>
          <p style="font-weight:600;color:#4c1d95;">Stay connected with Mind &amp; Manas for updates.</p>
          <div style="background:${theme.bg};color:#fff;border-radius:12px;padding:18px;border:1px solid ${theme.accent};">
            <div style="font-size:11px;color:${theme.accent};font-weight:700;">REGISTRATION ID</div>
            <div style="font-family:monospace;font-size:20px;font-weight:700;margin-bottom:10px;">${escapeHtml(record.id)}</div>
            <div><strong>${escapeHtml(record.collegeName)}</strong> (${escapeHtml(record.department)} &middot; ${escapeHtml(record.district)})</div>
            <div style="margin-top:8px;font-size:13px;">Faculty Coordinator: ${escapeHtml(record.facultyName)} (${escapeHtml(record.facultyDesignation)})</div>
            <ul style="margin:8px 0 0;padding-left:18px;font-size:13px;">${rosterHtml}</ul>
          </div>
        </div>
      </div>
    </div>`;
}

async function sendViaResend(record) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !record.leaderEmail) return false;
  const from = process.env.MAIL_FROM || 'Mind & Manas 2026 <onboarding@resend.dev>';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from,
      to: [record.leaderEmail],
      subject: `Official Team Pass (${record.id}) – Mind & Manas Short Film Competition 2026`,
      html: buildPassEmailHtml(record)
    })
  });
  return res.ok;
}

module.exports = async (req, res) => {
  const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;

  if (req.method === 'GET') {
    const q = (req.query?.q || '').trim();
    if (!scriptUrl) {
      return res.status(200).json({ registrations: [], configured: false });
    }
    try {
      const target = q ? `${scriptUrl}?q=${encodeURIComponent(q)}` : scriptUrl;
      const upstream = await fetch(target);
      const data = await upstream.json();
      if (q && !data.registration) {
        return res.status(404).json({ error: 'No registration found for that ID, Email, or Mobile Number.' });
      }
      return res.status(200).json(data);
    } catch (err) {
      return res.status(502).json({ error: 'Failed to reach Google Sheets backend: ' + err.message });
    }
  }

  if (req.method === 'POST') {
    const data = req.body || {};
    const errors = validateRegistration(data);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0], errors });
    }

    const teamSize = Number(data.teamSize);
    const passTheme = PASS_THEMES[data.passTheme] ? data.passTheme : 'royal';
    const record = {
      id: `MM-2026-${crypto.randomInt(1000, 9999)}`,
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

    let sheetSynced = false;
    let emailSent = false;

    if (scriptUrl) {
      try {
        const upstream = await fetch(scriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record)
        });
        const result = await upstream.json();
        sheetSynced = Boolean(result.ok);
        emailSent = Boolean(result.emailSent);
      } catch {
        // Surface warning cleanly in response metadata
      }
    }

    if (!emailSent) {
      try {
        emailSent = await sendViaResend(record);
      } catch {
        emailSent = false;
      }
    }

    return res.status(201).json({
      registration: record,
      sheetSynced,
      emailSent
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
