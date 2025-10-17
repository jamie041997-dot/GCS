// PWA register
if ('serviceWorker' in navigator) { navigator.serviceWorker.register('./sw.js'); }

// Theme + brand init
const root = document.documentElement;
(function initTheme(){
  const saved = localStorage.getItem('ops-theme');
  if (saved === 'dark') root.classList.add('dark');
  const color = localStorage.getItem('ops-color');
  if (color) document.documentElement.style.setProperty('--accent', color);
  const logo = localStorage.getItem('ops-logo');
  if (logo) { const img = document.getElementById('logoImg'); img.src = logo; img.style.display='block'; }
})();

// Theme toggle
const themeBtn = document.getElementById('themeBtn');
themeBtn.addEventListener('click', ()=>{
  root.classList.toggle('dark');
  localStorage.setItem('ops-theme', root.classList.contains('dark') ? 'dark' : 'light');
});

// Install prompt
let deferredPrompt;
const installBtn = document.getElementById('installBtn');
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.style.display = 'inline-block';
});
installBtn?.addEventListener('click', async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.style.display = 'none';
  }
});

// ---------- Storage ----------
const store = {
  get() {
    const def = {
      equip: [], logs: [], maint: [], shift: null,
      types: ["Rapid Entry Kit","Pepper Gun","Taser","BWC","Talkies","MotorBike","Car"],
      squads: ["Squad A","Squad B","Squad C"],
      roster: {}, // { "Squad A": [ {name,sn,role} ] }
      pin: "", // supervisor pin
      settings: { reminderTime: "", note: "" }
    };
    return Object.assign(def, JSON.parse(localStorage.getItem('ops-data-v4') || '{}'));
  },
  set(data) { localStorage.setItem('ops-data-v4', JSON.stringify(data)); },
  reset() { localStorage.removeItem('ops-data-v4'); }
}
const state = store.get();

// ---------- DOM ----------
const squadSelect = document.getElementById('squadSelect');
const opsOfficerSelect = document.getElementById('opsOfficerSelect');
const shiftStatus = document.getElementById('shiftStatus');
const startShiftBtn = document.getElementById('startShiftBtn');
const endShiftBtn = document.getElementById('endShiftBtn');
const endShiftOverrideBtn = document.getElementById('endShiftOverrideBtn');
const unlockBtn = document.getElementById('unlockBtn');

const eqTypeSelect = document.getElementById('eqTypeSelect');
const eqTypeNew = document.getElementById('eqTypeNew');
const addTypeBtn = document.getElementById('addTypeBtn');
const eqName = document.getElementById('eqName');
const eqCode = document.getElementById('eqCode');
const eqRemarks = document.getElementById('eqRemarks');
const eqDamaged = document.getElementById('eqDamaged');
const addEqBtn = document.getElementById('addEqBtn');
const bulkCodes = document.getElementById('bulkCodes');
const bulkName = document.getElementById('bulkName');
const bulkRemarks = document.getElementById('bulkRemarks');
const bulkDamaged = document.getElementById('bulkDamaged');
const bulkAddBtn = document.getElementById('bulkAddBtn');
const searchEq = document.getElementById('searchEq');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const eqTableBody = document.querySelector('#eqTable tbody');

const issueMember = document.getElementById('issueMember');
const issueType = document.getElementById('issueType');
const issueCodeSelect = document.getElementById('issueCodeSelect');
const issueRemarks = document.getElementById('issueRemarks');
const issueDamaged = document.getElementById('issueDamaged');
const issueBtn = document.getElementById('issueBtn');
const returnBtn = document.getElementById('returnBtn');

const maintCode = document.getElementById('maintCode');
const maintType = document.getElementById('maintType');
const maintNotes = document.getElementById('maintNotes');
const addMaintBtn = document.getElementById('addMaintBtn');
const maintTableBody = document.querySelector('#maintTable tbody');

const logTableBody = document.querySelector('#logTable tbody');

const exportBtn = document.getElementById('exportBtn');
const importFile = document.getElementById('importFile');
const clearAllBtn = document.getElementById('clearAllBtn');

const printBtn = document.getElementById('printBtn');
const emailBtn = document.getElementById('emailBtn');
const reportArea = document.getElementById('reportArea');

const alertsCard = document.getElementById('alertsCard');
const alertsList = document.getElementById('alertsList');

