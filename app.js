const app = {
  commands: [
    ["BECOME THE PERSON YOUR FUTURE REQUIRES.", "The next decision matters more than the last mistake."],
    ["MASTER YOURSELF.", "Lead yourself first. Everything else follows."],
    ["BUILD YOUR FUTURE.", "Your future is built by the standards you keep today."],
    ["STAY ON THE PATH.", "Progress is practiced, not perfected."],
    ["PROTECT YOUR ENERGY.", "Not every battle deserves your attention."],
    ["FOCUS ON WHAT MATTERS.", "Attention is your most valuable asset."],
    ["THE PAUSE IS POWER.", "Response protects what reaction can damage."],
    ["DISCIPLINE CREATES FREEDOM.", "Small promises kept become identity."],
    ["THE NEXT DECISION MATTERS.", "One clear choice can change the direction of the day."],
    ["OPERATE IN FLOW.", "Align effort with purpose and move with intention."]
  ],
  lockSets: [
    {morning:"PROTECT YOUR ENERGY.", midday:"THE NEXT DECISION MATTERS.", evening:"REFLECT. LEARN. REALIGN."},
    {morning:"MASTER YOURSELF.", midday:"FOCUS ON WHAT MATTERS.", evening:"REST. RESET. RETURN."},
    {morning:"BEGIN WITH PURPOSE.", midday:"CHOOSE ONE CLEAR STEP.", evening:"PROGRESS BEATS PERFECTION."},
    {morning:"BUILD YOUR FUTURE.", midday:"SERVE THE MISSION.", evening:"STAY ON THE PATH."}
  ],
  reflections: [
    {cat:"SELF-MASTERY", t:"The Pause", b:"The pause is not weakness. It is self-command. In the space between emotion and action, you decide whether ego or wisdom leads.", p:["Name the emotion","Breathe before speaking","Choose the future over the moment"], q:"Where do I need more pause today?"},
    {cat:"DISCIPLINE", t:"Standards Over Moods", b:"Discipline is the decision to honor your future even when your current mood wants comfort.", p:["Keep one promise","Reduce one distraction","Finish one priority"], q:"Where did my mood try to negotiate with my standards?"},
    {cat:"PURPOSE", t:"Mission Leads Mood", b:"Purpose gives energy direction. When emotion gets loud, values become the compass.", p:["Name today's mission","Remove one distraction","Take one aligned step"], q:"What matters most today?"},
    {cat:"RECOVERY", t:"Rebuilding Without Shame", b:"Recovery is proof that you are willing to become honest. The rebuilt version of you does not need to hate the old version. It needs to learn from it.", p:["Tell the truth to yourself","Release one shame story","Take one grounded action"], q:"What am I learning to forgive?"},
    {cat:"LEADERSHIP", t:"Lead Yourself First", b:"Strong leaders create stability, not fear. Leadership begins with regulating yourself before expecting others to trust your direction.", p:["Lower your tone","Listen fully","Choose clarity over control"], q:"How did my emotional state affect others today?"}
  ],
  flows: {
    Reset: {seconds:60, t:"The Pressure Reset", o:"Pressure does not require panic. Let the body slow down before the mind decides what the moment means.", p:["Inhale slowly through the nose","Relax the jaw and shoulders","Choose one calm next action"], a:"I can pause before I respond."},
    Focus: {seconds:180, t:"Return to Focus", o:"Attention is your most valuable asset. Bring it back to the one thing that matters now.", p:["Close one distraction","Name the priority","Work for one clean block"], a:"I focus on what matters."},
    Recovery: {seconds:600, t:"Rebuild Calm", o:"You are not behind. You are rebuilding. Confidence returns when actions begin matching values again.", p:["Release yesterday for one minute","Name one honest step","Let that be enough"], a:"Small steps rebuild trust."}
  },
  path: [
    ["1", "Master Yourself First", "You cannot lead your life if you cannot lead yourself.", ["Pause before reacting","Keep one private standard","Choose response over reaction"]],
    ["4", "Protect Your Energy", "Attention is your most valuable asset.", ["Eliminate one distraction","Protect one priority","Create one moment of silence"]],
    ["5", "Serve the Mission", "Purpose over pride. Mission over mood. Direction over ego.", ["Name the mission","Release the need to prove","Act with purpose"]],
    ["10", "Focus on What Matters", "Eliminate distractions and return to the priority that moves the future forward.", ["Pick one priority","Close one loop","Move without noise"]],
    ["16", "Operate in Flow", "Align effort with purpose. Let focus, calm, and discipline work together.", ["Breathe","Choose the next action","Move with intention"]],
    ["17", "Stay on the Path", "The journey never ends. Practice is the path.", ["Return after distraction","Learn without shame","Take one honest step"]]
  ],
  shadows: ["What am I giving attention to that no longer serves me?", "Where did ego try to take the wheel today?", "Where did I confuse control with strength?", "What emotion did I avoid by becoming reactive?", "What outcome do I need to release?", "Where does ambition need more wisdom?"]
};

