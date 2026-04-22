/* =============================================
   STATE & CONSTANTS
   ============================================= */
let courses = [];
let selectedSections = {};
let expandedCourses = {};
let lastCalculatedResults = [];

const COLORS = ['#6366f1','#f59e0b','#10b981','#f43f5e','#8b5cf6','#06b6d4','#d946ef','#ec4899'];
const DAYS = ['Mon','Tue','Wed','Thu','Fri'];
const TT_START = 8, TT_END = 20, PX_H = 72;

/* =============================================
   WIZARD NAVIGATION
   ============================================= */
function nextStep(from, to) {
  document.getElementById('step-'+from).classList.remove('active');
  document.getElementById('step-'+to).classList.add('active');
  if (to === 'manual') renderManualList();
}

function showSetup() {
  const overlay = document.getElementById('setup-overlay');
  overlay.classList.remove('hidden');
  document.querySelectorAll('.wizard-step').forEach(s => s.classList.remove('active'));
  document.getElementById('step-manual').classList.add('active');
  renderManualList();
}

function finishSetup() {
  if (!courses.length) return alert('Add at least one course first.');
  document.getElementById('setup-overlay').classList.add('hidden');
  saveState(); renderAll();
}

/* =============================================
   DEMO
   ============================================= */
function loadDemo() {
  courses = [
    { id:'demo1', code:'MATH 101', name:'Calculus I', color:COLORS[0], sections:[
      { id:'d1s1', label:'Sec 01 · Lecture', instructor:'Dr. Smith', meetings:[{days:['Mon','Wed'],start:'10:00',end:'11:20'}] },
      { id:'d1s2', label:'Sec 02 · Lecture', instructor:'Dr. Smith', meetings:[{days:['Tue','Thu'],start:'13:00',end:'14:20'}] }
    ]},
    { id:'demo2', code:'CS 201', name:'Data Structures', color:COLORS[1], sections:[
      { id:'d2s1', label:'Sec 01', instructor:'Prof. Jones', meetings:[{days:['Mon','Wed','Fri'],start:'09:00',end:'09:50'}] },
      { id:'d2s2', label:'Sec 02', instructor:'Prof. Jones', meetings:[{days:['Mon','Wed'],start:'14:00',end:'15:20'}] }
    ]},
    { id:'demo3', code:'PHYS 102', name:'Physics II', color:COLORS[2], sections:[
      { id:'d3s1', label:'Sec 01 + Lab', instructor:'Dr. Lee', meetings:[{days:['Tue','Thu'],start:'09:00',end:'10:20'},{days:['Fri'],start:'09:00',end:'11:50'}] },
      { id:'d3s2', label:'Sec 02 + Lab', instructor:'Dr. Lee', meetings:[{days:['Tue','Thu'],start:'11:00',end:'12:20'},{days:['Wed'],start:'13:00',end:'15:50'}] }
    ]},
    { id:'demo4', code:'ENG 110', name:'Academic Writing', color:COLORS[3], sections:[
      { id:'d4s1', label:'Sec 01', instructor:'Prof. Adams', meetings:[{days:['Mon','Wed'],start:'11:30',end:'12:50'}] },
      { id:'d4s2', label:'Sec 02', instructor:'Prof. Adams', meetings:[{days:['Tue','Thu'],start:'15:00',end:'16:20'}] }
    ]}
  ];
  finishSetup();
}

/* =============================================
   COURSE MODAL
   ============================================= */
function openCourseModal() {
  document.getElementById('input-code').value = '';
  document.getElementById('input-name').value = '';
  document.getElementById('course-modal').classList.remove('hidden');
  document.getElementById('input-code').focus();
}

function saveCourse() {
  const code = document.getElementById('input-code').value.trim();
  const name = document.getElementById('input-name').value.trim();
  if (!code || !name) return;
  courses.push({ id:'c'+Date.now(), code, name, color:COLORS[courses.length%COLORS.length], sections:[] });
  closeModal('course-modal');
  saveState();
  if (!document.getElementById('setup-overlay').classList.contains('hidden')) renderManualList();
  else renderAll();
}

function removeCourse(id) {
  courses = courses.filter(c => c.id !== id);
  delete selectedSections[id];
  saveState();
  if (!document.getElementById('setup-overlay').classList.contains('hidden')) renderManualList();
  renderAll();
}