// Modals
const squadsModal = document.getElementById('squadsModal');
const manageSquadsBtn = document.getElementById('manageSquadsBtn');
const closeSquadsBtn = document.getElementById('closeSquadsBtn');
const newSquadName = document.getElementById('newSquadName');
const addSquadBtn = document.getElementById('addSquadBtn');
const squadList = document.getElementById('squadList');

const rosterModal = document.getElementById('rosterModal');
const rosterBtn = document.getElementById('rosterBtn');
const closeRosterBtn = document.getElementById('closeRosterBtn');
const rosterSquadSelect = document.getElementById('rosterSquadSelect');
const memberName = document.getElementById('memberName');
const memberSN = document.getElementById('memberSN');
const memberRole = document.getElementById('memberRole');
const addMemberBtn = document.getElementById('addMemberBtn');
const rosterTableBody = document.querySelector('#rosterTable tbody');

const unlockModal = document.getElementById('unlockModal');
const pinInput = document.getElementById('pinInput');
const pinSubmitBtn = document.getElementById('pinSubmitBtn');
const pinNew1 = document.getElementById('pinNew1');
const pinNew2 = document.getElementById('pinNew2');
const pinSetBtn = document.getElementById('pinSetBtn');

const itemEditorModal = document.getElementById('itemEditorModal');
const editCode = document.getElementById('editCode');
const editName = document.getElementById('editName');
const editDamaged = document.getElementById('editDamaged');
const editRemarks = document.getElementById('editRemarks');
const editMileage = document.getElementById('editMileage');
const editLastOilMileage = document.getElementById('editLastOilMileage');
const editOilInterval = document.getElementById('editOilInterval');
const editLastOilDate = document.getElementById('editLastOilDate');
const editPhoto = document.getElementById('editPhoto');
const bikeFields = document.getElementById('bikeFields');
const saveItemBtn = document.getElementById('saveItemBtn');
const closeItemBtn = document.getElementById('closeItemBtn');

const settingsModal = document.getElementById('settingsModal');
const settingsBtn = document.getElementById('settingsBtn');
const primaryColor = document.getElementById('primaryColor');
const logoInput = document.getElementById('logoInput');
const reminderTime = document.getElementById('reminderTime');
const testReminderBtn = document.getElementById('testReminderBtn');
const shiftNote = document.getElementById('shiftNote');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');

// Helpers
const now = () => new Date().toISOString();
const fmt = (iso) => new Date(iso).toLocaleString();
const num = (s) => parseInt(String(s).replace(/\D/g,'')) || 0;

function save(){ store.set(state); render(); }
function ensureShift(){ if (!state.shift) { alert('Start a shift first.'); return false; } return true; }

function renderSquadOptions(){
  squadSelect.innerHTML = state.squads.map(s => `<option>${s}</option>`).join('');
  rosterSquadSelect.innerHTML = squadSelect.innerHTML;
  if (state.shift) squadSelect.value = state.shift.squad;
}

function rosterFor(squad){
  if (!state.roster[squad]) state.roster[squad] = [];
  state.roster[squad].sort((a,b)=> num(a.sn)-num(b.sn));
  return state.roster[squad];
}

function renderOpsOptions(){
  const squad = squadSelect.value;
  const list = rosterFor(squad);
  opsOfficerSelect.innerHTML = `<option value="">-- Select OPS Officer --</option>` +
    list.map(m => `<option value="${m.name} (SN ${m.sn})">${m.sn} — ${m.name} (${m.role})</option>`).join('');
  if (state.shift){
    opsOfficerSelect.value = state.shift.opsOfficer;
    opsOfficerSelect.disabled = !state.shift.allowOpsEdit;
  } else opsOfficerSelect.disabled = false;

  issueMember.innerHTML = `<option value="">-- Select Member --</option>` +
    list.map(m => `<option value="${m.name} (SN ${m.sn})">${m.sn} — ${m.name} (${m.role})</option>`).join('');
}

function renderTypes(){
  const opts = state.types.map(t=>`<option>${t}</option>`).join('');
  eqTypeSelect.innerHTML = opts;
  issueType.innerHTML = `<option value="">-- Type --</option>` + opts;
  renderCodeOptions();
}

