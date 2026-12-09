/**
 * Mind & Manas Short Film Competition 2026 – Google Sheets + Email Pass Handler
 *
 * SETUP:
 * 1. Open your Google Sheet -> Extensions -> Apps Script.
 * 2. Paste this entire file into Code.gs and save.
 * 3. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL and set it as GOOGLE_APPS_SCRIPT_URL in Vercel Environment Variables.
 */

const SHEET_NAME = 'Registrations';

const HEADERS = [
  'Registration ID',
  'Submitted At',
  'Pass Theme',
  'Name of College / Institution',
  'District',
  'Department',
  'Institution Address',
  'Team Leader Name',
  'Mobile Number',
  'Email Address',
  'Year of Study',
  'Number of Students in Team',
  'Team Member 2',
  'Team Member 3',
  'Team Member 4',
  'Team Member 5',
  'Faculty Coordinator Name',
  'Designation',
  'Faculty Contact Number',
  'Faculty Email Address',
  'Guidelines Read',
  'Accuracy Confirmed',
  'Status'
];

const THEME_PALETTES = {
  royal: { name: 'Royal NCB Crest', bg: '#1e1b4b', accent: '#f59e0b', badge: '#4c1d95' },
  gold: { name: 'Cinema Gold', bg: '#1c1917', accent: '#fbbf24', badge: '#78350f' },
  emerald: { name: 'Healthy Choices Emerald', bg: '#064e3b', accent: '#34d399', badge: '#065f46' },
  violet: { name: 'Mind & Manas Violet', bg: '#2e1065', accent: '#c084fc', badge: '#581c87' }
};

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#4c1d95').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function buildPassEmailHtml(data) {
  const theme = THEME_PALETTES[data.passTheme] || THEME_PALETTES.royal;
  const members = [data.member2, data.member3, data.member4, data.member5].filter(Boolean);
  const rosterHtml = [data.leaderName + ' (Team Leader)', ...members]
    .map(m => `<li style="margin:4px 0;">${escapeHtml(m)}</li>`)
    .join('');

  const qrData = encodeURIComponent(`MIND-MANAS-2026|${data.id}|${data.collegeName}|${data.leaderName}`);
  const qrUrl = `https://quickchart.io/qr?size=160&text=${qrData}`;

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#f8fafc;padding:28px 16px;color:#0f172a;">
    <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 8px 24px rgba(15,23,42,0.08);">
      <div style="background:${theme.bg};color:#ffffff;padding:24px;border-bottom:4px solid ${theme.accent};">
        <div style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:${theme.accent};font-weight:700;">
          An Initiative of the Narcotics Control Bureau (NCB)
        </div>
        <h1 style="margin:8px 0 4px;font-size:22px;line-height:1.25;">Mind &amp; Manas Short Film Competition 2026</h1>
        <div style="font-size:13px;color:#e2e8f0;">Official Team Registration Pass &middot; ${escapeHtml(theme.name)}</div>
      </div>

      <div style="padding:24px;">
        <p style="margin:0 0 12px;font-size:15px;line-height:1.6;">
          Thank you for registering for the <strong>Mind &amp; Manas Short Film Competition 2026</strong>.
        </p>
        <p style="margin:0 0 12px;font-size:14px;color:#475569;line-height:1.6;">
          Your team registration has been received successfully. Further instructions regarding the competition and short film submission will be communicated to the registered team leader.
        </p>
        <p style="margin:0 0 20px;font-size:14px;font-weight:600;color:#4c1d95;">
          Stay connected with Mind &amp; Manas for updates.
        </p>

        <!-- Styled Pass Card -->
        <div style="background:${theme.bg};color:#ffffff;border-radius:14px;padding:20px;border:1px solid ${theme.accent};">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td valign="top" style="padding-right:16px;">
                <div style="font-size:10px;letter-spacing:1.4px;color:${theme.accent};font-weight:700;text-transform:uppercase;">OFFICIAL TEAM PASS</div>
                <div style="font-family:monospace;font-size:20px;font-weight:700;color:#ffffff;margin:4px 0 12px;">${escapeHtml(data.id)}</div>
                <div style="font-size:16px;font-weight:700;margin-bottom:4px;">${escapeHtml(data.collegeName)}</div>
                <div style="font-size:13px;color:#cbd5e1;margin-bottom:14px;">${escapeHtml(data.department)} &middot; ${escapeHtml(data.district)}</div>
                <div style="font-size:12px;color:#e2e8f0;margin-bottom:4px;"><strong>Team Leader:</strong> ${escapeHtml(data.leaderName)} (${escapeHtml(data.yearOfStudy)})</div>
                <div style="font-size:12px;color:#e2e8f0;margin-bottom:4px;"><strong>Faculty Coordinator:</strong> ${escapeHtml(data.facultyName)} (${escapeHtml(data.facultyDesignation)})</div>
                <div style="font-size:12px;color:#e2e8f0;margin-top:10px;"><strong>Team Roster (${escapeHtml(String(data.teamSize))} Students):</strong></div>
                <ul style="margin:4px 0 0;padding-left:18px;font-size:12px;color:#f1f5f9;">${rosterHtml}</ul>
              </td>
              <td width="130" align="center" valign="middle" style="background:#ffffff;border-radius:10px;padding:10px;">
                <img src="${qrUrl}" alt="Pass QR" width="110" height="110" style="display:block;" />
                <div style="font-size:9px;color:#334155;font-weight:700;margin-top:4px;font-family:monospace;">${escapeHtml(data.id)}</div>
              </td>
            </tr>
          </table>
        </div>
      </div>

      <div style="background:#f1f5f9;padding:14px 24px;font-size:11px;color:#64748b;text-align:center;">
        Mind &amp; Manas Short Film Competition 2026 &middot; Promoting Drug Abuse Prevention &amp; Healthy Choices
      </div>
    </div>
  </div>`;
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = getOrCreateSheet();

    sheet.appendRow([
      data.id,
      data.submittedAt,
      data.passTheme || 'royal',
      data.collegeName,
      data.district,
      data.department,
      data.institutionAddress,
      data.leaderName,
      data.leaderMobile,
      data.leaderEmail,
      data.yearOfStudy,
      data.teamSize,
      data.member2 || '',
      data.member3 || '',
      data.member4 || '',
      data.member5 || '',
      data.facultyName,
      data.facultyDesignation,
      data.facultyContact,
      data.facultyEmail,
      data.readGuidelines,
      data.confirmAccurate,
      data.status
    ]);

    let emailSent = false;
    if (data.leaderEmail) {
      MailApp.sendEmail({
        to: data.leaderEmail,
        subject: `Official Team Pass (${data.id}) – Mind & Manas Short Film Competition 2026`,
        htmlBody: buildPassEmailHtml(data)
      });
      emailSent = true;
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true, id: data.id, emailSent }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  const q = ((e && e.parameter && e.parameter.q) || '').trim().toLowerCase();
  const sheet = getOrCreateSheet();
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) {
    return ContentService.createTextOutput(JSON.stringify({ registrations: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const rows = values.slice(1).map(r => ({
    id: String(r[0] || ''),
    submittedAt: String(r[1] || ''),
    passTheme: String(r[2] || 'royal'),
    collegeName: String(r[3] || ''),
    district: String(r[4] || ''),
    department: String(r[5] || ''),
    institutionAddress: String(r[6] || ''),
    leaderName: String(r[7] || ''),
    leaderMobile: String(r[8] || ''),
    leaderEmail: String(r[9] || ''),
    yearOfStudy: String(r[10] || ''),
    teamSize: Number(r[11] || 1),
    member2: String(r[12] || ''),
    member3: String(r[13] || ''),
    member4: String(r[14] || ''),
    member5: String(r[15] || ''),
    facultyName: String(r[16] || ''),
    facultyDesignation: String(r[17] || ''),
    facultyContact: String(r[18] || ''),
    facultyEmail: String(r[19] || ''),
    status: String(r[22] || 'Registered')
  }));

  if (!q) {
    return ContentService.createTextOutput(JSON.stringify({ registrations: rows.reverse().slice(0, 20) }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const match = rows.find(
    r =>
      r.id.toLowerCase() === q ||
      r.leaderEmail.toLowerCase() === q ||
      (r.leaderMobile.replace(/\D/g, '') === q.replace(/\D/g, '') && q.replace(/\D/g, '').length >= 10)
  );

  return ContentService.createTextOutput(JSON.stringify({ registration: match || null }))
    .setMimeType(ContentService.MimeType.JSON);
}
