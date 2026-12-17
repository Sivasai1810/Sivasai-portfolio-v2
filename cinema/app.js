/* Lumière Cinemas — booking app with Hyderabad venues and live seat availability.
   Films are open-licensed Blender Foundation productions. Hall layouts are modelled on each venue's
   public specs (screen size, capacity); they are not the theatres' official seat maps. */
(() => {
  "use strict";
  const WM = p => `https://upload.wikimedia.org/wikipedia/commons/${p}`;   // direct host: sends CORS headers, so posters can also texture the 3D screen
  const MOVIES = [
    { id:"tears",  title:"Tears of Steel",  year:2012, runtime:"12 min", genre:"Sci-Fi",     rating:8.1, formats:["IMAX","3D","2D"],
      desc:"Warriors and scientists gather at the Oude Kerk in Amsterdam to rescue the world from destructive robots.",
      video:"https://archive.org/download/Tears-of-Steel/tears_of_steel_720p.mp4", poster:WM("thumb/7/70/Tos-poster.png/960px-Tos-poster.png") },
    { id:"sintel", title:"Sintel",          year:2010, runtime:"15 min", genre:"Fantasy",    rating:8.3, formats:["IMAX","2D"],
      desc:"A lonely young woman searches for a baby dragon she once befriended, across a vast and hostile land.",
      video:"https://archive.org/download/Sintel/sintel-2048-surround.mp4", poster:WM("8/8f/Sintel_poster.jpg") },
    { id:"bunny",  title:"Big Buck Bunny",  year:2008, runtime:"10 min", genre:"Animation", rating:7.6, formats:["3D","2D"],
      desc:"A giant rabbit with a heart bigger than himself plots a gentle, hilarious revenge on three bullying rodents.",
      video:"https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4", poster:WM("thumb/c/c5/Big_buck_bunny_poster_big.jpg/960px-Big_buck_bunny_poster_big.jpg") },
    { id:"dream",  title:"Elephants Dream", year:2006, runtime:"11 min", genre:"Surreal",    rating:7.2, formats:["IMAX","3D","2D"],
      desc:"Two characters explore a strange mechanical world, with very different ideas about what it really is.",
      video:"https://archive.org/download/ElephantsDream/ed_hd.mp4", poster:WM("thumb/e/e4/Elephants_Dream_cover.jpg/960px-Elephants_Dream_cover.jpg") },
  ];
  const fallbackPoster = (title) => { const hue = [...title].reduce((a,c)=>a+c.charCodeAt(0),0)%360;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},40%,22%)"/><stop offset="1" stop-color="hsl(${(hue+40)%360},45%,8%)"/></linearGradient></defs><rect width="400" height="600" fill="url(#g)"/><text x="40" y="520" font-family="Georgia,serif" font-size="44" fill="#f3efe6">${title.replace(/&/g,"&amp;")}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg); };
  document.addEventListener("error", e => { const img=e.target; if(img.tagName==="IMG" && !img.dataset.fb){ img.dataset.fb="1"; img.src=fallbackPoster(img.alt.replace(" poster","")||"Lumière"); } }, true);

  /* ── Formats ── */
  const FORMATS = {
    "PCX 3D":  { label:"PCX 3D",           sub:"Large format · 3D · Atmos", base:540 },
    "PCX":     { label:"PCX Large Screen", sub:"72 ft × 95 ft screen",      base:450 },
    "IMAX 3D": { label:"IMAX 3D",          sub:"Laser · Atmos · 3D",        base:520 },
    "IMAX":    { label:"IMAX",             sub:"Laser · 12-ch sound",        base:420 },
    "3D":      { label:"RealD 3D",         sub:"Silver screen",             base:340 },
    "2D":      { label:"2D Luxe",          sub:"4K · Dolby Atmos",          base:220 },
  };
  const movieSupports = (m,f) => { const is3D=/3D$/.test(f), big=/^(PCX|IMAX)/.test(f);
    if(big && !m.formats.includes("IMAX")) return false; if(is3D && !m.formats.includes("3D")) return false; return true; };

  /* ── Venues (Hyderabad) ── rows: [label, tier, blocks], blocks = seats per block split by aisles. */
  const VENUES = [
    { id:"prasads", name:"Prasads Multiplex", screen:"PCX Large Screen", area:"Necklace Road, Hyderabad",
      blurb:"Hyderabad's landmark large-format hall on the Hussain Sagar lakefront, with one of the biggest screens in India and a steep stadium rake.",
      formats:["PCX 3D","PCX","3D","2D"], capacity:"≈ 630 seats", screenSpec:"72 ft × 95 ft",
      tiers:{ standard:{name:"Classic",mult:1}, premium:{name:"Prime",mult:1.3}, recliner:{name:"Platinum",mult:1.8} },
      rows:[ ["A","standard",[6,14,6]],["B","standard",[6,14,6]],["C","standard",[7,14,7]],["D","standard",[7,14,7]],
             ["E","premium",[7,16,7]],["F","premium",[7,16,7]],["G","premium",[7,16,7]],["H","premium",[8,16,8]],
             ["J","premium",[8,16,8]],["K","premium",[8,16,8]],["L","standard",[8,16,8]],["M","standard",[8,16,8]],
             ["N","recliner",[4,10,4]],["P","recliner",[4,10,4]] ] },
    { id:"amb", name:"AMB Cinemas", screen:"Screen 1 · Dolby Atmos", area:"Gachibowli, Hyderabad",
      blurb:"The seven-screen multiplex from Asian Cinemas and Mahesh Babu, known for 4K laser projection, Dolby Atmos and generous recliner rows.",
      formats:["3D","2D"], capacity:"≈ 330 seats", screenSpec:"4K laser · 2.39:1",
      tiers:{ standard:{name:"Classic",mult:1}, premium:{name:"Prime",mult:1.35}, recliner:{name:"Recliner",mult:1.9} },
      rows:[ ["A","standard",[5,12,5]],["B","standard",[5,12,5]],["C","standard",[6,12,6]],["D","premium",[6,12,6]],
             ["E","premium",[6,12,6]],["F","premium",[6,12,6]],["G","premium",[6,12,6]],["H","premium",[6,12,6]],
             ["J","premium",[6,12,6]],["K","standard",[6,12,6]],["L","recliner",[3,8,3]],["M","recliner",[3,8,3]] ] },
    { id:"pvricon", name:"PVR ICON", screen:"Audi 2 · 4K", area:"Hitech City (Inorbit Mall), Hyderabad",
      blurb:"PVR's premium ICON format at Inorbit Mall: an intimate auditorium with a wide scope screen, 4K projection and plush Gold Class recliners.",
      formats:["3D","2D"], capacity:"≈ 190 seats", screenSpec:"4K · 2.39:1",
      tiers:{ standard:{name:"Classic",mult:1}, premium:{name:"Prime",mult:1.35}, recliner:{name:"Gold Class",mult:2.1} },
      rows:[ ["A","standard",[4,10,4]],["B","standard",[4,10,4]],["C","premium",[4,10,4]],["D","premium",[4,10,4]],
             ["E","premium",[4,10,4]],["F","premium",[4,10,4]],["G","premium",[4,10,4]],["H","standard",[4,10,4]],
             ["J","recliner",[2,6,2]],["K","recliner",[2,6,2]] ] },
  ];
  const TIMES = ["10:15","13:00","16:20","19:30","22:15"];
  const INR = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];

  /* ── state ── */
  const state = { movie:null, venue:VENUES[0], date:null, format:null, time:null, selected:new Set(), seats:new Map(), step:1, preferVenue:null, lastSeat:null };
  let liveTimer = null;
  let bookings = []; try { bookings = JSON.parse(localStorage.getItem("lumiere.bookings") || "[]"); } catch(e){}
  const saveBookings = () => { try { localStorage.setItem("lumiere.bookings", JSON.stringify(bookings)); } catch(e){} };

  function rng(seed){ let h = 1779033703 ^ seed.length; for (let i=0;i<seed.length;i++){ h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = h<<13 | h>>>19; }
    return () => { h = Math.imul(h ^ (h>>>16), 2246822507); h = Math.imul(h ^ (h>>>13), 3266489909); return ((h ^= h>>>16) >>> 0) / 4294967296; }; }
  function showKey(){ return `${state.venue.id}|${state.movie.id}|${state.date}|${state.format}|${state.time}`; }
  function occupancyFor(key){ const r = rng(key); return 0.15 + r()*0.6; }

  function toast(msg, type=""){ const box=$("#toasts"); const el=document.createElement("div"); el.className="toast "+type; el.innerHTML=`<i></i><span>${msg}</span>`; box.appendChild(el);
    setTimeout(()=>{ el.classList.add("out"); el.addEventListener("animationend",()=>el.remove(),{once:true}); }, 3200); }

  const nav=$("#nav"); const onScroll=()=>nav.classList.toggle("scrolled", scrollY>40); onScroll(); addEventListener("scroll", onScroll, {passive:true});

  /* ── movie grid ── */
  $("#movie-grid").innerHTML = MOVIES.map((m,i)=>`
    <article class="movie-card" data-formats="${m.formats.join(" ")}" style="--i:${i}">
      <div class="poster">
        <img src="${m.poster}" alt="${m.title} poster" loading="lazy">
        <div class="poster-badges">${m.formats.map(f=>`<span class="tag ${f==="IMAX"?"tag-imax":""}">${f}</span>`).join("")}</div>
        <button class="poster-play" data-play="${m.id}" aria-label="Play sample of ${m.title}"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></button>
      </div>
      <div class="card-body">
        <h3>${m.title}</h3>
        <div class="card-meta"><b>★ ${m.rating}</b><span>${m.runtime}</span><span>·</span><span>${m.genre}</span></div>
        <div class="card-actions">
          <button class="btn btn-primary" data-book="${m.id}">Book</button>
          <button class="btn btn-ghost" data-play="${m.id}">Sample</button>
        </div>
      </div>
    </article>`).join("");
  $$(".filters .chip").forEach(c=>c.addEventListener("click",()=>{
    $$(".filters .chip").forEach(x=>x.classList.remove("is-active")); c.classList.add("is-active");
    const f=c.dataset.filter; $$(".movie-card").forEach(card=>card.classList.toggle("hidden", f!=="all" && !card.dataset.formats.split(" ").includes(f)));
  }));

  /* ── theatres section ── */
  $("#venue-grid").innerHTML = VENUES.map(v=>`
    <article class="venue-card">
      <p class="eyebrow">${v.area}</p>
      <h3>${v.name}</h3>
      <p class="venue-screen">${v.screen}</p>
      <p>${v.blurb}</p>
      <ul class="venue-specs"><li>${v.capacity}</li><li>${v.screenSpec}</li><li>${v.formats.map(f=>FORMATS[f].label).join(" · ")}</li></ul>
      <button class="btn btn-ghost" data-venue="${v.id}">Book at ${v.name}</button>
    </article>`).join("");

  /* ── modals ── */
  function openModal(id){ const m=$(id); m.classList.add("open"); m.setAttribute("aria-hidden","false"); document.body.classList.add("locked"); }
  function closeModal(id){ const m=$(id); m.classList.remove("open"); m.setAttribute("aria-hidden","true");
    if(!$$(".modal.open").length) document.body.classList.remove("locked");
    if(id==="#player-modal"){ const v=$("#player-video"); v.pause(); v.removeAttribute("src"); v.load(); }
    if(id==="#booking-modal"){ stopLive(); } }
  $$(".modal").forEach(m=>m.addEventListener("click",e=>{ if(e.target.closest("[data-close]")) closeModal("#"+m.id); }));
  addEventListener("keydown",e=>{ if(e.key==="Escape") $$(".modal.open").forEach(m=>closeModal("#"+m.id)); });

  /* ── player ── */
  function play(id){ const m=MOVIES.find(x=>x.id===id); if(!m) return;
    $("#player-title").textContent=m.title; $("#player-desc").textContent=m.desc; $("#player-book").dataset.book=m.id;
    const v=$("#player-video"); v.poster=m.poster; v.src=m.video;
    openModal("#player-modal"); v.play().catch(()=>{}); }
  $("#player-book").addEventListener("click",e=>{ closeModal("#player-modal"); openBooking(e.currentTarget.dataset.book); });

  document.addEventListener("click",e=>{
    const p=e.target.closest("[data-play]"); if(p){ play(p.dataset.play); return; }
    const b=e.target.closest("[data-book]"); if(b && !b.id){ openBooking(b.dataset.book); return; }
    const v=e.target.closest("[data-venue]"); if(v){ state.preferVenue=v.dataset.venue; const V=VENUES.find(x=>x.id===v.dataset.venue);
      toast(`Pick a film to see showtimes at ${V.name}`,"ok"); $("#now-showing").scrollIntoView({behavior:"smooth"}); }
  });

  /* ── booking: step 1 ── */
  const dateRow=$("#date-row"), fmtRow=$("#format-row"), timeRow=$("#time-row"), venueRow=$("#venue-row");
  function openBooking(id){ const m=MOVIES.find(x=>x.id===id); if(!m) return;
    const pref=VENUES.find(v=>v.id===state.preferVenue);
    Object.assign(state,{movie:m,venue:pref||state.venue,date:null,format:null,time:null,step:1}); state.selected.clear();
    $("#show-movie").innerHTML=`<img src="${m.poster}" alt=""><div><h4>${m.title}</h4><p>${m.runtime} · ${m.genre} · ★ ${m.rating}</p></div>`;
    renderVenues(); renderDates(); renderFormats(); renderTimes(); goStep(1); openModal("#booking-modal"); }

  function renderVenues(){ venueRow.innerHTML=""; VENUES.forEach(v=>{ const b=document.createElement("button"); b.className="venue-btn"+(v===state.venue?" is-active":"");
      b.innerHTML=`<b>${v.name}</b><span>${v.screen}</span><small>${v.area.split(",")[0]}</small>`;
      b.addEventListener("click",()=>{ state.venue=v; state.format=null; $$(".venue-btn").forEach(x=>x.classList.toggle("is-active",x===b)); renderFormats(); renderTimes(); updateFoot(); }); venueRow.appendChild(b); }); }

  const localISO = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  function renderDates(){ const today=new Date(); dateRow.innerHTML="";
    for(let i=0;i<7;i++){ const d=new Date(today); d.setDate(today.getDate()+i); const iso=localISO(d);
      const b=document.createElement("button"); b.className="date-btn"; b.dataset.date=iso;
      b.innerHTML=`<small>${i===0?"Today":d.toLocaleDateString("en",{weekday:"short"})}</small><b>${d.getDate()}</b><span>${d.toLocaleDateString("en",{month:"short"})}</span>`;
      b.addEventListener("click",()=>{ state.date=iso; $$(".date-btn").forEach(x=>x.classList.toggle("is-active",x===b)); renderTimes(); updateFoot(); });
      dateRow.appendChild(b); } }

  function renderFormats(){ const avail=state.venue.formats.filter(f=>movieSupports(state.movie,f));
    fmtRow.innerHTML=""; avail.forEach(f=>{ const F=FORMATS[f]; const b=document.createElement("button"); b.className="fmt-btn"+(f===state.format?" is-active":""); b.innerHTML=`<b>${F.label}</b><span>${F.sub} · from ${INR(F.base)}</span>`;
      b.addEventListener("click",()=>{ state.format=f; $$(".fmt-btn").forEach(x=>x.classList.toggle("is-active",x===b)); renderTimes(); updateFoot(); }); fmtRow.appendChild(b); });
    if(!avail.length) fmtRow.innerHTML=`<p class="muted" style="margin:0;font-size:.85rem">This film is not playing at ${state.venue.name}.</p>`; }

  function renderTimes(){ timeRow.innerHTML=""; const now=new Date(); const isToday=state.date===localISO(now);
    const tooLate = t => { const [h,mi]=t.split(":").map(Number); return isToday && (h*60+mi) < now.getHours()*60+now.getMinutes()+20; };
    if(state.time && tooLate(state.time)) state.time=null;
    TIMES.forEach(t=>{ const b=document.createElement("button"); b.className="time-btn"; const past=tooLate(t);
      let fill="", cls="fill-low"; if(state.date&&state.format){ const o=occupancyFor(`${state.venue.id}|${state.movie.id}|${state.date}|${state.format}|${t}`); fill=o<.4?"Filling":o<.65?"Busy":"Almost full"; cls=o<.4?"fill-low":o<.65?"fill-mid":"fill-high"; }
      b.innerHTML=`${t}<span class="${cls}">${fill||"&nbsp;"}</span>`; b.disabled=past; if(state.time===t && !past) b.classList.add("is-active");
      b.addEventListener("click",()=>{ state.time=t; $$(".time-btn").forEach(x=>x.classList.toggle("is-active",x===b)); updateFoot(); }); timeRow.appendChild(b); }); }

  /* ── seats ── */
  const tierOf = k => state.venue.tiers[k];
  function seatPrice(tier){ return FORMATS[state.format].base * tierOf(tier).mult; }
  const rowTotal = blocks => blocks.reduce((a,b)=>a+b,0);
  function buildSeats(){ const key=showKey(); const r=rng(key); const occ=occupancyFor(key); state.seats.clear();
    const mine=new Set(bookings.filter(b=>b.key===key).flatMap(b=>b.seats));
    state.venue.rows.forEach(([row,tier,blocks],ri)=>{ const n=rowTotal(blocks); for(let i=1;i<=n;i++){ const id=row+i; let st="free"; if(mine.has(id)) st="taken"; else if(r()<occ) st="taken"; state.seats.set(id,{row,ri,tier,n:i,total:n,state:st}); } });
    renderSeats(); }
  function renderSeats(){ const map=$("#seat-map"); map.innerHTML="";
    state.venue.rows.forEach(([row,tier,blocks])=>{ const div=document.createElement("div"); div.className="seat-row"; div.innerHTML=`<span class="row-label">${row}</span>`;
      let i=0; blocks.forEach((count,bi)=>{ if(bi>0){ const a=document.createElement("span"); a.className="aisle"; div.appendChild(a); }
        for(let k=0;k<count;k++){ i++; const id=row+i; const s=state.seats.get(id); const el=document.createElement("button");
          el.className=`seat ${tier} ${s.state==="taken"?"taken":s.state==="hold"?"hold":""} ${state.selected.has(id)?"selected":""}`; el.dataset.id=id;
          el.title=`${id} · ${tierOf(tier).name} · ${INR(seatPrice(tier))}`; el.setAttribute("aria-label",el.title); el.disabled=s.state!=="free";
          el.addEventListener("click",()=>toggleSeat(id,el)); div.appendChild(el); } });
      div.insertAdjacentHTML("beforeend",`<span class="row-label">${row}</span>`); map.appendChild(div); });
    $("#tiers").innerHTML=Object.entries(state.venue.tiers).map(([k,v])=>`<span><i class="sw ${k==="standard"?"sw-free":""}" style="${k==="premium"?"background:rgba(216,178,106,.45)":k==="recliner"?"background:rgba(95,211,197,.45)":""}"></i>${v.name} <b>${INR(seatPrice(k))}</b></span>`).join("");
    updateLeft(); }
  function toggleSeat(id,el){ const s=state.seats.get(id); if(s.state!=="free") return;
    if(state.selected.has(id)){ state.selected.delete(id); el.classList.remove("selected"); }
    else { if(state.selected.size>=8){ el.classList.add("shake"); setTimeout(()=>el.classList.remove("shake"),400); toast("Maximum 8 seats per booking","err"); return; } state.selected.add(id); el.classList.add("selected"); state.lastSeat=id; }
    updateFoot(); }
  function updateLeft(){ const left=[...state.seats.values()].filter(s=>s.state==="free").length; $("#live-left").textContent=left; }

  function startLive(){ stopLive(); liveTimer=setInterval(()=>{ const free=[...state.seats.entries()].filter(([id,s])=>s.state==="free" && !state.selected.has(id)); if(!free.length) return;
      if(Math.random()<.55){ const [id,s]=free[Math.floor(Math.random()*free.length)]; s.state="hold"; const el=$(`.seat[data-id="${id}"]`); if(el){ el.classList.add("hold"); el.disabled=true; }
        setTimeout(()=>{ if(s.state!=="hold") return; if(Math.random()<.7){ s.state="taken"; if(el){ el.classList.remove("hold"); el.classList.add("taken","just-taken"); } toast(`Seat ${id} was just booked by another guest`); }
          else { s.state="free"; if(el){ el.classList.remove("hold"); el.disabled=false; } } updateLeft(); }, 2500+Math.random()*4000); }
    }, 3500); }
  function stopLive(){ clearInterval(liveTimer); liveTimer=null; }

  /* ── steps ── */
  const titles={1:"Choose a show",2:"Pick your seats",3:"You're booked"};
  function goStep(n){ state.step=n; $$(".step-panel").forEach(p=>p.classList.toggle("is-active",+p.dataset.step===n));
    $$(".stepper .step").forEach((s,i)=>{ s.classList.toggle("is-done",i<n-1); s.classList.toggle("is-active",i===n-1); });
    $("#booking-step-label").textContent = n===2 ? `${state.venue.name} · ${state.venue.screen}` : `Step ${n} of 3`;
    $("#booking-title").textContent=titles[n]; $("#booking-back").hidden=n!==2;
    $("#booking-foot").classList.toggle("hidden",n===3); $(".booking-body").scrollTop=0;
    if(n===2){ buildSeats(); startLive(); } else stopLive(); updateFoot(); }
  function updateFoot(){ const next=$("#booking-next"), label=$("#summary-label"), total=$("#summary-total");
    if(state.step===1){ const ok=state.date&&state.format&&state.time; next.disabled=!ok; next.textContent="Select seats"; total.textContent="";
      label.textContent=ok?`${state.venue.name} · ${FORMATS[state.format].label} · ${fmtDate(state.date)} · ${state.time}`:"Select a theatre, date, format and time"; }
    else if(state.step===2){ const n=state.selected.size; next.disabled=!n; next.textContent=n?`Pay ${INR(totalPrice())}`:"Continue";
      label.textContent=n?`${n} seat${n>1?"s":""}: ${[...state.selected].sort().join(", ")}`:"Tap seats to select (max 8)"; total.textContent=n?INR(totalPrice()):""; } }
  function totalPrice(){ let t=0; state.selected.forEach(id=>t+=seatPrice(state.seats.get(id).tier)); return t + (state.selected.size? 30:0); }
  function fmtDate(iso){ const d=new Date(iso+"T00:00:00"); return d.toLocaleDateString("en",{weekday:"short",day:"numeric",month:"short"}); }

  $("#booking-back").addEventListener("click",()=>{ state.selected.clear(); goStep(1); });
  $("#booking-next").addEventListener("click",()=>{
    if(state.step===1) return goStep(2);
    if(state.step===2){
      const lost=[...state.selected].filter(id=>state.seats.get(id).state!=="free"); if(lost.length){ lost.forEach(id=>state.selected.delete(id)); toast(`Sorry, ${lost.join(", ")} just got taken. Please choose again.`,"err"); renderSeats(); updateFoot(); return; }
      const btn=$("#booking-next"); btn.disabled=true; btn.textContent="Processing…";
      setTimeout(()=>{ const code="LM-"+Math.random().toString(36).slice(2,6).toUpperCase()+"-"+Math.random().toString(36).slice(2,6).toUpperCase();
        const b={ code, key:showKey(), venue:state.venue.id, movie:state.movie.id, date:state.date, format:state.format, time:state.time, seats:[...state.selected].sort(), total:totalPrice(), at:Date.now() };
        bookings.unshift(b); saveBookings(); updateTicketCount(); renderTicket(b); goStep(3); toast("Booking confirmed. Enjoy the show!","ok"); }, 1100); } });

  /* ── ticket ── */
  function qr(seed){ const r=rng(seed); const N=21; let s=`<svg class="qr" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges"><rect width="${N}" height="${N}" fill="#fff"/>`;
    const finder=(x,y)=>{ s+=`<rect x="${x}" y="${y}" width="7" height="7" fill="#000"/><rect x="${x+1}" y="${y+1}" width="5" height="5" fill="#fff"/><rect x="${x+2}" y="${y+2}" width="3" height="3" fill="#000"/>`; };
    for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const inF=(x<8&&y<8)||(x>N-9&&y<8)||(x<8&&y>N-9); if(!inF && r()<.45) s+=`<rect x="${x}" y="${y}" width="1" height="1" fill="#000"/>`; }
    finder(0,0); finder(N-7,0); finder(0,N-7); return s+"</svg>"; }
  const venueOf = b => VENUES.find(v=>v.id===b.venue) || VENUES[0];
  function renderTicket(b){ const m=MOVIES.find(x=>x.id===b.movie); const v=venueOf(b);
    $("#ticket").innerHTML=`
      <div class="ticket-top"><p class="eyebrow">${v.name} · Admit ${b.seats.length}</p><h3>${m.title}</h3>
        <div class="ticket-grid">
          <div><small>Date</small><b>${fmtDate(b.date)}</b></div><div><small>Time</small><b>${b.time}</b></div>
          <div><small>Format</small><b>${FORMATS[b.format].label}</b></div><div><small>Screen</small><b>${v.screen}</b></div>
          <div style="grid-column:1/-1"><small>Seats</small><b>${b.seats.join(", ")}</b></div>
          <div style="grid-column:1/-1"><small>Venue</small><b>${v.area}</b></div>
        </div></div>
      <div class="ticket-cut"></div>
      <div class="ticket-bottom"><div><div class="ticket-code">${b.code}</div><div class="ticket-total">${INR(b.total)}</div></div>${qr(b.code)}</div>`;
    const old=$(".ticket-actions"); if(old) old.remove();
    $("#ticket").insertAdjacentHTML("afterend",`<div class="ticket-actions"><button class="btn btn-ghost" data-close>Done</button><button class="btn btn-primary" id="book-another">Book another</button></div>`);
    $("#book-another").addEventListener("click",()=>{ closeModal("#booking-modal"); location.hash="#now-showing"; }); }

  /* ── my tickets ── */
  function updateTicketCount(){ const c=$("#ticket-count"); c.textContent=bookings.length; c.hidden=!bookings.length; }
  $("#my-tickets-link").addEventListener("click",e=>{ e.preventDefault(); const list=$("#tickets-list");
    list.innerHTML=bookings.length?bookings.map(b=>{ const m=MOVIES.find(x=>x.id===b.movie); const v=venueOf(b); return `<div class="mini-ticket"><img src="${m.poster}" alt=""><div><h4>${m.title}</h4><p>${v.name} · ${fmtDate(b.date)} · ${b.time} · ${(FORMATS[b.format]||{}).label||b.format}</p><p>Seats ${b.seats.join(", ")} · ${INR(b.total)}</p></div><div class="ticket-code">${b.code}</div></div>`; }).join("")
      :`<div class="tickets-empty"><p>No tickets yet.</p><p>Book a show and it will appear here.</p></div>`;
    openModal("#tickets-modal"); });
  updateTicketCount();
})();
