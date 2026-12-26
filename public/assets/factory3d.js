/* ================= THE DATA FACTORY — 3D WORLD ================= */
(function(){
"use strict";
var html=document.documentElement;
var note=document.getElementById('worldNote');
var toggleBtn=document.getElementById('viewToggle');
var tourBtn=document.getElementById('tourBtn');
var youAre=document.getElementById('youAre');
var stage=document.getElementById('stage');
var glWrap=document.getElementById('gl');
var errBox=document.getElementById('glError');
var zpKicker=document.getElementById('zpKicker'), zpTitle=document.getElementById('zpTitle'),
    zpBody=document.getElementById('zpBody'), zpStats=document.getElementById('zpStats'),
    zpActions=document.getElementById('zpActions');

var ZONES=[
 {id:'entrance',name:'Entrance Plaza',anchor:null,cam:[0,7.5,34],tgt:[0,3,12],
  kicker:'Zone 01 · Start here',title:'Entrance Plaza',
  body:'This is a portfolio you walk through. The big hall on your left is the flagship build. The glowing river is a live CDC pipeline. The amber beacons are incidents — click one. Use the map above, arrow keys, or take the tour.',
  stats:[],next:'procurement',nextLabel:'Fly to Procurement Hall →'},
 {id:'procurement',name:'Procurement Hall',anchor:'#systems',cam:[-17,11,17],tgt:[-17,6,-4],
  kicker:'Zone 02 · Flagship system',title:'Principle — If it can\u2019t be reconciled to the ledger, it isn\u2019t done.',
  body:'The biggest building in the factory: a procurement platform built solo, end to end — approvals, vendor workflows, ERP sync — designed so every dollar could be traced. Finance needed $0 variance at close, not \u201cclose enough,\u201d so reconciliation was built into the pipeline, not bolted on at month-end.',
  stats:['53,400+ lines','77 API routes','7+ integrations','$0 variance · 8 subsidiaries'],next:'pipeline',nextLabel:'Ride the Pipeline →'},
 {id:'pipeline',name:'The Pipeline',anchor:'#systems',cam:[17,10,9],tgt:[17,3,-9],
  kicker:'Zone 03 · CDC pipeline + headcount model',title:'Principle — Identity is the contract between systems.',
  body:'Packets flow Source \u2192 CDC \u2192 warehouse \u2192 app, live. A webhook CDC pipeline where the same job had to mean the same thing in two systems of record — solved with cross-system job identity and idempotent replay, so duplicates died and replays became safe. Docked alongside: a point-in-time headcount model over 3.5M rows, because \u201chow many people did we have on March 3rd?\u201d has two dates — when it happened, and when you learned about it.',
  stats:['3.5M rows','2-date model','duplicate execution: eliminated'],next:'bridge',nextLabel:'Cross the Bridge →'},
 {id:'bridge',name:'Migration Bridge',anchor:'#systems',cam:[-3,12,-5],tgt:[-3,6,-24],
  kicker:'Zone 04 · HR migration',title:'Principle — Migrate the parity check first.',
  body:'An HR system carried across to a cloud warehouse: 17 nightly jobs rebuilt, every one of 16 API domains validated before cutover — not after complaints. Parity first, migration second. That ordering is the whole trick.',
  stats:['16/16 domains matched','17/17 jobs green — and actually correct'],next:'incident',nextLabel:'Enter the Incident Yard →'},
 {id:'incident',name:'Incident Yard',anchor:'#failures',cam:[21,9,-7],tgt:[21,2,-24],
  kicker:'Zone 05 · Silent failures',title:'Principle — Green jobs lie.',
  body:'Four incidents. Every dashboard was green; the data was wrong. Each amber beacon in this yard is one failure site — click a beacon to open its principle card.',
  stats:['4 sites','0 alerts fired','all caught by parity, not monitoring'],next:'control',nextLabel:'To the Control Room →'},
 {id:'control',name:'Control Room',anchor:'#playground',cam:[-21,10,-9],tgt:[-21,4,-27],
  kicker:'Zone 06 · Guardrails + corpus chat',title:'Controls are the product.',
  body:'Two consoles run in the full list view: Break My Agent — try to jailbreak a demo agent and watch the guardrail catch it, kill switch included — and Ask Jugal, a corpus-grounded chat that cites its sources and admits when it has no evidence.',
  stats:[],opens:[['Open Break My Agent','#playground'],['Open Ask Jugal','#ask']],next:'kiosk',nextLabel:'To the Assessment Kiosk →'},
 {id:'kiosk',name:'Assessment Kiosk',anchor:'#assess',cam:[-1,6,0],tgt:[-7,2,-16],
  kicker:'Zone 07 · Self-assessment',title:'Is your agent production-ready?',
  body:'The 5-metrics check: p95 latency, cost per request, task success rate, fallback rate, user correction rate. Slide to your real numbers at the kiosk in list view and get a verdict that names the first thing to fix — because \u201calmost ready\u201d is how incidents happen.',
  stats:['5 metrics','1 honest verdict'],opens:[['Run the self-assessment','#assess']],next:'stack',nextLabel:'To the Stack Yard →'},
 {id:'stack',name:'Stack Yard',anchor:'#stack',cam:[31,10,17],tgt:[31,3,2],
  kicker:'Zone 08 · Stack',title:'The stack I ship on.',
  body:'Snowflake + Cortex where the data already lives. AWS for boring, reliable infra. Python, TypeScript, dbt — and Cursor / Claude Code for shipping, with human review instead of blind acceptance.',
  stats:['8 core tools','exploring: agent evals · MCP tool design · cost-aware routing'],next:'authority',nextLabel:'To the Authority Billboards →'},
 {id:'authority',name:'Authority',anchor:'#authority',cam:[0,10,-17],tgt:[0,7,-38],
  kicker:'Zone 09 · Building in public',title:'Proof compounds in public.',
  body:'Reels at @jugal.builds — production AI, no demo theatre. Daily LinkedIn writing on tech + AI + economics. Speaking in NYC on Green Jobs Lie and The Test Your dbt Project Is Missing, plus weekly open-source proofs in production-ai-lab.',
  stats:['@jugal.builds','LinkedIn, daily'],next:'contact',nextLabel:'To the Contact Gate →'},
 {id:'contact',name:'Contact Gate',anchor:'#contact',cam:[0,7.5,-25],tgt:[0,5,-46],
  kicker:'Zone 10 · The gate out',title:'Building in public. Speaking, writing, collaborating.',
  body:'No form that goes nowhere. LinkedIn is best for collaboration, GitHub for the code, jugalsheth.com for the writing. Based in New York City — I actually reply.',
  stats:[],opens:[['Open contact details','#contact']],next:'entrance',nextLabel:'\u21ba Back to Entrance Plaza'}
];
var INCIDENTS=[
 {kicker:'Incident site 01 · Silent',title:'Principle — Green jobs lie: a job can succeed while the data is wrong.',
  body:'An approval queue looked healthy — but an exact-match join across two systems was silently hiding work. People waited on approvals that never appeared. Fix: LEFT JOIN + fuzzy matching instead of exact-match.',stats:['visibility 85% \u2192 100%']},
 {kicker:'Incident site 02 · Pagination',title:'Principle — A round number is a fingerprint.',
  body:'Salaries stuck at exactly 5,600. Not 5,612. Not 5,589. Exactly 5,600 — which is 28 batches \u00d7 200. When a count lands on a round number, suspect pagination, not luck.',stats:['5,600 = 28 \u00d7 200']},
 {kicker:'Incident site 03 · Duplicate send',title:'Principle — Claim before you send.',
  body:'952 emails went to 242 people. One admin got 8 copies. Two workers reading the same queue will both send — unless one claims the work atomically first. Idempotency isn\u2019t a feature; it\u2019s the design.',stats:['952 sent · 242 people']},
 {kicker:'Incident site 04 · $181M+ flagged',title:'Principle — Never trust an exact-match join across two systems of record.',
  body:'An INNER JOIN quietly ate 280 expense reports — and $181M+ got falsely flagged in the process. The query didn\u2019t fail. It just returned less truth.',stats:['280 lost \u2192 280/280 recovered']}
];
var ANCHORS={}; ZONES.forEach(function(z){ ANCHORS[z.id]=z.anchor; });

function zoneIndex(id){ for(var i=0;i<ZONES.length;i++) if(ZONES[i].id===id) return i; return 0; }
function inWorld(){ return html.classList.contains('view-world'); }
function showNote(msg){ note.hidden=false; note.textContent=msg; }
var WHY={ 'mobile':'You\u2019re on a phone, so the factory opens in the fast list view first — everything below is readable and tappable right away. Tap \u25a6 3D WORLD in the bar above whenever you want to walk the factory floor.',
  'reduced-motion':'The 3D factory pairs with reduced motion off, so you\u2019re seeing the full list view — same content, zero waiting.',
  'no-webgl':'WebGL isn\u2019t available in this browser, so you\u2019re seeing the full list view — same content, zero waiting.',
  'low-power':'This device looks low-power, so the 3D factory stayed off — full list view below, same content, zero waiting.',
  'failed':'The 3D factory couldn\u2019t start here, so you\u2019re seeing the full list view — same content, zero waiting.' };

/* ---------- panel + HUD ---------- */
function renderPanel(kicker,title,body,stats,actions,amber){
  zpKicker.textContent=kicker; zpKicker.className='zk'+(amber?'':' lime');
  zpTitle.textContent=title; zpBody.textContent=body;
  zpStats.innerHTML=''; (stats||[]).forEach(function(s){ var d=document.createElement('span'); d.textContent=s; zpStats.appendChild(d); });
  zpActions.innerHTML='';
  (actions||[]).forEach(function(a){
    var b=document.createElement('button'); b.className='btn '+(a.primary?'btn-lime':'btn-ghost');
    b.style.padding='9px 14px'; b.style.fontSize='13px'; b.textContent=a.label;
    if(a.fly) b.addEventListener('click',function(){ flyTo(zoneIndex(a.fly)); });
    if(a.open) b.addEventListener('click',function(){ openInList(a.open); });
    zpActions.appendChild(b);
  });
}
function zoneActions(z){
  var acts=[];
  (z.opens||[]).forEach(function(o){ acts.push({label:o[0],open:o[1],primary:acts.length===0}); });
  if(z.anchor && !z.opens) acts.push({label:'Read the full story',open:z.anchor,primary:true});
  else if(z.anchor && z.opens) acts.push({label:'Full section',open:z.anchor});
  if(z.next) acts.push({label:z.nextLabel||'Next zone \u2192',fly:z.next,primary:!acts.length});
  return acts;
}
var heroGone=false;
function setZoneUI(i){
  var z=ZONES[i];
  /* The hero panel is an entrance-only welcome. Once you fly anywhere else
     (or dismiss it) it stays off, so the world itself is what fills the
     screen — especially on a phone, where it used to cover half of it. */
  if(z.id!=='entrance') heroGone=true;
  stage.classList.toggle('hero-off', heroGone);
  youAre.textContent=z.name;
  document.querySelectorAll('.zonebtn').forEach(function(b){ b.classList.toggle('active', b.dataset.zone===z.id); });
  renderPanel(z.kicker,z.title,z.body,z.stats,zoneActions(z), z.id==='incident');
}
function showIncident(n){
  var inc=INCIDENTS[n];
  renderPanel(inc.kicker,inc.title,inc.body,inc.stats,[
    {label:'Read all four failures',open:'#failures',primary:true},
    {label:'\u2190 Back to the Yard',fly:'incident'}
  ],true);
  youAre.textContent='Incident Yard · Site 0'+(n+1);
}

/* ---------- mode switching ---------- */
function openInList(anchor){
  setWorld(false);
  setTimeout(function(){ var el=anchor&&document.querySelector(anchor); if(el) el.scrollIntoView({behavior:'smooth'}); else window.scrollTo({top:0,behavior:'smooth'}); },40);
}
var worldStarted=false;
function setWorld(on){
  if(on && !window.__worldOK){ showNote(WHY[window.__worldWhy]||WHY.failed); return; }
  html.classList.toggle('view-world',on);
  toggleBtn.textContent=on?'\u2630 LIST VIEW':'\u25a6 3D WORLD';
  if(on){ note.hidden=true; startWorld(); if(worldStarted) setZoneUI(cur); }
  else { stopTour(); cancelLoop(); youAre.textContent='List View'; }
}
toggleBtn.addEventListener('click',function(){ setWorld(!inWorld()); });
var heroCloseBtn=document.getElementById('heroClose');
if(heroCloseBtn) heroCloseBtn.addEventListener('click',function(){ heroGone=true; stage.classList.add('hero-off'); });
document.getElementById('heroList').addEventListener('click',function(){ setWorld(false); window.scrollTo({top:0,behavior:'smooth'}); });
document.getElementById('heroEnter').addEventListener('click',function(){ flyTo(zoneIndex('procurement')); });
document.querySelectorAll('.zonebtn').forEach(function(b){
  b.addEventListener('click',function(){
    stopTour();
    if(inWorld()) flyTo(zoneIndex(b.dataset.zone));
    else openInList(ANCHORS[b.dataset.zone]);
  });
});
document.querySelectorAll('nav.mainnav a, .btn-resume').forEach(function(a){
  a.addEventListener('click',function(e){
    var href=a.getAttribute('href')||'';
    if(inWorld() && href.charAt(0)==='#'){ e.preventDefault(); openInList(href); }
  });
});

/* ---------- tour ---------- */
var touring=false, tourTimer=null;
function stopTour(){ if(tourTimer) clearInterval(tourTimer); tourTimer=null; touring=false; tourBtn.textContent='\u25b6 TOUR'; }
tourBtn.addEventListener('click',function(){
  if(!inWorld()){ setWorld(true); if(!inWorld()) return; }
  if(touring){ stopTour(); return; }
  touring=true; tourBtn.textContent='\u25a0 STOP TOUR';
  flyTo((cur+1)%ZONES.length);
  tourTimer=setInterval(function(){ flyTo((cur+1)%ZONES.length); },4600);
});

/* ---------- fallback at boot ---------- */
if(!window.__worldOK){ showNote(WHY[window.__worldWhy]||WHY.failed); tourBtn.disabled=true; toggleBtn.textContent='\u2630 LIST VIEW'; }
else if(window.__worldDeferred && !inWorld()){ showNote(WHY.mobile); toggleBtn.textContent='\u25a6 3D WORLD'; youAre.textContent='List View'; }

/* ================= THREE.JS WORLD ================= */
var scene,camera,renderer,raycaster,raf=null,clock=null;
var cur=0, flying=null, camTarget=null;
var orbit={theta:0,phi:1.15,radius:22};
var packets=[], beaconHeads=[], blinkers=[], holoGroup=null, ringMesh=null, spinners=[];
var clickTargets=[];
var errShown=false;
function showErr(msg){ if(errShown) return; errShown=true; errBox.style.display='block'; errBox.textContent='3D renderer note: '+msg+' — the list view below has everything.'; }

var threeLoading=false;
function bootThree(){
  try{
    initWorld(); worldStarted=true; startLoop();
    var zp=new URLSearchParams(window.location.search).get('zone');
    if(zp){ var zi=zoneIndex(zp); if(zi>0) flyTo(zi); }
  }catch(e){
    showErr(e.message); html.classList.remove('view-world'); showNote(WHY.failed); toggleBtn.textContent='\u2630 LIST VIEW';
  }
}
function startWorld(){
  if(worldStarted){ resize(); startLoop(); return; }
  if(window.THREE){ bootThree(); return; }
  if(threeLoading) return;
  threeLoading=true;
  var sc=document.createElement('script');
  sc.src='/assets/three.min.js';
  sc.async=true;
  sc.onload=function(){ threeLoading=false; if(inWorld()) bootThree(); };
  sc.onerror=function(){ threeLoading=false; html.classList.remove('view-world'); showNote(WHY.failed); toggleBtn.textContent='\u2630 LIST VIEW'; };
  document.head.appendChild(sc);
}
function std(c,r,m){ return new THREE.MeshStandardMaterial({color:c,roughness:(r==null?0.85:r),metalness:(m==null?0.1:m)}); }
function glowM(c,op){ return new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:(op==null?1:op)}); }
function sh(ms,mat){ if(mat&&!mat.transparent){ ms.castShadow=true; ms.receiveShadow=true; } return ms; }
function box(w,h,d,mat,x,y,z,parent){ var ms=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); ms.position.set(x,y,z); sh(ms,mat); (parent||scene).add(ms); return ms; }
function cyl(rt,rb,h,mat,x,y,z,parent,seg){ var ms=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||20),mat); ms.position.set(x,y,z); sh(ms,mat); (parent||scene).add(ms); return ms; }
function sph(r,mat,x,y,z,parent,wseg,hseg){ var ms=new THREE.Mesh(new THREE.SphereGeometry(r,wseg||18,hseg||14),mat); ms.position.set(x,y,z); sh(ms,mat); (parent||scene).add(ms); return ms; }
function cone(r,h,mat,x,y,z,parent,seg){ var ms=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg||20),mat); ms.position.set(x,y,z); sh(ms,mat); (parent||scene).add(ms); return ms; }
function tor(r,t,mat,x,y,z,parent,arc){ var ms=new THREE.Mesh(new THREE.TorusGeometry(r,t,10,28,arc||Math.PI*2),mat); ms.position.set(x,y,z); sh(ms,mat); (parent||scene).add(ms); return ms; }
/* triangular prism (pediments, pitched roofs): ridge runs along z */
function prism(w,h,d,mat,x,y,z,parent){
  var s=new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(w/2,0); s.lineTo(0,h); s.closePath();
  var g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}); g.translate(0,0,-d/2);
  var ms=new THREE.Mesh(g,mat); ms.position.set(x,y,z); sh(ms,mat); (parent||scene).add(ms); return ms;
}
/* cylinder stretched between two points (cables, rails, arms) */
function beam(x1,y1,z1,x2,y2,z2,r,mat,parent){
  var a=new THREE.Vector3(x1,y1,z1), b=new THREE.Vector3(x2,y2,z2), d=b.clone().sub(a), len=d.length();
  var ms=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,6),mat);
  ms.position.copy(a).addScaledVector(d,0.5);
  ms.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  if(mat&&!mat.transparent) ms.castShadow=true;
  (parent||scene).add(ms); return ms;
}
function canvasTex(w,h,draw){
  var cv=document.createElement('canvas'); cv.width=w; cv.height=h; draw(cv.getContext('2d'),w,h);
  var tx=new THREE.CanvasTexture(cv); if('colorSpace' in tx && THREE.SRGBColorSpace) tx.colorSpace=THREE.SRGBColorSpace;
  tx.anisotropy=4; return tx;
}
function edges(mesh,color,op){ var e=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry),new THREE.LineBasicMaterial({color:color,transparent:true,opacity:op==null?0.85:op})); mesh.add(e); return e; }
function label(text,color,scale){
  var cv=document.createElement('canvas'); cv.width=1024; cv.height=192; var g=cv.getContext('2d');
  g.fillStyle='rgba(255,253,248,0.92)'; var r=40; g.beginPath(); g.moveTo(24+r,24); g.arcTo(1000,24,1000,168,r); g.arcTo(1000,168,24,168,r); g.arcTo(24,168,24,24,r); g.arcTo(24,24,1000,24,r); g.fill();
  g.font='700 82px "JetBrains Mono", monospace'; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=color||'#C96F4A'; g.fillText(text,512,100);
  var tx=new THREE.CanvasTexture(cv); var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));
  sp.scale.set(scale||13,(scale||13)*0.1875,1); return sp;
}
function hotspot(x,y,z,w,h,d,zoneId){
  var m=box(w,h,d,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),x,y,z);
  m.userData.zone=zoneId; clickTargets.push(m); return m;
}