/* =============================================
   SECTION MODAL (proper form, no prompt!)
   ============================================= */
function openSectionModal(courseId) {
  document.getElementById('section-course-id').value = courseId;
  document.getElementById('input-sec-label').value = '';
  document.getElementById('input-sec-instructor').value = '';
  document.getElementById('input-sec-start').value = '09:00';
  document.getElementById('input-sec-end').value = '10:20';
  document.querySelectorAll('.day-toggle').forEach(d => d.classList.remove('active'));
  document.getElementById('section-modal').classList.remove('hidden');
}

function toggleDay(el) { el.classList.toggle('active'); }

function saveSection() {
  const cid = document.getElementById('section-course-id').value;
  const label = document.getElementById('input-sec-label').value.trim() || 'Section';
  const instr = document.getElementById('input-sec-instructor').value.trim() || 'TBD';
  const start = document.getElementById('input-sec-start').value;
  const end = document.getElementById('input-sec-end').value;
  const days = [...document.querySelectorAll('.day-toggle.active')].map(d => d.dataset.day);
  if (!days.length || !start || !end) return alert('Select at least one day and set times.');
  const course = courses.find(c => c.id === cid);
  if (!course) return;
  course.sections.push({ id:'s'+Date.now(), label, instructor:instr, meetings:[{days,start,end}] });
  closeModal('section-modal');
  saveState();
  if (!document.getElementById('setup-overlay').classList.contains('hidden')) renderManualList();
  else renderAll();
}

function removeSection(cid, sid) {
  const course = courses.find(c => c.id === cid);
  if (course) course.sections = course.sections.filter(s => s.id !== sid);
  if (selectedSections[cid] === sid) delete selectedSections[cid];
  saveState();
  if (!document.getElementById('setup-overlay').classList.contains('hidden')) renderManualList();
  renderAll();
}

/* =============================================
   MANUAL LIST (in setup wizard)
   ============================================= */
function renderManualList() {
  const el = document.getElementById('manual-course-list');
  if (!courses.length) {
    el.innerHTML = '<div style="text-align:center;color:var(--text-muted);padding:2rem;">No courses yet. Click "+ Add Course" to begin.</div>';
    return;
  }
  el.innerHTML = courses.map(c => `
    <div style="background:var(--bg-surface);border:1px solid var(--border);border-radius:var(--radius-lg);padding:14px;margin-bottom:10px;">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
        <div style="width:4px;height:28px;border-radius:99px;background:${c.color}"></div>
        <div style="flex:1"><div style="font-weight:700;font-size:0.85rem;">${c.code}</div><div style="font-size:0.75rem;color:var(--text-secondary)">${c.name}</div></div>
        <button class="btn btn-danger btn-sm" onclick="removeCourse('${c.id}')">Delete</button>
      </div>
      ${c.sections.map(s => `
        <div style="display:flex;align-items:center;gap:8px;padding:6px 8px;background:var(--bg-card);border-radius:var(--radius-sm);margin-bottom:4px;font-size:0.78rem;">
          <div style="flex:1">${s.label} — ${s.meetings.map(m=>m.days.join('/')+' '+m.start+'-'+m.end).join(', ')}</div>
          <button class="btn btn-ghost btn-sm" onclick="removeSection('${c.id}','${s.id}')">✕</button>
        </div>
      `).join('')}
      <button class="btn btn-ghost btn-sm" style="margin-top:4px;" onclick="openSectionModal('${c.id}')">+ Add Section</button>
    </div>
  `).join('');
}

/* =============================================
   BULK IMPORT
   ============================================= */