let state = JSON.parse(localStorage.getItem('commandV7')) || {entries:[], favorites:[], ritual:{reflection:false, flow:false, path:false}, reflectionIndex:0, pathIndex:0, lockSetIndex:0, selectedLock:'morning', used:{commands:[], shadows:[]}};
let timer=null, timerRemaining=60, currentCommand=app.commands[0], currentLockText="PROTECT YOUR ENERGY.";

function save(){localStorage.setItem('commandV7', JSON.stringify(state));}
function setText(id,v){const e=document.getElementById(id); if(e)e.textContent=v;}
function openModal(t,b){setText('modalTitle',t); setText('modalBody',b); document.getElementById('modal').classList.add('show');}
function closeModal(){document.getElementById('modal').classList.remove('show');}
function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); document.getElementById(id)?.classList.add('active'); document.querySelectorAll('.nav').forEach(n=>n.classList.remove('active')); [...document.querySelectorAll('.nav')].find(n=>n.getAttribute('onclick')?.includes(`'${id}'`))?.classList.add('active'); updateProgress(); if(id==='lock') drawWallpaper();}
function pickNoRepeat(key,list){state.used[key]=state.used[key]||[]; if(state.used[key].length>=list.length)state.used[key]=[]; const available=list.map((_,i)=>i).filter(i=>!state.used[key].includes(i)); const idx=available[Math.floor(Math.random()*available.length)]; state.used[key].push(idx); save(); return {item:list[idx], index:idx};}
function currentRotation(){const h=new Date().getHours(); if(h<12) return {slot:'morning', label:'Morning Command', next:'Next rotation 12:00 PM'}; if(h<20) return {slot:'midday', label:'Midday Command', next:'Next rotation 8:00 PM'}; return {slot:'evening', label:'Evening Command', next:'Next rotation 6:00 AM'};}
function syncRotation(){const r=currentRotation(); const set=app.lockSets[state.lockSetIndex % app.lockSets.length]; currentLockText=set[r.slot]; setText('rotationLabel',r.label); setText('nextRotation',r.next); setText('activeCommand',set[r.slot]); setText('activeThought', r.slot==='morning'?'Start with intention.':r.slot==='midday'?'Return to what matters.':'Close the day with honesty.'); setText('widgetPreviewText',set[r.slot]); currentCommand=[set[r.slot], document.getElementById('activeThought')?.textContent||''];}
function newCommand(){const picked=pickNoRepeat('commands', app.commands); currentCommand=picked.item; setText('activeCommand',currentCommand[0]); setText('activeThought',currentCommand[1]); setText('widgetPreviewText',currentCommand[0]); currentLockText=currentCommand[0]; drawWallpaper();}
function saveCommand(){state.favorites.unshift({type:'Command', text:document.getElementById('activeCommand').textContent, date:new Date().toLocaleString()}); save(); renderFavorites(); openModal('Saved','Command saved.');}
function shareCommand(){const text=`${document.getElementById('activeCommand').textContent}\n\nCOMMAND — Master Yourself. Build Your Future.`; if(navigator.share){navigator.share({text});} else {navigator.clipboard?.writeText(text); openModal('Copied','Command copied.');}}
function generateLockSet(){state.lockSetIndex=(state.lockSetIndex+1)%app.lockSets.length; save(); renderLockSet(); syncRotation(); drawWallpaper();}
function renderLockSet(){const set=app.lockSets[state.lockSetIndex % app.lockSets.length]; setText('morningLockText',set.morning); setText('middayLockText',set.midday); setText('eveningLockText',set.evening);}
function selectLock(slot){state.selectedLock=slot; save(); document.querySelectorAll('.lock-card').forEach(c=>c.classList.remove('active-lock')); const cards={morning:0,midday:1,evening:2}; document.querySelectorAll('.lock-card')[cards[slot]]?.classList.add('active-lock'); const set=app.lockSets[state.lockSetIndex % app.lockSets.length]; currentLockText=set[slot]; setText('widgetPreviewText',currentLockText); drawWallpaper();}
function renderReflection(){const item=app.reflections[state.reflectionIndex]; setText('reflectionCategory',item.cat); setText('reflectionTitle',item.t); setText('reflectionBody',item.b); setText('reflectionPrompt',item.q); document.getElementById('reflectionPractice').innerHTML=item.p.map(x=>`<li>${x}</li>`).join('');}
function nextReflection(){state.reflectionIndex=(state.reflectionIndex+1)%app.reflections.length; save(); renderReflection();}
function completeReflection(){state.ritual.reflection=true; saveReflectionJournal(false); updateProgress(); openModal('Reflection Complete','One honest reflection completed.');}
function saveReflectionJournal(show=true){const input=document.getElementById('journalText'); const text=input.value.trim(); if(text){state.entries.unshift({text,date:new Date().toLocaleString()}); input.value='';} save(); renderEntries(); if(show) openModal('Saved','Reflection saved.');}
function renderEntries(){const el=document.getElementById('entries'); if(!el)return; el.innerHTML=state.entries.slice(0,8).map(e=>`<div class="entry"><small>${e.date}</small><br>${e.text}</div>`).join('') || '<p>No reflections saved yet.</p>';}
function setFlowMode(mode){state.flowMode=mode; save(); renderFlow();}
function renderFlow(){const mode=state.flowMode||'Reset'; const f=app.flows[mode]; timerRemaining=f.seconds; setText('flowCategory',mode.toUpperCase()); setText('flowTitle',f.t); setText('flowOpening',f.o); setText('timerText',formatTime(f.seconds)); setText('flowAffirmation',f.a); document.getElementById('flowPrompts').innerHTML=f.p.map(x=>`<li>${x}</li>`).join('');}
function nextFlow(){const modes=Object.keys(app.flows); const i=modes.indexOf(state.flowMode||'Reset'); setFlowMode(modes[(i+1)%modes.length]);}
function formatTime(s){if(s<60)return `${s} seconds`; return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;}
function startFlowTimer(){if(timer)clearInterval(timer); const f=app.flows[state.flowMode||'Reset']; timerRemaining=f.seconds; document.getElementById('breathOrb').classList.add('active'); timer=setInterval(()=>{timerRemaining--; setText('timerText',formatTime(timerRemaining)); if(timerRemaining<=0){clearInterval(timer); timer=null; document.getElementById('breathOrb').classList.remove('active'); completeFlow();}},1000);}
function completeFlow(){state.ritual.flow=true; save(); updateProgress(); setText('timerText','Complete'); openModal('Flow Complete','Your nervous system learns through repetition.');}
function renderPath(){const l=app.path[state.pathIndex]; setText('pathNumber',l[0]); setText('pathTitle',l[1]); setText('pathText',l[2]); document.getElementById('pathPractice').innerHTML=l[3].map(x=>`<li>${x}</li>`).join('');}
function nextPath(){state.pathIndex=(state.pathIndex+1)%app.path.length; save(); renderPath();}
function completePath(){state.ritual.path=true; save(); updateProgress(); openModal('Path Complete','Stay on the path. Practice continues tomorrow.');}
function newShadow(){const picked=pickNoRepeat('shadows', app.shadows); setText('shadowPrompt',picked.item);}
function updateProgress(){const done=Object.values(state.ritual).filter(Boolean).length; const pct=Math.round(done/3*100); setText('ritualPercent',pct+'%'); setText('reflectStatus',state.ritual.reflection?'Complete':'One prompt'); setText('flowStatus',state.ritual.flow?'Complete':'60-second reset'); const ring=document.getElementById('ritualRing'); if(ring) ring.style.background=`conic-gradient(var(--gold2) ${pct}%, #262626 0)`;}
function resetToday(){state.ritual={reflection:false,flow:false,path:false}; save(); updateProgress(); openModal('Reset','Daily practice reset.');}
function renderFavorites(){const el=document.getElementById('favoritesArchive'); if(!el)return; el.innerHTML=state.favorites.length?state.favorites.slice(0,30).map(f=>`<div class="entry"><small>${f.date||''}</small><br><b>${f.type}</b><br>${f.text}</div>`).join(''):'<p>No favorites saved yet.</p>';}
function clearFavorites(){if(confirm('Clear saved favorites?')){state.favorites=[]; save(); renderFavorites();}}

