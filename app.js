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
    if(!sb){document.getElementById("homeGallery").innerHTML=missing;return;}
    try { const ms=await getMedia(3); document.getElementById("homeGallery").innerHTML=ms.length?ms.map(mediaCard).join():`<div class="empty">No screenshots uploaded yet. New uploads will appear here.</div>`; }
    catch(e){document.getElementById("homeGallery").innerHTML=`<div class="empty">Could not load uploads.</div>`;}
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
      <section class="about-hero">
        <div class="about-copy">
          <p class="eyebrow">THE PERSON BEHIND THE CONTROLLER</p>
          <p class="about-kicker">PLAYER PROFILE <span> / 001</span></p>
          <h1 class="about-title">MORE THAN<br><span class="gold">A GAME.</span></h1>
          <p class="about-lead">I’m <strong>Banj Emmanuel</strong> — known in my gaming world as <strong>Don Emmanic</strong>. Football gaming is where passion, competition and creativity come together.</p>
          <div class="about-actions"><a class="btn gold-btn" href="#/gallery">Explore my gallery ↗</a><a class="btn outline-btn" href="#/contact">Connect with me</a></div>
        </div>
        <div class="about-visual">
          <div class="about-visual-glow"></div>
          <div class="about-visual-frame"><img src="/D493AB97-7CB8-4622-A41D-5A19FD6D1C73.png" alt="Banj Emmanuel's Dream League Soccer player card" loading="lazy"></div>
          <span class="about-visual-label">DON EMMANIC <i>·</i> LAGOS FC</span>
          <span class="about-visual-index">BE / 01</span>
        </div>
        <div class="about-hero-foot"><span>IDENTITY</span><span>PASSION</span><span>FOOTBALL GAMING</span></div>
      </section>
      <section class="about-story">
        <div class="about-section-label"><span>01</span><p class="eyebrow">THE STORY</p></div>
        <div class="about-story-copy"><h2>WELCOME TO<br><span class="gold">MY WORLD.</span></h2><p>I’m a Dream League Soccer gamer and content creator. This website is my home for sharing screenshots, gaming updates, achievements and moments from my journey in the game.</p><p>Whether it’s a big match, a memorable goal or a new milestone, I enjoy documenting the experience and connecting with people who share the same love for football gaming.</p></div>
      </section>
      <section class="about-identity">
        <div class="section-heading"><div><p class="eyebrow">THE PLAYER IDENTITY</p><h2>MY GAME. <span class="gold">MY COLOURS.</span></h2></div><p class="muted">The names and team behind the profile.</p></div>
        <div class="about-identity-grid">
          <div class="about-id-card"><span class="about-id-number">01 / ALIAS</span><small>KNOWN AS</small><strong>DON<br>EMMANIC</strong><span class="about-id-mark">DE.</span></div>
          <div class="about-id-details">
            <div><small>REAL NAME</small><strong>Banj Emmanuel</strong></div>
            <div><small>DLS IN-GAME NAME</small><strong>Coach Banj Emmanuel</strong></div>
            <div><small>DLS CLUB</small><strong>Lagos FC</strong></div>
            <div><small>FOOTBALL SUPPORT</small><strong>Chelsea FC</strong></div>
          </div>
        </div>
      </section>
      <section class="about-values">
        <div><span>02 / THE CREATOR</span><h3>SHARE THE MOMENTS.</h3><p>From screenshots to gaming updates, this space brings the journey together in one place.</p></div>
        <div><span>03 / THE COMMUNITY</span><h3>CONNECT THROUGH THE GAME.</h3><p>Football gaming is even better when players can share experiences, compete and connect.</p></div>
        <div><span>04 / THE MINDSET</span><h3>KEEP PLAYING. KEEP GROWING.</h3><p>Every match is another opportunity to learn, improve and create a moment worth remembering.</p></div>
      </section>
      <section class="about-bottom-cta"><p class="eyebrow">STAY IN THE GAME</p><h2>FOLLOW THE<br><span class="gold">JOURNEY.</span></h2><p class="muted">Explore the latest uploads or get in touch.</p><div class="about-actions"><a class="btn gold-btn" href="#/gallery">View gallery ↗</a><a class="btn outline-btn" href="https://www.tiktok.com/@banj.emmanuel" target="_blank" rel="noopener">Follow on TikTok ↗</a></div></section>
    `);
  }
  async function renderDlsResources() {
    app.innerHTML=pageWrap(`
      <section class="dls-resources-hero"><p class="eyebrow">THE DLS RESOURCE CENTRE</p><h1 class="page-title">BUILD YOUR CLUB.<br><span class="gold">KNOW YOUR GAME.</span></h1><p class="dls-resources-lead">Discover useful Dream League Soccer resources for customising your team and learning more about the players, cards and clubs in the game.</p><div class="dls-resource-stats"><span>01 / CUSTOM KITS</span><span>02 / PLAYER DATABASE</span><span>03 / EXPLORE MORE</span></div></section>
      <section class="dls-resource-grid">
        <article class="dls-resource-card dls-kit-card"><div class="dls-resource-number">01</div><div class="dls-resource-icon">⚽</div><p class="eyebrow">CUSTOMISE YOUR TEAM</p><h2>DLS KITS</h2><p>Find custom Dream League Soccer kits for your favourite clubs and national teams. Explore kit designs and learn how to use custom kit links in the game.</p><ul><li>Home, away and third-kit designs</li><li>Club and national-team options</li><li>Guidance for importing custom kits</li></ul><a class="btn gold-btn dls-resource-link" href="https://dlskit.net/" target="_blank" rel="noopener noreferrer">Explore DLS Kits ↗</a><span class="dls-resource-domain">dlskit.net</span></article>
        <article class="dls-resource-card dls-inside-card"><div class="dls-resource-number">02</div><div class="dls-resource-icon">✦</div><p class="eyebrow">PLAYERS · RATINGS · CARDS</p><h2>DLS INSIDE</h2><p>Explore a Dream League Soccer database with player information, ratings, teams, special-card categories, stadiums and other game details.</p><ul><li>Search players and check their profiles</li><li>Explore special and classic card categories</li><li>Browse teams, stadiums and game versions</li></ul><a class="btn gold-btn dls-resource-link" href="https://dlsinside.com/" target="_blank" rel="noopener noreferrer">Explore DLS Inside ↗</a><span class="dls-resource-domain">dlsinside.com</span></article>
      </section>
      <section class="dls-resource-note"><p class="eyebrow">A QUICK NOTE</p><h2>THIRD-PARTY FAN RESOURCES.</h2><p>These links lead to independent websites, not official Banj Emmanuel pages. Their content and availability are managed by their respective owners. Always check kit links and game-version compatibility before importing anything.</p></section>
      <section class="dls-resource-footer"><p class="eyebrow">PLAY SMART. BUILD YOUR SQUAD.</p><h2>MORE DLS. <span class="gold">MORE POSSIBILITIES.</span></h2><a class="text-link" href="#/gallery">Back to my DLS gallery →</a></section>`);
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
    if(!path){app.querySelector(".hero")?.scrollIntoView();return;}
    if(path==="about")return renderAbout();if(path==="dls-resources")return renderDlsResources();if(path==="gallery")return renderGallery();if(path==="posts")return renderPosts();if(path==="achievements")return renderAchievements();if(path==="contact")return renderContact();if(path==="photo"&&id)return renderPhoto(id);if(path==="post"&&id)return renderPost(id);if(path==="admin")return renderAdmin();app.innerHTML=pageWrap(`<div class="empty">Page not found. <a class="text-link" href="#/">Go home</a></div>`);
  }
  window.addEventListener("hashchange",route);if(sb)renderHome();else document.getElementById("homeGallery").innerHTML=missing;route();renderTurnstileWidgets();
})();