function renderCodeOptions(){
  const t = issueType.value;
  const list = state.equip.filter(e=> e.type===t);
  const codes = list.filter(e=> !e.assignedTo) // IN
    .map(e=> `<option value="${e.code}">${e.code} — ${e.name||''}</option>`).join('');
  issueCodeSelect.innerHTML = `<option value="">-- Code --</option>` + codes;
}

function renderEquip(){
  const q = (searchEq.value||'').toLowerCase().trim();
  const rows = state.equip
    .filter(e=> !q || e.type.toLowerCase().includes(q) || e.code.toLowerCase().includes(q) || (e.name||'').toLowerCase().includes(q))
    .map(e=>{
      const tr = document.createElement('tr');
      const status = e.assignedTo ? `OUT (SN ${e.assignedTo})` : (e.status || 'IN');
      const dmg = e.damaged ? '<span class="badge warn">Damaged</span>' : '';
      tr.innerHTML = `<td>${e.type}</td><td>${e.name||''}</td><td>${e.code}</td><td>${status}</td><td>${dmg}</td><td>${e.remarks||''}</td><td>${e.assignedTo||''}</td>
      <td>
        <button data-act="edit" data-code="${e.code}" class="secondary">Edit</button>
        <button data-act="issue" data-code="${e.code}">Issue</button>
        <button data-act="return" data-code="${e.code}" class="good">Return</button>
      </td>`;
      return tr;
    });
  eqTableBody.innerHTML = ''; rows.forEach(r=>eqTableBody.appendChild(r));
}

function renderMaint(){
  maintTableBody.innerHTML = '';
  state.maint.slice().reverse().forEach(m=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${fmt(m.time)}</td><td>${m.code}</td><td>${m.kind}</td><td>${m.notes||''}</td><td>${m.by||''}</td>`;
    maintTableBody.appendChild(tr);
  });
}

function renderLogs(){
  logTableBody.innerHTML = '';
  state.logs.slice().reverse().forEach(l=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${fmt(l.time)}</td><td>${l.action}</td><td>${l.equipName||''}</td><td>${l.code||''}</td><td>${l.to||''}</td><td>${l.damaged?'Yes':''}</td><td>${l.remarks||''}</td><td>${l.by||''}</td><td>${l.squad||''}</td>`;
    logTableBody.appendChild(tr);
  });
}

function oilDue(item){
  if (item.type!=='MotorBike') return false;
  const cur = num(item.mileage);
  const last = num(item.lastOilMileage);
  const interval = num(item.oilInterval) || 2000;
  return !!(cur && last && cur - last >= interval);
}

function gatherAlerts(){
  const alerts = [];
  if (state.settings.note) alerts.push({text:`Shift Note: ${state.settings.note}`});
  // damaged items visible to next shifts
  state.equip.filter(e=> e.damaged).forEach(e=> alerts.push({text:`Damaged: ${e.code} (${e.type}${e.name?(' - '+e.name):''})`, kind:'warn'}));
  // oil change due
  state.equip.filter(oilDue).forEach(e=> alerts.push({text:`Oil change due: ${e.code} @ ${e.mileage}km (interval ${e.oilInterval||'2000'}km)`, kind:'warn'}));
  // daily reminder (when app is opened around configured time)
  const rt = state.settings.reminderTime;
  if (rt){
    const last = localStorage.getItem('ops-last-reminder-date') || '';
    const today = new Date().toDateString();
    const nowD = new Date();
    const [hh, mm] = rt.split(':').map(Number);
    if (nowD.getHours()>=hh && nowD.getMinutes()>=mm && last!==today){
      alerts.push({text:`Daily reminder @ ${rt}. Review damaged items and oil-change due list.`});
      localStorage.setItem('ops-last-reminder-date', today);
      try {
        if (Notification && Notification.permission==='granted'){
          new Notification('OPS Reminder', { body: 'Review damaged items and oil-change due list.' });
        }
      } catch(e){}
    }
  }
  // outstanding items
  const out = state.equip.filter(e=> e.assignedTo);
  if (out.length) alerts.push({text:`${out.length} items currently OUT.`});
  return alerts;
}

function renderAlerts(){
  const alerts = gatherAlerts();
  if (!alerts.length){ alertsCard.style.display='none'; return; }
  alertsCard.style.display='block';
  alertsList.innerHTML = alerts.map(a=> `<li>${a.kind==='warn'?'<span class="badge warn">ALERT</span> ':''}${a.text}</li>`).join('');
}