const COMMAND_PRODUCTS={command_flow_monthly:{title:'Flow Path',entitlement:'flow'},command_mastery_yearly:{title:'Mastery Path',entitlement:'mastery'},command_founder_lifetime:{title:'Founder Path',entitlement:'founder'}};
function getEntitlement(){return localStorage.getItem('commandEntitlement')||'foundation';}
function setEntitlement(level){localStorage.setItem('commandEntitlement',level||'foundation'); updatePurchaseStatus();}
function updatePurchaseStatus(){const el=document.getElementById('purchaseStatus'); if(!el)return; const labels={foundation:'Foundation Path active.',flow:'Flow Path active.',mastery:'Mastery Path active.',founder:'Founder Path active.'}; el.textContent=labels[getEntitlement()]||labels.foundation;}
function activateFoundationPath(){setEntitlement('foundation'); openModal('Foundation Path Active','Your free COMMAND Foundation Path is active.');}
async function purchasePath(productId){const product=COMMAND_PRODUCTS[productId]; if(!product){openModal('Purchase Unavailable','This COMMAND Path is not configured.'); return;} try{if(window.CommandIAP?.purchase){const r=await window.CommandIAP.purchase(productId); if(r?.success){setEntitlement(product.entitlement); openModal(product.title+' Active','Purchase complete.');} return;} if(window.Capacitor?.Plugins?.CommandIAP){const r=await window.Capacitor.Plugins.CommandIAP.purchase({productId}); if(r?.success){setEntitlement(product.entitlement); openModal(product.title+' Active','Purchase complete.');} return;} openModal('Apple Purchase Required', product.title+' must be connected to Apple In‑App Purchase in Xcode. Product ID: '+productId);}catch(err){openModal('Purchase Error',err?.message||'Unable to complete purchase.');}}
async function restorePurchases(){try{if(window.CommandIAP?.restore){const r=await window.CommandIAP.restore(); if(r?.entitlement){setEntitlement(r.entitlement); openModal('Purchases Restored','Your COMMAND Path access has been restored.');} return;} if(window.Capacitor?.Plugins?.CommandIAP){const r=await window.Capacitor.Plugins.CommandIAP.restore(); if(r?.entitlement){setEntitlement(r.entitlement); openModal('Purchases Restored','Your COMMAND Path access has been restored.');} return;} openModal('Restore Purchases','Restore Purchases becomes active after the iOS StoreKit bridge is connected in Xcode.');}catch(err){openModal('Restore Error',err?.message||'Unable to restore purchases.');}}
function openSupportEmail(){window.location.href='mailto:commandappofficial@gmail.com?subject=COMMAND%20Support';}

