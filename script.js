
const STORAGE_KEY="focusGardenStateV1";
const PLANTS=[
{min:0,emoji:"🌱",name:"Seedling"},{min:25,emoji:"🌿",name:"Fresh Sprout"},
{min:50,emoji:"🌷",name:"Tulip"},{min:100,emoji:"🌻",name:"Sunflower"},
{min:180,emoji:"🌳",name:"Young Tree"},{min:300,emoji:"🌲",name:"Pine Tree"},
{min:500,emoji:"🌸",name:"Cherry Blossom"},{min:750,emoji:"🌴",name:"Rare Palm"},
{min:1000,emoji:"🏡",name:"Garden Sanctuary"}];
const REWARDS=[
{max:14,emoji:"🌱",name:"Seedling"},{max:29,emoji:"🌿",name:"Sprout"},
{max:44,emoji:"🌷",name:"Tulip"},{max:59,emoji:"🌻",name:"Sunflower"},
{max:89,emoji:"🌳",name:"Tree"},{max:119,emoji:"🌲",name:"Pine"},
{max:9999,emoji:"🌸",name:"Blossom"}];
const DEFAULT={selectedMinutes:25,remainingSeconds:1500,timerRunning:false,currentTask:"",xp:0,streak:0,lastFocusDate:null,dailyGoal:120,theme:"dark",sound:true,tasks:[],garden:[],history:[],unlocked:[]};
const ACHIEVEMENTS=[
{id:"first",icon:"🌱",name:"First Seed",desc:"Complete 1 session",test:s=>s.history.length>=1},
{id:"hundred",icon:"💯",name:"Deep Roots",desc:"Focus 100 total minutes",test:s=>totalMinutes(s)>=100},
{id:"streak3",icon:"🔥",name:"Three Day Flame",desc:"Reach a 3-day streak",test:s=>s.streak>=3},
{id:"streak7",icon:"🏆",name:"Weekly Warrior",desc:"Reach a 7-day streak",test:s=>s.streak>=7},
{id:"fivePlants",icon:"🪴",name:"Garden Starter",desc:"Grow 5 plants",test:s=>s.garden.length>=5},
{id:"twentyPlants",icon:"🌳",name:"Green Thumb",desc:"Grow 20 plants",test:s=>s.garden.length>=20},
{id:"level5",icon:"⭐",name:"Level Five",desc:"Reach level 5",test:s=>level(s.xp)>=5},
{id:"goal",icon:"🎯",name:"Goal Crusher",desc:"Hit your daily goal",test:s=>todayMinutes(s)>=s.dailyGoal}
];

const $=id=>document.getElementById(id);
let state=load();
let timerInterval=null;
let sessionDuration=state.selectedMinutes*60;
let deferredInstallPrompt=null;
let audioCtx=null,ambientNode=null;