function renderReport(){
  const missing = state.equip.filter(e=> !!e.assignedTo);
  const okCount = state.equip.length - missing.length;
  const total = state.equip.length;
  const pct = total ? Math.round((okCount/total)*100) : 100;
  const lines = [
    `Squad: ${state.shift ? state.shift.squad : '-'}`,
    `OPS: ${state.shift ? state.shift.opsOfficer : '-'}`,
    `Start: ${state.shift ? fmt(state.shift.start) : '-'}`,
    `Generated: ${fmt(now())}`,
    `Inventory: ${okCount}/${total} returned (${pct}%)`
  ];
  const missingList = missing.map(e=>`- ${e.code} (${e.type}${e.name?(' - '+e.name):''}) issued to SN ${e.assignedTo}`).join('\\n') || 'None';
  const recent = state.logs.slice(-40).map(l=>`[${fmt(l.time)}] ${l.action}  ${l.equipName||''} (${l.code||''})  → ${l.to||''}  Damage:${l.damaged?'Yes':'No'}  ${l.remarks||''}`).join('\\n');
  const oilList = state.equip.filter(oilDue).map(e=>`- ${e.code} (${e.name||''}) @ ${e.mileage}km; last oil @ ${e.lastOilMileage||'?'}km${e.lastOilDate?(' on '+e.lastOilDate):''}`).join('\\n') || 'None';
  reportArea.innerHTML = `
    <h3>End-of-Shift Report — Gang Crime Suppression (OPS)</h3>
    <pre>${lines.join('\\n')}</pre>
    <h4>Outstanding Items</h4>
    <pre>${missingList}</pre>
    <h4>Issue/Return Logs</h4>
    <pre>${recent}</pre>
    <h4>Maintenance Notes</h4>
    <pre>${state.maint.slice(-30).map(m=>`[${fmt(m.time)}] ${m.code}: ${m.kind} - ${m.notes||''}`).join('\\n')}</pre>
    <h4>Oil Change Due</h4>
    <pre>${oilList}</pre>
  `;
}

function render(){
  renderSquadOptions();
  renderOpsOptions();
  renderTypes();
  renderCodeOptions();
  renderEquip();
  renderMaint();
  renderLogs();
  renderAlerts();
  renderReport();
  if (state.shift){
    shiftStatus.textContent = `Shift active • ${state.shift.squad} • OPS: ${state.shift.opsOfficer} • Started: ${fmt(state.shift.start)}`;
  } else shiftStatus.textContent = 'No active shift.';
}

// ---------- Actions ----------
const settingsBtn = document.getElementById('settingsBtn');
const settingsModal = document.getElementById('settingsModal');
const primaryColor = document.getElementById('primaryColor');
const logoInput = document.getElementById('logoInput');
const reminderTime = document.getElementById('reminderTime');
const testReminderBtn = document.getElementById('testReminderBtn');
const shiftNote = document.getElementById('shiftNote');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');

settingsBtn.addEventListener('click', ()=>{
  primaryColor.value = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  reminderTime.value = state.settings.reminderTime || '';
  shiftNote.value = state.settings.note || '';
  settingsModal.showModal();
});
closeSettingsBtn.addEventListener('click', ()=> settingsModal.close());
saveSettingsBtn.addEventListener('click', ()=>{
  if (primaryColor.value){
    document.documentElement.style.setProperty('--accent', primaryColor.value);
    localStorage.setItem('ops-color', primaryColor.value);
  }
  if (logoInput.files && logoInput.files[0]){
    const fr = new FileReader();
    fr.onload = () => { localStorage.setItem('ops-logo', fr.result); const img = document.getElementById('logoImg'); img.src = fr.result; img.style.display='block'; };
    fr.readAsDataURL(logoInput.files[0]);
  }
  state.settings.reminderTime = reminderTime.value || '';
  state.settings.note = shiftNote.value || '';
  save(); settingsModal.close();
});
testReminderBtn.addEventListener('click', ()=>{
  try {
    if (Notification && Notification.permission !== 'granted'){
      Notification.requestPermission();
    } else if (Notification.permission==='granted'){
      new Notification('OPS Reminder (Test)', { body:'This is a test notification while the app is open.' });
    }
  } catch(e){ alert('Notifications may be blocked by the browser.'); }
});