function initWorld(){
  var W=stage.clientWidth||window.innerWidth, H=stage.clientHeight||600;
  scene=new THREE.Scene();
  scene.background=new THREE.Color(0xF6F1E7);
  scene.fog=new THREE.Fog(0xF6F1E7,58,135);
  camera=new THREE.PerspectiveCamera(55,W/H,0.1,500);
  renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.setSize(W,H);
  if('outputColorSpace' in renderer && THREE.SRGBColorSpace) renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  glWrap.appendChild(renderer.domElement);
  raycaster=new THREE.Raycaster();
  clock=new THREE.Clock();

  scene.add(new THREE.HemisphereLight(0xFFF3D6,0xD9C7A5,0.9));
  var dir=new THREE.DirectionalLight(0xFFE3B3,1.6); dir.position.set(38,54,26);
  dir.castShadow=true; dir.shadow.mapSize.set(2048,2048);
  dir.shadow.camera.left=-64; dir.shadow.camera.right=64; dir.shadow.camera.top=64; dir.shadow.camera.bottom=-64;
  dir.shadow.camera.near=5; dir.shadow.camera.far=200; dir.shadow.bias=-0.0004; dir.shadow.normalBias=0.05;
  scene.add(dir); scene.add(dir.target);
  scene.add(new THREE.AmbientLight(0xFFF1DC,0.5));

  /* ground + grid + stars */
  var ground=new THREE.Mesh(new THREE.CircleGeometry(120,48),std(0xEDE3D0,1,0));
  ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
  var grid=new THREE.GridHelper(220,88,0xD9CDB2,0xE7DFCE); grid.position.y=0.02;
  grid.material.transparent=true; grid.material.opacity=0.5; scene.add(grid);
  (function(){ var n=260,pos=new Float32Array(n*3);
    for(var i=0;i<n;i++){ var a=Math.random()*Math.PI*2, rr=120+Math.random()*70, y=18+Math.random()*70;
      pos[i*3]=Math.cos(a)*rr; pos[i*3+1]=y; pos[i*3+2]=Math.sin(a)*rr; }
    var geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    var cv=document.createElement('canvas'); cv.width=cv.height=64; var g=cv.getContext('2d');
    var gr=g.createRadialGradient(32,32,2,32,32,30); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=gr; g.fillRect(0,0,64,64);
    var pts=new THREE.Points(geo,new THREE.PointsMaterial({size:1.6,map:new THREE.CanvasTexture(cv),transparent:true,opacity:0.45,color:0xC9B99A,depthWrite:false}));
    scene.add(pts); })();

  /* — crafted materials: stone, clay, terracotta, glass, brass — */
  var lime=0xC96F4A, amber=0xC99A3C, red=0xB4552D;
  var stone=std(0xE3D5B8,1,0), stoneDark=std(0xCDB894,1,0);
  var plaster=std(0xF5EDDA,0.95,0), clay=std(0xEFE3CC,0.9,0.02), gravel=std(0xE7DCC2,1,0);
  var terra=std(0xC96F4A,0.8,0.05), terraD=std(0xB85E3A,0.82,0.05);
  var brass=std(0xC9973F,0.32,0.9), brassD=std(0xA87B2F,0.42,0.85);
  var wood=std(0x9A6B42,0.9,0), woodD=std(0x74522E,0.9,0), ink=std(0x35302A,0.7,0.2);
  var sage=std(0x5F8575,0.85,0.05), sageL=std(0x7FA383,1,0), leaf=std(0x6E9077,1,0);
  var glass=new THREE.MeshStandardMaterial({color:0xCFE4DC,roughness:0.08,metalness:0.1,transparent:true,opacity:0.32,depthWrite:false});
  var glassAmber=new THREE.MeshStandardMaterial({color:0xE8B34B,roughness:0.12,metalness:0.05,transparent:true,opacity:0.3,depthWrite:false});
  var water=new THREE.MeshStandardMaterial({color:0x8FAE9E,roughness:0.15,metalness:0.05,transparent:true,opacity:0.82});
  var crystal=new THREE.MeshStandardMaterial({color:0xDCEEE8,roughness:0.12,metalness:0.1,flatShading:true});
  var screenGlow=0xFFE9C4;

  /* painted canvas faces: welcome sign, mission-control screen, kiosk metrics, app UI */
  var signTex=canvasTex(1024,512,function(g){
    g.fillStyle='#F7EDD8'; g.fillRect(0,0,1024,512);
    g.strokeStyle='#C96F4A'; g.lineWidth=14; g.strokeRect(28,28,968,456);
    g.lineWidth=3; g.strokeRect(56,56,912,400);
    g.fillStyle='#1C1917'; g.font='700 104px Georgia, serif'; g.textAlign='center';
    g.fillText('THE DATA',512,196); g.fillText('FACTORY',512,308);
    g.fillStyle='#C96F4A'; g.font='700 40px "Courier New", monospace';
    g.fillText('PRODUCTION AI · EST. NYC',512,392);
    g.fillStyle='#6E675C'; g.font='30px "Courier New", monospace';
    g.fillText('EVERY BUILDING IS A SYSTEM I SHIPPED',512,442);
  });
  var dashTex=canvasTex(1024,512,function(g){
    g.fillStyle='#241C14'; g.fillRect(0,0,1024,512);
    g.strokeStyle='rgba(255,233,196,0.13)'; g.lineWidth=1;
    for(var x=0;x<=1024;x+=64){ g.beginPath(); g.moveTo(x,0); g.lineTo(x,512); g.stroke(); }
    for(var y=0;y<=512;y+=64){ g.beginPath(); g.moveTo(0,y); g.lineTo(1024,y); g.stroke(); }
    g.fillStyle='#C99A3C'; g.font='700 30px "Courier New", monospace'; g.textAlign='left';
    g.fillText('PRODUCTION — LIVE',36,52);
    g.fillStyle='#B4552D'; g.beginPath(); g.arc(972,42,13,0,7); g.fill();
    g.strokeStyle='#C96F4A'; g.lineWidth=7; g.beginPath(); g.moveTo(36,330);
    [150,120,210,170,260,215,300,255,330,290].forEach(function(v,i){ g.lineTo(90+i*100,330-v*0.62); });
    g.stroke();
    g.strokeStyle='#5F8575'; g.lineWidth=5; g.beginPath(); g.moveTo(36,392);
    [60,95,80,120,105,140,128,150,142,158].forEach(function(v,i){ g.lineTo(90+i*100,392-v*0.5); });
    g.stroke();
    g.fillStyle='#5F8575';
    [0.82,0.55,0.94,0.31,0.66].forEach(function(v,i){ g.fillRect(590+i*82,120-(v*70),46,v*70+8); });
    g.fillStyle='#FFE9C4'; g.font='24px "Courier New", monospace';
    g.fillText('p95 412ms',36,470); g.fillText('SUCCESS 94.2%',330,470); g.fillText('COST $0.018',660,470);
  });
  var metricsTex=canvasTex(512,384,function(g){
    g.fillStyle='#FFFDF8'; g.fillRect(0,0,512,384);
    g.fillStyle='#1C1917'; g.font='700 30px "Courier New", monospace'; g.textAlign='left';
    g.fillText('5-METRIC CHECK',28,50);
    var rows=[['P95 LATENCY',0.42,'#5F8575'],['COST / REQUEST',0.28,'#5F8575'],['TASK SUCCESS',0.94,'#5F8575'],['FALLBACK RATE',0.18,'#C99A3C'],['USER FIX RATE',0.14,'#C99A3C']];
    rows.forEach(function(r,i){ var y=92+i*56;
      g.fillStyle='#6E675C'; g.font='20px "Courier New", monospace'; g.fillText(r[0],28,y);
      g.fillStyle='#EFE7D6'; g.fillRect(28,y+10,456,16);
      g.fillStyle=r[2]; g.fillRect(28,y+10,456*r[1],16);
    });
  });
  var appTex=canvasTex(512,384,function(g){
    g.fillStyle='#FFFDF8'; g.fillRect(0,0,512,384);
    g.fillStyle='#F1E8D5'; g.fillRect(0,0,512,52);
    ['#B4552D','#C99A3C','#5F8575'].forEach(function(c,i){ g.fillStyle=c; g.beginPath(); g.arc(34+i*34,26,10,0,7); g.fill(); });
    g.fillStyle='#DCE8DD'; g.fillRect(0,52,110,332);
    g.fillStyle='#EFE7D6'; for(var i=0;i<5;i++) g.fillRect(140,88+i*48,330,26);
    g.fillStyle='#C96F4A'; g.fillRect(330,322,140,40);
    g.fillStyle='#FFFDF8'; g.font='700 22px "Courier New", monospace'; g.textAlign='center'; g.fillText('SHIP',400,349);
  });
  var stripeTex=canvasTex(128,128,function(g){
    g.fillStyle='#C99A3C'; g.fillRect(0,0,128,128);
    g.fillStyle='#2A2118';
    for(var i=-2;i<5;i++){ g.save(); g.translate(i*48,0); g.rotate(Math.PI/4); g.fillRect(-10,-40,22,220); g.restore(); }
  });
  stripeTex.wrapS=stripeTex.wrapT=THREE.RepeatWrapping; stripeTex.repeat.set(3,1);
  var stripeMat=new THREE.MeshStandardMaterial({map:stripeTex,roughness:0.85});

  function posterTex(word){
    return canvasTex(512,256,function(g){
      g.fillStyle='#FBF3E2'; g.fillRect(0,0,512,256);
      g.fillStyle='#C96F4A'; g.fillRect(0,0,512,84);
      g.fillStyle='#FFF6E6'; g.font='700 46px Georgia, serif'; g.textAlign='left'; g.fillText(word,28,58);
      g.strokeStyle='#5F8575'; g.lineWidth=5; g.beginPath(); g.arc(86,168,42,0,7); g.stroke();
      g.fillStyle='#C96F4A'; g.beginPath(); g.arc(86,168,15,0,7); g.fill();
      g.fillStyle='#D9CDB2'; [150,196,242].forEach(function(x){ g.fillRect(x,132,512-x-28,16); });
      g.fillStyle='#E4D9C0'; [150,196].forEach(function(x){ g.fillRect(x,168,512-x-70,16); });
      g.fillStyle='#C99A3C'; g.fillRect(28,226,456,6);
    });
  }
  function tree(x,z,s){
    cyl(0.2*s,0.3*s,1.6*s,woodD,x,0.8*s,z,null,8);
    sph(1.45*s,leaf,x,2.9*s,z); sph(1.0*s,sageL,x+0.9*s,2.2*s,z+0.4*s); sph(0.85*s,leaf,x-0.9*s,2.3*s,z-0.3*s);
  }
  function planter(x,z){
    cyl(0.55,0.4,0.7,terra,x,0.35,z,null,12); sph(0.68,sageL,x,1.25,z);
  }

  /* — Entrance Plaza (0, 0, 14): stone disc, fountain, wooden welcome sign — */
  cyl(8,8.6,0.5,stone,0,0.25,14,null,40);
  cyl(6.5,6.5,0.14,stoneDark,0,0.55,14,null,40);
  ringMesh=new THREE.Mesh(new THREE.TorusGeometry(6.4,0.09,8,56),glowM(lime,0.65));
  ringMesh.rotation.x=Math.PI/2; ringMesh.position.set(0,0.68,14); scene.add(ringMesh);
  cyl(1.9,2.25,0.75,stoneDark,0,0.95,14,null,24);
  cyl(1.68,1.68,0.1,water,0,1.3,14,null,24);
  cyl(0.26,0.42,1.5,stone,0,2.05,14,null,12);
  cyl(0.95,0.6,0.32,stoneDark,0,2.9,14,null,16);
  sph(0.22,brass,0,3.3,14);
  holoGroup=new THREE.Group(); holoGroup.position.set(0,5.9,14); scene.add(holoGroup);
  box(9.6,4.7,0.22,wood,0,0,0,holoGroup);
  var signF=new THREE.Mesh(new THREE.PlaneGeometry(9,4.1),new THREE.MeshBasicMaterial({map:signTex}));
  signF.position.z=0.13; holoGroup.add(signF);
  var signB=signF.clone(); signB.rotation.y=Math.PI; signB.position.z=-0.13; holoGroup.add(signB);
  box(10.1,0.35,0.4,woodD,0,2.5,0,holoGroup); box(10.1,0.35,0.4,woodD,0,-2.5,0,holoGroup);
  [-5.4,5.4].forEach(function(x){
    cyl(0.09,0.13,3.6,ink,x,1.8,14,null,8);
    cyl(0.3,0.36,0.18,brass,x,3.68,14,null,10);
    var tip=sph(0.3,glowM(0xFFD9A0,0.95),x,4.05,14); blinkers.push(tip);
    cyl(0.34,0.3,0.14,brass,x,4.42,14,null,10);
  });
  [[5.2,8.8],[-5.2,8.8],[5.2,19.2],[-5.2,19.2]].forEach(function(p){ planter(p[0],p[1]); });
  [20.5,23.5,26.5].forEach(function(z){ cyl(1.15,1.15,0.12,stoneDark,0,0.06,z,null,18); });
  var l0=label('ENTRANCE PLAZA','#C96F4A',12); l0.position.set(0,10.8,14); scene.add(l0);
  hotspot(0,3,14,13,7,13,'entrance');

  /* — Procurement Hall (-17, 0, -4): a grand hall — steps, columns, pediment, pitched roofs — */
  box(14.6,0.34,13.6,stoneDark,-17,0.17,-2.4);
  box(13.8,0.34,12.8,stoneDark,-17,0.5,-2.7);
  box(13,1,12,stone,-17,0.5,-3);
  [-21.8,-20,-18.2,-15.8,-14,-12.2].forEach(function(x){
    box(1.15,0.5,1.15,stoneDark,x,1.25,1.6);
    cyl(0.42,0.5,7.6,plaster,x,4.8,1.6,null,14);
    box(1.18,0.45,1.18,stoneDark,x,8.85,1.6);
  });
  box(12.6,1.1,2.6,stone,-17,9.62,1.2);
  var ped=prism(12.6,2.4,2.6,stone,-17,10.17,1.2); edges(ped,0xC9B48A,0.4);
  var med=cyl(0.68,0.68,0.16,brass,-17,11.1,2.56,null,20); med.rotation.x=Math.PI/2;
  box(11.5,8.6,8.5,plaster,-17,5.3,-4.5);
  [-20.6,-13.4].forEach(function(x){ var win=new THREE.Mesh(new THREE.PlaneGeometry(1.5,4.4),glowM(screenGlow,0.5)); win.position.set(x,4.7,-0.2); scene.add(win); box(1.8,4.8,0.1,brassD,x,4.7,-0.26); });
  box(2.9,5.3,0.16,stoneDark,-17,3.65,-0.18);
  box(2.2,4.6,0.2,woodD,-17,3.3,-0.08);
  sph(0.11,brass,-16.2,3.3,0.06);
  [7.6,8.6].forEach(function(y){ [-20.6,-17,-13.4].forEach(function(x){ var w2=new THREE.Mesh(new THREE.PlaneGeometry(1.1,0.8),glowM(screenGlow,0.35)); w2.position.set(x,y,-0.2); scene.add(w2); }); });
  var hallRoof=prism(12.4,2.6,9.6,terra,-17,9.6,-4.5); edges(hallRoof,0xA8542F,0.35);
  box(4.6,5,5.2,plaster,-24.7,3.5,-2.5); prism(5.4,1.7,6,terraD,-24.7,6,-2.5);
  box(4.2,6.5,4.2,clay,-9.3,4.25,-9.5); prism(5,1.5,5,terraD,-9.3,7.5,-9.5);
  planter(-23.6,3.6); planter(-10.4,3.6);
  var l1=label('PROCUREMENT HALL','#C96F4A',14); l1.position.set(-17,16,-4); scene.add(l1);
  hotspot(-17,6,-4,16,14,15,'procurement');

  /* — The Pipeline (z=-9, x 4→30): a real glass pipe, packets flowing Source → CDC → Snowflake → App — */
  [6,10.5,15.5,20,24.5,28.5].forEach(function(x){
    cyl(0.14,0.18,2.6,woodD,x,1.3,-9,null,8); box(0.55,0.28,1.55,wood,x,2.72,-9);
  });
  var tube=cyl(0.62,0.62,29.5,glass,17,3.2,-9,null,20); tube.rotation.z=Math.PI/2; tube.castShadow=false;
  [2.8,8.2,12.7,17,21.3,26,31.2].forEach(function(x){ var fl=tor(0.66,0.09,brass,x,3.2,-9); fl.rotation.y=Math.PI/2; });
  cyl(0.09,0.09,0.7,brass,17,3.95,-9,null,8);
  var wheel=tor(0.42,0.07,terraD,17,4.38,-9); wheel.rotation.x=Math.PI/2; spinners.push({m:wheel,ax:'y',sp:0.7});
  sph(0.1,brass,17,4.38,-9);
  /* SOURCE — a storage tank the pipe draws from */
  cyl(2,2.25,0.4,stoneDark,4,0.2,-9,null,20);
  cyl(1.45,1.45,3.4,clay,4,2.1,-9,null,20);
  var band1=tor(1.47,0.06,brassD,4,3.25,-9); band1.rotation.x=Math.PI/2;
  var band2=tor(1.47,0.06,brassD,4,1,-9); band2.rotation.x=Math.PI/2;
  cone(1.72,1.15,terra,4,4.38,-9,null,20);
  sph(0.16,brass,4,5.1,-9);
  var lbS=label('SOURCE','#C96F4A',4.6); lbS.position.set(4,6.6,-9); scene.add(lbS);
  /* CDC — a capture chamber with a spinning amber fan behind glass */
  box(3.6,0.4,3.6,stoneDark,12.7,0.2,-9);
  box(3,3.2,3,stone,12.7,2,-9);
  box(3.3,0.35,3.3,terraD,12.7,3.75,-9);
  box(2.3,2,0.14,ink,12.7,2.1,-7.44);
  var fan=new THREE.Group(); fan.position.set(12.7,2.1,-7.34); scene.add(fan);
  var fanBg=new THREE.Mesh(new THREE.CircleGeometry(1.02,24),glowM(amber,0.3)); fanBg.position.z=-0.06; fan.add(fanBg);
  box(1.7,0.3,0.05,glowM(amber,0.95),0,0,0,fan); box(0.3,1.45,0.05,glowM(amber,0.95),0,0,0,fan);
  sph(0.14,glowM(amber,1),0,0,0.04,fan);
  spinners.push({m:fan,ax:'z',sp:2.4});
  cyl(0.16,0.2,1,ink,13.9,4.4,-9.8,null,8);
  var lbC=label('CDC','#C99A3C',4.6); lbC.position.set(12.7,6.4,-9); scene.add(lbC);
  /* SNOWFLAKE — a slowly turning crystal on a pedestal */
  cyl(1.15,1.45,1.6,stoneDark,21.3,0.8,-9,null,16);
  cyl(0.8,1,0.35,brassD,21.3,1.78,-9,null,16);
  var flake=new THREE.Group(); flake.position.set(21.3,3.9,-9); scene.add(flake);
  var core=new THREE.Mesh(new THREE.OctahedronGeometry(1.02),crystal); core.castShadow=true; flake.add(core);
  for(var a6=0;a6<6;a6++){ var arm=box(0.17,2.7,0.17,crystal,0,0,0,flake); arm.rotation.z=a6*Math.PI/3;
    var tipA=box(0.15,0.8,0.15,crystal,0,0,0,flake); tipA.rotation.z=a6*Math.PI/3+0.6; tipA.position.set(Math.sin(a6*Math.PI/3+0.6)*-1.05,Math.cos(a6*Math.PI/3+0.6)*1.05,0); }
  var halo=tor(1.78,0.05,brass,0,0,0,flake);
  spinners.push({m:flake,ax:'y',sp:0.35});
  var lbF=label('SNOWFLAKE','#C96F4A',5.2); lbF.position.set(21.3,7,-9); scene.add(lbF);
  /* APP — a terminal kiosk with a lit app screen */
  box(3.4,0.6,3,stoneDark,30,0.3,-9);
  box(2.8,3.2,2.4,plaster,30,2.2,-9);
  prism(3.1,0.95,2.7,terra,30,3.8,-9);
  box(2.5,2,0.12,brassD,30,2.55,-7.76);
  var appScr=new THREE.Mesh(new THREE.PlaneGeometry(2.25,1.7),new THREE.MeshBasicMaterial({map:appTex}));
  appScr.position.set(30,2.55,-7.68); scene.add(appScr);
  box(1.7,0.22,0.7,woodD,30,1.15,-7.35);
  var lbA=label('APP','#C96F4A',4.6); lbA.position.set(30,6.5,-9); scene.add(lbA);
  for(var p=0;p<14;p++){ var pk=box(0.55,0.55,0.55,glowM(p%5===4?0x1C1917:lime,0.95),4,3.2,-9); pk.userData.off=p*(26/14); pk.userData.spd=2.6+(p%3)*0.5; packets.push(pk); }
  var l2=label('THE PIPELINE','#C96F4A',11); l2.position.set(17,9.2,-9); scene.add(l2);
  hotspot(17,3,-9,28,7,6,'pipeline');

  /* — Migration Bridge (z=-24, span x -11→5): stone viaduct over a river, load mid-crossing — */
  var river=box(27,0.12,8.6,water,-3,0.07,-24); river.castShadow=false;
  box(27,0.32,1.3,stoneDark,-3,0.16,-28.9); box(27,0.32,1.3,stoneDark,-3,0.16,-19.1);
  [-11,5].forEach(function(x){
    box(3.4,1,4.4,stoneDark,x,0.5,-24);
    box(2.6,10,3.2,stone,x,5.5,-24);
    prism(3.4,1.5,4,terra,x,10.5,-24);
    sph(0.24,glowM(0xFFD9A0,0.9),x,12.6,-24);
    cyl(0.05,0.07,0.7,ink,x,12.2,-24,null,6);
  });
  [-25.4,-22.6].forEach(function(z){
    var arch=tor(6.8,0.55,stone,-3,9.3,z,null,Math.PI); arch.rotation.z=Math.PI;
  });
  box(19.4,0.55,3.6,woodD,-3,9.35,-24);
  box(19.4,0.35,4.4,wood,-3,9.95,-24);
  [-26.05,-21.95].forEach(function(z){
    box(19.4,0.13,0.13,woodD,-3,11.15,z);
    for(var rx=-12;rx<=6;rx+=2.4) box(0.13,0.95,0.13,woodD,rx,10.62,z);
  });
  [-25.6,-22.4].forEach(function(z){
    beam(-11,10.6,z,-6.5,10.3,z,0.035,ink); beam(-11,10.6,z,-3,10.3,z,0.035,ink);
    beam(5,10.6,z,0.5,10.3,z,0.035,ink); beam(5,10.6,z,-3,10.3,z,0.035,ink);
    beam(-11,10.6,z,-11,1,z,0.035,ink); beam(5,10.6,z,5,1,z,0.035,ink);
  });
  var crate1=box(1.5,1.5,1.5,wood,-5.2,10.9,-24); edges(crate1,0x5F4630,0.6);
  var crate2=box(1.15,1.15,1.15,terraD,-3.1,10.72,-23.5); crate2.rotation.y=0.4; edges(crate2,0x7A3418,0.5);
  planter(-13.6,-20.2); planter(7.6,-20.2);
  var l3=label('MIGRATION BRIDGE','#C96F4A',12); l3.position.set(-3,15,-24); scene.add(l3);
  hotspot(-3,6,-24,20,12,7,'bridge');

  /* — Incident Yard (21, 0, -24): fenced yard, four real warning beacons, wreckage — */
  box(14.6,0.25,11.6,gravel,21,0.12,-24);
  box(12.6,0.1,9.6,std(0xDFD2B2,1,0),21,0.28,-24);
  (function(){ /* fence: posts + double rails, gate gap on the camera side */
    var px=[14.2,16.6,19,21.4,23.8,26.2,27.8], pz=[-29.6,-27.2,-24.8,-22.4,-18.4];
    px.forEach(function(x){ cyl(0.06,0.06,1.15,woodD,x,0.85,-29.6,null,6); cyl(0.06,0.06,1.15,woodD,x,0.85,-18.4,null,6); });
    pz.forEach(function(z){ cyl(0.06,0.06,1.15,woodD,14.2,0.85,z,null,6); cyl(0.06,0.06,1.15,woodD,27.8,0.85,z,null,6); });
    [0.62,1.15].forEach(function(y){
      beam(14.2,y,-29.6,27.8,y,-29.6,0.045,wood); beam(14.2,y,-18.4,19.2,y,-18.4,0.045,wood); beam(23,y,-18.4,27.8,y,-18.4,0.045,wood);
      beam(14.2,y,-29.6,14.2,y,-18.4,0.045,wood); beam(27.8,y,-29.6,27.8,y,-18.4,0.045,wood);
    });
  })();
  var beaconPos=[[16,-27.5],[19.5,-21],[24.5,-27],[26.5,-21.5]];
  beaconPos.forEach(function(bp,i){
    cyl(0.42,0.56,0.35,stoneDark,bp[0],0.5,bp[1],null,12);
    cyl(0.09,0.13,2.3,ink,bp[0],1.8,bp[1],null,8);
    cyl(0.14,0.14,0.4,std(amber,0.6,0.3),bp[0],1.35,bp[1],null,8);
    cyl(0.2,0.24,0.28,brassD,bp[0],3.05,bp[1],null,10);
    var head=new THREE.Mesh(new THREE.SphereGeometry(0.5,14,14),glowM(amber,1)); head.position.set(bp[0],3.45,bp[1]); scene.add(head); beaconHeads.push(head);
    var dome=sph(0.68,glassAmber,bp[0],3.45,bp[1]); dome.castShadow=false;
    var haloCone=cone(1.7,3.1,glowM(amber,0.07),bp[0],1.85,bp[1]); haloCone.rotation.x=Math.PI; haloCone.castShadow=false;
    var hit=new THREE.Mesh(new THREE.SphereGeometry(1.5,8,8),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    hit.position.copy(head.position); hit.userData.incident=i; scene.add(hit); clickTargets.push(hit);
  });
  function barricade(x,z,ry){
    var g2=new THREE.Group(); g2.position.set(x,0.3,z); g2.rotation.y=ry; scene.add(g2);
    box(0.14,1,0.5,woodD,-1.05,0.5,0,g2); box(0.14,1,0.5,woodD,1.05,0.5,0,g2);
    var bd=box(2.5,0.52,0.1,stripeMat,0,0.98,0,g2); bd.castShadow=true;
    sph(0.09,glowM(amber,0.9),-0.8,1.36,0,g2); sph(0.09,glowM(amber,0.9),0.8,1.36,0,g2);
  }
  barricade(17.6,-19.7,0.25); barricade(24.8,-28.6,-0.45);
  function trafficCone(x,z){
    cone(0.42,0.95,terraD,x,0.78,z,null,14);
    cyl(0.27,0.33,0.2,plaster,x,0.82,z,null,14);
    box(0.95,0.09,0.95,terraD,x,0.34,z);
  }
  trafficCone(15.3,-20.3); trafficCone(26.9,-19.9); trafficCone(14.9,-25.2);
  var fallen=cyl(0.45,0.45,2.7,stoneDark,22.8,0.72,-26.4,null,14); fallen.rotation.z=Math.PI/2; fallen.rotation.y=0.5;
  var tip2=box(1.3,1.3,1.3,wood,18.4,0.8,-26.6); tip2.rotation.set(0.2,0.4,0.42); edges(tip2,0x5F4630,0.5);
  [0,1,2].forEach(function(i){ var pl=box(1.7,0.09,0.4,woodD,20.6+i*0.5,0.36,-20.6-i*0.3); pl.rotation.y=i*0.5; });
  var l4=label('INCIDENT YARD','#C99A3C',11); l4.position.set(21,7.2,-24); scene.add(l4);
  hotspot(21,2,-24,14,5,11,'incident');

  /* — Control Room (-21, 0, -27): mission control — big screen wall, console rows, dish — */
  box(16.5,0.5,11.5,stone,-21,0.25,-26);
  var cr=box(13,7,8,plaster,-21,4,-27.5); edges(cr,0xC9B48A,0.4);
  box(14,0.5,9,stoneDark,-21,7.75,-27.5);
  box(14.2,0.2,9.2,brassD,-21,7.42,-27.5);
  box(11.4,5.2,0.3,ink,-21,4.7,-23.4);
  var scr=new THREE.Mesh(new THREE.PlaneGeometry(10.7,4.6),new THREE.MeshBasicMaterial({map:dashTex}));
  scr.position.set(-21,4.7,-23.22); scene.add(scr);
  function console_(x,z){
    box(2.7,0.85,1.05,ink,x,0.93,z);
    box(2.7,0.14,1.25,woodD,x,1.42,z+0.05);
    [-0.62,0.62].forEach(function(dx){
      box(0.09,0.5,0.09,ink,x+dx,1.68,z-0.12);
      var mon=new THREE.Mesh(new THREE.PlaneGeometry(1.05,0.72),new THREE.MeshBasicMaterial({map:dashTex}));
      mon.position.set(x+dx,1.95,z-0.16); mon.rotation.x=-0.32; scene.add(mon);
      box(1.15,0.82,0.05,ink,x+dx,1.95,z-0.2).rotation.x=-0.32;
    });
    box(0.72,0.14,0.72,terraD,x,0.95,z+1.15);
    box(0.72,0.85,0.13,terraD,x,1.35,z+1.48);
    cyl(0.07,0.07,0.5,ink,x,0.68,z+1.15,null,6);
  }
  console_(-25.3,-21.9); console_(-21,-21.9); console_(-16.7,-21.9);
  console_(-23.2,-19.7); console_(-18.8,-19.7);
  cyl(0.13,0.18,1.7,ink,-16.2,8.85,-29.5,null,8);
  var dish=new THREE.Mesh(new THREE.SphereGeometry(1.75,20,10,0,Math.PI*2,0,Math.PI/3),new THREE.MeshStandardMaterial({color:0xEFE6D0,roughness:0.55,metalness:0.15,side:THREE.DoubleSide}));
  dish.position.set(-16.2,9.9,-29.5); dish.rotation.x=-2.25; dish.castShadow=true; scene.add(dish);
  beam(-16.2,9.9,-29.5,-16.2,11,-28.2,0.04,ink); sph(0.13,brass,-16.2,11,-28.2);
  cyl(0.09,0.09,4.5,ink,-26,9.75,-27,null,8);
  var antTip=sph(0.28,glowM(red,1),-26,12.15,-27); blinkers.push(antTip);
  planter(-28.6,-21.4); planter(-13.4,-21.4);
  var l5=label('CONTROL ROOM','#C96F4A',12); l5.position.set(-21,11.4,-27); scene.add(l5);
  hotspot(-21,4.5,-26.5,16,10,12,'control');

  /* — Assessment Kiosk (-7, 0, -16): canopy kiosk whose screen shows the 5-metric check — */
  box(3.4,0.4,3.4,stoneDark,-7,0.2,-16);
  box(2.7,1.1,2.3,wood,-7,0.95,-16); edges(box(2.85,0.16,2.45,woodD,-7,1.55,-16),0x5F4630,0.5);
  [[-8.35,-17.35],[-5.65,-17.35],[-8.35,-14.65],[-5.65,-14.65]].forEach(function(p){ cyl(0.09,0.09,3,woodD,p[0],1.9,p[1],null,8); });
  prism(4.5,1.35,4.5,terra,-7,3.4,-16);
  sph(0.17,brass,-7,4.95,-16);
  box(2.4,1.9,0.12,ink,-7,2.35,-14.52);
  var kscr=new THREE.Mesh(new THREE.PlaneGeometry(2.15,1.62),new THREE.MeshBasicMaterial({map:metricsTex}));
  kscr.position.set(-7,2.35,-14.44); scene.add(kscr);
  var dial=tor(0.4,0.07,brass,-5.5,1.75,-14.9); dial.rotation.y=Math.PI/2;
  var needle=box(0.05,0.3,0.05,terraD,-5.44,1.82,-14.9); needle.rotation.x=0.7;
  cyl(0.38,0.3,0.16,woodD,-4.7,0.85,-14.5,null,12); cyl(0.08,0.08,0.7,woodD,-4.7,0.4,-14.5,null,8);
  planter(-9.9,-14.2);
  var l6=label('ASSESSMENT KIOSK','#C96F4A',8); l6.position.set(-7,6,-16); scene.add(l6);
  hotspot(-7,1.8,-16,5.5,5.5,5.5,'kiosk');

  /* — Stack Yard (31, 0, 3): shipping containers under a gantry crane — */
  box(15.5,0.25,12.5,gravel,31,0.12,3);
  function container(x,y,z,mat,ry){
    var g3=new THREE.Group(); g3.position.set(x,y,z); g3.rotation.y=ry||0; scene.add(g3);
    var body=box(5.8,2.3,2.5,mat,0,0,0,g3); edges(body,0x8A7A5C,0.35);
    for(var rxi=-2.4;rxi<=2.4;rxi+=0.8){ box(0.09,2.14,2.54,mat,rxi,0,0,g3); }
    box(0.08,2.14,1.08,woodD,2.93,0,-0.58,g3); box(0.08,2.14,1.08,woodD,2.93,0,0.58,g3);
    box(5.9,0.14,2.6,woodD,0,1.2,0,g3);
    return g3;
  }
  container(28.5,1.4,0.3,terra,0);
  container(28.5,1.4,5.9,sage,0);
  container(35.2,1.4,3.1,clay,Math.PI/2);
  container(28.5,3.75,0.3,std(0xE2D2B2,0.85,0.05),0);
  container(28.5,3.75,5.9,terraD,0);
  container(28.5,6.1,0.3,sage,0);
  box(0.55,7.6,0.55,ink,24.2,3.8,-0.6); box(0.55,7.6,0.55,ink,24.2,3.8,7.2);
  box(0.7,0.7,9.2,woodD,24.2,7.85,3.3);
  box(1,0.75,1,brassD,24.2,7.25,3.3);
  cyl(0.035,0.035,2.4,ink,24.2,5.9,3.3,null,6);
  var hang=box(2,1.25,1.5,terra,24.2,4.05,3.3); edges(hang,0x7A3418,0.5);
  beam(24.2,7.85,-0.6,24.2,7.85,7.2,0.05,ink);
  var l7=label('STACK YARD','#C96F4A',10); l7.position.set(31,9.8,3); scene.add(l7);
  hotspot(31,3,3,15,8,12,'stack');

  /* — Authority (z=-38): framed poster boards with ground spotlights — */
  [['REELS',-27],['WRITING',-9],['SPEAKING',9],['JUDGING',27]].forEach(function(bb){
    cyl(0.15,0.2,5.6,woodD,bb[1]-3.4,2.8,-38,null,8);
    cyl(0.15,0.2,5.6,woodD,bb[1]+3.4,2.8,-38,null,8);
    box(9.5,4.9,0.3,wood,bb[1],7.7,-38);
    box(9.9,0.4,0.65,terra,bb[1],10.3,-38);
    var poster=new THREE.Mesh(new THREE.PlaneGeometry(8.7,4.2),new THREE.MeshBasicMaterial({map:posterTex(bb[0])}));
    poster.position.set(bb[1],7.7,-37.8); scene.add(poster);
    [-3,3].forEach(function(dx){
      var spot=cyl(0.17,0.23,0.35,ink,bb[1]+dx,0.35,-35.4,null,10); spot.rotation.x=0.5;
      sph(0.11,glowM(0xFFD9A0,0.9),bb[1]+dx,0.55,-35.25);
    });
  });
  var l8=label('AUTHORITY — BUILDING IN PUBLIC','#C96F4A',13); l8.position.set(0,14.8,-38); scene.add(l8);
  hotspot(0,7,-38,60,13,4,'authority');

  /* — Contact Gate (0, 0, -46): stone pillars, lanterns, wooden doors ajar — */
  [-40,-42.6,-49.6,-52.2].forEach(function(z){ cyl(1.15,1.15,0.12,stoneDark,0,0.06,z,null,18); });
  [-5,5].forEach(function(x){
    box(2.3,0.8,2.3,stoneDark,x,0.4,-46);
    box(1.7,8.4,1.7,stone,x,4.6,-46);
    box(2.15,0.5,2.15,stoneDark,x,9.05,-46);
    cyl(0.3,0.36,0.55,brass,x,9.6,-46,null,10);
    sph(0.24,glowM(0xFFD9A0,0.95),x,9.6,-46);
    cone(0.52,0.75,terra,x,10.25,-46,null,12);
  });
  box(12.6,1.35,1.95,stone,0,8.55,-46);
  prism(7.2,1.6,2.1,terra,0,9.22,-46);
  var med2=cyl(0.55,0.55,0.16,brass,0,8.55,-44.95,null,20); med2.rotation.x=Math.PI/2;
  function gateDoor(hx,dirSign,rot){
    var g4=new THREE.Group(); g4.position.set(hx,0,-46); g4.rotation.y=rot; scene.add(g4);
    box(3.5,5.4,0.14,wood,dirSign*1.78,3.1,0,g4);
    [1.2,3.1,5].forEach(function(y){ box(3.5,0.32,0.2,woodD,dirSign*1.78,y,0,g4); });
    [0.7,1.75,2.8].forEach(function(dx){ box(0.16,5.4,0.18,woodD,dirSign*dx,3.1,0,g4); });
    sph(0.13,brass,dirSign*3.2,3.1,0.18,g4);
    box(0.3,0.9,0.3,brassD,dirSign*0.12,3.1,0,g4);
  }
  gateDoor(-4.1,1,-0.5); gateDoor(4.1,-1,0.5);
  [-7.8,7.8].forEach(function(x){ cyl(0.55,0.42,0.7,terra,x,0.35,-44.2,null,12); cone(0.95,2.3,sage,x,1.85,-44.2,null,14); });
  var l9=label('CONTACT GATE','#C96F4A',11); l9.position.set(0,13.4,-46); scene.add(l9);
  hotspot(0,5,-46,13,10,4,'contact');

  /* — dressing: clay-pot trees and bushes scattered between zones — */
  tree(-30,9,1.15); tree(-33,-15,1.3); tree(13.5,15,1); tree(24,16.5,1.2); tree(37,-13,1.1);
  tree(-14.5,-33.5,1); tree(11,-31,1.15); tree(38,-28,1.25); tree(-36,22,1.2); tree(20,26,1);
  [[-27,16],[8,-19],[-31,-34],[16.5,4],[-12,22],[34,22]].forEach(function(p){ planter(p[0],p[1]); });

  /* camera start: Entrance Plaza */
  camTarget=new THREE.Vector3(ZONES[0].tgt[0],ZONES[0].tgt[1],ZONES[0].tgt[2]);
  camera.position.set(ZONES[0].cam[0],ZONES[0].cam[1],ZONES[0].cam[2]);
  syncOrbitFromCamera();
  camera.lookAt(camTarget);
  bindInput();
  resize();
  setZoneUI(0);
}
function syncOrbitFromCamera(){
  var off=camera.position.clone().sub(camTarget);
  orbit.radius=off.length(); orbit.theta=Math.atan2(off.x,off.z);
  orbit.phi=Math.acos(Math.max(-1,Math.min(1,off.y/Math.max(orbit.radius,0.001))));
}
function resize(){
  if(!renderer) return;
  var W=stage.clientWidth, H=stage.clientHeight; if(!W||!H) return;
  renderer.setSize(W,H); camera.aspect=W/H; camera.updateProjectionMatrix();
}
window.addEventListener('resize',resize);

/* ---------- camera flight ---------- */
function ease(t){ return t<0.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2; }
function flyTo(i){
  if(!worldStarted||!camera){ cur=i; setZoneUI(i); return; }
  cur=i; setZoneUI(i);
  var z=ZONES[i];
  flying={ t:0, dur:1.25,
    fp:camera.position.clone(), tp:new THREE.Vector3(z.cam[0],z.cam[1],z.cam[2]),
    ft:camTarget.clone(), tt:new THREE.Vector3(z.tgt[0],z.tgt[1],z.tgt[2]) };
}

/* ---------- input: orbit / zoom / pinch / click ---------- */
function bindInput(){
  var el=renderer.domElement, pointers={}, downPos=null, downTime=0, pinchD=0;
  el.addEventListener('pointerdown',function(e){ stopTour(); pointers[e.pointerId]={x:e.clientX,y:e.clientY}; downPos={x:e.clientX,y:e.clientY}; downTime=performance.now();
    if(Object.keys(pointers).length===2){ var ps=Object.values(pointers); pinchD=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y); } });
  el.addEventListener('pointermove',function(e){
    if(!pointers[e.pointerId]) return;
    var prev=pointers[e.pointerId]; pointers[e.pointerId]={x:e.clientX,y:e.clientY};
    if(Object.keys(pointers).length===2){ var ps=Object.values(pointers); var d=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y);
      if(pinchD) orbit.radius=Math.max(8,Math.min(58,orbit.radius*pinchD/Math.max(d,1))); pinchD=d; return; }
    if(flying) return;
    orbit.theta-=(e.clientX-prev.x)*0.0052;
    orbit.phi=Math.max(0.18,Math.min(1.45,orbit.phi-(e.clientY-prev.y)*0.0042));
  });
  function up(e){ delete pointers[e.pointerId];
    if(downPos && performance.now()-downTime<450 && Math.hypot(e.clientX-downPos.x,e.clientY-downPos.y)<7) pick(e);
    downPos=null; }
  el.addEventListener('pointerup',up); el.addEventListener('pointercancel',function(e){ delete pointers[e.pointerId]; downPos=null; });
  el.addEventListener('wheel',function(e){ stopTour(); orbit.radius=Math.max(8,Math.min(58,orbit.radius*(1+ (e.deltaY>0?0.09:-0.09)))); },{passive:true});
  el.addEventListener('touchmove',function(e){ if(e.touches.length===2) e.preventDefault(); },{passive:false});
}
function pick(e){
  if(!renderer) return;
  var r=renderer.domElement.getBoundingClientRect();
  var nd=new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1);
  raycaster.setFromCamera(nd,camera);
  var hits=raycaster.intersectObjects(clickTargets,false);
  if(!hits.length) return;
  var u=hits[0].object.userData;
  if(u.incident!=null){ if(cur!==zoneIndex('incident')) flyTo(zoneIndex('incident')); showIncident(u.incident); }
  else if(u.zone) flyTo(zoneIndex(u.zone));
}
document.addEventListener('keydown',function(e){
  if(!inWorld()) return;
  var t=e.target; if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA')) return;
  if(e.key==='ArrowRight'){ stopTour(); flyTo((cur+1)%ZONES.length); }
  else if(e.key==='ArrowLeft'){ stopTour(); flyTo((cur-1+ZONES.length)%ZONES.length); }
});