function processBulk() {
  const text = document.getElementById('bulk-input').value;
  if (!text.trim()) return;
  const lines = text.split('\n');
  let cur = null;
  lines.forEach(line => {
    line = line.trim();
    if (!line) return;
    const cm = line.match(/^([A-Z]{2,4}\s?\d{3,4})\s+(.+)/i);
    if (cm) {
      cur = { id:'c'+Date.now()+Math.random(), code:cm[1].toUpperCase(), name:cm[2].trim(), color:COLORS[courses.length%COLORS.length], sections:[] };
      courses.push(cur);
      return;
    }
    if (!cur) return;
    const tm = line.match(/(\d{1,2}:\d{2})\s*(?:AM|PM)?\s*-\s*(\d{1,2}:\d{2})\s*(?:AM|PM)?/i);
    const dm = line.match(/(Mon|Tue|Wed|Thu|Fri)/gi);
    if (tm && dm) {
      cur.sections.push({ id:'s'+Date.now()+Math.random(), label:line.split(/(Mon|Tue|Wed|Thu|Fri)/i)[0].trim()||'Section', instructor:'TBD', meetings:[{days:dm,start:tm[1],end:tm[2]}] });
    }
  });
  finishSetup();
}

function handleFileUpload(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = ev => { document.getElementById('bulk-input').value = ev.target.result; processBulk(); };
  r.readAsText(f);
}

/* =============================================
   CORE LOGIC
   ============================================= */
function timeToMin(t) { if(!t)return 0; const[h,m]=t.split(':').map(Number); return h*60+m; }
function minToTop(m) { return ((m-TT_START*60)/60)*PX_H; }
function fmt12(t) { let[h,m]=t.split(':').map(Number); const a=h>=12?'PM':'AM'; h=h%12||12; return h+':'+String(m).padStart(2,'0')+' '+a; }
function getSec(cid,sid) { return courses.find(c=>c.id===cid)?.sections.find(s=>s.id===sid); }

function meetingsOverlap(a,b) {
  if (!a.days.some(d=>b.days.includes(d))) return false;
  return timeToMin(a.start)<timeToMin(b.end) && timeToMin(b.start)<timeToMin(a.end);
}
function secsConflict(a,b) {
  for (const ma of a.meetings) for (const mb of b.meetings) if (meetingsOverlap(ma,mb)) return true;
  return false;
}
function getConflicts() {
  const c={}, e=Object.entries(selectedSections);
  for (let i=0;i<e.length;i++) for (let j=i+1;j<e.length;j++) {
    const sa=getSec(e[i][0],e[i][1]), sb=getSec(e[j][0],e[j][1]);
    if (sa&&sb&&secsConflict(sa,sb)) { (c[e[i][1]]=c[e[i][1]]||[]).push(e[j][1]); (c[e[j][1]]=c[e[j][1]]||[]).push(e[i][1]); }
  }
  return c;
}

/* =============================================
   SIDEBAR
   ============================================= */
function renderSidebar() {
  const el = document.getElementById('courses-list');
  if (!courses.length) { el.innerHTML='<div class="tt-empty"><div class="icon">📚</div><div>No courses added yet.</div></div>'; return; }
  const conflicts = getConflicts();
  el.innerHTML = courses.map(c => {
    const open = expandedCourses[c.id] ?? true;
    const sel = selectedSections[c.id];
    return `<div class="course-card ${open?'open':''}" id="cc-${c.id}">
      <div class="course-card-header" onclick="toggleCourse('${c.id}')">
        <div class="course-color-bar" style="background:${c.color}"></div>
        <div class="course-card-title"><div class="course-code">${c.code}</div><div class="course-name">${c.name}</div></div>
        <span class="course-expand-icon">▾</span>
      </div>
      <div class="course-sections">
        ${c.sections.map(s => {
          const isSel = sel===s.id, isCon = isSel&&conflicts[s.id];
          return `<div class="section-option ${isSel?'selected':''} ${isCon?'conflict':''}" onclick="toggleSection('${c.id}','${s.id}')">
            <div class="section-radio"></div>
            <div class="section-info">
              <div class="section-label">${s.label}</div>
              <div class="section-times">${s.meetings.map(m=>m.days.map(d=>'<span class="day-chip">'+d+'</span>').join('')+' '+fmt12(m.start)+'–'+fmt12(m.end)).join('<br>')}</div>
              <div style="font-size:0.65rem;color:var(--text-muted);margin-top:2px">${s.instructor}</div>
            </div>
          </div>`;
        }).join('')}
        <button class="btn btn-ghost btn-sm" style="margin-top:4px;width:100%;" onclick="openSectionModal('${c.id}')">+ Add Section</button>
      </div>
    </div>`;
  }).join('');
}