issueType.addEventListener('change', renderCodeOptions);
squadSelect.addEventListener('change', () => { renderOpsOptions(); });

opsOfficerSelect.addEventListener('change', () => {
  if (state.shift && !state.shift.allowOpsEdit){
    opsOfficerSelect.value = state.shift.opsOfficer;
    alert('OPS is locked during active shift. Use Supervisor Override.');
  }
});

startShiftBtn.addEventListener('click', () => {
  const squad = squadSelect.value;
  const ops = opsOfficerSelect.value || '';
  if (!squad || !ops) return alert('Select Squad and OPS Officer.');
  state.shift = { squad, opsOfficer: ops, start: now(), allowOpsEdit: false };
  state.logs.push({ time: now(), action:'Shift Start', by: ops, squad });
  save();
});

endShiftBtn.addEventListener('click', () => {
  if (!state.shift) return alert('No active shift.');
  const missing = state.equip.filter(e=> !!e.assignedTo);
  if (missing.length){
    alert(`Cannot end shift: ${missing.length} items are still OUT.`);
    return;
  }
  state.logs.push({ time: now(), action:'Shift End', by: state.shift.opsOfficer, squad: state.shift.squad });
  state.shift = null; save();
});

endShiftOverrideBtn.addEventListener('click', () => {
  if (!state.shift) return alert('No active shift.');
  if (!state.pin){ alert('No PIN set. Open Supervisor Override to set PIN.'); return; }
  const pin = prompt('Enter Supervisor PIN to force end shift:');
  if (pin === state.pin){
    state.logs.push({ time: now(), action:'Supervisor Override: Forced Shift End', by:'Supervisor', squad: state.shift.squad });
    state.shift = null; save();
  } else alert('Incorrect PIN.');
});

// Supervisor PIN
const unlockModal = document.getElementById('unlockModal');
const pinInput = document.getElementById('pinInput');
const pinSubmitBtn = document.getElementById('pinSubmitBtn');
const pinNew1 = document.getElementById('pinNew1');
const pinNew2 = document.getElementById('pinNew2');
const pinSetBtn = document.getElementById('pinSetBtn');
const unlockBtn = document.getElementById('unlockBtn');

const openUnlock = () => unlockModal.showModal();
unlockBtn.addEventListener('click', openUnlock);
document.getElementById('closeUnlockBtn').addEventListener('click', ()=> unlockModal.close());
pinSubmitBtn.addEventListener('click', ()=>{
  if (!state.pin){ alert('No PIN set yet. Set a PIN first.'); return; }
  if (pinInput.value === state.pin){
    if (!state.shift){ alert('No active shift.'); return; }
    state.shift.allowOpsEdit = true;
    state.logs.push({ time: now(), action:'Supervisor Override: OPS Edit Enabled', by:'Supervisor', squad: state.shift.squad });
    pinInput.value=''; unlockModal.close(); save();
  } else alert('Incorrect PIN');
});
pinSetBtn.addEventListener('click', ()=>{
  if (pinNew1.value && pinNew1.value === pinNew2.value){
    state.pin = pinNew1.value; pinNew1.value = pinNew2.value = '';
    alert('PIN saved'); save();
  } else alert('PINs do not match.');
});

// Types & equipment
const addTypeBtn = document.getElementById('addTypeBtn');
const eqTypeNew = document.getElementById('eqTypeNew');
const addEqBtn = document.getElementById('addEqBtn');
const bulkAddBtn = document.getElementById('bulkAddBtn');

addTypeBtn.addEventListener('click', ()=>{
  const t = (eqTypeNew.value||'').trim();
  if (!t) return;
  if (!state.types.includes(t)) state.types.push(t);
  eqTypeNew.value=''; save(); renderTypes();
});

