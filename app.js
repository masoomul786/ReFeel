// ─── STARS ───────────────────────────────────────────────
(function(){
  const c=document.getElementById('stars');
  if(!c)return;
  for(let i=0;i<140;i++){
    const s=document.createElement('div');
    s.className='star';
    s.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;--d:${2+Math.random()*5}s;--dl:${Math.random()*7}s;--op:${0.2+Math.random()*0.7};`;
    c.appendChild(s);
  }
})();

// ─── GREETING ────────────────────────────────────────────
const h=new Date().getHours();
const g=h<5?'Good night':h<12?'Good morning':h<17?'Good afternoon':h<21?'Good evening':'Good night';
const gEl=document.getElementById('greeting-time');
if(gEl)gEl.textContent=g;

// ─── SCREEN MAP ──────────────────────────────────────────
const navMap={'s-home':'pnav-home','s-input':'pnav-home','s-ai':'pnav-home','s-content':'pnav-explore','s-room':'pnav-room','s-sub':'pnav-sub','s-reflect':'pnav-room'};
const stepMap={'s-home':0,'s-input':1,'s-ai':2,'s-content':3,'s-room':4,'s-reflect':5};
const guideText={
  's-home':'Tap "Write your thoughts" to begin',
  's-input':'Share how you feel — freely or pick a mood',
  's-ai':'AI detects your emotional patterns',
  's-content':'Content chosen just for your emotional state',
  's-room':'Watch together in quiet, anonymous company',
  's-sub':'Link your existing streaming subscriptions',
  's-reflect':'Track how you feel before and after'
};
let guideHidden=false;

function goScreen(id){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  const t=document.getElementById(id);
  if(t){t.classList.add('active');const sb=t.querySelector('.screen-body');if(sb)sb.scrollTop=0;}
  const nid=navMap[id];
  if(nid)setNav(nid);
  const si=stepMap[id];
  if(si!==undefined)updateSteps(si);
  const pg=document.getElementById('pg-text');
  if(pg&&guideText[id])pg.textContent=guideText[id];
  if(!guideHidden){
    const guide=document.getElementById('phone-guide');
    if(guide){guide.classList.remove('hidden');setTimeout(()=>{guide.classList.add('hidden');guideHidden=true;},3500);}
  }
  if(id==='s-ai'){
    setTimeout(()=>{
      const f=document.getElementById('ibar-fill');
      if(f)f.style.width=(document.getElementById('intensity-val')||{textContent:'72%'}).textContent;
    },400);
  }
}

function setNav(aid){
  document.querySelectorAll('.pnav').forEach(n=>n.classList.remove('active'));
  const el=document.getElementById(aid);
  if(el)el.classList.add('active');
}

function updateSteps(idx){
  document.querySelectorAll('.fstep').forEach((el,i)=>{
    el.classList.remove('active','done');
    if(i<idx)el.classList.add('done');
    else if(i===idx)el.classList.add('active');
  });
  document.querySelectorAll('.fstep').forEach(el=>{
    el.onclick=()=>goScreen(el.dataset.screen);
  });
}
updateSteps(0);

// Show guide on load
setTimeout(()=>{
  const guide=document.getElementById('phone-guide');
  if(guide){guide.classList.remove('hidden');setTimeout(()=>{guide.classList.add('hidden');guideHidden=true;},4000);}
},800);

// ─── HOME BUTTONS ─────────────────────────────────────────
// "Write your thoughts" → go to s-input, focus textarea
function goToWrite(){
  goScreen('s-input');
  setTimeout(()=>{
    const ta=document.getElementById('thought-input');
    if(ta){ta.focus();ta.scrollIntoView({behavior:'smooth',block:'center'});}
  },100);
}

// "Choose a mood" → go to s-input, scroll to mood chips
function goToMood(){
  goScreen('s-input');
  setTimeout(()=>{
    const chips=document.getElementById('mood-chips');
    if(chips){
      // Scroll the screen-body so mood chips are visible
      const sb=chips.closest('.screen-body');
      if(sb){
        const top=chips.offsetTop - sb.offsetTop - 16;
        sb.scrollTo({top:Math.max(0,top),behavior:'smooth'});
      }
      // Pulse all chips briefly to highlight them
      document.querySelectorAll('.mchip').forEach(c=>{
        c.style.transition='transform .2s, border-color .2s';
        c.style.transform='scale(1.06)';
        setTimeout(()=>{c.style.transform='';},300);
      });
    }
  },120);
}

// ─── EMOTION INPUT ───────────────────────────────────────
function pickMood(el,mood){
  document.querySelectorAll('.mchip').forEach(c=>c.classList.remove('sel'));
  el.classList.add('sel');
  el.dataset.mood=mood||'';
}
function pickQ(el){
  el.closest('.q-opts').querySelectorAll('.qopt').forEach(o=>o.classList.remove('sel'));
  el.classList.add('sel');
}
function updateChar(el){
  const n=document.getElementById('char-n');
  if(n)n.textContent=el.value.length;
}

// ─── EMOTION RULES ───────────────────────────────────────
const rules=[
  {keys:['lonely','alone','no one','moved','new city','new place','nobody','isolated'],tags:['Loneliness','Disconnection','Seeking warmth','Need for belonging'],msg:"Moving somewhere new takes real courage. That feeling of not quite belonging yet — it won't last. You're closer to finding your people than you think.",intensity:68},
  {keys:['anxious','anxiety','worried','nervous','panic','stress','overwhelm','overthink'],tags:['Anxiety','Racing thoughts','Need for calm','Seeking stillness'],msg:"Your mind is working so hard right now. That restlessness is your body asking for rest. Take one slow breath — you're not alone in this.",intensity:78},
  {keys:['sad','crying','cry','tears','miss','missing','grief','depressed','hopeless'],tags:['Sadness','Grief','Longing','Processing loss'],msg:"Sadness is love with nowhere to go. What you're feeling is real, and it matters. It's okay to sit with it for a while — you don't have to fix it right now.",intensity:82},
  {keys:['empty','numb','nothing','hollow','blank','lost','meaningless','pointless'],tags:['Emptiness','Numbness','Searching for meaning','Drifting'],msg:"Sometimes feeling nothing is heavier than feeling something. That emptiness is asking to be filled — gently, slowly, safely. You found the right place.",intensity:74},
  {keys:['breakup','heartbreak','relationship','ex','love','left me','she left','he left'],tags:['Heartbreak','Loss','Processing grief','Need for healing'],msg:"Heartbreak is one of the hardest feelings to carry. What you had was real, and losing it is a real loss. Healing starts here — by just acknowledging it.",intensity:88},
  {keys:['frustrated','angry','unfair','tired','exhausted','burnt','done','sick of'],tags:['Frustration','Emotional fatigue','Need for rest','Seeking relief'],msg:"Feeling frustrated means you care deeply about something. That exhaustion is real — you've been carrying too much. It's okay to put it down for a moment.",intensity:66},
];
const fallback={tags:['Complex feelings','Processing','Need for understanding','Self-reflection'],msg:"You're feeling something real and layered. Whatever it is — it's valid. Let's find something that might help you breathe a little easier tonight.",intensity:62};

function analyzeEmotion(){
  const txt=(document.getElementById('thought-input').value||'').toLowerCase();
  const chips=[...document.querySelectorAll('.mchip.sel')].map(c=>(c.dataset.mood||c.textContent.trim()).toLowerCase()).join(' ');
  const combined=txt+' '+chips;
  let match=fallback;
  for(const r of rules){if(r.keys.some(k=>combined.includes(k))){match=r;break;}}

  const msgEl=document.getElementById('ai-message');
  if(msgEl)msgEl.textContent='"'+match.msg+'"';

  const tagsEl=document.getElementById('emotion-tags');
  if(tagsEl){
    tagsEl.innerHTML='';
    const classes=['t-purple','t-rose','t-teal','t-amber'];
    match.tags.forEach((t,i)=>{
      const s=document.createElement('span');
      s.className='etag '+classes[i%4];
      s.style.animationDelay=(i*0.15)+'s';
      s.textContent=t;
      tagsEl.appendChild(s);
    });
  }
  const iv=document.getElementById('intensity-val');
  if(iv)iv.textContent=match.intensity+'%';
  const ifill=document.getElementById('ibar-fill');
  if(ifill){ifill.style.width='0%';setTimeout(()=>{ifill.style.width=match.intensity+'%';},400);}
  goScreen('s-ai');
}

// ─── CONTENT TABS ────────────────────────────────────────
function switchTab(type,btn){
  document.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('show'));
  const t=document.getElementById('tab-'+type);
  if(t)t.classList.add('show');
  document.querySelectorAll('.ctab').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
}

// ─── VIDEO MODAL (movie trailers) ────────────────────────
// Shows a beautiful poster UI + direct YouTube link — no embedding needed
const movieData = {
  'HFTst_3Xtco': {title:'The Secret Life of Walter Mitty', year:'2013', genre:'Adventure', color:'linear-gradient(160deg,#1a1040,#3b1f88 50%,#6d28d9)'},
  'ByXuk9QqQkk': {title:'Spirited Away', year:'2001', genre:'Animation', color:'linear-gradient(160deg,#0d2d1a,#1a5c38 50%,#15803d)'},
  'YykjpeuMNEk': {title:'Her', year:'2013', genre:'Drama', color:'linear-gradient(160deg,#2d1224,#7c1a4a 50%,#be185d)'},
  'sGbxmsDFVnE': {title:'Good Will Hunting', year:'1997', genre:'Drama', color:'linear-gradient(160deg,#0f1a2e,#1e3a5f 50%,#1d4ed8)'},
};

function openVideo(videoId, displayTitle){
  const modal=document.getElementById('video-modal');
  const frame=document.getElementById('vm-frame');
  const titleEl=document.getElementById('vm-title');
  const noteEl=document.getElementById('vm-note');
  if(!modal||!frame) return;

  const info = movieData[videoId] || {title: displayTitle||'Trailer', year:'', genre:'', color:'linear-gradient(135deg,#1a1040,#3b1f88)'};
  titleEl.textContent = info.title;

  // Build a rich poster instead of embedding
  frame.innerHTML = `
    <div style="width:100%;height:100%;background:${info.color};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;border-radius:12px;position:relative;overflow:hidden;">
      <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 30%,rgba(255,255,255,0.06),transparent 70%);pointer-events:none;"></div>
      <div style="font-size:13px;color:rgba(200,190,255,0.5);letter-spacing:2px;text-transform:uppercase;">${info.genre} · ${info.year}</div>
      <div style="font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:600;color:rgba(237,233,255,0.95);text-align:center;padding:0 24px;line-height:1.2;">${info.title}</div>
      <a href="https://www.youtube.com/watch?v=${videoId}" target="_blank" style="display:flex;align-items:center;gap:8px;background:rgba(255,0,0,0.85);color:#fff;font-family:'Outfit',sans-serif;font-size:13px;font-weight:600;padding:10px 24px;border-radius:50px;text-decoration:none;transition:opacity .2s;margin-top:4px;" onmouseover="this.style.opacity='.85'" onmouseout="this.style.opacity='1'">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect width="16" height="16" rx="3" fill="#FF0000"/><path d="M5 3.5l8 4.5-8 4.5V3.5z" fill="white"/></svg>
        Watch Trailer on YouTube
      </a>
      <div style="font-size:11px;color:rgba(200,190,255,0.4);text-align:center;">Opens in a new tab</div>
    </div>
  `;

  noteEl.innerHTML = `<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5" stroke="rgba(167,139,250,0.5)" stroke-width="1"/><path d="M6 4v3M6 8.5v.5" stroke="rgba(167,139,250,0.6)" stroke-width="1" stroke-linecap="round"/></svg>
    Full film available on linked streaming platform`;

  modal.classList.add('open');
}

function closeVideoModal(e){
  if(e&&e.target!==document.getElementById('video-modal')&&!e.target.closest('.vm-close'))return;
  const modal=document.getElementById('video-modal');
  if(modal){modal.classList.remove('open');}
  const frame=document.getElementById('vm-frame');
  if(frame)frame.innerHTML='';
}

// ─── ROOM: NOW PLAYING (no iframe — clean UI + YouTube link) ──
function playRoomVideo(){
  const ph=document.getElementById('video-placeholder');
  const npv=document.getElementById('now-playing-view');
  if(ph&&npv){
    ph.style.display='none';
    npv.classList.remove('hidden');
    // Trigger phone landscape
    rotatePhoneLandscape();
  }
}

function exitNowPlaying(){
  const ph=document.getElementById('video-placeholder');
  const npv=document.getElementById('now-playing-view');
  if(ph&&npv){
    npv.classList.add('hidden');
    ph.style.display='';
  }
  rotatePhonePortrait();
}

// ─── PHONE LANDSCAPE ROTATION ───────────────────────────
let isLandscape=false;

function rotatePhoneLandscape(){
  const wrap=document.getElementById('phone-wrap');
  const frame=document.getElementById('phone-frame');
  const layout=document.querySelector('.main-layout');
  if(!wrap||!frame)return;
  isLandscape=true;
  wrap.classList.add('landscape');
  frame.classList.add('landscape');
  if(layout)layout.classList.add('has-landscape');
  const overlay=document.getElementById('landscape-chat-overlay');
  if(overlay)overlay.classList.add('active');
  // Scroll main layout so phone is visible
  setTimeout(()=>{wrap.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'});},100);
}

function rotatePhonePortrait(){
  const wrap=document.getElementById('phone-wrap');
  const frame=document.getElementById('phone-frame');
  const layout=document.querySelector('.main-layout');
  if(!wrap||!frame)return;
  isLandscape=false;
  wrap.classList.remove('landscape');
  frame.classList.remove('landscape');
  if(layout)layout.classList.remove('has-landscape');
  const overlay=document.getElementById('landscape-chat-overlay');
  if(overlay)overlay.classList.remove('active');
}

// ─── LANDSCAPE CHAT ───────────────────────────────────────
const autoReplies=["That really resonates with me too.","Glad you're here tonight.","✨","Same. This helps so much.","🤍 Thank you for sharing.","You're not alone in this.","This is exactly what I needed."];
const anonNames=["🌿 Anon","⭐ Anon","🌸 Anon","🌊 Anon"];

function sendLandscapeChat(){
  const inp=document.getElementById('landscape-chat-input');
  if(!inp)return;
  const val=(inp.value||'').trim();
  if(!val)return;

  // Add to landscape msgs
  const lc=document.getElementById('landscape-chat-msgs');
  if(lc){
    const m=document.createElement('div');
    m.className='lc-msg';
    m.innerHTML=`<span class="lc-name" style="color:rgba(167,139,250,0.8);">You:</span> ${val}`;
    lc.appendChild(m);
    lc.scrollTop=lc.scrollHeight;
  }
  // Mirror to room chat
  const chatMain=document.getElementById('room-chat');
  if(chatMain){
    const msg=document.createElement('div');
    msg.className='cmsg';
    msg.innerHTML=`<div class="cmsg-name"><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><circle cx="5" cy="5" r="5" fill="rgba(167,139,250,0.4)"/></svg> You</div><div class="cmsg-text">${val}</div>`;
    chatMain.appendChild(msg);
    chatMain.scrollTop=chatMain.scrollHeight;
  }
  inp.value='';
  // Auto reply
  setTimeout(()=>{
    const r=autoReplies[Math.floor(Math.random()*autoReplies.length)];
    const n=anonNames[Math.floor(Math.random()*anonNames.length)];
    if(lc){
      const rm=document.createElement('div');
      rm.className='lc-msg';
      const cls=Math.random()>.5?'lc-teal':'lc-amber';
      rm.innerHTML=`<span class="lc-name ${cls}">${n}:</span> ${r}`;
      lc.appendChild(rm);
      lc.scrollTop=lc.scrollHeight;
    }
    if(chatMain){
      const rm=document.createElement('div');
      rm.className='cmsg';
      rm.innerHTML=`<div class="cmsg-name"><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><circle cx="5" cy="5" r="5" fill="rgba(45,212,191,0.3)"/></svg> ${n}</div><div class="cmsg-text">${r}</div>`;
      chatMain.appendChild(rm);
      chatMain.scrollTop=chatMain.scrollHeight;
    }
  },900+Math.random()*800);
}

// ─── REACTIONS ───────────────────────────────────────────
function doReact(btn,type){
  btn.style.transform='scale(1.4)';
  setTimeout(()=>{btn.style.transform='';},200);
  const chat=document.getElementById('room-chat');
  if(!chat)return;
  const labels={'❤️':'❤️','cry':'😢','moon':'🌙','spark':'✨','hug':'🤗'};
  const msg=document.createElement('div');
  msg.className='cmsg';
  msg.innerHTML=`<div class="cmsg-name"><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><circle cx="5" cy="5" r="5" fill="rgba(167,139,250,0.4)"/></svg> You</div><div class="cmsg-text">${labels[type]||type}</div>`;
  chat.appendChild(msg);
  chat.scrollTop=chat.scrollHeight;
}

// ─── MAIN ROOM CHAT ──────────────────────────────────────
function sendChat(){
  const inp=document.getElementById('chat-input');
  const val=(inp.value||'').trim();
  if(!val)return;
  const chat=document.getElementById('room-chat');
  if(!chat)return;
  const msg=document.createElement('div');
  msg.className='cmsg';
  msg.innerHTML=`<div class="cmsg-name"><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><circle cx="5" cy="5" r="5" fill="rgba(167,139,250,0.4)"/></svg> You</div><div class="cmsg-text">${val}</div>`;
  chat.appendChild(msg);
  chat.scrollTop=chat.scrollHeight;
  inp.value='';
  setTimeout(()=>{
    const r=autoReplies[Math.floor(Math.random()*autoReplies.length)];
    const n=anonNames[Math.floor(Math.random()*anonNames.length)];
    const rm=document.createElement('div');
    rm.className='cmsg';
    rm.innerHTML=`<div class="cmsg-name"><svg width="10" height="10" viewBox="0 0 10 10" fill="none"><circle cx="5" cy="5" r="5" fill="rgba(45,212,191,0.3)"/></svg> ${n}</div><div class="cmsg-text">${r}</div>`;
    chat.appendChild(rm);
    chat.scrollTop=chat.scrollHeight;
  },1000+Math.random()*1000);
}

// ─── MUSIC PLAYER ────────────────────────────────────────
let isPlaying=false;
let musicProgress=0;
let musicTimer=null;
let currentTrack={title:'Quiet Healing',artist:'ReFeel Curated',dur:'3:42',durSec:222};
const tracks=[
  {title:'Quiet Healing',artist:'ReFeel Curated',dur:'3:42',durSec:222},
  {title:'Solitude & Stars',artist:'Indie Folk Radio',dur:'4:18',durSec:258},
  {title:'Coming Home',artist:'Lo-fi Beats',dur:'3:55',durSec:235},
  {title:'Light After Dark',artist:'Ambient Healing',dur:'5:10',durSec:310}
];
let currentTrackIdx=0;

function togglePlay(){
  isPlaying=!isPlaying;
  const pi=document.getElementById('play-icon');
  const pause=document.getElementById('pause-icon');
  const player=document.getElementById('music-player');
  if(pi)pi.style.display=isPlaying?'none':'block';
  if(pause)pause.style.display=isPlaying?'block':'none';
  if(player)player.classList.toggle('playing',isPlaying);
  if(isPlaying){
    musicTimer=setInterval(()=>{
      musicProgress+=0.5;
      if(musicProgress>currentTrack.durSec){musicProgress=0;}
      updateMusicUI();
    },500);
  } else {
    clearInterval(musicTimer);
  }
}

function updateMusicUI(){
  const pct=(musicProgress/currentTrack.durSec)*100;
  const fill=document.getElementById('mp-fill');
  const thumb=document.getElementById('mp-thumb');
  const elapsed=document.getElementById('mp-elapsed');
  if(fill)fill.style.width=pct+'%';
  if(thumb)thumb.style.left=pct+'%';
  if(elapsed){
    const m=Math.floor(musicProgress/60);
    const s=Math.floor(musicProgress%60).toString().padStart(2,'0');
    elapsed.textContent=m+':'+s;
  }
}

function seekMusic(e){
  const track=e.currentTarget;
  const rect=track.getBoundingClientRect();
  const pct=(e.clientX-rect.left)/rect.width;
  musicProgress=pct*currentTrack.durSec;
  updateMusicUI();
}

function selectTrack(el,title,artist,dur){
  document.querySelectorAll('.mtrack').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  const durSec=tracks.find(t=>t.title===title)?.durSec||200;
  currentTrack={title,artist,dur,durSec};
  musicProgress=0;
  const tEl=document.getElementById('mp-title');
  const aEl=document.getElementById('mp-artist');
  if(tEl)tEl.textContent=title;
  if(aEl)aEl.textContent=artist+' · Track';
  updateMusicUI();
  if(!isPlaying)togglePlay();
}

function nextTrack(){
  currentTrackIdx=(currentTrackIdx+1)%tracks.length;
  const t=tracks[currentTrackIdx];
  const el=document.querySelectorAll('.mtrack')[currentTrackIdx];
  if(el)selectTrack(el,t.title,t.artist,t.dur);
}

function prevTrack(){
  currentTrackIdx=(currentTrackIdx-1+tracks.length)%tracks.length;
  const t=tracks[currentTrackIdx];
  const el=document.querySelectorAll('.mtrack')[currentTrackIdx];
  if(el)selectTrack(el,t.title,t.artist,t.dur);
}

// ─── BOOK READER ─────────────────────────────────────────
let currentBookPage=1;
const totalPages=2;
function bookPage(dir){
  currentBookPage=Math.max(1,Math.min(totalPages,currentBookPage+dir));
  document.querySelectorAll('.bpage').forEach((p,i)=>{
    p.classList.toggle('hidden',i+1!==currentBookPage);
  });
  const ind=document.getElementById('bpage-indicator');
  if(ind)ind.textContent=currentBookPage+' / '+totalPages;
  const prev=document.getElementById('bprev');
  const next=document.getElementById('bnext');
  if(prev)prev.disabled=currentBookPage<=1;
  if(next)next.disabled=currentBookPage>=totalPages;
}
window.bookPage=bookPage;

// ─── REFLECTION ──────────────────────────────────────────
function pickScale(el){
  document.querySelectorAll('.mscale').forEach(m=>m.classList.remove('sel'));
  el.classList.add('sel');
}

// ─── SCROLL TO FEATURES ──────────────────────────────────
function scrollToFeatures(){
  const el=document.getElementById('features-section');
  if(el)el.scrollIntoView({behavior:'smooth'});
}

// ─── INFO MODAL ──────────────────────────────────────────
const modalContent={
  privacy:{title:'Privacy Policy',body:`<p>ReFeel is built on a foundation of radical privacy.</p><ul><li><strong>Anonymous by design:</strong> No usernames, no profiles, no tracking.</li><li><strong>Zero data selling:</strong> Your emotional data is never sold or shared with advertisers.</li><li><strong>Local-first:</strong> Mood entries are processed locally where possible.</li><li><strong>End-to-end encryption:</strong> Room messages are encrypted in transit.</li><li><strong>Right to delete:</strong> Delete your data any time, instantly and permanently.</li></ul><p style="margin-top:12px;font-size:12px;color:var(--t3);">This is a prototype for UCI Designathon 2026. Full privacy policy will be available at launch.</p>`},
  safety:{title:'Safety & Support',body:`<p>Your wellbeing comes first — always.</p><ul><li><strong>Crisis resources:</strong> If you're in crisis, please contact the 988 Suicide & Crisis Lifeline (call or text 988).</li><li><strong>Safe rooms:</strong> All quiet rooms are moderated. Report any content that feels unsafe.</li><li><strong>Anonymous reporting:</strong> Report concerns without revealing your identity.</li><li><strong>Age-appropriate:</strong> ReFeel is designed for users 16 and older.</li><li><strong>Not a therapist:</strong> ReFeel supplements — it does not replace — professional mental health support.</li></ul><p style="margin-top:12px;font-size:12px;color:var(--t3);">Need immediate help? Text HOME to 741741 (Crisis Text Line).</p>`},
  about:{title:'About ReFeel',body:`<p>ReFeel was born from a simple question: <em>what if technology could actually help people feel less alone?</em></p><p style="margin-top:8px;">We designed ReFeel for those moments when you feel lost — when you need understanding, not just distraction. Our approach combines AI emotional intelligence with quiet human connection, delivered through content you already love.</p><p style="margin-top:8px;"><strong>The team:</strong> We're students from UC Irvine, passionate about mental wellness, design, and technology's potential to heal.</p><div style="margin-top:14px;padding:12px;background:var(--s2);border-radius:10px;font-size:12px;color:var(--t2);"><strong style="color:var(--accent);">Core concept:</strong> "Lost & Found" — when you feel lost, ReFeel helps you find yourself again.</div>`},
  uci:{title:'UCI Designathon 2026',body:`<p>ReFeel is a submission for the <strong>UCI Designathon 2026</strong> — exploring the intersection of technology and human experience.</p><div style="margin-top:12px;padding:12px;background:rgba(167,139,250,0.07);border:1px solid rgba(167,139,250,0.15);border-radius:10px;"><div style="font-size:12px;color:var(--t2);margin-bottom:6px;"><strong style="color:var(--accent);">Theme:</strong> Lost & Found</div><div style="font-size:12px;color:var(--t2);margin-bottom:6px;"><strong style="color:var(--accent);">Track:</strong> Mental Health & Wellness</div><div style="font-size:12px;color:var(--t2);"><strong style="color:var(--accent);">Built in:</strong> 48 hours</div></div><p style="margin-top:10px;font-size:12px;color:var(--t3);">This is a prototype — not a live product. All content and features are for demonstration purposes.</p>`}
};

function showModal(key){
  const modal=document.getElementById('info-modal');
  const title=document.getElementById('im-title');
  const body=document.getElementById('im-body');
  const content=modalContent[key];
  if(!modal||!content)return;
  title.textContent=content.title;
  body.innerHTML=content.body;
  modal.classList.add('open');
}

function closeInfoModal(e){
  if(e&&e.target!==document.getElementById('info-modal')&&!e.target.closest('.vm-close'))return;
  const modal=document.getElementById('info-modal');
  if(modal)modal.classList.remove('open');
}

// ─── HAND GUIDE ──────────────────────────────────────────
let handGuideShown=false;
let handGuideTimeout=null;
function initHandGuide(){
  const overlay=document.getElementById('hand-guide-overlay');
  if(!overlay)return;
  setTimeout(()=>{
    if(handGuideShown)return;
    overlay.classList.add('visible');
    handGuideShown=true;
    setTimeout(()=>{
      const s1=document.getElementById('hg-step-1');
      const s2=document.getElementById('hg-step-2');
      if(s1)s1.classList.add('hidden');
      if(s2)s2.classList.remove('hidden');
    },2000);
    handGuideTimeout=setTimeout(()=>{overlay.classList.remove('visible');},5000);
  },2000);
}

document.addEventListener('DOMContentLoaded',()=>{
  initHandGuide();
  const phoneScreen=document.getElementById('phone-screen');
  if(phoneScreen){
    phoneScreen.addEventListener('click',()=>{
      const overlay=document.getElementById('hand-guide-overlay');
      if(overlay)overlay.classList.remove('visible');
      if(handGuideTimeout)clearTimeout(handGuideTimeout);
    },{once:true});
  }
});

// ─── KEYBOARD NAV ────────────────────────────────────────
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeVideoModal();closeInfoModal();}
});

