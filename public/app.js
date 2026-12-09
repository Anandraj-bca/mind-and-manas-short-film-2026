const FALLBACK_DISTRICTS = [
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
const FALLBACK_YEARS = [
'1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year',
'Postgraduate (PG)', 'Research / Other'
];
const PASS_THEMES = {
royal: { name: 'Royal NCB Crest', bg: '#1e1b4b', accent: '#f59e0b' },
gold: { name: 'Cinema Gold', bg: '#1c1917', accent: '#fbbf24' },
emerald: { name: 'Healthy Choices Emerald', bg: '#064e3b', accent: '#34d399' },
violet: { name: 'Mind & Manas Violet', bg: '#2e1065', accent: '#c084fc' }
};
const state = {
step: 1,
showAll: false,
passTheme: 'royal',
isFlipped: false,
motionActive: true,
lastRegistration: null,
districts: FALLBACK_DISTRICTS,
yearsOfStudy: FALLBACK_YEARS
};
const $ = id => document.getElementById(id);
function escapeHtml(str) {
return String(str || '')
.replaceAll('&', '&amp;')
.replaceAll('<', '&lt;')
.replaceAll('>', '&gt;')
.replaceAll('"', '&quot;')
.replaceAll("'", '&#39;');
}
function isValidEmail(val) {
return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val || '').trim());
}
function isValidPhone(val) {
const digits = String(val || '').replace(/\D/g, '');
return digits.length >= 10 && digits.length <= 15;
}
function getRadioValue(name) {
const el = document.querySelector(`input[name="${name}"]:checked`);
return el ? el.value : '';
}
function initCinemaCanvas() {
const canvas = $('cinemaBgCanvas');
const video = $('bgCinemaVideo');
if (!canvas) return;
const ctx = canvas.getContext('2d');
let width = 0;
let height = 0;
let frame = 0;
const motes = Array.from({ length: 42 }, (_, i) => ({
x: Math.random(),
y: Math.random(),
r: 1.5 + (i % 4) * 1.4,
vx: (Math.random() - 0.5) * 0.00035,
vy: -0.00025 - Math.random() * 0.0004,
alpha: 0.2 + Math.random() * 0.5,
gold: i % 3 === 0
}));
function resize() {
width = canvas.width = canvas.parentElement.clientWidth;
height = canvas.height = canvas.parentElement.clientHeight;
}
resize();
window.addEventListener('resize', resize);
if (video) {
video.addEventListener('error', () => {
video.style.display = 'none';
});
}
function draw() {
if (state.motionActive) {
frame += 1;
ctx.clearRect(0, 0, width, height);
const beamX = width * (0.5 + Math.sin(frame * 0.008) * 0.12);
const grad = ctx.createRadialGradient(beamX, 0, 20, width * 0.5, height * 0.65, Math.max(width, height) * 0.9);
grad.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
grad.addColorStop(0.45, 'rgba(107, 33, 168, 0.16)');
grad.addColorStop(1, 'rgba(15, 10, 31, 0)');
ctx.fillStyle = grad;
ctx.fillRect(0, 0, width, height);
const offset = (frame * 0.9) % 44;
ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
for (let x = -44 + offset; x < width + 44; x += 44) {
ctx.fillRect(x, 12, 22, 10);
ctx.fillRect(x, height - 22, 22, 10);
}
for (const m of motes) {
m.x += m.vx;
m.y += m.vy;
if (m.y < -0.05) m.y = 1.05;
if (m.x < -0.05) m.x = 1.05;
if (m.x > 1.05) m.x = -0.05;
ctx.beginPath();
ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
ctx.fillStyle = m.gold ? `rgba(251, 191, 36, ${m.alpha})` : `rgba(192, 132, 252, ${m.alpha})`;
ctx.fill();
}
}
requestAnimationFrame(draw);
}
draw();
$('toggleMotionBtn').addEventListener('click', () => {
state.motionActive = !state.motionActive;
$('motionToggleLabel').textContent = state.motionActive ? 'Cinema Motion: On' : 'Cinema Motion: Paused';
$('toggleMotionBtn').setAttribute('aria-pressed', String(state.motionActive));
if (video) {
if (state.motionActive) video.play().catch(() => {});
else video.pause();
}
});
}
function populateDropdowns() {
const districtSel = $('district');
const currentDistrict = districtSel.value;
districtSel.innerHTML =
'<option value="">Select District</option>' +
state.districts.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
if (currentDistrict) districtSel.value = currentDistrict;
const yearSel = $('yearOfStudy');
const currentYear = yearSel.value;
yearSel.innerHTML =
'<option value="">Select Year of Study</option>' +
state.yearsOfStudy.map(y => `<option value="${escapeHtml(y)}">${escapeHtml(y)}</option>`).join('');
if (currentYear) yearSel.value = currentYear;
}
async function loadMeta() {
try {
const res = await fetch('/api/meta');
if (res.ok) {
const meta = await res.json();
if (Array.isArray(meta.districts) && meta.districts.length) state.districts = meta.districts;
if (Array.isArray(meta.yearsOfStudy) && meta.yearsOfStudy.length) state.yearsOfStudy = meta.yearsOfStudy;
populateDropdowns();
}
} catch {
}
}
function buildFallbackQrSvg(seedText) {
let hash = 2166136261;
for (let i = 0; i < seedText.length; i++) {
hash ^= seedText.charCodeAt(i);
hash = Math.imul(hash, 16777619);
}
const size = 15;
let cells = '';
for (let r = 0; r < size; r++) {
for (let c = 0; c < size; c++) {
const inTopLeft = r < 5 && c < 5;
const inTopRight = r < 5 && c >= size - 5;
const inBottomLeft = r >= size - 5 && c < 5;
let on = false;
if (inTopLeft || inTopRight || inBottomLeft) {
const lr = r >= size - 5 ? r - (size - 5) : r;
const lc = c >= size - 5 ? c - (size - 5) : c;
on = lr === 0 || lr === 4 || lc === 0 || lc === 4 || (lr === 2 && lc === 2);
} else {
hash ^= (r * 31 + c * 17);
hash = Math.imul(hash, 16777619);
on = (hash & 1) === 1;
}
if (on) {
cells += `<rect x="${c}" y="${r}" width="1" height="1" fill="#0f172a"/>`;
}
}
}
return `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">${cells}</svg>`;
}
function updateQrDisplay(regId, college, leader) {
const payload = `MIND-MANAS-2026|${regId}|${college}|${leader}`;
const qrBox = $('liveQrBox');
const fallbackSvg = buildFallbackQrSvg(payload);
qrBox.innerHTML = fallbackSvg;
const img = new Image();
img.alt = `QR for ${regId}`;
img.onload = () => {
qrBox.innerHTML = '';
qrBox.appendChild(img);
};
img.src = `https://quickchart.io/qr?size=160&text=${encodeURIComponent(payload)}`;
}
function syncTeamMemberFields() {
const size = Number($('teamSize').value) || 1;
$('teamSoloNote').hidden = size !== 1;
document.querySelectorAll('.member-field').forEach(wrap => {
const num = Number(wrap.dataset.member);
const input = wrap.querySelector('input');
const active = num <= size;
wrap.hidden = !active;
input.required = active;
});
updateLivePass();
}
function triggerClapAnimation() {
const bar = $('clapperBtn');
if (!bar) return;
bar.classList.add('clapping');
setTimeout(() => bar.classList.remove('clapping'), 220);
}
function computeCompletionPercent() {
const size = Number($('teamSize').value) || 1;
const checks = [
$('collegeName').value.trim().length >= 2,
Boolean($('district').value),
$('department').value.trim().length >= 2,
$('institutionAddress').value.trim().length >= 5,
$('leaderName').value.trim().length >= 2,
isValidPhone($('leaderMobile').value),
isValidEmail($('leaderEmail').value),
Boolean($('yearOfStudy').value),
$('facultyName').value.trim().length >= 2,
$('facultyDesignation').value.trim().length >= 2,
isValidPhone($('facultyContact').value),
isValidEmail($('facultyEmail').value),
getRadioValue('readGuidelines') === 'Yes',
getRadioValue('confirmAccurate') === 'Yes'
];
for (let i = 2; i <= size; i++) {
checks.push($(`member${i}`).value.trim().length >= 2);
}
const done = checks.filter(Boolean).length;
return Math.round((done / checks.length) * 100);
}
function updateLivePass() {
const regId = state.lastRegistration ? state.lastRegistration.id : 'MM-2026-DRAFT';
const college = $('collegeName').value.trim() || 'Your College / Institution';
const dept = $('department').value.trim() || 'Department';
const district = $('district').value.trim() || 'District';
const leader = $('leaderName').value.trim() || '—';
const year = $('yearOfStudy').value.trim() || '—';
const size = Number($('teamSize').value) || 1;
const faculty = $('facultyName').value.trim() || '—';
const address = $('institutionAddress').value.trim() || '—';
const leaderEmail = $('leaderEmail').value.trim();
$('previewRegId').textContent = regId;
$('backRegId').textContent = regId;
$('previewCollege').textContent = college;
$('previewDeptDistrict').textContent = `${dept} · ${district}`;
$('previewLeader').textContent = leader;
$('previewYear').textContent = year;
$('previewTeamSize').textContent = `${size} ${size === 1 ? 'Student' : 'Students'}`;
$('previewFaculty').textContent = faculty;
$('passBadgeLabel').textContent = state.lastRegistration ? 'CONFIRMED OFFICIAL TEAM PASS' : 'OFFICIAL TEAM PASS PREVIEW';
const roster = [];
if ($('leaderName').value.trim()) {
roster.push(`${$('leaderName').value.trim()} (Leader)`);
}
for (let i = 2; i <= size; i++) {
const val = $(`member${i}`).value.trim();
roster.push(val || `Member ${i} (Pending)`);
}
const chipsEl = $('previewRosterChips');
chipsEl.innerHTML = roster.length
? roster.map(name => `<span class="roster-chip">${escapeHtml(name)}</span>`).join('')
: '<span class="roster-chip muted">Start typing to populate pass</span>';
$('backAddress').textContent = address;
$('backFacultyContact').textContent =
$('facultyContact').value.trim() || $('facultyEmail').value.trim()
? `${$('facultyContact').value.trim()} · ${$('facultyEmail').value.trim()}`
: '—';
$('backFullRoster').textContent = roster.join(', ') || '—';
$('backEmailPreview').textContent = leaderEmail ? `Pass email: ${leaderEmail}` : 'Pass email: Pending leader email';
$('backStyleTag').textContent = (PASS_THEMES[state.passTheme] || PASS_THEMES.royal).name;
const pct = state.lastRegistration ? 100 : computeCompletionPercent();
$('passProgressText').textContent = `${pct}% Ready`;
$('passProgressFill').style.width = `${pct}%`;
updateQrDisplay(regId, college, leader);
}
function initInteractivePass3D() {
const scene = $('passScene');
const card = $('livePassCard');
const glare = $('passGlare');
scene.addEventListener('mousemove', e => {
if (state.isFlipped) return;
const rect = scene.getBoundingClientRect();
const x = (e.clientX - rect.left) / rect.width;
const y = (e.clientY - rect.top) / rect.height;
const rotY = (x - 0.5) * 12;
const rotX = (0.5 - y) * 10;
card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
glare.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.2), transparent 55%)`;
});
scene.addEventListener('mouseleave', () => {
card.style.transform = state.isFlipped ? 'rotateY(180deg)' : '';
});
$('flipPassBtn').addEventListener('click', () => {
state.isFlipped = !state.isFlipped;
card.classList.toggle('is-flipped', state.isFlipped);
card.style.transform = state.isFlipped ? 'rotateY(180deg)' : '';
$('flipPassBtn').textContent = state.isFlipped ? '↻ Flip to Front Pass' : '↻ Flip Pass (QR & Roster)';
});
$('clapperBtn').addEventListener('click', triggerClapAnimation);
$('passThemePicker').querySelectorAll('.style-swatch').forEach(btn => {
btn.addEventListener('click', () => {
$('passThemePicker').querySelectorAll('.style-swatch').forEach(b => b.classList.remove('active'));
btn.classList.add('active');
state.passTheme = btn.dataset.theme;
card.className = `pass-3d-card theme-${state.passTheme}${state.isFlipped ? ' is-flipped' : ''}`;
updateLivePass();
});
});
}
function downloadPassPng() {
const reg = state.lastRegistration;
const theme = PASS_THEMES[state.passTheme] || PASS_THEMES.royal;
const regId = reg ? reg.id : 'MM-2026-PREVIEW';
const college = (reg ? reg.collegeName : $('collegeName').value.trim()) || 'Your College / Institution';
const dept = (reg ? reg.department : $('department').value.trim()) || 'Department';
const district = (reg ? reg.district : $('district').value.trim()) || 'District';
const leader = (reg ? reg.leaderName : $('leaderName').value.trim()) || 'Team Leader';
const year = (reg ? reg.yearOfStudy : $('yearOfStudy').value.trim()) || '—';
const faculty = (reg ? reg.facultyName : $('facultyName').value.trim()) || '—';
const size = reg ? reg.teamSize : Number($('teamSize').value) || 1;
const canvas = document.createElement('canvas');
canvas.width = 1200;
canvas.height = 680;
const ctx = canvas.getContext('2d');
ctx.fillStyle = theme.bg;
ctx.fillRect(0, 0, 1200, 680);
for (let x = 0; x < 1200; x += 60) {
ctx.fillStyle = (x / 60) % 2 === 0 ? '#f8fafc' : '#111827';
ctx.beginPath();
ctx.moveTo(x, 0);
ctx.lineTo(x + 42, 0);
ctx.lineTo(x + 22, 34);
ctx.lineTo(x - 20, 34);
ctx.closePath();
ctx.fill();
}
ctx.strokeStyle = theme.accent;
ctx.lineWidth = 4;
ctx.strokeRect(24, 52, 1152, 604);
ctx.fillStyle = theme.accent;
ctx.font = 'bold 20px Inter, Arial, sans-serif';
ctx.fillText('MIND & MANAS SHORT FILM COMPETITION 2026 · AN INITIATIVE OF NCB', 60, 108);
ctx.fillStyle = '#ffffff';
ctx.font = 'bold 42px Georgia, serif';
ctx.fillText(college.slice(0, 44), 60, 178);
ctx.fillStyle = '#cbd5e1';
ctx.font = '24px Inter, Arial, sans-serif';
ctx.fillText(`${dept} · ${district}`, 60, 218);
ctx.fillStyle = 'rgba(255,255,255,0.08)';
ctx.fillRect(60, 255, 420, 74);
ctx.fillStyle = theme.accent;
ctx.font = 'bold 16px Inter, Arial, sans-serif';
ctx.fillText('OFFICIAL TEAM REGISTRATION ID', 80, 282);
ctx.fillStyle = '#ffffff';
ctx.font = 'bold 30px monospace';
ctx.fillText(regId, 80, 316);
ctx.fillStyle = '#94a3b8';
ctx.font = 'bold 15px Inter, Arial, sans-serif';
ctx.fillText('TEAM LEADER', 60, 385);
ctx.fillText('YEAR OF STUDY', 420, 385);
ctx.fillText('TEAM SIZE', 60, 475);
ctx.fillText('FACULTY COORDINATOR', 420, 475);
ctx.fillStyle = '#ffffff';
ctx.font = 'bold 24px Inter, Arial, sans-serif';
ctx.fillText(leader.slice(0, 26), 60, 418);
ctx.fillText(year, 420, 418);
ctx.fillText(`${size} Student(s)`, 60, 508);
ctx.fillText(faculty.slice(0, 28), 420, 508);
ctx.fillStyle = theme.accent;
ctx.font = '600 18px Inter, Arial, sans-serif';
ctx.fillText(`Style: ${theme.name} · Drug Abuse Prevention & Healthy Choices`, 60, 610);
const qrSize = 240;
const qrX = 875;
const qrY = 230;
ctx.fillStyle = '#ffffff';
ctx.fillRect(qrX - 16, qrY - 16, qrSize + 32, qrSize + 64);
const seed = `${regId}|${college}|${leader}`;
let hash = 2166136261;
for (let i = 0; i < seed.length; i++) {
hash ^= seed.charCodeAt(i);
hash = Math.imul(hash, 16777619);
}
const n = 15;
const cell = qrSize / n;
ctx.fillStyle = '#0f172a';
for (let r = 0; r < n; r++) {
for (let c = 0; c < n; c++) {
const tl = r < 5 && c < 5;
const tr = r < 5 && c >= n - 5;
const bl = r >= n - 5 && c < 5;
let on = false;
if (tl || tr || bl) {
const lr = r >= n - 5 ? r - (n - 5) : r;
const lc = c >= n - 5 ? c - (n - 5) : c;
on = lr === 0 || lr === 4 || lc === 0 || lc === 4 || (lr === 2 && lc === 2);
} else {
hash ^= (r * 31 + c * 17);
hash = Math.imul(hash, 16777619);
on = (hash & 1) === 1;
}
if (on) ctx.fillRect(qrX + c * cell, qrY + r * cell, Math.ceil(cell), Math.ceil(cell));
}
}
ctx.fillStyle = '#334155';
ctx.font = 'bold 16px monospace';
ctx.fillText(regId, qrX + 42, qrY + qrSize + 28);
const link = document.createElement('a');
link.download = `Mind-Manas-2026-Pass-${regId}.png`;
link.href = canvas.toDataURL('image/png');
link.click();
}
function renderReviewSummary() {
const size = Number($('teamSize').value) || 1;
const members = [];
for (let i = 2; i <= size; i++) {
const val = $(`member${i}`).value.trim();
if (val) members.push(val);
}
const items = [
['College / Institution', $('collegeName').value.trim() || '—'],
['District & Department', `${$('district').value || '—'} · ${$('department').value.trim() || '—'}`],
['Team Leader', `${$('leaderName').value.trim() || '—'} (${$('yearOfStudy').value || '—'})`],
['Leader Contact', `${$('leaderMobile').value.trim() || '—'} · ${$('leaderEmail').value.trim() || '—'}`],
['Team Size & Members', `${size} Student(s)${members.length ? ': ' + members.join(', ') : ''}`],
['Faculty Coordinator', `${$('facultyName').value.trim() || '—'} (${$('facultyDesignation').value.trim() || '—'})`]
];
$('reviewSummaryCard').innerHTML = items
.map(([label, value]) => `<div class="review-item"><small>${escapeHtml(label)}</small><strong>${escapeHtml(value)}</strong></div>`)
.join('');
}
function showError(msg) {
const box = $('formError');
if (!msg) {
box.hidden = true;
box.textContent = '';
return;
}
box.textContent = msg;
box.hidden = false;
}
function validateSection(stepNum) {
if (stepNum === 1) {
if ($('collegeName').value.trim().length < 2) return 'Please enter the Name of College / Institution.';
if (!$('district').value) return 'Please select a District.';
if ($('department').value.trim().length < 2) return 'Please enter your Department.';
if ($('institutionAddress').value.trim().length < 5) return 'Please enter the complete Institution Address.';
}
if (stepNum === 2) {
if ($('leaderName').value.trim().length < 2) return 'Please enter the Team Leader Name.';
if (!isValidPhone($('leaderMobile').value)) return 'Please enter a valid 10-digit Team Leader Mobile Number.';
if (!isValidEmail($('leaderEmail').value)) return 'Please enter a valid Team Leader Email Address.';
if (!$('yearOfStudy').value) return 'Please select the Team Leader’s Year of Study.';
}
if (stepNum === 3) {
const size = Number($('teamSize').value);
if (!Number.isInteger(size) || size < 1 || size > 5) return 'Please select Number of Students in the Team (1–5).';
for (let i = 2; i <= size; i++) {
if ($(`member${i}`).value.trim().length < 2) return `Please enter Team Member ${i} – Name.`;
}
}
if (stepNum === 4) {
if ($('facultyName').value.trim().length < 2) return 'Please enter the Faculty Coordinator Name.';
if ($('facultyDesignation').value.trim().length < 2) return 'Please enter the Faculty Coordinator Designation.';
if (!isValidPhone($('facultyContact').value)) return 'Please enter a valid 10-digit Faculty Coordinator Contact Number.';
if (!isValidEmail($('facultyEmail').value)) return 'Please enter a valid Faculty Coordinator Email Address.';
}
if (stepNum === 5) {
if (getRadioValue('readGuidelines') !== 'Yes') return 'Please read the competition guidelines and select "Yes" for Confirmation Question 1.';
if (getRadioValue('confirmAccurate') !== 'Yes') return 'Please select "Yes" to confirm that the information provided is accurate.';
}
return '';
}
function goToStep(targetStep) {
state.step = targetStep;
showError('');
document.querySelectorAll('.form-section').forEach(sec => {
sec.classList.toggle('active', Number(sec.dataset.step) === targetStep);
});
document.querySelectorAll('.step-tab').forEach(tab => {
const num = Number(tab.dataset.step);
tab.classList.toggle('active', !state.showAll && num === targetStep);
tab.classList.toggle('done', !state.showAll && num < targetStep);
});
if (!state.showAll) {
$('prevStepBtn').hidden = false;
$('prevStepBtn').disabled = targetStep === 1;
$('nextStepBtn').hidden = targetStep === 5;
$('submitBtn').hidden = targetStep !== 5;
$('stepStatusText').textContent = `Section ${targetStep} of 5`;
}
if (targetStep === 5 || state.showAll) renderReviewSummary();
}
function toggleViewMode() {
state.showAll = !state.showAll;
const form = $('registrationForm');
form.classList.toggle('show-all', state.showAll);
$('toggleViewModeBtn').textContent = state.showAll ? 'Guided Step-by-Step View' : 'View All Sections';
if (state.showAll) {
$('prevStepBtn').hidden = true;
$('nextStepBtn').hidden = true;
$('submitBtn').hidden = false;
renderReviewSummary();
document.querySelectorAll('.step-tab').forEach(t => t.classList.remove('active', 'done'));
} else {
goToStep(state.step);
}
}
async function handleSubmit(e) {
e.preventDefault();
showError('');
for (const s of [1, 2, 3, 4, 5]) {
const err = validateSection(s);
if (err) {
if (!state.showAll && s !== state.step) goToStep(s);
showError(err);
return;
}
}
const submitBtn = $('submitBtn');
submitBtn.disabled = true;
submitBtn.textContent = 'Generating Pass...';
const size = Number($('teamSize').value);
const payload = {
passTheme: state.passTheme,
collegeName: $('collegeName').value.trim(),
district: $('district').value,
department: $('department').value.trim(),
institutionAddress: $('institutionAddress').value.trim(),
leaderName: $('leaderName').value.trim(),
leaderMobile: $('leaderMobile').value.trim(),
leaderEmail: $('leaderEmail').value.trim(),
yearOfStudy: $('yearOfStudy').value,
teamSize: size,
member2: size >= 2 ? $('member2').value.trim() : '',
member3: size >= 3 ? $('member3').value.trim() : '',
member4: size >= 4 ? $('member4').value.trim() : '',
member5: size >= 5 ? $('member5').value.trim() : '',
facultyName: $('facultyName').value.trim(),
facultyDesignation: $('facultyDesignation').value.trim(),
facultyContact: $('facultyContact').value.trim(),
facultyEmail: $('facultyEmail').value.trim(),
readGuidelines: getRadioValue('readGuidelines'),
confirmAccurate: getRadioValue('confirmAccurate')
};
try {
const res = await fetch('/api/registrations', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload)
});
const data = await res.json();
if (!res.ok) throw new Error(data.error || 'Could not complete registration.');
state.lastRegistration = data.registration;
triggerClapAnimation();
updateLivePass();
renderConfirmation(data.registration, data.sheetSynced, data.emailSent);
} catch (err) {
showError(err.message);
} finally {
submitBtn.disabled = false;
submitBtn.textContent = 'Submit & Generate Pass';
}
}
function renderConfirmation(reg, sheetSynced, emailSent) {
$('registrationForm').hidden = true;
$('stepperNav').hidden = true;
$('confirmationPanel').hidden = false;
$('confirmRegId').textContent = reg.id;
$('deliveryBadges').innerHTML = `
<span class="delivery-badge ${sheetSynced ? '' : 'pending'}">
${sheetSynced ? '✓ Synced to Google Sheets' : 'Saved locally · Connect Google Sheets URL for live sync'}
</span>
<span class="delivery-badge ${emailSent ? '' : 'pending'}">
${emailSent ? '✓ Unique Pass emailed to ' + escapeHtml(reg.leaderEmail) : 'Ready for Email Pass · Connect Apps Script / Resend'}
</span>
`;
const members = [reg.member2, reg.member3, reg.member4, reg.member5].filter(Boolean);
const details = [
['College / Institution', reg.collegeName],
['District & Department', `${reg.district} · ${reg.department}`],
['Team Leader', `${reg.leaderName} (${reg.yearOfStudy})`],
['Leader Contact', `${reg.leaderMobile} · ${reg.leaderEmail}`],
['Team Size', `${reg.teamSize} Student(s)${members.length ? ' — ' + members.join(', ') : ''}`],
['Faculty Coordinator', `${reg.facultyName} (${reg.facultyDesignation})`]
];
$('confirmDetailsGrid').innerHTML = details
.map(([k, v]) => `<div class="review-item"><small>${escapeHtml(k)}</small><strong>${escapeHtml(v)}</strong></div>`)
.join('');
}
async function openTracker(prefill) {
$('trackModal').hidden = false;
await loadRecentRegistrations();
if (prefill) {
$('trackQueryInput').value = prefill;
lookupRegistration(prefill);
}
}
function closeTracker() {
$('trackModal').hidden = true;
}
async function loadRecentRegistrations() {
const listEl = $('recentList');
try {
const res = await fetch('/api/registrations');
const data = await res.json();
const list = (data.registrations || []).slice(0, 6);
if (!list.length) {
listEl.innerHTML = '<p style="color:var(--text-muted); font-size:0.86rem;">No teams registered yet.</p>';
return;
}
listEl.innerHTML = list
.map(
r => `
<div class="recent-row" data-id="${escapeHtml(r.id)}">
<div>
<strong>${escapeHtml(r.collegeName)}</strong>
<div style="font-size:0.76rem; color:var(--text-muted);">${escapeHtml(r.district)} · Leader: ${escapeHtml(r.leaderName)} (${r.teamSize} students)</div>
</div>
<span class="mono" style="color:var(--brand-purple); font-weight:600; font-size:0.78rem;">${escapeHtml(r.id)}</span>
</div>
`
)
.join('');
listEl.querySelectorAll('.recent-row').forEach(row => {
row.addEventListener('click', () => {
const id = row.dataset.id;
$('trackQueryInput').value = id;
lookupRegistration(id);
});
});
} catch {
listEl.innerHTML = '<p style="color:var(--text-muted)">Unable to fetch recent entries.</p>';
}
}
async function lookupRegistration(q) {
const out = $('trackResult');
out.innerHTML = '<p style="color:var(--text-muted); font-size:0.88rem;">Searching...</p>';
try {
const res = await fetch(`/api/registrations?q=${encodeURIComponent(q)}`);
const data = await res.json();
if (!res.ok) {
out.innerHTML = `<div class="form-error" style="margin-top:0;">${escapeHtml(data.error)}</div>`;
return;
}
const r = data.registration;
const members = [r.member2, r.member3, r.member4, r.member5].filter(Boolean);
out.innerHTML = `
<div class="status-card">
<span class="status-pill">${escapeHtml(r.status)}</span>
<h4 style="margin:0 0 0.25rem; font-size:1.1rem;">${escapeHtml(r.collegeName)}</h4>
<p style="margin:0 0 0.75rem; font-size:0.84rem; color:var(--text-secondary);">${escapeHtml(r.department)} · ${escapeHtml(r.district)}</p>
<div class="confirm-details-grid" style="margin:0; padding:0.85rem; background:#fff;">
<div class="review-item"><small>Registration ID</small><strong class="mono">${escapeHtml(r.id)}</strong></div>
<div class="review-item"><small>Team Leader</small><strong>${escapeHtml(r.leaderName)} (${escapeHtml(r.yearOfStudy)})</strong></div>
<div class="review-item"><small>Team Size (${r.teamSize})</small><strong>${escapeHtml([r.leaderName, ...members].join(', '))}</strong></div>
<div class="review-item"><small>Faculty Coordinator</small><strong>${escapeHtml(r.facultyName)}</strong></div>
</div>
</div>
`;
} catch {
out.innerHTML = '<div class="form-error" style="margin-top:0;">Network error while looking up registration.</div>';
}
}
function fillSampleData() {
$('collegeName').value = 'Loyola College (Autonomous)';
$('district').value = 'Chennai';
$('department').value = 'Visual Communication';
$('institutionAddress').value = 'Sterling Road, Nungambakkam, Chennai, Tamil Nadu 600034';
$('leaderName').value = 'Karthik Subramanian';
$('leaderMobile').value = '9840123456';
$('leaderEmail').value = 'karthik.viscom@example.edu';
$('yearOfStudy').value = '3rd Year';
$('teamSize').value = '3';
syncTeamMemberFields();
$('member2').value = 'Divya Lakshmi R';
$('member3').value = 'Arjun Prakash';
$('facultyName').value = 'Dr. Meenakshi Sundaram';
$('facultyDesignation').value = 'Assistant Professor, Visual Communication';
$('facultyContact').value = '9444098765';
$('facultyEmail').value = 'meenakshi.s@example.edu';
document.querySelector('input[name="readGuidelines"][value="Yes"]').checked = true;
document.querySelector('input[name="confirmAccurate"][value="Yes"]').checked = true;
triggerClapAnimation();
updateLivePass();
if (state.step === 5 || state.showAll) renderReviewSummary();
}
function init() {
initCinemaCanvas();
populateDropdowns();
syncTeamMemberFields();
initInteractivePass3D();
loadMeta();
goToStep(1);
document.querySelectorAll('[data-info-tab]').forEach(btn => {
btn.addEventListener('click', () => {
document.querySelectorAll('[data-info-tab]').forEach(b => b.classList.remove('active'));
btn.classList.add('active');
document.querySelectorAll('.info-panel').forEach(p => p.classList.remove('active'));
$(btn.dataset.infoTab).classList.add('active');
});
});
[
'collegeName', 'district', 'department', 'institutionAddress',
'leaderName', 'leaderMobile', 'leaderEmail', 'yearOfStudy',
'member2', 'member3', 'member4', 'member5',
'facultyName', 'facultyDesignation', 'facultyContact', 'facultyEmail'
].forEach(id => {
$(id).addEventListener('input', () => {
updateLivePass();
if (state.step === 5 || state.showAll) renderReviewSummary();
});
$(id).addEventListener('change', () => {
updateLivePass();
if (state.step === 5 || state.showAll) renderReviewSummary();
});
});
document.querySelectorAll('input[name="readGuidelines"], input[name="confirmAccurate"]').forEach(el => {
el.addEventListener('change', updateLivePass);
});
$('teamSize').addEventListener('change', syncTeamMemberFields);
$('nextStepBtn').addEventListener('click', () => {
const err = validateSection(state.step);
if (err) {
showError(err);
return;
}
triggerClapAnimation();
goToStep(Math.min(5, state.step + 1));
});
$('prevStepBtn').addEventListener('click', () => goToStep(Math.max(1, state.step - 1)));
document.querySelectorAll('.step-tab').forEach(tab => {
tab.addEventListener('click', () => {
if (state.showAll) {
const targetEl = document.querySelector(`.form-section[data-step="${tab.dataset.step}"]`);
if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
return;
}
const target = Number(tab.dataset.step);
if (target <= state.step) {
goToStep(target);
} else {
for (let s = state.step; s < target; s++) {
const err = validateSection(s);
if (err) {
goToStep(s);
showError(err);
return;
}
}
triggerClapAnimation();
goToStep(target);
}
});
});
$('toggleViewModeBtn').addEventListener('click', toggleViewMode);
$('fillSampleBtn').addEventListener('click', fillSampleData);
$('registrationForm').addEventListener('submit', handleSubmit);
$('downloadPassBtn').addEventListener('click', downloadPassPng);
$('previewDownloadBtn').addEventListener('click', downloadPassPng);
$('copyRegIdBtn').addEventListener('click', async () => {
const id = $('confirmRegId').textContent;
try {
await navigator.clipboard.writeText(id);
$('copyRegIdBtn').textContent = 'Copied!';
setTimeout(() => ($('copyRegIdBtn').textContent = 'Copy ID'), 1500);
} catch {
$('copyRegIdBtn').textContent = id;
}
});
$('printSlipBtn').addEventListener('click', () => window.print());
$('openInTrackerBtn').addEventListener('click', () => openTracker($('confirmRegId').textContent));
$('registerAnotherBtn').addEventListener('click', () => {
state.lastRegistration = null;
$('registrationForm').reset();
$('confirmationPanel').hidden = true;
$('registrationForm').hidden = false;
$('stepperNav').hidden = false;
syncTeamMemberFields();
goToStep(1);
updateLivePass();
});
$('openGuidelinesModalBtn').addEventListener('click', () => ($('guidelinesModal').hidden = false));
$('closeGuidelinesBtn').addEventListener('click', () => ($('guidelinesModal').hidden = true));
$('ackGuidelinesBtn').addEventListener('click', () => ($('guidelinesModal').hidden = true));
$('guidelinesModal').addEventListener('click', e => {
if (e.target === $('guidelinesModal')) $('guidelinesModal').hidden = true;
});
$('openTrackModalBtn').addEventListener('click', () => openTracker());
$('footerTrackBtn').addEventListener('click', () => openTracker());
$('closeTrackModalBtn').addEventListener('click', closeTracker);
$('trackModal').addEventListener('click', e => {
if (e.target === $('trackModal')) closeTracker();
});
$('trackForm').addEventListener('submit', e => {
e.preventDefault();
const q = $('trackQueryInput').value.trim();
if (q) lookupRegistration(q);
});
}
document.addEventListener('DOMContentLoaded', init);