addEqBtn.addEventListener('click', ()=>{
  const type = eqTypeSelect.value;
  const name = (eqName.value||'').trim();
  const code = (eqCode.value||'').trim();
  const remarks = (eqRemarks.value||'').trim();
  const damaged = eqDamaged.checked;
  if (!type || !code) return alert('Enter type and unique code.');
  if (state.equip.some(e=> e.code.toLowerCase()===code.toLowerCase())) return alert('Code already exists.');
  const item = { type, name, code, status:'IN', assignedTo:null, damaged, remarks };
  if (type==='MotorBike'){
    item.mileage = 0; item.lastOilMileage = 0; item.oilInterval = 2000; item.lastOilDate = '';
  }
  state.equip.push(item);
  state.logs.push({ time: now(), action:'Add Equipment', code, equipName:name, by: state.shift?state.shift.opsOfficer:'-', squad: state.shift?state.shift.squad:'-' });
  eqName.value=''; eqCode.value=''; eqRemarks.value=''; eqDamaged.checked=false;
  save();
});

bulkAddBtn.addEventListener('click', ()=>{
  const type = eqTypeSelect.value;
  const lines = (bulkCodes.value||'').split(/\\r?\\n/).map(s=>s.trim()).filter(Boolean);
  if (!type || !lines.length) return alert('Pick a type and paste some codes.');
  let added=0, skipped=0;
  lines.forEach(code=>{
    if (state.equip.some(e=> e.code.toLowerCase()===code.toLowerCase())) { skipped++; return; }
    const item = { type, name: (bulkName.value||''), code, status:'IN', assignedTo:null, damaged: !!bulkDamaged.checked, remarks: (bulkRemarks.value||'') };
    if (type==='MotorBike'){ item.mileage=0; item.lastOilMileage=0; item.oilInterval=2000; item.lastOilDate=''; }
    state.equip.push(item); added++;
  });
  state.logs.push({ time: now(), action:`Bulk Add ${added} ${type}`, by: state.shift?state.shift.opsOfficer:'-', squad: state.shift?state.shift.squad:'-' });
  bulkCodes.value=''; bulkName.value=''; bulkRemarks.value=''; bulkDamaged.checked=false;
  alert(`Added: ${added}, Duplicates: ${skipped}`);
  save();
});

searchEq.addEventListener('input', renderEquip);
clearSearchBtn.addEventListener('click', ()=>{ searchEq.value=''; renderEquip(); });

eqTableBody.addEventListener('click', (e)=>{
  const btn = e.target.closest('button'); if (!btn) return;
  const code = btn.dataset.code; const act = btn.dataset.act;
  const item = state.equip.find(x=>x.code===code);
  if (!item) return;
  if (act==='edit'){
    openItemEditor(item);
  } else if (act==='issue'){
    issueType.value = item.type; renderCodeOptions(); // list only IN codes
    if (!item.assignedTo) issueCodeSelect.value = item.code;
  } else if (act==='return'){
    issueType.value = item.type; renderCodeOptions();
    issueCodeSelect.innerHTML = `<option value="${item.code}">${item.code} — ${item.name||''}</option>`;
    issueCodeSelect.value = item.code; returnBtn.click();
  }
});

// Item editor
function openItemEditor(item){
  editCode.textContent = `Code: ${item.code} • Type: ${item.type}`;
  editName.value = item.name || '';
  editDamaged.checked = !!item.damaged;
  editRemarks.value = item.remarks || '';
  if (item.type==='MotorBike'){
    bikeFields.style.display='flex';
    editMileage.value = item.mileage || '';
    editLastOilMileage.value = item.lastOilMileage || '';
    editOilInterval.value = item.oilInterval || 2000;
    editLastOilDate.value = item.lastOilDate || '';
  } else {
    bikeFields.style.display='none';
  }
  itemEditorModal.dataset.code = item.code;
  itemEditorModal.showModal();
}
closeItemBtn.addEventListener('click', ()=> itemEditorModal.close());
saveItemBtn.addEventListener('click', ()=>{
  const code = itemEditorModal.dataset.code;
  const item = state.equip.find(x=>x.code===code);
  if (!item) return;
  item.name = editName.value.trim();
  item.damaged = editDamaged.checked;
  item.remarks = editRemarks.value.trim();
  if (item.type==='MotorBike'){
    item.mileage = num(editMileage.value);
    item.lastOilMileage = num(editLastOilMileage.value);
    item.oilInterval = num(editOilInterval.value) || 2000;
    item.lastOilDate = editLastOilDate.value || '';
  }
  if (editPhoto.files && editPhoto.files[0]){
    const fr = new FileReader();
    fr.onload = ()=>{ item.photo = fr.result; finalizeSave(); };
    fr.readAsDataURL(editPhoto.files[0]);
  } else finalizeSave();
  function finalizeSave(){
    state.logs.push({ time: now(), action:'Edit Item', code:item.code, equipName:item.name, remarks:item.remarks, by: state.shift?state.shift.opsOfficer:'-', squad: state.shift?state.shift.squad:'-' });
    save(); itemEditorModal.close();
  }
});