// ─── INIT ─────────────────────────────────────────────────
const pnavHome = document.getElementById('pnav-home');
if(pnavHome) pnavHome.classList.add('active');
// ─── 💧 WATER INTERACTION SYSTEM ─────────────────────

const drop = document.getElementById('water-drop');

let lastX = window.innerWidth / 2;
let lastY = window.innerHeight / 2;

// Move function (liquid feel)
function moveDrop(x, y){
  if(!drop) return;

  const dx = x - lastX;
  const dy = y - lastY;

  drop.style.left = x + 'px';
  drop.style.top = y + 'px';

  const scaleX = 1 + Math.abs(dx)/120;
  const scaleY = 1 + Math.abs(dy)/120;

  drop.style.transform =
    `translate(-50%,-50%) scale(${scaleX},${scaleY})`;

  lastX = x;
  lastY = y;
}

// Desktop mouse
document.addEventListener('mousemove', e=>{
  moveDrop(e.clientX, e.clientY);
});

// Mobile touch
document.addEventListener('touchmove', e=>{
  const t = e.touches[0];
  moveDrop(t.clientX, t.clientY);
});

// Ripple click
document.addEventListener('click', e=>{
  const ripple = document.createElement('div');
  ripple.className = 'ripple';
  ripple.style.left = e.clientX + 'px';
  ripple.style.top = e.clientY + 'px';

  document.body.appendChild(ripple);

  // squash effect
  if(drop){
    drop.style.transform = 'translate(-50%,-50%) scale(0.8)';
  }

  setTimeout(()=>{
    ripple.remove();
    if(drop){
      drop.style.transform = 'translate(-50%,-50%) scale(1)';
    }
  },200);
});


// ─── 📱 GYROSCOPE SUPPORT ─────────────────────

function enableGyro(){
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    DeviceOrientationEvent.requestPermission().then(res=>{
      if(res === 'granted'){
        startGyro();
      }
    });
  } else {
    startGyro();
  }
}

function startGyro(){
  window.addEventListener('deviceorientation', e=>{
    const x = e.gamma || 0;
    const y = e.beta || 0;

    const posX = window.innerWidth/2 + x * 6;
    const posY = window.innerHeight/2 + y * 4;

    moveDrop(posX, posY);
  });
}