function drawWallpaper(){const canvas=document.getElementById('wallpaperCanvas'); if(!canvas)return; const ctx=canvas.getContext('2d'); const w=canvas.width,h=canvas.height; const grad=ctx.createRadialGradient(w*.5,h*.08,30,w*.5,h*.45,h*.85); grad.addColorStop(0,'#4a1b13'); grad.addColorStop(.38,'#070707'); grad.addColorStop(1,'#000'); ctx.fillStyle=grad; ctx.fillRect(0,0,w,h); ctx.fillStyle='rgba(213,173,92,.16)'; ctx.beginPath(); ctx.arc(w*.5,h*.18,470,0,Math.PI*2); ctx.fill(); ctx.strokeStyle='rgba(213,173,92,.22)'; ctx.lineWidth=4; ctx.strokeRect(60,80,w-120,h-160); const img=new Image(); img.onload=()=>{ctx.drawImage(img,w/2-180,330,360,360); drawWallpaperText(ctx,w,h);}; img.src='command_logo.png'; drawWallpaperText(ctx,w,h);}
function drawWallpaperText(ctx,w,h){ctx.textAlign='center'; ctx.fillStyle='#f3d79a'; ctx.font='bold 52px -apple-system, Arial'; ctx.fillText('COMMAND',w/2,820); ctx.fillStyle='#fff'; ctx.font='bold 84px -apple-system, Arial'; wrapText(ctx,currentLockText,w/2,1040,w-170,100); ctx.fillStyle='#b8b1a6'; ctx.font='38px -apple-system, Arial'; ctx.fillText('Master Yourself. Build Your Future.',w/2,h-300);}
function wrapText(ctx,text,x,y,maxWidth,lineHeight){const words=text.split(' '); let line=''; for(let n=0;n<words.length;n++){const test=line+words[n]+' '; if(ctx.measureText(test).width>maxWidth&&n>0){ctx.fillText(line.trim(),x,y); line=words[n]+' '; y+=lineHeight;} else line=test;} ctx.fillText(line.trim(),x,y);}
function downloadWallpaper(){drawWallpaper(); const canvas=document.getElementById('wallpaperCanvas'); const a=document.createElement('a'); a.download='COMMAND-lock-screen.png'; a.href=canvas.toDataURL('image/png'); a.click();}
function init(){renderLockSet(); syncRotation(); renderReflection(); renderFlow(); renderPath(); newShadow(); renderEntries(); renderFavorites(); updateProgress(); updatePurchaseStatus(); drawWallpaper(); setInterval(syncRotation,60000);}
init();