function toggleCourse(id) { expandedCourses[id]=!(expandedCourses[id]??true); renderSidebar(); }
function toggleSection(cid,sid) {
  selectedSections[cid]===sid ? delete selectedSections[cid] : selectedSections[cid]=sid;
  saveState(); renderAll();
}

/* =============================================
   TIMETABLE
   ============================================= */
function renderTimetable() {
  const body = document.getElementById('tt-body');
  body.innerHTML = '';
  const totalH = TT_END - TT_START, totalPx = totalH * PX_H;

  // Gutter
  const g = document.createElement('div');
  g.className = 'tt-gutter-col'; g.style.height = totalPx+'px';
  for (let h=TT_START; h<TT_END; h++) {
    const l = document.createElement('div'); l.className='tt-hour-label';
    const h12=h%12||12; l.textContent = h12+(h<12?'am':'pm');
    g.appendChild(l);
  }
  body.appendChild(g);

  const conflicts = getConflicts();
  let hasBlocks = false;

  DAYS.forEach(day => {
    const col = document.createElement('div');
    col.className = 'tt-day-col'; col.style.height = totalPx+'px';
    // Grid lines
    for (let h=0;h<=totalH;h++) { const ln=document.createElement('div'); ln.className='tt-hour-line'; ln.style.top=(h*PX_H)+'px'; col.appendChild(ln); }

    courses.forEach(c => {
      const sid=selectedSections[c.id]; if(!sid) return;
      const sec=getSec(c.id,sid); if(!sec) return;
      hasBlocks = true;
      const isCon = conflicts[sid]?.length>0;
      sec.meetings.forEach((m,mi) => {
        if (!m.days.includes(day)) return;
        const sMin=timeToMin(m.start), eMin=timeToMin(m.end);
        const top=minToTop(sMin), h=((eMin-sMin)/60)*PX_H;
        const b = document.createElement('div');
        b.className = 'tt-block'+(isCon?' conflict-block':'');
        b.style.cssText = `top:${top}px;height:${Math.max(h,24)}px;background:${c.color}22;border-left:3px solid ${c.color};color:${c.color};`;
        const type = mi===0?(sec.meetings.length>1?'Lecture':'Class'):'Lab';
        b.innerHTML = `<div class="block-course">${c.code}</div>${h>35?'<div class="block-type">'+type+'</div>':''}${h>52?'<div class="block-time">'+fmt12(m.start)+'–'+fmt12(m.end)+'</div>':''}`;
        b.onclick = () => toggleSection(c.id,sid);
        col.appendChild(b);
      });
    });
    body.appendChild(col);
  });

  if (!hasBlocks) {
    const empty = document.createElement('div'); empty.className='tt-empty';
    empty.innerHTML = '<div class="icon">📅</div><div class="text">Select sections from the sidebar to build your schedule</div>';
    body.appendChild(empty);
  }
}

/* =============================================
   OPTIMIZER
   ============================================= */
function runOptimizer() {
  if (!courses.length) return;
  const choices = courses.filter(c=>c.sections.length>0).map(c=>c.sections.map(s=>({cid:c.id,sid:s.id})));
  if (!choices.length) return;
  
  const results = [];
  (function rec(i,picked) {
    if (i===choices.length) { results.push([...picked]); return; }
    for (const opt of choices[i]) {
      const sa=getSec(opt.cid,opt.sid);
      let ok=true;
      for (const p of picked) { const sb=getSec(p.cid,p.sid); if(secsConflict(sa,sb)){ok=false;break;} }
      if (ok) rec(i+1,[...picked,opt]);
    }
  })(0,[]);

  // Score all possible valid combinations
  lastCalculatedResults = results.map(combo => {
    const allM=[]; combo.forEach(x=>{const s=getSec(x.cid,x.sid);s.meetings.forEach(m=>allM.push(m));});
    const daysSet=new Set(); allM.forEach(m=>m.days.forEach(d=>daysSet.add(d)));
    const starts=allM.map(m=>timeToMin(m.start)), ends=allM.map(m=>timeToMin(m.end));
    const earliest=Math.min(...starts);
    let gap=0;
    DAYS.forEach(d=>{const dm=allM.filter(m=>m.days.includes(d));if(dm.length<2)return;dm.sort((a,b)=>timeToMin(a.start)-timeToMin(b.start));for(let i=1;i<dm.length;i++)gap+=Math.max(0,timeToMin(dm[i].start)-timeToMin(dm[i-1].end));});
    const score = daysSet.size*200 + gap*0.5 - earliest*0.2;
    return {combo, days:daysSet.size, earliest, gap:Math.round(gap), score:Math.round(score)};
  }).sort((a,b)=>a.score-b.score);

  document.getElementById('optimizer-modal').classList.remove('hidden');
  refreshOptimizerResults();
}