// Issue
issueBtn.addEventListener('click', ()=>{
  if (!ensureShift()) return;
  const member = issueMember.value;
  const type = issueType.value;
  const code = issueCodeSelect.value;
  const damaged = issueDamaged.checked;
  const remarks = (issueRemarks.value||'').trim();
  if (!member || !type || !code) return alert('Select member, type and code.');
  const item = state.equip.find(e=> e.code===code && e.type===type);
  if (!item) return alert('Unknown code.');
  if (item.assignedTo) return alert('Item already OUT.');
  const toSN = (member.match(/SN\\s(\\d+)/)||[])[1] || '';
  item.assignedTo = toSN; item.status='OUT';
  if (damaged) item.damaged = true;
  if (remarks) item.remarks = (item.remarks ? (item.remarks+' | ') : '') + remarks;
  state.logs.push({ time: now(), action:'Issue', equipName:item.name, code:item.code, to: member, damaged, remarks, by: state.shift.opsOfficer, squad: state.shift.squad });
  issueRemarks.value=''; issueDamaged.checked=false; render(); save();
});

// Return
returnBtn.addEventListener('click', ()=>{
  if (!ensureShift()) return;
  const type = issueType.value;
  const code = issueCodeSelect.value;
  const damaged = issueDamaged.checked;
  const remarks = (issueRemarks.value||'').trim();
  if (!type || !code) return alert('Select type and code.');
  const item = state.equip.find(e=> e.code===code && e.type===type);
  if (!item) return alert('Unknown code.');
  if (!item.assignedTo) return alert('Item already IN.');
  const officer = item.assignedTo;
  item.assignedTo = null; item.status='IN';
  if (damaged) item.damaged = true;
  if (remarks) item.remarks = (item.remarks ? (item.remarks+' | ') : '') + remarks;
  state.logs.push({ time: now(), action:'Return', equipName:item.name, code:item.code, to: `SN ${officer}`, damaged, remarks, by: state.shift.opsOfficer, squad: state.shift.squad });
  issueRemarks.value=''; issueDamaged.checked=false; render(); save();
});

// Maintenance
addMaintBtn.addEventListener('click', ()=>{
  const code = (maintCode.value||'').trim(); if (!code) return alert('Enter equipment code.');
  const kind = maintType.value; const notes = maintNotes.value||'';
  state.maint.push({ time: now(), code, kind, notes, by: state.shift?state.shift.opsOfficer:'-' });
  state.logs.push({ time: now(), action:`Maintenance: ${kind}`, code, remarks:notes, by: state.shift?state.shift.opsOfficer:'-', squad: state.shift?state.shift.squad:'-' });
  const item = state.equip.find(e=> e.code===code);
  if (item){
    if (kind==='Repair Complete') item.damaged = false;
    if (kind==='Oil Change Due' && item.type==='MotorBike'){
      item.lastOilMileage = num(item.mileage)||item.lastOilMileage;
      item.lastOilDate = new Date().toISOString().slice(0,10);
    }
    if (notes) item.remarks = (item.remarks ? (item.remarks+' | ') : '') + notes;
  }
  maintCode.value=''; maintNotes.value=''; save();
});

