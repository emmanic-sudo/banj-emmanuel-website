(() => {
  const cfg = window.BANJ_CONFIG || {};
  const configured = cfg.SUPABASE_URL?.startsWith("https://") && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.startsWith("PASTE_");
  const sb = configured && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  const app = document.getElementById("app");
  const toastEl = document.getElementById("toast");
  document.getElementById("year").textContent = new Date().getFullYear();
  const menuToggle=document.getElementById("menuToggle"); const nav=document.getElementById("nav"); menuToggle.addEventListener("click", () => { const opened=nav.classList.toggle("open"); menuToggle.setAttribute("aria-expanded",String(opened)); }); nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{nav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");}));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast = msg => { toastEl.textContent=msg; toastEl.classList.add("show"); setTimeout(()=>toastEl.classList.remove("show"),2600); };
  const missing = `<div class="notice">The site owner is still connecting the content database. Please check back soon.</div>`;
  window.addEventListener("turnstile-loaded", renderTurnstileWidgets);
  const fmt = d => new Date(d).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});
  const pageWrap = content => `<div class="page">${content}</div>`;
  async function getMedia(limit=30) {
    if (!sb) return [];
    const {data,error}=await sb.from("media").select("*").order("created_at",{ascending:false}).limit(limit);
    if(error) throw error; return data||[];
  }
  async function getPosts(limit=30) {
    if (!sb) return [];
    const {data,error}=await sb.from("posts").select("*").order("created_at",{ascending:false}).limit(limit);
    if(error) throw error; return data||[];
  }
  function mediaCard(m) {
    return `<a class="media-card" href="#/photo/${encodeURIComponent(m.id)}"><img loading="lazy" src="${esc(m.image_url)}" alt="${esc(m.title)}"><h3>${esc(m.title)}</h3><p>${fmt(m.created_at)}</p></a>`;
  }
  function postCard(p) {
    return `<a class="post-card" href="#/post/${encodeURIComponent(p.id)}"><p class="eyebrow">${fmt(p.created_at)}</p><h3>${esc(p.title)}</h3><p>${esc((p.body||"").slice(0,150))}${(p.body||"").length>150?"…":""}</p><span class="text-link">Read update →</span></a>`;
  }
  async function renderHome() {
    const target=document.getElementById("homePosts");
    if(!target) return;
    if(!sb){target.innerHTML='<div class="brand-empty">Journal entries and project notes will appear here.</div>';return;}
    try {
      const posts=await getPosts(3);
      target.innerHTML=posts.length?posts.map(p=>`<article class="brand-journal-card"><small>${fmt(p.created_at)}</small><h3>${esc(p.title)}</h3><p>${esc((p.body||"").slice(0,180))}${(p.body||"").length>180?"…":""}</p><a href="#/post/${encodeURIComponent(p.id)}">READ MORE ↗</a></article>`).join(""):'<div class="brand-empty">Your journal is ready. New writing and updates will appear here.</div>';
    } catch(e) {
      target.innerHTML='<div class="brand-empty">Journal updates are temporarily unavailable.</div>';
    }
  }
  async function commentsHtml(postId) {
    if(!sb) return missing;
    const {data,error}=await sb.from("comments").select("id,name,body,created_at").eq("post_id",postId).eq("status","approved").order("created_at",{ascending:true});
    if(error) return `<p class="muted">Comments are temporarily unavailable.</p>`;
    return (data||[]).length ? data.map(c=>`<div class="comment"><b>${esc(c.name)}</b><p>${esc(c.body)}</p><span class="meta">${fmt(c.created_at)}</span></div>`).join("") : `<p class="muted">No comments yet. Be the first to comment.</p>`;
  }
  async function commentForm(postId) {
    return `<div class="panel"><h2>Leave a comment</h2><p class="muted">No account needed. Enter your name and comment. Comments appear after approval by the site owner.</p><form id="commentForm" class="form-grid"><input type="hidden" name="post_id" value="${esc(postId)}"><div class="field"><label>Your name</label><input name="name" maxlength="50" required placeholder="Your name"></div><div class="field"><label>Your comment</label><textarea name="body" maxlength="1000" required placeholder="Write your comment…"></textarea></div><div class="turnstile-widget"></div><button class="btn-small" type="submit">Send comment</button></form></div>`;
  }
  function renderTurnstileWidgets() {
    if (!window.turnstile || !window.BANJ_CONFIG?.TURNSTILE_SITE_KEY) return;
    document.querySelectorAll(".turnstile-widget:not([data-rendered])").forEach(el => {
      const widgetId = window.turnstile.render(el, {sitekey: window.BANJ_CONFIG.TURNSTILE_SITE_KEY, action: "comment", theme: "dark"});
      el.dataset.widgetId = String(widgetId);
      el.dataset.rendered = "true";
    });
  }
  async function renderAbout() {
    app.innerHTML=pageWrap(`
      <section class="brand-inner-hero">
        <p class="brand-section-kicker">ABOUT ME · THE PERSON BEHIND THE PROJECTS</p>
        <h1>Still learning.<br><span>Always building.</span></h1>
        <p class="brand-inner-lead">I’m Banj Emmanuel, also known as Don Emmanic. I’m building my path across technology, creativity and entrepreneurship — one idea, one lesson and one project at a time.</p>
      </section>
      <section class="brand-about-layout">
        <div><p class="brand-section-kicker">MY STORY</p><h2>A journey shaped by curiosity.</h2></div>
        <div><p>I’ve always been drawn to ideas and the possibility of making something out of them. Over time, that curiosity has grown into an interest in websites, digital communities, content, business and the experiences people have online.</p><p>This website is my space to document that journey honestly: the projects I work on, the things I learn, the wins worth celebrating and the lessons that come with trying.</p><p>I’m not here to pretend I have everything figured out. I’m here to keep learning, keep improving and keep building.</p></div>
      </section>
      <section class="brand-about-pillars">
        <article><span>01</span><h3>Technology</h3><p>Exploring web development, digital tools and how useful products are built.</p></article>
        <article><span>02</span><h3>Creativity</h3><p>Sharing ideas, visual stories and the process behind making things.</p></article>
        <article><span>03</span><h3>Entrepreneurship</h3><p>Developing a builder's mindset and learning to create real value.</p></article>
      </section>
      <section class="brand-about-note"><p class="brand-section-kicker">A PART OF MY STORY</p><h2>Don Emmanic.</h2><p>Before this wider personal brand, there was football gaming, Dream League Soccer, Lagos FC and a community built around the game. That chapter remains part of my journey.</p><a href="#/dls-history">Visit the DLS archive ↗</a></section>
      <section class="brand-about-cta"><h2>Thanks for being here.</h2><p>Have a project, an opportunity or an idea worth discussing?</p><a class="btn brand-primary-btn" href="#/contact">Let's connect ↗</a></section>
    `);
  }

  function renderProjects() {
    app.innerHTML=pageWrap(`
      <section class="brand-inner-hero"><p class="brand-section-kicker">PROJECTS · WORK IN PROGRESS</p><h1>Things I'm<br><span>building.</span></h1><p class="brand-inner-lead">A selection of digital ideas, experiments and platforms I’m developing. I’ll keep this page updated as each project grows.</p></section>
      <section class="brand-dls-grid brand-projects-page">
        <a href="https://yarnhub.yarnhub.workers.dev" target="_blank" rel="noopener"><span>01 / DIGITAL COMMUNITY</span><h2>YarnHub</h2><p>An Africa-focused online community designed for connection, conversations and member participation.</p><b>VISIT YARNHUB ↗</b></a>
        <a href="#/"><span>02 / PERSONAL BRAND</span><h2>Banj Emmanuel</h2><p>This evolving digital home for my work, ideas, story and professional journey.</p><b>YOU ARE HERE ↗</b></a>
        <a href="#/dls-history"><span>03 / CREATIVE ARCHIVE</span><h2>DLS Gaming Journey</h2><p>A collection of tools, media and milestones from my earlier gaming-focused platform.</p><b>EXPLORE ARCHIVE ↗</b></a>
      </section>`);
  }

  function renderDlsHistory() {
    app.innerHTML=pageWrap(`
      <section class="brand-inner-hero brand-dls-hero">
        <p class="brand-section-kicker">THE ARCHIVE · AN IMPORTANT CHAPTER</p>
        <h1>Don Emmanic.<br><span>The DLS years.</span></h1>
        <p class="brand-inner-lead">A home for the matches, milestones, screenshots, tools and community moments that shaped my Dream League Soccer journey. The game is one chapter of a bigger story — and it stays part of the archive.</p>
        <div class="brand-actions"><a class="btn brand-primary-btn" href="#/gallery">Explore gallery ↗</a><a class="btn brand-secondary-btn" href="#/achievements">View achievements</a></div>
      </section>
      <section class="brand-dls-grid">
        <a href="#/gallery"><span>01 / VISUAL ARCHIVE</span><h2>Gallery</h2><p>Match screenshots and gaming moments.</p><b>OPEN GALLERY ↗</b></a>
        <a href="#/posts"><span>02 / UPDATES</span><h2>Gaming updates</h2><p>Posts and announcements from the DLS journey.</p><b>READ UPDATES ↗</b></a>
        <a href="#/achievements"><span>03 / MILESTONES</span><h2>Achievements</h2><p>Highlights and moments worth remembering.</p><b>VIEW MILESTONES ↗</b></a>
        <a href="#/dls-hub"><span>04 / RESOURCES</span><h2>DLS Gaming Hub</h2><p>Guides, tips and useful resources.</p><b>EXPLORE HUB ↗</b></a>
        <a href="#/tactics-lab"><span>05 / TOOL</span><h2>Tactics Lab</h2><p>Plan formations and your match approach.</p><b>OPEN TOOL ↗</b></a>
        <a href="#/match-report"><span>06 / TOOL</span><h2>Match Report Studio</h2><p>Create shareable matchday graphics.</p><b>OPEN STUDIO ↗</b></a>
        <a href="#/player-comparison"><span>07 / TOOL</span><h2>Player Comparison</h2><p>Compare player attributes side by side.</p><b>COMPARE PLAYERS ↗</b></a>
        <a href="#/dls-brain"><span>08 / TOOL</span><h2>DLS Brain</h2><p>Explore the DLS knowledge guide.</p><b>OPEN DLS BRAIN ↗</b></a>
        <a href="#/kits"><span>09 / COLLECTION</span><h2>Kit Showcase</h2><p>Football kit concepts and designs.</p><b>VIEW KITS ↗</b></a>
        <a href="#/wallpapers"><span>10 / COLLECTION</span><h2>Wallpapers</h2><p>Football-inspired phone wallpapers.</p><b>VIEW WALLPAPERS ↗</b></a>
        <a href="#/squad-doctor"><span>11 / TOOL</span><h2>Squad Doctor</h2><p>Review squad balance and tactical areas.</p><b>ANALYSE SQUAD ↗</b></a>
        <a href="#/play-dls"><span>12 / GAME</span><h2>Play DLS</h2><p>Official game store destinations.</p><b>GAME LINKS ↗</b></a>
      </section>
    `);
  }

  async function renderPlayDls() {
    app.innerHTML=pageWrap('<section class="play-dls-hero"><p class="eyebrow">THE NEXT MATCH STARTS HERE</p><h1 class="page-title">READY TO<br><span class="gold">KICK OFF?</span></h1><p class="market-lead">Take the action to Dream League Soccer 2027. Choose your phone’s app store to open the official game listing.</p><div class="play-store-grid"><a class="play-store-card" href="https://apps.apple.com/ng/app/dream-league-soccer-2027/id1462911602" target="_blank" rel="noopener noreferrer"><span class="play-store-symbol"></span><span><small>FOR IPHONE & IPAD</small><b>Get DLS 27 on the App Store ↗</b></span></a><a class="play-store-card" href="https://play.google.com/store/apps/details?id=com.firsttouchgames.dls7" target="_blank" rel="noopener noreferrer"><span class="play-store-symbol">▶</span><span><small>FOR ANDROID</small><b>Get DLS 27 on Google Play ↗</b></span></a></div><p class="play-store-note">If DLS 27 is already installed, your phone may offer to open it from its store listing. This website cannot open a specific player or complete an in-game signing.</p></section><section class="play-dls-bottom"><p class="eyebrow">KEEP LEARNING</p><h2>PLAY SMARTER.<br><span class="gold">LEVEL UP.</span></h2><a class="btn gold-btn" href="#/dls-hub">Explore DLS Gaming Hub ↗</a></section>');
  }

  function renderPlayerComparison() {
    app.innerHTML=pageWrap("<section class='comparison-hero'><p class='eyebrow'>DLS PLAYER LAB · PLAYER COMPARISON</p><h1 class='page-title'>WHO MAKES<br><span class='gold'>THE BIGGER IMPACT?</span></h1><p class='market-lead'>Compare two Dream League Soccer players side by side. Enter their ratings and attributes to see where each player has the edge.</p></section><form id='comparisonForm' class='comparison-form'><section class='comparison-player-card'><p class='eyebrow'>PLAYER ONE</p><h2>FIRST <span class='gold'>PLAYER.</span></h2><div class='comparison-fields'><label>Player name<input name='aName' maxlength='60' required placeholder='e.g. Kylian Mbappé'></label><label>Overall rating<input name='aOVR' type='number' min='1' max='100' value='90' required></label><label>Pace<input name='aPAC' type='number' min='1' max='100' value='90' required></label><label>Shooting<input name='aSHO' type='number' min='1' max='100' value='90' required></label><label>Passing<input name='aPAS' type='number' min='1' max='100' value='80' required></label><label>Dribbling<input name='aDRI' type='number' min='1' max='100' value='90' required></label><label>Defending<input name='aDEF' type='number' min='1' max='100' value='40' required></label><label>Strength<input name='aPHY' type='number' min='1' max='100' value='75' required></label></div></section><section class='comparison-player-card comparison-player-two'><p class='eyebrow'>PLAYER TWO</p><h2>SECOND <span class='gold'>PLAYER.</span></h2><div class='comparison-fields'><label>Player name<input name='bName' maxlength='60' required placeholder='e.g. Erling Haaland'></label><label>Overall rating<input name='bOVR' type='number' min='1' max='100' value='90' required></label><label>Pace<input name='bPAC' type='number' min='1' max='100' value='85' required></label><label>Shooting<input name='bSHO' type='number' min='1' max='100' value='95' required></label><label>Passing<input name='bPAS' type='number' min='1' max='100' value='70' required></label><label>Dribbling<input name='bDRI' type='number' min='1' max='100' value='82' required></label><label>Defending<input name='bDEF' type='number' min='1' max='100' value='35' required></label><label>Strength<input name='bPHY' type='number' min='1' max='100' value='88' required></label></div></section><div class='comparison-submit'><button class='btn gold-btn' type='submit'>Compare players ↗</button><p class='comparison-note'>Use the values shown on your own DLS player cards. These are your entries, not a live player database.</p></div></form><section id='comparisonResults' class='comparison-results' aria-live='polite'><div class='comparison-empty'><p class='eyebrow'>THE HEAD-TO-HEAD</p><h2>THE STATS WILL<br><span class='gold'>TELL THE STORY.</span></h2><p class='muted'>Enter both players above and tap Compare players to see the breakdown.</p></div></section><section class='comparison-bottom'><p class='eyebrow'>MORE FROM THE HUB</p><h2>KNOW THE GAME.<br><span class='gold'>PLAY YOUR WAY.</span></h2><a class='btn outline-btn' href='#/dls-hub'>Explore DLS Gaming Hub ↗</a></section>");
    document.getElementById("comparisonForm").addEventListener("submit",e=>{
      e.preventDefault();
      const fd=new FormData(e.currentTarget), stats=[["PAC","Pace"],["SHO","Shooting"],["PAS","Passing"],["DRI","Dribbling"],["DEF","Defending"],["PHY","Strength"]];
      const players=["a","b"].map(prefix=>({name:String(fd.get(prefix+"Name")||"").trim(),ovr:Number(fd.get(prefix+"OVR")),stats:stats.map(([key,label])=>({key,label,value:Math.max(1,Math.min(100,Number(fd.get(prefix+key))))}))}));
      const average=p=>p.stats.reduce((sum,s)=>sum+s.value,0)/p.stats.length;
      const avgs=players.map(average), winner=avgs[0]===avgs[1]?"It’s a tie":avgs[0]>avgs[1]?players[0].name:players[1].name;
      const result=document.getElementById("comparisonResults");
      const rows=stats.map(([key,label],i)=>{const a=players[0].stats[i].value,b=players[1].stats[i].value;return "<div class='comparison-stat-row'><div class='comparison-stat-label'><span>"+label+"</span><b>"+a+" — "+b+"</b></div><div class='comparison-stat-track'><span class='comparison-bar-a' style='width:"+a+"%'></span></div><div class='comparison-stat-track comparison-track-b'><span class='comparison-bar-b' style='width:"+b+"%'></span></div></div>";}).join("");
      result.innerHTML="<div class='comparison-result-heading'><p class='eyebrow'>THE HEAD-TO-HEAD RESULT</p><h2>"+(winner==="It’s a tie"?"EVENLY <span class='gold'>MATCHED.</span>":"EDGE GOES TO <span class='gold'>"+esc(winner.toUpperCase())+".</span>")+"</h2><p class='muted'>Average of the six attributes entered · Overall ratings shown separately</p></div><div class='comparison-score-grid'><article><small>PLAYER ONE · "+esc(players[0].name)+"</small><strong>"+players[0].ovr+" <span>OVR</span></strong><p>"+avgs[0].toFixed(1)+" attribute average</p></article><article><small>PLAYER TWO · "+esc(players[1].name)+"</small><strong>"+players[1].ovr+" <span>OVR</span></strong><p>"+avgs[1].toFixed(1)+" attribute average</p></article></div><div class='comparison-breakdown'><div class='comparison-breakdown-head'><h3>ATTRIBUTE BREAKDOWN</h3><span>PLAYER ONE  /  PLAYER TWO</span></div>"+rows+"</div><p class='comparison-disclaimer'>Comparison is based only on the ratings you entered. It does not fetch or verify official DLS player statistics.</p>";
      result.scrollIntoView({behavior:"smooth",block:"start"});
    });
  }



  function renderTacticsLab() {
    const shapes = {
      "4-3-3": [["LW","ST","RW"],["CM","CM","CM"],["LB","CB","CB","RB"],["GK"]],
      "4-2-3-1": [["ST"],["LW","AM","RW"],["DM","DM"],["LB","CB","CB","RB"],["GK"]],
      "4-4-2": [["ST","ST"],["LM","CM","CM","RM"],["LB","CB","CB","RB"],["GK"]],
      "3-5-2": [["ST","ST"],["LM","CM","DM","CM","RM"],["CB","CB","CB"],["GK"]],
      "4-1-2-1-2": [["ST","ST"],["AM"],["CM","CM"],["DM"],["LB","CB","CB","RB"],["GK"]]
    };
    const plans = {
      "Attacking": {title:"Play on the front foot",text:"Use quick forward passing, keep your wide players high and press immediately after losing possession. Watch the space behind your full-backs."},
      "Balanced": {title:"Control the match",text:"Keep your lines connected, recycle possession when forward lanes close and let one midfielder support attacks while the other protects the defence."},
      "Defensive": {title:"Stay compact",text:"Keep your defensive shape narrow, avoid pulling centre-backs out of position and use quick counter-attacks when the opponent commits players forward."}
    };
    let names = ["Goalkeeper","Right Back","Centre Back","Centre Back","Left Back","Defensive Midfielder","Central Midfielder","Central Midfielder","Right Winger","Striker","Left Winger"];
    let activeShape = "4-3-3";
    let activePlan = "Balanced";
    app.innerHTML = pageWrap(`
      <section class="tactics-hero">
        <p class="eyebrow">BANJ EMMANUEL HUB · MATCH PREPARATION</p>
        <h1 class="page-title">DLS TACTICS<br><span class="gold">LAB.</span></h1>
        <p class="market-lead">Build your starting eleven, choose your formation and set the approach you want to take into your next match.</p>
        <div class="doctor-hero-tags"><span>01 / PICK YOUR SHAPE</span><span>02 / NAME YOUR XI</span><span>03 / SET YOUR PLAN</span></div>
      </section>
      <section class="tactics-layout">
        <div class="tactics-panel">
          <p class="eyebrow">YOUR STARTING XI</p><h2>Set up your team</h2>
          <label class="tactics-field">Formation<select id="tacticsFormation"><option>4-3-3</option><option>4-2-3-1</option><option>4-4-2</option><option>3-5-2</option><option>4-1-2-1-2</option></select></label>
          <label class="tactics-field">Tactical approach<select id="tacticsPlan"><option>Balanced</option><option>Attacking</option><option>Defensive</option></select></label>
          <label class="tactics-field">Player names <span>Enter up to 11 names, one per line. Leave a line blank for an unnamed position.</span><textarea id="tacticsNames" rows="11" maxlength="500" placeholder="Goalkeeper&#10;Right Back&#10;Centre Back&#10;Centre Back&#10;Left Back&#10;Defensive Midfielder&#10;Central Midfielder&#10;Central Midfielder&#10;Right Winger&#10;Striker&#10;Left Winger"></textarea></label>
          <div class="tactics-actions"><button class="btn gold-btn" id="tacticsBuild" type="button">BUILD MY FORMATION ↗</button><button class="btn outline-btn" id="tacticsReset" type="button">RESET</button></div>
          <p class="tactics-note">This is a fan-made planning tool. It does not connect to or change your in-game DLS squad.</p>
        </div>
        <div class="tactics-panel tactics-preview-panel">
          <div class="tactics-preview-head"><div><p class="eyebrow">LIVE FORMATION BOARD</p><h2 id="tacticsShapeTitle">4-3-3</h2></div><span class="tactics-live">YOUR GAME PLAN</span></div>
          <div class="tactics-pitch" id="tacticsPitch" aria-label="Football formation pitch"></div>
          <div class="tactics-plan-card"><small id="tacticsPlanLabel">BALANCED APPROACH</small><h3 id="tacticsPlanTitle">Control the match</h3><p id="tacticsPlanText">Keep your lines connected and control the centre of the pitch.</p></div>
          <div class="tactics-actions"><button class="btn outline-btn" id="tacticsCopy" type="button">COPY TEAM SHEET</button></div>
        </div>
      </section>`);
    const formation=document.getElementById("tacticsFormation");
    const plan=document.getElementById("tacticsPlan");
    const textarea=document.getElementById("tacticsNames");
    const pitch=document.getElementById("tacticsPitch");
    const shapeTitle=document.getElementById("tacticsShapeTitle");
    const planLabel=document.getElementById("tacticsPlanLabel");
    const planTitle=document.getElementById("tacticsPlanTitle");
    const planText=document.getElementById("tacticsPlanText");
    function renderBoard(){
      activeShape=formation.value; activePlan=plan.value;
      const rows=shapes[activeShape];
      const entered=textarea.value.split("\n").map(x=>x.trim()).filter(Boolean).slice(0,11);
      const slots=rows.flat();
      const displayNames=slots.map((_,i)=>entered[i]||"Tap to name");
      shapeTitle.textContent=activeShape;
      pitch.innerHTML=rows.map((row,ri)=>'<div class="tactics-pitch-row">'+row.map((pos,pi)=>{const idx=rows.slice(0,ri).reduce((n,r)=>n+r.length,0)+pi;return '<button type="button" class="tactics-player" data-slot="'+idx+'"><span>'+esc(pos)+'</span><b>'+esc(displayNames[idx])+'</b></button>';}).join("")+'</div>').join("");
      pitch.querySelectorAll("[data-slot]").forEach(button=>button.addEventListener("click",()=>{
        const idx=Number(button.dataset.slot);const current=textarea.value.split("\n");const ordered=slots.map((_,i)=>entered[i]||"");
        const value=prompt("Enter player name for "+slots[idx]+":",ordered[idx]||"");
        if(value===null)return;ordered[idx]=value.trim();textarea.value=ordered.join("\n");renderBoard();
      }));
      const selected=plans[activePlan];planLabel.textContent=activePlan.toUpperCase()+" APPROACH";planTitle.textContent=selected.title;planText.textContent=selected.text;
    }
    formation.addEventListener("change",renderBoard);plan.addEventListener("change",renderBoard);
    document.getElementById("tacticsBuild").addEventListener("click",renderBoard);
    document.getElementById("tacticsReset").addEventListener("click",()=>{textarea.value="";formation.value="4-3-3";plan.value="Balanced";renderBoard();});
    document.getElementById("tacticsCopy").addEventListener("click",async()=>{
      const entered=textarea.value.split("\n").map(x=>x.trim()).filter(Boolean).slice(0,11);
      const sheet="DLS TACTICS LAB\nFormation: "+activeShape+"\nApproach: "+activePlan+"\nStarting XI:\n"+shapes[activeShape].flat().map((p,i)=>(i+1)+". "+p+" — "+(entered[i]||"TBC")).join("\n")+"\n\n"+plans[activePlan].text;
      try{await navigator.clipboard.writeText(sheet);document.getElementById("tacticsCopy").textContent="COPIED ✓";}
      catch(_){const temp=document.createElement("textarea");temp.value=sheet;document.body.appendChild(temp);temp.select();try{document.execCommand("copy");document.getElementById("tacticsCopy").textContent="COPIED ✓";}catch(__){document.getElementById("tacticsCopy").textContent="COPY UNAVAILABLE";}temp.remove();}
    });
    renderBoard();
  }


  const dlsBrainKnowledge = [
    {title:"Build-up and passing",category:"ATTACKING",keys:["pass","passing","build up","build-up","possession","keep ball","through ball","short pass"],answer:"Build your attack with patience. Use short passes to draw the opponent out, then switch the play when one side becomes crowded. Avoid forcing through balls when the passing lane is covered. Move the ball before the defender reaches your receiver, and use a through pass only when your forward has space to run into."},
    {title:"How to defend better",category:"DEFENDING",keys:["defend","defending","defence","defense","tackle","pressure","press","stop attack","counter"],answer:"Defend with patience. First protect the space in front of your centre-backs, then guide the attacker away from the middle. Avoid pulling a centre-back out of the defensive line too early. Use pressure when the opponent is close to the ball, and switch to a covering defender when a pass is likely. After winning the ball, make the first pass simple."},
    {title:"Choosing a formation",category:"FORMATIONS",keys:["formation","433","4-3-3","4231","4-2-3-1","442","4-4-2","352","3-5-2","diamond","shape"],answer:"Choose a formation that suits your players and your habits. 4-3-3 gives width and several forward options. 4-2-3-1 adds a double-pivot midfield shield. 4-4-2 is straightforward with two forwards. 3-5-2 gives central numbers but asks a lot from the wide midfielders. A narrow diamond can overload the middle but may leave the flanks exposed. Test the shape in matches before deciding."},
    {title:"Create better chances",category:"ATTACKING",keys:["score","scoring","chance","chances","shoot","shooting","finish","finishing","goal","goals"],answer:"Try to create a clear shooting angle before shooting. Use a pass across the edge of the box or a cut-back when defenders crowd the striker. Avoid shooting from poor angles unless the player has room and a strong shooting attribute. Mix attacks through the middle with wide runs so the opponent cannot defend one pattern."},
    {title:"Use the wings",category:"ATTACKING",keys:["wing","wings","winger","wide","cross","crossing","flank"],answer:"Use the wings when the centre is crowded. Keep a winger wide to stretch the back line, then decide between a low pass/cut-back, a cross, or carrying the ball inside. Check that your striker is in a useful position before crossing; a cross into an empty box gives away possession."},
    {title:"Counter-attacking",category:"TACTICS",keys:["counter attack","counterattack","counter","fast attack","quick attack","transition"],answer:"When you win possession, look forward first but do not force the pass. If the opponent has committed players forward, release a runner into the open space. If the direct route is blocked, keep the ball and rebuild. Leave enough players behind the ball so one lost pass does not expose your defence."},
    {title:"Midfield balance",category:"SQUAD BUILDING",keys:["midfield","midfielder","cm","dm","am","balance","defensive midfielder"],answer:"A balanced midfield usually needs at least one player who can protect the defence and another who can progress the ball. A defensive midfielder helps screen the centre-backs; a central midfielder can connect defence to attack; an attacking midfielder can operate between the lines. Avoid choosing all midfielders for attack if you regularly concede through the middle."},
    {title:"Build a stronger squad",category:"SQUAD BUILDING",keys:["squad","team","players","upgrade","improve team","weak","bench","depth","signing"],answer:"Build around the positions where your team struggles most. Prioritise a dependable goalkeeper and centre-back partnership, then add midfield balance and reliable goalscorers. Keep substitutes for positions that tire or become exposed. Do not judge a player by overall rating alone: check whether their pace, strength, passing, defending or shooting suits the role you need."},
    {title:"Player attributes by position",category:"PLAYER KNOWLEDGE",keys:["attributes","stats","rating","pace","strength","passing","dribbling","defending","player stats"],answer:"Think about attributes in relation to the role. For forwards, pace, shooting and control can help create and finish chances. Central midfielders benefit from passing, control and stamina-related qualities. Centre-backs need defensive ability, strength and enough pace to recover. Full-backs often need pace and stamina to cover wide areas. These are general role principles, not a fixed ranking for every DLS version."},
    {title:"Goalkeeper tips",category:"DEFENDING",keys:["goalkeeper","keeper","goalie","gk","save","saves"],answer:"A goalkeeper cannot cover every defensive mistake. Reduce clear shots by protecting the centre and closing down the ball carrier without opening an easy passing lane. When choosing a keeper, consider the goalkeeper attributes shown in your current game and how consistently the player performs for you."},
    {title:"Set pieces and corners",category:"MATCH STRATEGY",keys:["corner","corners","free kick","free-kick","set piece","penalty","penalties"],answer:"For corners, look for a delivery that reaches a teammate rather than simply sending the ball into a crowded area. Keep players back when needed to guard against a counter. For free kicks and penalties, practise the timing and aiming controls in your current version; control behaviour can change between updates."},
    {title:"Stamina and substitutions",category:"MATCH STRATEGY",keys:["stamina","tired","fatigue","substitute","substitution","subs","energy"],answer:"Watch for players who are repeatedly involved in long runs, pressing or recovery sprints. Substitute tired wide players and midfielders before they become a defensive weakness. Keep a replacement ready for a forward if you rely on pace late in matches. The best substitution depends on the match situation, not just the clock."},
    {title:"Improve controls and skill",category:"CONTROLS",keys:["controls","control","button","buttons","shoot button","pass button","joystick","skill move","skills","sprint"],answer:"Control layouts and available actions can vary by device and game version. Practise one action at a time in low-pressure matches: movement, passing, shooting, switching players and defending. If a controller or button behaves differently, check the in-game control settings and test whether the game officially recognises that input."},
    {title:"Training and player development",category:"PLAYER DEVELOPMENT",keys:["training","coach","coaches","develop","development","upgrade player","train"],answer:"Before spending resources on training, decide the role you want the player to perform. Improve the attributes that matter most for that role and avoid making every player identical. Training systems and upgrade effects can change by DLS version, so use the descriptions and attribute changes shown in your own game as the final reference."},
    {title:"Handling a difficult opponent",category:"MATCH STRATEGY",keys:["hard opponent","strong opponent","difficult","losing","comeback","win matches","better opponent"],answer:"Against a stronger opponent, keep your shape and reduce avoidable turnovers. Do not rush every attack. Use the space they leave, switch play when one side is overloaded, and protect the middle when defending. If you are behind, increase attacking risk gradually rather than sending everyone forward at once."}
  ];
  function renderDlsBrain() {
    app.innerHTML=pageWrap([
      "<section class='brain-hero'><p class='eyebrow'>BANJ EMMANUEL HUB · OFFLINE DLS KNOWLEDGE</p><h1 class='page-title'>DLS <span class='gold'>BRAIN.</span></h1><p class='market-lead'>Ask a Dream League Soccer question. Get practical guidance from a built-in DLS knowledge library — no API, no sign-up and no connection required.</p><div class='doctor-hero-tags'><span>100% ON-DEVICE LOGIC</span><span>NO API KEY</span><span>DLS TIPS & TACTICS</span></div></section>",
      "<section class='brain-layout'><div class='brain-chat-panel'><div class='brain-panel-top'><div><p class='eyebrow'>YOUR DLS GUIDE</p><h2>What do you want to know?</h2></div><span class='brain-online'><i></i> OFFLINE READY</span></div><form id='brainForm' class='brain-question-form'><label for='brainQuestion'>Ask your DLS question</label><textarea id='brainQuestion' rows='3' maxlength='240' placeholder='e.g. How do I defend against fast attackers?' required></textarea><button class='btn gold-btn' type='submit'>Ask DLS Brain ↗</button></form><div class='brain-suggestions'><span>TRY ASKING</span><button type='button' data-brain-prompt='How can I defend better?'>How to defend</button><button type='button' data-brain-prompt='Which formation should I use?'>Best formation</button><button type='button' data-brain-prompt='How do I score more goals?'>Score more goals</button><button type='button' data-brain-prompt='How do I build a balanced squad?'>Build my squad</button></div><div id='brainAnswer' class='brain-answer' aria-live='polite'><div class='brain-welcome-mark'>DB.</div><p class='eyebrow'>READY WHEN YOU ARE</p><h3>Let’s talk DLS.</h3><p>Ask about formations, attacking, defending, player roles, squad building, controls or match strategy. I’ll find the closest guide in my knowledge library.</p></div></div><aside class='brain-side-panel'><p class='eyebrow'>KNOWLEDGE LIBRARY</p><h2>Built for the love of DLS.</h2><p>Answers are written into this website and matched to your question. No external AI service is contacted.</p><div class='brain-library-stats'><strong>15</strong><span>STARTER GUIDES</span></div><div class='brain-topic-list'><span>01 / FORMATIONS</span><span>02 / ATTACKING</span><span>03 / DEFENDING</span><span>04 / SQUAD BUILDING</span><span>05 / PLAYER ROLES</span><span>06 / MATCH STRATEGY</span><span>07 / CONTROLS</span></div><p class='brain-disclaimer'>This is a searchable guide, not a live AI chatbot. It does not access your DLS account, inspect live game data or guarantee version-specific mechanics. We can add more verified answers over time.</p></aside></section>",
      "<section class='brain-bottom'><p class='eyebrow'>KEEP IMPROVING</p><h2>KNOW THE GAME.<br><span class='gold'>OWN YOUR STYLE.</span></h2><div class='actions'><a class='btn outline-btn' href='#/tactics-lab'>Open Tactics Lab ↗</a><a class='btn outline-btn' href='#/dls-hub'>Explore DLS Gaming Hub ↗</a></div></section>"
    ].join(""));
    const form=document.getElementById("brainForm");
    const question=document.getElementById("brainQuestion");
    const output=document.getElementById("brainAnswer");
    function answerQuestion(raw) {
      const q=raw.toLowerCase().replace(/[^a-z0-9\s-]/g," ").replace(/\s+/g," ").trim();
      if(!q){toast("Type a DLS question first.");return;}
      const ranked=dlsBrainKnowledge.map(item=>{
        let score=0;
        item.keys.forEach(key=>{const k=key.toLowerCase();if(q.includes(k))score+=k.includes(" ")?4:2;});
        q.split(" ").filter(w=>w.length>3).forEach(word=>{if(item.title.toLowerCase().includes(word)||item.category.toLowerCase().includes(word))score+=1;});
        return {...item,score};
      }).sort((a,b)=>b.score-a.score);
      const best=ranked[0];
      if(!best||best.score===0){
        output.innerHTML="<div class='brain-answer-tag'>NO CLOSE MATCH YET</div><h3>I don’t have that answer in my library yet.</h3><p>Try asking about formations, passing, defending, scoring, midfield, squad building, player attributes, goalkeeper tips, controls, training or substitutions.</p><p class='brain-answer-foot'>This guide only answers from its built-in DLS knowledge. It does not make up a live answer.</p>";
        return;
      }
      const related=ranked.filter(x=>x.score>0&&x.title!==best.title).slice(0,2);
      output.innerHTML="<div class='brain-answer-tag'>"+esc(best.category)+" · KNOWLEDGE MATCH</div><h3>"+esc(best.title)+"</h3><p>"+esc(best.answer)+"</p>"+(related.length?"<div class='brain-related'><span>YOU MAY ALSO NEED</span>"+related.map(x=>"<button type='button' data-brain-related='"+esc(x.title)+"'>"+esc(x.title)+" ↗</button>").join("")+"</div>":"")+"<p class='brain-answer-foot'>Answer from the DLS Brain library · General guidance; check your current game for version-specific settings.</p>";
      output.querySelectorAll("[data-brain-related]").forEach(btn=>btn.addEventListener("click",()=>{const item=dlsBrainKnowledge.find(x=>x.title===btn.dataset.brainRelated);if(item)answerQuestion(item.keys[0]);}));
    }
    form.addEventListener("submit",e=>{e.preventDefault();answerQuestion(question.value);});
    document.querySelectorAll("[data-brain-prompt]").forEach(btn=>btn.addEventListener("click",()=>{question.value=btn.dataset.brainPrompt;answerQuestion(question.value);}));
  }

  function renderSquadDoctor() {
    const players=[];
    const positions=["GK","CB","LB","RB","DM","CM","AM","LW","RW","ST"];
    const groups={GK:"Goalkeeper",CB:"Defence",LB:"Defence",RB:"Defence",DM:"Midfield",CM:"Midfield",AM:"Midfield",LW:"Attack",RW:"Attack",ST:"Attack"};
    const formationNeeds={"4-3-3":{GK:1,DEF:4,MID:3,ATT:3},"4-2-3-1":{GK:1,DEF:4,MID:5,ATT:1},"4-4-2":{GK:1,DEF:4,MID:4,ATT:2},"3-5-2":{GK:1,DEF:3,MID:5,ATT:2},"4-1-2-1-2":{GK:1,DEF:4,MID:4,ATT:2}};
    app.innerHTML=pageWrap(`
      <section class="doctor-hero">
        <p class="eyebrow">BANJ EMMANUEL HUB · SQUAD INTELLIGENCE</p>
        <h1 class="page-title">DLS SQUAD<br><span class="gold">DOCTOR.</span></h1>
        <p class="market-lead">Build your squad list, choose your formation and get an instant squad report with strengths, weak areas and tactical advice.</p>
        <div class="doctor-hero-tags"><span>01 / ADD YOUR PLAYERS</span><span>02 / CHOOSE YOUR SHAPE</span><span>03 / GET YOUR REPORT</span></div>
      </section>
      <section class="doctor-layout">
        <div class="doctor-panel">
          <div class="doctor-panel-heading"><div><p class="eyebrow">SQUAD BUILDER</p><h2>ADD YOUR <span class="gold">PLAYERS.</span></h2></div><span id="doctorPlayerCount" class="doctor-count">0 / 25</span></div>
          <form id="doctorPlayerForm" class="doctor-add-form">
            <label>Player name<input name="name" maxlength="45" required placeholder="e.g. Kylian Mbappé"></label>
            <label>Position<select name="position" required>${positions.map(p=>`<option value="${p}">${p}</option>`).join("")}</select></label>
            <label>Player rating<input name="rating" type="number" min="1" max="100" value="85" required></label>
            <button class="btn gold-btn" type="submit">+ Add player</button>
          </form>
          <div id="doctorPlayerList" class="doctor-player-list"><div class="doctor-empty">Your squad is empty. Add your first player above.</div></div>
        </div>
        <aside class="doctor-panel doctor-settings">
          <p class="eyebrow">TACTICAL SETUP</p><h2>CHOOSE YOUR <span class="gold">FORMATION.</span></h2>
          <label class="doctor-formation-label">Formation<select id="doctorFormation"><option>4-3-3</option><option>4-2-3-1</option><option>4-4-2</option><option>3-5-2</option><option>4-1-2-1-2</option></select></label>
          <div class="doctor-pitch"><div class="doctor-pitch-line"></div><div class="doctor-pitch-circle"></div><span>ATTACK</span><b>ST · LW · RW</b><b>AM · CM · DM</b><b>LB · CB · RB</b><b>GK</b><small>YOUR TEAM · YOUR TACTICS</small></div>
          <button id="doctorAnalyse" class="btn gold-btn doctor-analyse" type="button">Analyse my squad ↗</button>
          <p class="doctor-disclaimer">Use the player ratings shown on your own DLS cards. This is an independent fan-made analysis tool, not an official DLS feature.</p>
        </aside>
      </section>
      <section id="doctorReport" class="doctor-report" aria-live="polite"><div class="doctor-report-empty"><p class="eyebrow">YOUR REPORT IS WAITING</p><h2>LET THE SQUAD<br><span class="gold">SPEAK.</span></h2><p class="muted">Add your players, then tap Analyse my squad to receive your report.</p></div></section>
      <section class="doctor-bottom"><p class="eyebrow">BUILT FOR DLS MANAGERS</p><h2>KNOW YOUR SQUAD.<br><span class="gold">OWN THE PITCH.</span></h2><a class="btn outline-btn" href="#/player-comparison">Compare two players ↗</a></section>
    `);
    const form=document.getElementById("doctorPlayerForm");
    const list=document.getElementById("doctorPlayerList");
    const count=document.getElementById("doctorPlayerCount");
    const report=document.getElementById("doctorReport");
    const drawPlayers=()=>{
      count.textContent=players.length+" / 25";
      list.innerHTML=players.length?players.map((p,i)=>`<div class="doctor-player-row"><div class="doctor-player-badge">${esc(p.position)}</div><div class="doctor-player-details"><b>${esc(p.name)}</b><span>${esc(groups[p.position])}</span></div><strong>${p.rating}</strong><button type="button" data-remove-player="${i}" aria-label="Remove ${esc(p.name)}">×</button></div>`).join(""):'<div class="doctor-empty">Your squad is empty. Add your first player above.</div>';
      list.querySelectorAll("[data-remove-player]").forEach(btn=>btn.addEventListener("click",()=>{players.splice(Number(btn.dataset.removePlayer),1);drawPlayers();}));
    };
    form.addEventListener("submit",e=>{
      e.preventDefault();
      if(players.length>=25){toast("Squad limit reached. You can add up to 25 players.");return;}
      const fd=new FormData(form),name=String(fd.get("name")||"").trim(),position=String(fd.get("position")),rating=Number(fd.get("rating"));
      if(!name||!positions.includes(position)||!Number.isFinite(rating)||rating<1||rating>100){toast("Check the player details and try again.");return;}
      players.push({name,position,rating:Math.round(rating)});form.reset();form.elements.rating.value=85;drawPlayers();
    });
    document.getElementById("doctorAnalyse").addEventListener("click",()=>{
      if(!players.length){toast("Add at least one player before analysis.");return;}
      const lineDefs=[["GK","Goalkeeper"],["DEF","Defence"],["MID","Midfield"],["ATT","Attack"]];
      const buckets={GK:players.filter(p=>p.position==="GK"),DEF:players.filter(p=>groups[p.position]==="Defence"),MID:players.filter(p=>groups[p.position]==="Midfield"),ATT:players.filter(p=>groups[p.position]==="Attack")};
      const averages={};lineDefs.forEach(([key])=>{const arr=buckets[key];averages[key]=arr.length?arr.reduce((s,p)=>s+p.rating,0)/arr.length:0;});
      const score=Math.round(lineDefs.reduce((s,[key])=>s+averages[key],0)/4);
      const weakest=lineDefs.filter(([key])=>buckets[key].length).sort((a,b)=>averages[a[0]]-averages[b[0]])[0];
      const needs=formationNeeds[document.getElementById("doctorFormation").value];
      const counts={GK:buckets.GK.length,DEF:buckets.DEF.length,MID:buckets.MID.length,ATT:buckets.ATT.length};
      const missing=lineDefs.filter(([key])=>counts[key]<needs[key]).map(([key,label])=>label);
      const verdict=score>=88?"Elite squad foundation":score>=80?"Strong squad foundation":score>=70?"Competitive, with room to grow":score>=55?"Squad needs targeted upgrades":"Your squad needs significant reinforcement";
      const advice=weakest?({GK:"Review your goalkeeper options. A dependable last line can protect the work of the whole team.",DEF:"Prioritise your defensive unit. Strong centre-backs and balanced full-backs can make your team harder to break down.",MID:"Strengthen your midfield balance. Combine ball-winning ability, passing and players who can support attacks.",ATT:"Look for more threat in the final third. Pace, finishing and width can give your attack more options."})[weakest[0]]:"Add players across all positions to unlock a full report.";
      const bars=lineDefs.map(([key,label])=>`<div class="doctor-stat-row"><div><span>${label}</span><b>${buckets[key].length?Math.round(averages[key])+"/100":"Not covered"}</b></div><div class="doctor-stat-track"><i style="width:${averages[key]}%"></i></div><small>${buckets[key].length} player${buckets[key].length===1?"":"s"} added</small></div>`).join("");
      const warnings=missing.length?`<div class="doctor-warning"><b>Formation depth check</b><p>Your ${esc(document.getElementById("doctorFormation").value)} setup may lack enough players in: ${missing.join(", ")}. Add more options to cover these positions.</p></div>`:'<div class="doctor-good"><b>Formation depth looks covered.</b><p>You have enough players in each broad line for this formation.</p></div>';
      const summary=`BANJ EMMANUEL HUB — DLS SQUAD DOCTOR REPORT\nFormation: ${document.getElementById("doctorFormation").value}\nSquad strength: ${score}/100\nVerdict: ${verdict}\n\n${lineDefs.map(([key,label])=>label+": "+(buckets[key].length?Math.round(averages[key])+"/100":"Not covered")).join("\n")}\n\nMain recommendation: ${advice}\nPlayers entered: ${players.length}\n\nFan-made analysis based on the ratings entered by the user.`;
      report.innerHTML=`<div class="doctor-report-head"><div><p class="eyebrow">YOUR SQUAD DOCTOR REPORT</p><h2>THE MEDICAL <span class="gold">CHECK-UP.</span></h2></div><span class="doctor-report-formation">${esc(document.getElementById("doctorFormation").value)}</span></div><div class="doctor-score-card"><div><small>OVERALL SQUAD STRENGTH</small><strong>${score}<span>/100</span></strong><b>${verdict}</b></div><div class="doctor-score-orbit">SQUAD<br>RATING</div></div><div class="doctor-report-grid"><div class="doctor-breakdown"><h3>POSITIONAL BREAKDOWN</h3>${bars}</div><div class="doctor-recommendation"><p class="eyebrow">DOCTOR'S ADVICE</p><h3>${weakest?"Focus on "+weakest[1]:"Complete your squad"}</h3><p>${advice}</p>${warnings}</div></div><div class="doctor-report-actions"><button type="button" id="doctorCopyReport" class="btn gold-btn">Copy squad report ↗</button><button type="button" id="doctorResetReport" class="btn outline-btn">Reset report</button></div><p class="doctor-disclaimer">This score is an original, simple squad-balance estimate based on the ratings and positions you entered. It is not an official DLS rating or a prediction of match results.</p>`;
      document.getElementById("doctorCopyReport").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(summary);toast("Squad report copied.");}catch(err){toast("Copy is unavailable on this browser.");}});
      document.getElementById("doctorResetReport").addEventListener("click",()=>{report.innerHTML='<div class="doctor-report-empty"><p class="eyebrow">YOUR REPORT IS WAITING</p><h2>LET THE SQUAD<br><span class="gold">SPEAK.</span></h2><p class="muted">Add your players, then tap Analyse my squad to receive your report.</p></div>';});
      report.scrollIntoView({behavior:"smooth",block:"start"});
    });
  }


  function renderMatchReportStudio() {
    app.innerHTML=pageWrap(`
      <section class="match-studio-hero"><p class="eyebrow">BANJ EMMANUEL HUB · MATCHDAY CREATIVE LAB</p><h1 class="page-title">MATCH REPORT<br><span class="gold">STUDIO.</span></h1><p class="market-lead">Turn your DLS result into a bold match report graphic. Add the details, create your poster, then save or share it.</p><div class="doctor-hero-tags"><span>01 / ENTER THE RESULT</span><span>02 / ADD MATCH DETAILS</span><span>03 / CREATE & SHARE</span></div></section>
      <form id="matchReportForm" class="match-studio-layout">
        <section class="doctor-panel match-form-panel"><p class="eyebrow">THE SCOREBOARD</p><h2>WHO PLAYED <span class="gold">WHO?</span></h2>
          <div class="match-team-fields"><label>Home team<input name="home" maxlength="28" required placeholder="e.g. Lagos FC"></label><label>Home score<input name="homeScore" type="number" min="0" max="99" value="2" required></label><label>Away team<input name="away" maxlength="28" required placeholder="e.g. Real Madrid"></label><label>Away score<input name="awayScore" type="number" min="0" max="99" value="1" required></label></div>
          <div class="match-extra-fields"><label>Competition / matchday<input name="competition" maxlength="45" placeholder="e.g. League · Round 3"></label><label>Match date<input name="date" type="date"></label><label>Man of the Match<input name="motm" maxlength="45" placeholder="Player name"></label><label>Home possession (%)<input name="possession" type="number" min="0" max="100" placeholder="e.g. 58"></label><label>Home shots<input name="homeShots" type="number" min="0" max="99" placeholder="e.g. 8"></label><label>Away shots<input name="awayShots" type="number" min="0" max="99" placeholder="e.g. 4"></label></div>
          <label class="match-wide-field">Goalscorers & minutes<textarea name="scorers" rows="3" maxlength="350" placeholder="e.g. Mbappé 12', 67' · Haaland 81'"></textarea></label><label class="match-wide-field">Assists / match notes<textarea name="notes" rows="2" maxlength="220" placeholder="e.g. Two assists from Vinícius Jr."></textarea></label>
          <button class="btn gold-btn match-create-btn" type="submit">Create match report ↗</button><p class="doctor-disclaimer">The graphic uses the match details you enter. It is an independent fan-made tool, not an official DLS result.</p>
        </section>
        <aside class="doctor-panel match-studio-side"><p class="eyebrow">YOUR MATCHDAY DESIGN</p><h2>BUILT TO <span class="gold">SHARE.</span></h2><div class="match-mini-preview"><span>FULL TIME</span><div><b>HOME</b><strong>2 <i>:</i> 1</strong><b>AWAY</b></div><small>BANJ EMMANUEL HUB</small></div><p class="muted">Your finished poster appears below. Download the graphic or share the match summary on WhatsApp.</p></aside>
      </form>
      <section id="matchReportOutput" class="match-report-output" aria-live="polite"><div class="doctor-report-empty"><p class="eyebrow">THE FINAL WHISTLE</p><h2>YOUR MATCH.<br><span class="gold">YOUR STORY.</span></h2><p class="muted">Fill in the details and create your first report.</p></div></section>`);
    const form=document.getElementById("matchReportForm"),out=document.getElementById("matchReportOutput");
    form.addEventListener("submit",e=>{
      e.preventDefault();const fd=new FormData(form),home=String(fd.get("home")||"").trim(),away=String(fd.get("away")||"").trim(),hs=Number(fd.get("homeScore")),as=Number(fd.get("awayScore"));
      if(!home||!away||!Number.isInteger(hs)||!Number.isInteger(as)||hs<0||as<0){toast("Enter both teams and a valid score.");return;}
      const competition=String(fd.get("competition")||"DLS MATCHDAY").trim()||"DLS MATCHDAY",motm=String(fd.get("motm")||"Not specified").trim()||"Not specified",date=fd.get("date")?new Date(String(fd.get("date")+"T12:00:00")).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}):"MATCHDAY",pos=fd.get("possession")===""?"—":fd.get("possession")+"%",sh=fd.get("homeShots")===""?"—":fd.get("homeShots"),sa=fd.get("awayShots")===""?"—":fd.get("awayShots"),scorers=String(fd.get("scorers")||"No goalscorer details added").trim(),notes=String(fd.get("notes")||"").trim();
      const summary=home+" "+hs+" - "+as+" "+away+" | "+competition+" | Man of the Match: "+motm+" | Goals: "+scorers+(notes?" | Notes: "+notes:"");
      out.innerHTML=`<div class="match-report-heading"><div><p class="eyebrow">MATCH REPORT GENERATED</p><h2>THE <span class="gold">FULL-TIME STORY.</span></h2></div><span class="match-report-date">${esc(date)}</span></div>
      <article id="matchPoster" class="match-poster"><div class="match-poster-top"><span>BANJ EMMANUEL HUB</span><b>FULL TIME</b><span>${esc(competition)}</span></div><div class="match-poster-score"><div class="match-poster-team"><span>HOME</span><strong>${esc(home)}</strong></div><div class="match-poster-numbers"><b>${hs}</b><i>:</i><b>${as}</b></div><div class="match-poster-team away"><span>AWAY</span><strong>${esc(away)}</strong></div></div><div class="match-poster-result">${hs>as?esc(home)+" WIN":as>hs?esc(away)+" WIN":"A DRAW"}</div><div class="match-poster-details"><div><small>MAN OF THE MATCH</small><b>${esc(motm)}</b></div><div><small>POSSESSION</small><b>${esc(pos)}</b></div><div><small>SHOTS</small><b>${esc(sh)} — ${esc(sa)}</b></div></div><div class="match-poster-scorers"><small>GOALSCORERS</small><p>${esc(scorers)}</p>${notes?`<small>MATCH NOTES</small><p>${esc(notes)}</p>`:""}</div><div class="match-poster-footer"><span>${esc(date)}</span><b>THE GAME. THE MOMENT. THE STORY.</b></div></article><div class="match-report-actions"><button id="downloadMatchPoster" class="btn gold-btn" type="button">Download poster ↓</button><button id="shareMatchReport" class="btn outline-btn" type="button">Share on WhatsApp ↗</button><button id="copyMatchReport" class="btn outline-btn" type="button">Copy match summary</button></div>`;
      document.getElementById("downloadMatchPoster").onclick=()=>{const poster=document.getElementById("matchPoster"),clone=poster.cloneNode(true);const svg='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="box-sizing:border-box;width:900px;height:900px;padding:45px;background:#101719;color:#f5f4ec;font-family:Arial,sans-serif">'+clone.outerHTML+'</div></foreignObject></svg>';const url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml;charset=utf-8"})),a=document.createElement("a");a.href=url;a.download="banj-emmanuel-match-report.svg";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);toast("Poster download started.");};
      document.getElementById("shareMatchReport").onclick=()=>window.open("https://wa.me/?text="+encodeURIComponent(summary),"_blank");
      document.getElementById("copyMatchReport").onclick=async()=>{try{await navigator.clipboard.writeText(summary);toast("Match summary copied.");}catch(_){toast("Copy is unavailable in this browser.");}};
      out.scrollIntoView({behavior:"smooth",block:"start"});
    });
  }

  async function renderDlsHub() {
    app.innerHTML=pageWrap(`
      <section class="dls-resources-hero"><p class="eyebrow">BANJ EMMANUEL · DLS GAMING HUB</p><h1 class="page-title">PLAY SMARTER.<br><span class="gold">BUILD YOUR LEGACY.</span></h1><p class="dls-resources-lead">Your home for Dream League Soccer tips, tactics, formations, player knowledge and useful resources. Learn something new, sharpen your game and take it onto the pitch.</p><div class="dls-resource-stats"><span>01 / GAMEPLAY TIPS</span><span>02 / FORMATIONS & TACTICS</span><span>03 / DLS RESOURCES</span></div></section>
      <section class="hub-feature-grid"><a class="hub-feature hub-feature-teal" href="#hub-tips"><span class="hub-feature-no">01 / IMPROVE</span><b>GAMEPLAY<br>TIPS</b><p>Build better habits, defend with patience and make your attacks count.</p><span>EXPLORE TIPS ↓</span></a><a class="hub-feature hub-feature-gold" href="#hub-tactics"><span class="hub-feature-no">02 / PLAN</span><b>FORMATIONS<br>& TACTICS</b><p>Understand your shape, balance your midfield and choose a setup that suits your style.</p><span>VIEW TACTICS ↓</span></a><a class="hub-feature hub-feature-green" href="#hub-resources"><span class="hub-feature-no">03 / DISCOVER</span><b>DLS<br>RESOURCES</b><p>Find useful fan resources for kits, player information and more.</p><span>OPEN RESOURCES ↓</span></a></section>
      <section id="hub-tips" class="hub-content-section"><div class="section-heading"><div><p class="eyebrow">TRAINING GROUND / 01</p><h2>GAMEPLAY <span class="gold">TIPS.</span></h2></div><p class="muted">Small improvements can change the whole match.</p></div><div class="hub-tip-grid"><article class="hub-tip"><span>01</span><h3>Keep your shape</h3><p>Don't pull your defenders out of position too early. Switch players and close passing lanes before committing to a tackle.</p></article><article class="hub-tip"><span>02</span><h3>Pass with purpose</h3><p>Use short passes to keep possession, look for space ahead and avoid forcing every ball straight to your striker.</p></article><article class="hub-tip"><span>03</span><h3>Choose your moment</h3><p>Don't sprint constantly. Save pace for open space, attacking runs and recovery situations.</p></article><article class="hub-tip"><span>04</span><h3>Make chances count</h3><p>Get your attacker balanced and facing goal before shooting. A clear chance is better than a rushed attempt.</p></article></div></section>
      <section id="hub-tactics" class="hub-content-section"><div class="section-heading"><div><p class="eyebrow">THE TACTICS BOARD / 02</p><h2>FIND YOUR <span class="gold">FORMATION.</span></h2></div><a class="text-link" href="#/player-comparison">Compare DLS players ↗</a></div><div class="hub-formation-grid"><article class="hub-formation"><b>4-3-3</b><span>ATTACKING WIDTH</span><p>Use wide forwards to stretch the defence, with three midfielders supporting possession and pressing.</p></article><article class="hub-formation"><b>4-2-3-1</b><span>MIDFIELD CONTROL</span><p>Two deeper midfielders help protect the back four while the attacking midfielder links play to the striker.</p></article><article class="hub-formation"><b>3-5-2</b><span>CENTRAL STRENGTH</span><p>Three centre-backs and a crowded midfield give you central options, while wide players provide the width.</p></article></div><p class="hub-disclaimer">These are general tactical starting points. Adjust your formation to the players you have and the way your opponent plays.</p></section>
      <section id="hub-resources" class="hub-content-section"><div class="section-heading"><div><p class="eyebrow">USEFUL LINKS / 03</p><h2>DLS <span class="gold">RESOURCES.</span></h2></div><p class="muted">Independent fan-made resources.</p></div><div class="dls-resource-grid"><article class="dls-resource-card dls-kit-card"><div class="dls-resource-number">01</div><div class="dls-resource-icon">⚽</div><p class="eyebrow">CUSTOMISE YOUR TEAM</p><h2>DLS KITS</h2><p>Explore custom Dream League Soccer kits for clubs and national teams.</p><ul><li>Home, away and third-kit designs</li><li>Club and national-team options</li><li>Check game compatibility before importing</li></ul><a class="btn gold-btn dls-resource-link" href="https://dlskit.net/" target="_blank" rel="noopener noreferrer">Explore DLS Kits ↗</a><span class="dls-resource-domain">dlskit.net</span></article><article class="dls-resource-card dls-inside-card"><div class="dls-resource-number">02</div><div class="dls-resource-icon">✦</div><p class="eyebrow">PLAYERS · RATINGS · CARDS</p><h2>DLS INSIDE</h2><p>Explore player information, ratings, teams, special-card categories and other game details.</p><ul><li>Search player profiles and ratings</li><li>Explore special and classic cards</li><li>Browse teams and game information</li></ul><a class="btn gold-btn dls-resource-link" href="https://dlsinside.com/" target="_blank" rel="noopener noreferrer">Explore DLS Inside ↗</a><span class="dls-resource-domain">dlsinside.com</span></article></div></section>
      <section class="hub-bottom-cta"><p class="eyebrow">YOUR NEXT STEP</p><h2>TAKE THE TIPS<br><span class="gold">ONTO THE PITCH.</span></h2><p class="muted">Explore my DLS moments, read the latest updates or build your own starting XI.</p><div class="about-actions"><a class="btn gold-btn" href="#/gallery">View gameplay gallery ↗</a><a class="btn outline-btn" href="#/posts">Latest gaming updates ↗</a><a class="btn outline-btn" href="#/squad-builder">Build your XI ↗</a></div></section>`);
  }
  function renderKitShowcase() {
    const kits=[
      {name:"Lagos FC · Home",type:"HOME KIT",base:"#102f2b",accent:"#e7bd62",trim:"#f7f1df",pattern:1,note:"Deep green with champagne-gold detailing"},
      {name:"Lagos FC · Away",type:"AWAY KIT",base:"#f0eee5",accent:"#168b80",trim:"#172c2a",pattern:2,note:"Ice-white base with teal accents"},
      {name:"Don Emmanic · Third",type:"THIRD KIT",base:"#171b2a",accent:"#d8a64c",trim:"#f5f1e7",pattern:3,note:"Midnight navy with a gold centre panel"},
      {name:"Chelsea-inspired · Special",type:"SPECIAL EDITION",base:"#0756a5",accent:"#e8c76e",trim:"#f7f7f7",pattern:4,note:"Royal blue with a clean gold finish"}
    ];
    const shirt=function(k,i){
      let detail=k.pattern===1?'<path d="M78 35v187M104 35v187M136 35v187M162 35v187" stroke="'+k.trim+'" stroke-width="9" opacity=".55"/>':
      k.pattern===2?'<path d="m34 75 130 145M70 39l130 145" stroke="'+k.accent+'" stroke-width="12" opacity=".75"/>':
      k.pattern===3?'<path d="M120 30v190" stroke="'+k.trim+'" stroke-width="25" opacity=".9"/>':
      '<path d="M28 95h184M42 145h156" stroke="'+k.trim+'" stroke-width="12" opacity=".65"/>';
      return '<svg class="kit-shirt" viewBox="0 0 240 250" role="img" aria-label="'+esc(k.name)+' football shirt"><defs><linearGradient id="kitg'+i+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+k.base+'"/><stop offset="1" stop-color="'+k.accent+'"/></linearGradient></defs><path d="M76 25 43 42 12 83l31 25 18-20v135h118V88l18 20 31-25-31-41-33-17-23 19H99z" fill="url(#kitg'+i+')" stroke="'+k.trim+'" stroke-width="5" stroke-linejoin="round"/>'+detail+'<path d="M98 28q22 27 44 0" fill="none" stroke="'+k.trim+'" stroke-width="7"/><circle cx="155" cy="72" r="12" fill="'+k.trim+'"/></svg>';
    };
    const cards=kits.map(function(k,i){return '<article class="kit-showcase-card"><div class="kit-art" style="--kit-base:'+k.base+';--kit-accent:'+k.accent+'">'+shirt(k,i)+'<span class="kit-edition">'+k.type+'</span></div><div class="kit-card-copy"><p class="eyebrow">BANJ EMMANUEL COLLECTION</p><h2>'+k.name+'</h2><p>'+k.note+'</p><div class="kit-swatches"><i style="background:'+k.base+'"></i><i style="background:'+k.accent+'"></i><i style="background:'+k.trim+'"></i><span>COLOUR PALETTE</span></div></div></article>';}).join("");
    app.innerHTML=pageWrap('<section class="kit-page-hero"><p class="eyebrow">THE STYLE OF THE GAME</p><h1 class="page-title">DLS KIT<br><span class="gold">SHOWCASE.</span></h1><p class="market-lead">A collection of football kit concepts built around bold colours, clean details and team identity. Pick a look, then explore custom kits from the fan community.</p><div class="kit-hero-tags"><span>HOME · AWAY · THIRD</span><span>DESIGN CONCEPTS</span><span>TEAM IDENTITY</span></div></section><section class="kit-showcase-grid">'+cards+'</section><section class="kit-page-cta"><p class="eyebrow">MAKE IT YOURS</p><h2>FIND MORE<br><span class="gold">CUSTOM KITS.</span></h2><p class="muted">These are original visual concepts for inspiration, not ready-made DLS import URLs. Visit the kit community to find kits you can use in-game.</p><div class="about-actions"><a class="btn gold-btn" href="https://dlskit.net/" target="_blank" rel="noopener noreferrer">Explore DLS Kits ↗</a><a class="btn outline-btn" href="#/dls-hub">Back to DLS Gaming Hub</a></div></section>');
  }

  function renderWallpapers() {
    const designs=[
      {name:"Midnight Matchday",tag:"DARK · CINEMATIC",a:"#071b20",b:"#126b63",c:"#e7bd62",mark:"MATCHDAY",sub:"PLAY WITH PURPOSE"},
      {name:"Golden Legacy",tag:"GOLD · PREMIUM",a:"#17120b",b:"#795323",c:"#f2d38c",mark:"LEGACY",sub:"BUILT ON PASSION"},
      {name:"Stadium Lights",tag:"TEAL · ENERGY",a:"#06131e",b:"#075a73",c:"#b8f4ec",mark:"GAME ON",sub:"CREATE YOUR MOMENT"}
    ];
    const makeSvg=function(w){return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+w.a+'"/><stop offset="1" stop-color="'+w.b+'"/></linearGradient><radialGradient id="glow"><stop stop-color="'+w.c+'" stop-opacity=".55"/><stop offset="1" stop-color="'+w.c+'" stop-opacity="0"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#bg)"/><circle cx="780" cy="650" r="530" fill="url(#glow)"/><g fill="none" stroke="'+w.c+'" stroke-opacity=".3"><circle cx="540" cy="780" r="360" stroke-width="3"/><circle cx="540" cy="780" r="430" stroke-width="2"/><path d="M0 1120 1080 480M0 1300 1080 660M0 1480 1080 840" stroke-width="2"/></g><path d="M540 390 720 500 720 850 540 960 360 850 360 500z" fill="none" stroke="'+w.c+'" stroke-width="7" stroke-opacity=".8"/><path d="M540 455v440M390 540h300M390 810h300" stroke="'+w.c+'" stroke-width="5" stroke-opacity=".55"/><text x="540" y="1300" text-anchor="middle" fill="'+w.c+'" font-family="Arial,sans-serif" font-size="105" font-weight="900" letter-spacing="12">'+w.mark+'</text><text x="540" y="1385" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-size="30" letter-spacing="9">'+w.sub+'</text><path d="M160 1510h760" stroke="'+w.c+'" stroke-width="3" opacity=".7"/><text x="540" y="1585" text-anchor="middle" fill="#ffffff" opacity=".75" font-family="Arial,sans-serif" font-size="25" letter-spacing="8">BANJ EMMANUEL · DON EMMANIC</text><text x="540" y="1800" text-anchor="middle" fill="'+w.c+'" opacity=".8" font-family="Arial,sans-serif" font-size="22" letter-spacing="7">FOOTBALL GAMING CULTURE</text></svg>';};
    const cards=designs.map(function(w,i){
      const url="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(makeSvg(w));
      const filename="don-emmanic-"+w.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")+".svg";
      return '<article class="wallpaper-card"><div class="wallpaper-preview" style="--wall-a:'+w.a+';--wall-b:'+w.b+';--wall-c:'+w.c+'"><div class="wallpaper-orbit"></div><span class="wallpaper-preview-top">DON EMMANIC / 00'+(i+1)+'</span><strong>'+w.mark+'</strong><small>'+w.sub+'</small><span class="wallpaper-preview-bottom">FOOTBALL GAMING CULTURE</span></div><div class="wallpaper-card-copy"><div><p class="eyebrow">'+w.tag+'</p><h2>'+w.name+'</h2></div><a class="btn gold-btn wallpaper-download" href="'+url+'" download="'+filename+'">Download wallpaper ↓</a></div></article>';
    }).join("");
    app.innerHTML=pageWrap('<section class="wallpaper-page-hero"><p class="eyebrow">MADE FOR YOUR SCREEN</p><h1 class="page-title">GAMING<br><span class="gold">WALLPAPERS.</span></h1><p class="market-lead">Original football-inspired phone wallpapers designed for the Don Emmanic gaming world. Preview your favourite and save it straight to your device.</p></section><section class="wallpaper-grid">'+cards+'</section><p class="wallpaper-note">The downloads are original scalable artwork files (SVG). On iPhone, if a download opens in a preview, use Share → Save to Files.</p><section class="wallpaper-bottom"><p class="eyebrow">KEEP YOUR SCREEN IN THE GAME</p><h2>YOUR DEVICE.<br><span class="gold">YOUR FOOTBALL WORLD.</span></h2><a class="btn outline-btn" href="#/kits">Explore DLS Kit Showcase ↗</a></section>');
  }

  async function renderGallery() {
    if(!sb){app.innerHTML=pageWrap(missing);return;}
    app.innerHTML=pageWrap(`<div class="section-heading"><div><p class="eyebrow">MATCHES · GOALS · MOMENTS</p><h1 class="page-title">Gaming <span class="gold">Gallery</span></h1></div></div><div id="galleryGrid" class="media-grid"><p class="muted">Loading…</p></div>`);
    try{const ms=await getMedia();document.getElementById("galleryGrid").innerHTML=ms.length?ms.map(mediaCard).join(""):`<div class="empty">No screenshots have been published yet.</div>`;}catch(e){document.getElementById("galleryGrid").innerHTML=`<div class="empty">Unable to load gallery right now.</div>`;}
  }
  async function renderPosts() {
    if(!sb){app.innerHTML=pageWrap(missing);return;}
    app.innerHTML=pageWrap(`<p class="eyebrow">WHAT'S HAPPENING</p><h1 class="page-title">Gaming <span class="gold">Updates</span></h1><div id="postsGrid" class="media-grid"><p class="muted">Loading…</p></div>`);
    try{const ps=await getPosts();document.getElementById("postsGrid").innerHTML=ps.length?ps.map(postCard).join(""):`<div class="empty">No updates yet. Check back soon.</div>`;}catch(e){document.getElementById("postsGrid").innerHTML=`<div class="empty">Unable to load updates.</div>`;}
  }
  async function renderAchievements() {
    if(!sb){app.innerHTML=pageWrap(missing);return;}
    const {data,error}=await sb.from("achievements").select("*").order("created_at",{ascending:false});
    app.innerHTML=pageWrap(`<p class="eyebrow">MILESTONES & HIGHLIGHTS</p><h1 class="page-title">My <span class="gold">Achievements</span></h1>${error?missing:(data||[]).length?`<div class="table-list">${data.map(a=>`<div class="panel"><h2>${esc(a.title)}</h2><p>${esc(a.description||"")}</p><span class="meta">${fmt(a.created_at)}</span></div>`).join("")}</div>`:`<div class="empty">Achievements and milestones will be added here.</div>`}`);
  }
  async function renderContact() {
    app.innerHTML=pageWrap(`<div class="panel"><p class="eyebrow">LET'S CONNECT</p><h1 class="page-title">Contact <span class="gold">Banj</span></h1><p>For gaming conversations and DLS connections, reach me through my social profiles.</p><div class="socials"><a class="social" href="https://www.tiktok.com/@banj.emmanuel" target="_blank" rel="noopener"><b>TikTok</b><span>@banj.emmanuel · DLS content</span></a><a class="social" href="https://wa.me/2348127133432" target="_blank" rel="noopener"><b>WhatsApp</b><span>0812 713 3432 · Message me</span></a></div></div>`);
  }
  async function renderPhoto(id) {
    if(!sb){app.innerHTML=pageWrap(missing);return;}
    const {data:m,error}=await sb.from("media").select("*").eq("id",id).single();
    if(error||!m){app.innerHTML=pageWrap(`<div class="empty">Photo not found.</div>`);return;}
    const {data:comments}=await sb.from("comments").select("*").eq("media_id",id).eq("status","approved").order("created_at");
    app.innerHTML=pageWrap(`<a class="text-link" href="#/gallery">← Back to gallery</a><div class="panel"><img style="width:100%;max-height:650px;object-fit:contain;border-radius:12px" src="${esc(m.image_url)}" alt="${esc(m.title)}"><h1 class="page-title">${esc(m.title)}</h1><p>${esc(m.description||"")}</p><span class="meta">${fmt(m.created_at)}</span></div><div class="panel"><h2>Comments</h2>${(comments||[]).length?comments.map(c=>`<div class="comment"><b>${esc(c.name)}</b><p>${esc(c.body)}</p></div>`).join(""):`<p class="muted">No comments yet.</p>`}<form id="photoCommentForm" class="form-grid"><input type="hidden" name="media_id" value="${esc(id)}"><div class="field"><label>Your name</label><input name="name" maxlength="50" required></div><div class="field"><label>Your comment</label><textarea name="body" maxlength="1000" required></textarea></div><div class="turnstile-widget"></div><button class="btn-small">Send comment</button></form></div>`);
    document.getElementById("photoCommentForm").addEventListener("submit",e=>submitComment(e));
    renderTurnstileWidgets();
  }
  async function renderPost(id) {
    if(!sb){app.innerHTML=pageWrap(missing);return;}
    const {data:p,error}=await sb.from("posts").select("*").eq("id",id).single();
    if(error||!p){app.innerHTML=pageWrap(`<div class="empty">Post not found.</div>`);return;}
    app.innerHTML=pageWrap(`<a class="text-link" href="#/posts">← Back to updates</a><article class="panel"><p class="eyebrow">${fmt(p.created_at)}</p><h1 class="page-title">${esc(p.title)}</h1><p style="white-space:pre-wrap">${esc(p.body)}</p></article><div class="panel"><h2>Comments</h2><div id="commentsList">${await commentsHtml(id)}</div></div>${await commentForm(id)}`);
    document.getElementById("commentForm").addEventListener("submit",e=>submitComment(e));
    renderTurnstileWidgets();
  }
  async function submitComment(e) {
    e.preventDefault(); if(!sb){toast("Comments are not configured yet.");return;}
    const f=e.currentTarget, fd=new FormData(f), name=String(fd.get("name")||"").trim(), body=String(fd.get("body")||"").trim();
    if(!name||!body){toast("Please enter your name and comment.");return;}
    const widgetEl=f.querySelector(".turnstile-widget");
    const widgetId=widgetEl?.dataset.widgetId;
    const turnstileToken=window.turnstile && widgetId ? window.turnstile.getResponse(widgetId) : "";
    if(!turnstileToken){toast("Please complete the security check first.");return;}
    const payload={name,body,turnstileToken};
    if(fd.get("post_id")) payload.post_id=fd.get("post_id");
    if(fd.get("media_id")) payload.media_id=fd.get("media_id");
    const button=f.querySelector("button[type=submit],button:not([type])");
    if(button) button.disabled=true;
    try {
      const response=await fetch(`${window.BANJ_CONFIG.SUPABASE_URL}/functions/v1/submit-comment`,{
        method:"POST",headers:{apikey:window.BANJ_CONFIG.SUPABASE_ANON_KEY,"Content-Type":"application/json"},body:JSON.stringify(payload)
      });
      const result=await response.json().catch(()=>({}));
      if(!response.ok){toast(result.error||"Could not send comment. Please try again.");return;}
      f.reset();toast(result.message||"Thanks! Your comment was sent for approval.");
    } catch(err) { toast("Connection problem. Please try again."); }
    finally { if(widgetId && window.turnstile) window.turnstile.reset(widgetId); if(button) button.disabled=false; }
  }
  async function isSiteOwner(userId) {
    const {data,error}=await sb.from("site_admins").select("user_id").eq("user_id",userId).maybeSingle();
    return !error && !!data;
  }
  async function renderAdmin() {
    if(!sb){app.innerHTML=pageWrap(missing);return;}
    const {data:{session}}=await sb.auth.getSession();
    if(session && !(await isSiteOwner(session.user.id))){await sb.auth.signOut();app.innerHTML=pageWrap(`<div class="panel"><h1 class="page-title">Access <span class="gold">Denied</span></h1><p class="muted">This account is not authorised to manage this website.</p></div>`);return;}
    if(!session){app.innerHTML=pageWrap(`<div class="panel" style="max-width:520px;margin:auto"><p class="eyebrow">PRIVATE AREA</p><h1 class="page-title">Admin <span class="gold">Login</span></h1><p class="muted">Only the site owner can sign in here.</p><form id="loginForm" class="form-grid"><div class="field"><label>Admin email</label><input name="email" type="email" required autocomplete="username"></div><div class="field"><label>Password</label><input name="password" type="password" required autocomplete="current-password"></div><button class="btn-small">Sign in</button></form><p class="meta">Create your owner account in Supabase Authentication → Users. Never share your password or service-role key.</p></div>`);
      document.getElementById("loginForm").addEventListener("submit",async e=>{e.preventDefault();const fd=new FormData(e.currentTarget);const {error}=await sb.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});if(error)toast("Login failed. Check your details.");else if(!(await isSiteOwner((await sb.auth.getUser()).data.user.id))){await sb.auth.signOut();toast("This account is not authorised.");}else renderAdmin();});return;}
    app.innerHTML=pageWrap(`<div class="panel"><div class="admin-head"><div><p class="eyebrow">OWNER CONTROL ROOM</p><h1 class="page-title">Banj <span class="gold">Admin</span></h1><p class="muted">${esc(session.user.email)}</p></div><button id="logoutBtn" class="btn-small btn-quiet">Sign out</button></div><div class="admin-tabs"><button data-tab="upload" class="active">Upload photo</button><button data-tab="post">New update</button><button data-tab="achievement">Achievement</button><button data-tab="comments">Comments</button><button data-tab="manage">Manage content</button></div><div id="adminPanel"></div></div>`);
    document.getElementById("logoutBtn").onclick=async()=>{await sb.auth.signOut();renderAdmin();};
    document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-tab]").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderAdminTab(b.dataset.tab);});
    renderAdminTab("upload");
  }
  async function renderAdminTab(tab) {
    const el=document.getElementById("adminPanel");
    if(tab==="upload"){el.innerHTML=`<h2>Upload a DLS screenshot</h2><form id="uploadForm" class="form-grid"><div class="field"><label>Screenshot or photo</label><input name="file" type="file" accept="image/png,image/jpeg,image/webp" required></div><div class="field"><label>Title</label><input name="title" maxlength="100" required placeholder="e.g. Lagos FC matchday"></div><div class="field"><label>Description (optional)</label><textarea name="description" maxlength="1000"></textarea></div><button class="btn-small">Publish to gallery</button></form>`;document.getElementById("uploadForm").onsubmit=uploadPhoto;}
    if(tab==="post"){el.innerHTML=`<h2>Publish gaming update</h2><form id="postForm" class="form-grid"><div class="field"><label>Title</label><input name="title" maxlength="140" required></div><div class="field"><label>Update</label><textarea name="body" maxlength="10000" required></textarea></div><button class="btn-small">Publish update</button></form>`;document.getElementById("postForm").onsubmit=publishPost;}
    if(tab==="achievement"){el.innerHTML=`<h2>Add achievement</h2><form id="achievementForm" class="form-grid"><div class="field"><label>Achievement title</label><input name="title" maxlength="140" required></div><div class="field"><label>Description</label><textarea name="description" maxlength="2000"></textarea></div><button class="btn-small">Save achievement</button></form>`;document.getElementById("achievementForm").onsubmit=addAchievement;}
    if(tab==="comments"){const {data,error}=await sb.from("comments").select("*").order("created_at",{ascending:false}).limit(100);el.innerHTML=`<h2>Comment moderation</h2>${error?missing:(data||[]).length?`<div class="table-list">${data.map(c=>`<div class="admin-row"><div><b>${esc(c.name)}</b><p>${esc(c.body)}</p><span class="meta">${esc(c.status)} · ${fmt(c.created_at)}</span></div><div class="inline-actions"><button class="btn-small" data-approve="${c.id}">Approve</button><button class="btn-small btn-danger" data-delete-comment="${c.id}">Delete</button></div></div>`).join("")}</div>`:`<p class="muted">No comments yet.</p>`}`;el.querySelectorAll("[data-approve]").forEach(b=>b.onclick=()=>moderateComment(b.dataset.approve,"approved"));el.querySelectorAll("[data-delete-comment]").forEach(b=>b.onclick=()=>deleteRow("comments",b.dataset.deleteComment));}
    if(tab==="manage"){const [ps,ms]=await Promise.all([getPosts(100),getMedia(100)]);el.innerHTML=`<h2>Manage posts</h2><div class="table-list">${ps.map(p=>`<div class="admin-row"><div><b>${esc(p.title)}</b><p class="meta">${fmt(p.created_at)}</p></div><button class="btn-small btn-danger" data-del-post="${p.id}">Delete</button></div>`).join("")||"<p class='muted'>No posts yet.</p>"}</div><h2 style="margin-top:28px">Manage gallery</h2><div class="table-list">${ms.map(m=>`<div class="admin-row"><div><b>${esc(m.title)}</b><p class="meta">${fmt(m.created_at)}</p></div><button class="btn-small btn-danger" data-del-media="${m.id}" data-path="${esc(m.storage_path)}">Delete</button></div>`).join("")||"<p class='muted'>No photos yet.</p>"}</div>`;el.querySelectorAll("[data-del-post]").forEach(b=>b.onclick=()=>deleteRow("posts",b.dataset.delPost));el.querySelectorAll("[data-del-media]").forEach(b=>b.onclick=()=>deleteMedia(b.dataset.delMedia,b.dataset.path));}
  }
  async function uploadPhoto(e){e.preventDefault();const fd=new FormData(e.currentTarget),file=fd.get("file");if(!file||file.size>8*1024*1024){toast("Choose an image smaller than 8 MB.");return;}if(!["image/jpeg","image/png","image/webp"].includes(file.type)){toast("Use JPG, PNG or WebP.");return;}const path=`${Date.now()}-${crypto.randomUUID()}.${file.name.split(".").pop().toLowerCase()}`;const {error:upErr}=await sb.storage.from("gallery").upload(path,file,{contentType:file.type,upsert:false});if(upErr){toast("Upload failed. Check storage setup.");return;}const {data:{publicUrl}}=sb.storage.from("gallery").getPublicUrl(path);const {error}=await sb.from("media").insert({title:fd.get("title"),description:fd.get("description"),image_url:publicUrl,storage_path:path});if(error){toast("Image uploaded but could not save record.");return;}e.currentTarget.reset();toast("Screenshot published!");}
  async function publishPost(e){e.preventDefault();const fd=new FormData(e.currentTarget);const {error}=await sb.from("posts").insert({title:fd.get("title"),body:fd.get("body")});if(error){toast("Could not publish update.");return;}e.currentTarget.reset();toast("Update published!");}
  async function addAchievement(e){e.preventDefault();const fd=new FormData(e.currentTarget);const {error}=await sb.from("achievements").insert({title:fd.get("title"),description:fd.get("description")});if(error){toast("Could not save achievement.");return;}e.currentTarget.reset();toast("Achievement saved!");}
  async function moderateComment(id,status){const {error}=await sb.from("comments").update({status}).eq("id",id);if(error)toast("Could not update comment.");else{toast("Comment updated.");renderAdminTab("comments");}}
  async function deleteRow(table,id){if(!confirm("Delete this item?"))return;const {error}=await sb.from(table).delete().eq("id",id);if(error)toast("Delete failed.");else{toast("Deleted.");renderAdminTab(table==="comments"?"comments":"manage");}}
  async function deleteMedia(id,path){if(!confirm("Delete this photo?"))return;await sb.storage.from("gallery").remove([path]);const {error}=await sb.from("media").delete().eq("id",id);if(error)toast("Delete failed.");else{toast("Photo deleted.");renderAdminTab("manage");}}
  async function route(){const raw=location.hash.slice(1)||"/";const [path,...rest]=raw.split("/").filter(Boolean);const id=rest[0]?decodeURIComponent(rest[0]):null;
    if(path==="transfer-market"){location.hash="#/dls-hub";return;}
    if(path==="squad-builder"){location.hash="#/player-comparison";return;}
    if(!path){if(app.querySelector(".brand-hero"))return;location.href=location.pathname+location.search;return;}
    if(path==="dls-brain")return renderDlsBrain();if(path==="tactics-lab")return renderTacticsLab();if(path==="match-report")return renderMatchReportStudio();if(path==="squad-doctor")return renderSquadDoctor();if(path==="about")return renderAbout();if(path==="dls-history")return renderDlsHistory();if(path==="projects")return renderProjects();if(path==="kits")return renderKitShowcase();if(path==="wallpapers")return renderWallpapers();if(path==="player-comparison")return renderPlayerComparison();if(path==="dls-hub"||path==="dls-resources")return renderDlsHub();if(path==="play-dls")return renderPlayDls();if(path==="gallery")return renderGallery();if(path==="posts")return renderPosts();if(path==="achievements")return renderAchievements();if(path==="contact")return renderContact();if(path==="photo"&&id)return renderPhoto(id);if(path==="post"&&id)return renderPost(id);if(path==="admin")return renderAdmin();app.innerHTML=pageWrap(`<div class="empty">Page not found. <a class="text-link" href="#/">Go home</a></div>`);
  }
  window.addEventListener("hashchange",route);if(sb)renderHome();else document.getElementById("homeGallery").innerHTML=missing;route();renderTurnstileWidgets();
})();