function cloneDefault(){return JSON.parse(JSON.stringify(DEFAULT))}
function load(){try{return {...cloneDefault(),...JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")}}catch{return cloneDefault()}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}
function keyDate(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function totalMinutes(s=state){return s.history.reduce((a,x)=>a+x.minutes,0)}
function todayMinutes(s=state){const k=keyDate();return s.history.filter(x=>x.dateKey===k).reduce((a,x)=>a+x.minutes,0)}
function todaySessions(){const k=keyDate();return state.history.filter(x=>x.dateKey===k).length}
function level(xp){return Math.floor(xp/100)+1}
function stage(){let p=PLANTS[0],m=totalMinutes();for(const x of PLANTS)if(m>=x.min)p=x;return p}
function rewardPlant(m){return REWARDS.find(x=>m<=x.max)||REWARDS.at(-1)}
function xpFor(m){return Math.max(5,Math.round(m*1.1))}
function formatTimer(s){return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`}
function formatDate(iso){return new Date(iso).toLocaleString(undefined,{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"})}
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1700)}

function refreshStreak(){
 if(!state.lastFocusDate)return;
 const t=keyDate(); if(state.lastFocusDate===t)return;
 const y=new Date();y.setDate(y.getDate()-1);
 if(state.lastFocusDate!==keyDate(y))state.streak=0;
}
function updateStreak(){
 const t=keyDate();if(state.lastFocusDate===t)return;
 const y=new Date();y.setDate(y.getDate()-1);
 state.streak=state.lastFocusDate===keyDate(y)?state.streak+1:1;state.lastFocusDate=t;
}
function checkAchievements(){
 ACHIEVEMENTS.forEach(a=>{if(!state.unlocked.includes(a.id)&&a.test(state)){state.unlocked.push(a.id);toast(`Achievement: ${a.name} ${a.icon}`)}})
}

function render(){
 refreshStreak();
 $("timer").textContent=formatTimer(state.remainingSeconds);
 $("todayMinutes").textContent=`${todayMinutes()} min`;
 $("todaySessions").textContent=`${todaySessions()} session${todaySessions()===1?"":"s"}`;
 $("streak").textContent=`${state.streak} 🔥`;
 $("level").textContent=level(state.xp);
 $("xpText").textContent=`${state.xp%100} / 100 XP`;
 $("plantCount").textContent=state.garden.length;
 $("gardenCountLabel").textContent=`${state.garden.length} plant${state.garden.length===1?"":"s"}`;
 const p=stage();$("heroPlant").textContent=p.emoji;$("plantName").textContent=p.name;
 const n=PLANTS.find(x=>x.min>totalMinutes());$("plantHint").textContent=n?`${n.min-totalMinutes()} more minutes to ${n.name}`:"Your garden reached sanctuary status!";
 const goal=Math.min(100,Math.round(todayMinutes()/state.dailyGoal*100));
 $("goalBadge").textContent=`${goal}%`;$("goalProgress").style.width=`${goal}%`;$("goalText").textContent=`${todayMinutes()} / ${state.dailyGoal} focus minutes`;
 const prog=sessionDuration?(1-state.remainingSeconds/sessionDuration)*100:0;$("timerProgress").style.width=`${Math.max(0,Math.min(100,prog))}%`;
 $("currentTask").textContent=state.currentTask?`Current focus: ${state.currentTask}`:"No focus task selected";
 $("focusTask").value=state.currentTask||"";
 document.body.classList.toggle("light",state.theme==="light");
 $("themeToggle").textContent=state.theme==="light"?"☀️":"🌙";$("soundToggle").textContent=state.sound?"🔊":"🔇";
 document.querySelectorAll(".preset").forEach(b=>b.classList.toggle("active",Number(b.dataset.minutes)===state.selectedMinutes));
 renderWeekly();renderTasks();renderGarden();renderAchievements();renderHistory();save();
}

function renderWeekly(){
 const box=$("weeklyChart");box.innerHTML="";
 const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=keyDate(d);const min=state.history.filter(x=>x.dateKey===k).reduce((a,x)=>a+x.minutes,0);days.push({d,min})}
 const max=Math.max(30,...days.map(x=>x.min));
 days.forEach(({d,min})=>{const el=document.createElement("div");el.className="day-col";el.innerHTML=`<div class="bar-wrap"><div class="bar" title="${min} min" style="height:${Math.max(4,Math.round(min/max*100))}%"></div></div><div class="day-label">${d.toLocaleDateString(undefined,{weekday:"short"}).slice(0,2)}</div>`;box.appendChild(el)})
}
function renderTasks(){
 const box=$("taskList");box.innerHTML="";const arr=state.tasks.filter(t=>t.dateKey===keyDate());$("taskEmpty").classList.toggle("show",arr.length===0);
 arr.forEach(t=>{const el=document.createElement("div");el.className=`task-item ${t.done?"done":""}`;el.innerHTML=`<button class="task-check">${t.done?"✓":""}</button><div class="task-copy"><strong></strong><span>${t.xp} XP reward</span></div><button class="task-delete">✕</button>`;el.querySelector("strong").textContent=t.title;el.querySelector(".task-check").onclick=()=>toggleTask(t.id);el.querySelector(".task-delete").onclick=()=>{state.tasks=state.tasks.filter(x=>x.id!==t.id);render()};box.appendChild(el)})
}
function toggleTask(id){
 const t=state.tasks.find(x=>x.id===id);if(!t)return;
 if(!t.done){t.done=true;state.xp+=t.xp;toast(`Task complete +${t.xp} XP`)}else{t.done=false;state.xp=Math.max(0,state.xp-t.xp)}
 checkAchievements();render();
}
function renderGarden(){
 const box=$("gardenGrid");box.innerHTML="";$("gardenEmpty").classList.toggle("show",state.garden.length===0);
 state.garden.slice().reverse().slice(0,25).forEach(p=>{const el=document.createElement("div");el.className="plant-card";el.title=`${p.minutes} min • ${formatDate(p.createdAt)}`;el.innerHTML=`<div><div class="emoji">${p.emoji}</div><small>${p.name}</small></div>`;box.appendChild(el)})
}
function renderAchievements(){
 const box=$("achievementGrid");box.innerHTML="";
 ACHIEVEMENTS.forEach(a=>{const on=state.unlocked.includes(a.id);const el=document.createElement("div");el.className=`achievement ${on?"unlocked":""}`;el.innerHTML=`<div class="icon">${a.icon}</div><div><strong>${a.name}</strong><span>${a.desc}</span></div>`;box.appendChild(el)});
 $("achievementCount").textContent=`${state.unlocked.length} unlocked`;
}
function renderHistory(){
 const box=$("historyList");box.innerHTML="";$("historyEmpty").classList.toggle("show",state.history.length===0);
 state.history.slice().reverse().slice(0,20).forEach(h=>{const el=document.createElement("div");el.className="history-item";el.innerHTML=`<div class="hicon">${h.plantEmoji}</div><div><strong></strong><span>${formatDate(h.completedAt)}</span></div><div class="mins">${h.minutes} min</div>`;el.querySelector("strong").textContent=h.task||"Focus session";box.appendChild(el)})
}

function setDuration(m){
 if(state.timerRunning){toast("Pause or reset before changing duration");return}
 state.selectedMinutes=m;state.remainingSeconds=m*60;sessionDuration=m*60;render();
}
function startTimer(){
 if(state.timerRunning)return;state.timerRunning=true;$("sessionChip").textContent="Focus in progress";playStart();
 timerInterval=setInterval(()=>{if(state.remainingSeconds>0){state.remainingSeconds--;$("timer").textContent=formatTimer(state.remainingSeconds);$("timerProgress").style.width=`${(1-state.remainingSeconds/sessionDuration)*100}%`;if(state.remainingSeconds%15===0)save()}else completeSession()},1000)
}
function pauseTimer(){if(!state.timerRunning)return;clearInterval(timerInterval);timerInterval=null;state.timerRunning=false;$("sessionChip").textContent="Paused";save()}
function resetTimer(){clearInterval(timerInterval);timerInterval=null;state.timerRunning=false;state.remainingSeconds=state.selectedMinutes*60;sessionDuration=state.selectedMinutes*60;$("sessionChip").textContent="Focus Session";render()}
function completeSession(){
 clearInterval(timerInterval);timerInterval=null;state.timerRunning=false;
 const m=state.selectedMinutes,r=rewardPlant(m),earned=xpFor(m),now=new Date().toISOString();
 state.xp+=earned;updateStreak();
 state.history.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),minutes:m,task:state.currentTask,completedAt:now,dateKey:keyDate(),plantEmoji:r.emoji,plantName:r.name});
 state.garden.push({emoji:r.emoji,name:r.name,minutes:m,createdAt:now});
 state.remainingSeconds=m*60;sessionDuration=m*60;checkAchievements();save();
 $("celebratePlant").textContent=r.emoji;$("rewardPlant").textContent=r.emoji;$("rewardXp").textContent=`+${earned}`;
 $("completeText").textContent=`You focused for ${m} minutes${state.currentTask?` on “${state.currentTask}”`:""}.`;
 $("completeModal").classList.add("show");$("sessionChip").textContent="Session complete";playComplete();render();
}

const open=id=>$(id).classList.add("show"),close=id=>$(id).classList.remove("show");
document.querySelectorAll(".preset").forEach(b=>b.onclick=()=>setDuration(Number(b.dataset.minutes)));
$("startBtn").onclick=startTimer;$("pauseBtn").onclick=pauseTimer;$("resetBtn").onclick=resetTimer;
$("saveFocusTask").onclick=()=>{state.currentTask=$("focusTask").value.trim();render();toast("Focus task saved")};
$("focusTask").addEventListener("keydown",e=>{if(e.key==="Enter")$("saveFocusTask").click()});
$("addTaskBtn").onclick=()=>open("taskModal");
$("createTaskBtn").onclick=()=>{const title=$("newTaskTitle").value.trim();if(!title){toast("Add a task title");return}state.tasks.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),title,xp:Number($("newTaskXp").value),done:false,dateKey:keyDate()});$("newTaskTitle").value="";close("taskModal");render();toast("Task added")};
$("editGoalBtn").onclick=()=>{$("goalInput").value=state.dailyGoal;open("goalModal")};
$("saveGoalBtn").onclick=()=>{state.dailyGoal=Math.max(10,Math.min(720,Number($("goalInput").value)||120));close("goalModal");render();toast("Daily goal updated")};
$("settingsBtn").onclick=()=>open("settingsModal");
$("applyCustomBtn").onclick=()=>{setDuration(Math.max(1,Math.min(240,Number($("customMinutes").value)||25)));close("settingsModal");toast("Custom timer applied")};
$("themeToggle").onclick=()=>{state.theme=state.theme==="light"?"dark":"light";render()};
$("soundToggle").onclick=()=>{state.sound=!state.sound;if(!state.sound)stopAmbient();else startAmbient();render()};
$("continueBtn").onclick=()=>{close("completeModal");$("sessionChip").textContent="Focus Session"};
$("clearHistoryBtn").onclick=()=>{if(confirm("Clear focus history? Garden and XP will stay.")){state.history=[];render();toast("History cleared")}};
$("resetAllBtn").onclick=()=>{if(confirm("Reset all Focus Garden data?")){localStorage.removeItem(STORAGE_KEY);state=cloneDefault();close("settingsModal");resetTimer();render();toast("All data reset")}};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>close(b.dataset.close));
document.querySelectorAll(".modal").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)close(m.id)}));

$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`focus-garden-backup-${keyDate()}.json`;a.click();URL.revokeObjectURL(a.href);toast("Backup exported")};
$("importFile").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{state={...cloneDefault(),...JSON.parse(await f.text())};state.timerRunning=false;sessionDuration=state.selectedMinutes*60;render();toast("Backup imported")}catch{alert("Invalid Focus Garden backup file.")}e.target.value=""});

function ensureAudio(){if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)()}
function tone(freq,d=.08,v=.04){if(!state.sound)return;try{ensureAudio();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=freq;o.type="sine";g.gain.setValueAtTime(v,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+d);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+d)}catch{}}
function playStart(){tone(440,.08);setTimeout(()=>tone(660,.1),90)}
function playComplete(){tone(523,.1);setTimeout(()=>tone(659,.1),110);setTimeout(()=>tone(784,.18),220)}
function startAmbient(){if(!state.sound||ambientNode)return;try{ensureAudio();const g=audioCtx.createGain(),o=audioCtx.createOscillator();g.gain.value=.012;o.frequency.value=174;o.type="sine";o.connect(g);g.connect(audioCtx.destination);o.start();ambientNode={o,g}}catch{}}
function stopAmbient(){if(ambientNode){try{ambientNode.o.stop()}catch{}ambientNode=null}}

window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstallPrompt=e;$("installBtn").classList.remove("hidden")});
$("installBtn").onclick=async()=>{if(!deferredInstallPrompt)return;deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;$("installBtn").classList.add("hidden")};
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./service-worker.js").catch(()=>{});

if(state.timerRunning){state.timerRunning=false;state.remainingSeconds=state.selectedMinutes*60;toast("Previous timer reset safely")}
sessionDuration=state.selectedMinutes*60;
render();