// Data IO
exportBtn.addEventListener('click', ()=>{
  const blob = new Blob([JSON.stringify(state,null,2)], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `gcs-ops-data-${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.json`;
  a.click();
});
importFile.addEventListener('change', async (e)=>{
  const file = e.target.files[0]; if (!file) return;
  try {
    const text = await file.text(); const data = JSON.parse(text);
    state.equip = data.equip || state.equip;
    state.logs = (state.logs||[]).concat(data.logs||[]);
    state.maint = data.maint || state.maint;
    state.shift = data.shift || null;
    state.types = data.types || state.types;
    state.squads = data.squads || state.squads;
    state.roster = data.roster || state.roster;
    state.pin = data.pin || state.pin;
    state.settings = Object.assign(state.settings, data.settings||{});
    save();
  } catch(err){ alert('Import failed: '+err.message); }
});
clearAllBtn.addEventListener('click', ()=>{
  if (!confirm('Clear ALL local data on this device?')) return;
  store.reset(); localStorage.removeItem('ops-color'); localStorage.removeItem('ops-logo'); localStorage.removeItem('ops-theme'); location.reload();
});

// Report & email
printBtn.addEventListener('click', ()=> window.print());
emailBtn.addEventListener('click', ()=>{
  const subject = encodeURIComponent(`GCS OPS Report - ${state.shift ? state.shift.squad : ''} - ${new Date().toLocaleString()}`);
  const body = encodeURIComponent(document.getElementById('reportArea').innerText);
  location.href = `mailto:?subject=${subject}&body=${body}`;
});

// Modals: squads
const manageSquadsBtn = document.getElementById('manageSquadsBtn');
const closeSquadsBtn = document.getElementById('closeSquadsBtn');
const newSquadName = document.getElementById('newSquadName');
const addSquadBtn = document.getElementById('addSquadBtn');
const squadList = document.getElementById('squadList');
manageSquadsBtn.addEventListener('click', ()=>{ renderSquadList(); squadsModal.showModal(); });
closeSquadsBtn.addEventListener('click', ()=> squadsModal.close());
function renderSquadList(){
  squadList.innerHTML = '';
  state.squads.forEach((s, idx)=>{
    const li = document.createElement('li');
    li.style.display='flex'; li.style.gap='8px'; li.style.alignItems='center';
    li.innerHTML = `<strong>${s}</strong>`;
    const del = document.createElement('button'); del.textContent='Remove'; del.className='warn';
    del.addEventListener('click', ()=>{
      if (!confirm('Remove squad? Roster will be kept but squad hidden.')) return;
      state.squads.splice(idx,1); save();
    });
    li.appendChild(del);
    squadList.appendChild(li);
  });
}
addSquadBtn.addEventListener('click', ()=>{
  const name = (newSquadName.value||'').trim();
  if (!name) return;
  if (!state.squads.includes(name)) state.squads.push(name);
  newSquadName.value=''; save(); renderSquadList();
});

// Modals: roster
const rosterBtn = document.getElementById('rosterBtn');
const closeRosterBtn = document.getElementById('closeRosterBtn');
const rosterSquadSelect = document.getElementById('rosterSquadSelect');
const memberName = document.getElementById('memberName');
const memberSN = document.getElementById('memberSN');
const memberRole = document.getElementById('memberRole');
const addMemberBtn = document.getElementById('addMemberBtn');
const rosterTableBody = document.querySelector('#rosterTable tbody');

rosterBtn.addEventListener('click', ()=>{ rosterSquadSelect.value = squadSelect.value; renderRosterTable(); rosterModal.showModal(); });
closeRosterBtn.addEventListener('click', ()=> rosterModal.close());
function renderRosterTable(){
  const s = rosterSquadSelect.value;
  const list = rosterFor(s);
  rosterTableBody.innerHTML='';
  list.forEach((m, idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${m.sn}</td><td>${m.name}</td><td>${m.role}</td>
      <td><button data-i="${idx}" class="secondary">Remove</button></td>`;
    rosterTableBody.appendChild(tr);
  });
}
rosterSquadSelect.addEventListener('change', renderRosterTable);
addMemberBtn.addEventListener('click', ()=>{
  const s = rosterSquadSelect.value;
  const name = (memberName.value||'').trim();
  const sn = (memberSN.value||'').trim();
  const role = memberRole.value;
  if (!s || !name || !sn) return alert('Enter name and service number.');
  const list = rosterFor(s);
  if (list.some(m=> m.sn===sn)) return alert('Service number already exists.');
  list.push({ name, sn, role });
  memberName.value=''; memberSN.value='';
  save(); renderRosterTable(); renderOpsOptions();
});
rosterTableBody.addEventListener('click', (e)=>{
  const btn = e.target.closest('button'); if (!btn) return;
  const i = parseInt(btn.dataset.i,10);
  const s = rosterSquadSelect.value;
  rosterFor(s).splice(i,1);
  save(); renderRosterTable(); renderOpsOptions();
});

// Init
render();