function refreshOptimizerResults() {
  const noFridays = document.getElementById('filter-no-friday')?.checked;
  const noEarly = document.getElementById('filter-no-early')?.checked;
  
  let filtered = lastCalculatedResults;
  
  if (noFridays) {
    filtered = filtered.filter(res => !res.combo.some(c => {
      const sec = getSec(c.cid, c.sid);
      return sec.meetings.some(m => m.days.includes('Fri'));
    }));
  }
  
  if (noEarly) {
    filtered = filtered.filter(res => !res.combo.some(c => {
      const sec = getSec(c.cid, c.sid);
      // Exclude if any meeting starts at 9:00 AM or earlier (<= 540 mins)
      return sec.meetings.some(m => timeToMin(m.start) <= 540);
    }));
  }

  showResults(filtered.slice(0, 10));
}

function showResults(scored) {
  const el=document.getElementById('optimizer-results');
  if (!scored.length) { el.innerHTML='<div class="no-results"><div class="icon">😔</div><div>No conflict-free combinations found.</div></div>'; return; }
  el.innerHTML = scored.map((r,i) => {
    const rank = i===0?'🥇':i===1?'🥈':i===2?'🥉':'#'+(i+1);
    const rankCls = i===0?'rank-1':i===1?'rank-2':i===2?'rank-3':'rank-other';
    const h=Math.floor(r.earliest/60), m12=h%12||12, ap=h>=12?'PM':'AM';
    const startStr=m12+':'+String(r.earliest%60).padStart(2,'0')+' '+ap;
    const rows=r.combo.map(x=>{const c=courses.find(cr=>cr.id===x.cid),s=getSec(x.cid,x.sid);
      return `<div class="opt-section-row"><div class="opt-color-dot" style="background:${c.color}"></div><div class="opt-course-code">${c.code}</div><div class="opt-section-detail">${s.label} — ${s.meetings.map(m=>m.days.join('/')+' '+fmt12(m.start)).join(' + ')}</div></div>`;
    }).join('');
    return `<div class="opt-result-card ${i===0?'best-pick':''}">
      <div class="opt-rank"><div class="rank-badge ${rankCls}">${rank}</div><strong style="font-size:0.88rem">Schedule ${i+1}</strong>
        <div class="opt-score"><span class="score-chip">📅 ${r.days} days</span><span class="score-chip">🕐 ${startStr}</span><span class="score-chip">⏸ ${Math.round(r.gap/60*10)/10}h gaps</span></div>
      </div>
      <div class="opt-sections-list">${rows}</div>
      <button class="btn btn-primary btn-sm opt-apply-btn" onclick='applyCombo(${JSON.stringify(r.combo)})'>${i===0?'⭐ Apply Best':'Apply'}</button>
    </div>`;
  }).join('');
}

function applyCombo(combo) {
  selectedSections={}; combo.forEach(x=>selectedSections[x.cid]=x.sid);
  saveState(); renderAll(); closeModal('optimizer-modal');
}

/* =============================================
   UTILITIES
   ============================================= */
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }
function clearData() { if(!confirm('Clear all course data?'))return; courses=[]; selectedSections={}; expandedCourses={}; saveState(); location.reload(); }
function saveState() { localStorage.setItem('so_courses',JSON.stringify(courses)); localStorage.setItem('so_sel',JSON.stringify(selectedSections)); }
function loadState() {
  try { const c=localStorage.getItem('so_courses'),s=localStorage.getItem('so_sel'); if(c)courses=JSON.parse(c); if(s)selectedSections=JSON.parse(s); } catch(e){}
  if (courses.length) { document.getElementById('setup-overlay').classList.add('hidden'); renderAll(); }
}
function renderAll() { renderSidebar(); renderTimetable(); }

window.addEventListener('DOMContentLoaded', loadState);