/* ---------- render loop ---------- */
function startLoop(){ if(raf||!renderer) return; raf=requestAnimationFrame(tick); }
function cancelLoop(){ if(raf) cancelAnimationFrame(raf); raf=null; }
document.addEventListener('visibilitychange',function(){ if(document.hidden) cancelLoop(); else if(inWorld()) startLoop(); });
function tick(){
  raf=requestAnimationFrame(tick);
  try{
    var dt=Math.min(clock.getDelta(),0.05), t=clock.elapsedTime;
    if(flying){
      flying.t+=dt/flying.dur; var k=ease(Math.min(1,flying.t));
      camera.position.lerpVectors(flying.fp,flying.tp,k);
      camTarget.lerpVectors(flying.ft,flying.tt,k);
      if(flying.t>=1){ flying=null; syncOrbitFromCamera(); }
      camera.lookAt(camTarget);
    } else {
      var sp=Math.sin(orbit.phi), x=camTarget.x+orbit.radius*sp*Math.sin(orbit.theta),
          y=camTarget.y+orbit.radius*Math.cos(orbit.phi), z=camTarget.z+orbit.radius*sp*Math.cos(orbit.theta);
      camera.position.set(x,y,z); camera.lookAt(camTarget);
    }
    packets.forEach(function(pk){ var x=4+((t*pk.userData.spd+pk.userData.off)%26); pk.position.x=x; pk.position.y=3.2+Math.sin(t*3+pk.userData.off)*0.08; });
    spinners.forEach(function(s){ s.m.rotation[s.ax]+=s.sp*dt; });
    beaconHeads.forEach(function(h,i){ var s=1+Math.sin(t*2.4+i*1.3)*0.22; h.scale.set(s,s,s); h.material.opacity=0.75+Math.sin(t*2.4+i*1.3)*0.25; });
    blinkers.forEach(function(b,i){ b.material.opacity=(Math.sin(t*2+i*2.1)>0.4)?1:0.25; });
    if(holoGroup){ holoGroup.position.y=5.8+Math.sin(t*0.8)*0.25; holoGroup.rotation.y=Math.sin(t*0.3)*0.35; }
    if(ringMesh) ringMesh.rotation.z=t*0.25;
    renderer.render(scene,camera);
    if(!glWrap.classList.contains('on')) glWrap.classList.add('on');
  }catch(err){ showErr(err.message); cancelLoop(); }
}

/* boot into world if the head check approved it */
if(inWorld()){ toggleBtn.textContent='\u2630 LIST VIEW'; startWorld(); }
})();
