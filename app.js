const PAGES={home:"Home",about:"About",journey:"My Journey","personal-blog":"Personal Blog",news:"News",nepal:"Nepal News",world:"World News",sports:"Sports",football:"Football",technology:"Technology",ai:"AI",entertainment:"Entertainment",blog:"Blog",portfolio:"Portfolio",gallery:"Gallery",videos:"Videos",contact:"Contact"};
// How the menu is grouped. Every PAGES entry appears in exactly one group.
const NAV_GROUPS=[["Me",["home","about","journey","personal-blog"]],["News",["news","nepal","world","sports","entertainment"]],["Topics",["football","technology","ai","blog"]],["Work",["portfolio","gallery","videos","contact"]]];
const EXTRA={education:"Education","content-creation":"Content Creation",search:"Search results",privacy:"Privacy Policy",terms:"Terms and Conditions"};
// Editorial articles (your six categories) and news are kept apart.
const EDITORIAL=["technology","ai","football","blog","education","content-creation"];
const NEWS=["nepal","world","sports","entertainment"];
const NAMES={...PAGES,...EXTRA};
const PER=6, $=id=>document.getElementById(id);
// Clean up incomplete articles so they never break the site or show "undefined".
// An article without a title is not shown. Missing fields become empty text.
const txt=v=>typeof v==="string"?v.trim():"";
const usedIds={};
// A date counts only if it is a real calendar date written as YYYY-MM-DD.
const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d?d:"";
// Newest first. Entries without a valid date follow, in their original order.
const newestFirst=(a,b)=>validDate(b.date).localeCompare(validDate(a.date));
POSTS.splice(0,POSTS.length,...POSTS.filter(p=>p&&txt(p.title)).map((p,i)=>{
  let id=txt(p.id)||"post-"+(i+1);
  while(usedIds[id])id+="-"+(i+1);
  usedIds[id]=true;
  return {id,cat:txt(p.cat).toLowerCase().replace(/\s+/g,"-"),title:txt(p.title),summary:txt(p.summary),body:txt(p.body),image:txt(p.image),date:txt(p.date),imageAlt:txt(p.imageAlt),url:txt(p.url)};
}).sort(newestFirst));
const known=c=>c==="personal-blog"||EDITORIAL.includes(c)||NEWS.includes(c);
const label=c=>known(c)?NAMES[c]:"Uncategorized";
// News stays off the live site until SITE.publishNews is true. Nothing is deleted from content.js.
if(SITE.publishNews!==true)POSTS.splice(0,POSTS.length,...POSTS.filter(p=>!NEWS.includes(p.cat)));
const news=POSTS.filter(p=>NEWS.includes(p.cat)), blog=POSTS.filter(p=>p.cat==="blog");
const articles=POSTS.filter(p=>EDITORIAL.includes(p.cat)&&p.cat!=="blog");
let query="";
const HOME_TITLE=document.title, HOME_DESC=document.querySelector('meta[name="description"]').content;
document.querySelector('meta[name="description"]').id="desc";
const DESC={"personal-blog":"Personal Blog of Ghanashyam Dahal (Shyam Dahal): original writing, thoughts, life lessons, reflections and stories.",education:"Education articles on Ghanashyam Dahal’s website.","content-creation":"Content creation articles on Ghanashyam Dahal’s website.",about:"About Ghanashyam Dahal (Shyam Dahal): background, education and family values.",journey:"The personal journey and goals of Ghanashyam Dahal, from Taplejung onward.",news:"News section of Ghanashyam Dahal’s website.",nepal:"Nepal news section of Ghanashyam Dahal’s website.",world:"World news section of Ghanashyam Dahal’s website.",sports:"Sports section of Ghanashyam Dahal’s website.",football:"Football stories and updates from Ghanashyam Dahal’s website.",technology:"Technology articles from Ghanashyam Dahal’s website.",ai:"Artificial intelligence articles from Ghanashyam Dahal’s website.",entertainment:"Entertainment section of Ghanashyam Dahal’s website.",blog:"Blog posts on Ghanashyam Dahal’s website.",portfolio:"Portfolio of Ghanashyam Dahal.",gallery:"Photo gallery of Ghanashyam Dahal.",videos:"Video gallery of Ghanashyam Dahal.",contact:"Contact Ghanashyam Dahal (Shyam Dahal).",search:"Search articles on Ghanashyam Dahal’s website.",privacy:"Privacy Policy for Ghanashyam Dahal’s website.",terms:"Terms and Conditions for Ghanashyam Dahal’s website."};
const mins=p=>Math.max(1,Math.ceil((p.summary+" "+p.body).split(/\s+/).length/200));
const meta=p=>label(p.cat)+(p.body?` · ${mins(p)} min read`:"");
const grid=a=>`<div class="grid">${a.join("")}</div>`;
const sec=(t,b)=>b?`<h2>${t}</h2>${b}`:"";
const pic=(src,alt,h="")=>src?`<img class="img" src="${safe(src)}" alt="${safe(alt)}" onerror="this.remove()" loading="lazy" style="width:100%;object-fit:cover${h}">`:"";
const list=name=>{try{const v={PROJECTS:()=>PROJECTS,PHOTOS:()=>PHOTOS,VIDEOS:()=>VIDEOS}[name]();return Array.isArray(v)?v:[]}catch(e){return []}};
const demo=()=>SITE.demo&&POSTS.length>0;
const card=p=>`<article class="card post-card">${pic(p.image,p.imageAlt||p.title)}<span class="tag">${meta(p)}${validDate(p.date)?" · "+niceDate(p.date):""}</span><${p.href?"h2":"h3"}><a href="${p.url||p.href||"#article-"+p.id}">${p.title}</a></${p.href?"h2":"h3"}>${p.summary?`<p class="summary">${p.summary}</p>`:""}${p.byline?`<small class="byline">${p.byline}</small>`:""}</article>`;
const cards=l=>l.length?grid(l.map(card)):"<p>No articles have been published here yet.</p>";
function paged(list,key,n){
  const total=Math.max(1,Math.ceil(list.length/PER));
  if(n>total)return notFound();
  const links=total>1?`<div class="row" role="navigation" aria-label="Pagination">${Array.from({length:total},(_,i)=>`<a class="btn" href="#${key}-page-${i+1}"${i+1===n?' aria-current="page"':""}>${i+1}</a>`).join("")}</div>`:"";
  return (list.length&&key!=="personal-blog"?'<h2 class="sr">Articles</h2>':"")+cards(list.slice((n-1)*PER,n*PER))+links;
}
const row=(ids,k)=>`<div class="row">${ids.map(c=>`<a class="btn" href="#${c}"${c===k?' aria-current="page"':""}>${c==="news"?"All news":NAMES[c]}</a>`).join("")}</div>`;
const filters=k=>row(["news",...NEWS],k);
const projects=l=>l.length?grid(l.map(x=>`<article class="card">${pic(x.image,x.title)}<h3>${x.title}</h3><p>${x.text||""}</p>${x.link?`<a class="btn" href="${x.link}" target="_blank" rel="noopener">View project</a>`:""}</article>`)):"";
const photos=l=>l.length?grid(l.map((x,i)=>`<article class="card"><button class="thumb" data-zoom="${i}" aria-label="Enlarge ${x.caption||"photo"}">${pic(x.src,x.caption||"Photo")}</button><p>${x.caption||""}</p></article>`)):"";
const videos=l=>l.length?grid(l.map(x=>`<article class="card"><h3>${x.title}</h3><a class="btn" href="${x.url}" target="_blank" rel="noopener">Watch video</a></article>`)):"";
// A calm message for pages that have nothing to show yet, with somewhere useful to go next.
const emptyBox=(title,text,links)=>`<div class="empty"><h2>${title}</h2><p>${text}</p><div class="row">${links.map(id=>`<a class="btn" href="#${id}">${PAGES[id]}</a>`).join("")}</div></div>`;
const emptyNews=(title,links)=>emptyBox(title,"Nothing has been published in this section yet. In the meantime, you are welcome to explore other parts of my website.",links);
const social=()=>{const l=Object.entries(SITE.social||{}).filter(([,u])=>u);return l.length?grid(l.map(([n,u])=>`<div class="card"><h3>${n}</h3><p><a href="${u}" target="_blank" rel="noopener">Visit my ${n}</a></p></div>`)):""};
const about=`<p>My name is Ghanashyam Dahal, also known as Shyam Dahal. I was born in Taplejung, Nepal, and come from a small village in the south-eastern part of the district. My permanent home is in Morang, Nepal.</p><p>I’m a content creator with a strong interest in football, digital media and technology. I enjoy exploring creative ideas and sharing interesting stories and information through digital platforms.</p>`;
const aboutShort=`<p>I was born in Taplejung, Nepal. I completed my +2 in Commerce and am currently pursuing a Bachelor's Degree. Family is the most important part of my life, and my goal is to keep learning, growing and building something meaningful.</p><p class="intro-links"><a href="#about">Read more about me</a></p>`;
const infoCards=list=>grid(list.map(([tag,title,text])=>`<div class="card"><span class="tag">${tag}</span><h3>${title}</h3><p>${text}</p></div>`));
const education=[["Completed","+2 in Commerce","I have completed my +2 in the Commerce stream."],["Ongoing","Bachelor's Degree","Currently Pursuing a Bachelor's Degree."]];
// Newsletter is left out until a real mailing service is connected.
const contactForm=()=>SITE.email?`<p>Email: ${SITE.email}</p><form id="cf"><input name="n" required placeholder="Your name" aria-label="Your name"><textarea name="m" rows="4" required placeholder="Message" aria-label="Message"></textarea><button class="solid">Open email app</button></form>`:"";
// One photo frame for Home and About. Set SITE.photo in content.js.
// The GD initials stay behind the photo, so they show if it is empty or fails to load.
const portrait=()=>`<div class="ph portrait">${SITE.photo?`<img src="${SITE.photo}" alt="Ghanashyam Dahal" onerror="this.remove()">`:""}</div>`;
// Homepage topic cards and the My Journey invitation.
const TOPICS=[["football","The game, its rules, players and competitions."],["ai","Clear, practical writing about artificial intelligence."],["technology","Everyday technology, apps and staying safe online."],["education","Learning, study skills and education."],["content-creation","Ideas on creating content and using digital media."],["blog","General articles on topics I follow."]];
const topicCards=()=>`<div class="topics">${TOPICS.map(([id,text])=>`<a class="topic" href="#${id}"><h3>${NAMES[id]}</h3><p>${text}</p><span aria-hidden="true">Explore →</span></a>`).join("")}</div>`;
const journeyInvite=`<div class="journey-invite"><p>From Taplejung to my studies and content creation, this is my story so far and where I hope to go next.</p><a class="btn" href="#journey">Read My Journey</a></div>`;
const home=()=>`<section class="hero"><div><span class="tag">Official personal website</span><h1>Ghanashyam <em>Dahal</em></h1><p>Hello, I’m Ghanashyam Dahal, also known as Shyam Dahal. I’m a content creator with a passion for football, digital media, technology, and sharing interesting stories with the world.</p><a class="btn solid" href="#about">About me</a> <a class="btn" href="#journey">Explore My Journey</a></div>${portrait()}</section>`
 +(demo()?"<p><b>Demonstration content:</b> the articles on this site are samples, not real news.</p>":"")
 +sec("About me",aboutShort)+sec("My Journey",journeyInvite)+sec("From my Personal Blog",personal.length?cards(personal.slice(0,3).map(cardPost)):"")+sec("Browse topics",topicCards())+sec("Latest articles",articles.length?cards(articles.slice(0,3)):"")+sec("More articles",articles.length>3?cards(articles.slice(3,6)):"")+sec("Latest news",news.length?cards(news.slice(0,3)):"")+sec("Trending news",news.length>3?cards(news.slice(3,6)):"")+sec("Featured articles",news.length>5?cards(news.slice(5,7)):"")+sec("Blog",blog.length?cards(blog):"")+sec("Portfolio",projects(list("PROJECTS").slice(0,3)))+sec("Follow me",social())+sec("Contact",contactForm());
const safe=t=>t.replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
// Personal Blog: your own writing, kept apart from the article categories and news.
const personal=(()=>{
  let raw=[];try{if(Array.isArray(PERSONAL_POSTS))raw=PERSONAL_POSTS}catch(e){}
  const used={};
  return raw.filter(p=>p&&txt(p.title)).map((p,i)=>{
    let id=txt(p.id).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"post-"+(i+1);
    while(used[id])id+="-"+(i+1);
    used[id]=true;
    const tags=(Array.isArray(p.tags)?p.tags:[]).map(txt).filter(Boolean);
    return {id,cat:"personal-blog",href:"#personal-post-"+id,title:safe(txt(p.title)),summary:safe(txt(p.summary)),body:safe(txt(p.content)),
      date:txt(p.date),author:safe(txt(p.author))||"Ghanashyam Dahal",tags:tags.map(safe),image:txt(p.image),imageAlt:txt(p.imageAlt)||txt(p.title),url:txt(p.url)};
  }).sort(newestFirst);
})();
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
function niceDate(d){
  const m=validDate(d).split("-");
  return m.length===3?`${Number(m[2])} ${MONTHS[m[1]-1]} ${m[0]}`:"";
}
const byline=p=>`By ${p.author}${validDate(p.date)?" · "+niceDate(p.date):""}${p.tags.length?" · "+p.tags.join(", "):""}`;
// A blank line starts a new paragraph. "## " makes a subheading, "### " a smaller one.
const writing=t=>t.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean).map(x=>{
  const m=x.match(/^(##|###) +([^\n]+)([\s\S]*)$/);
  if(!m)return `<p>${x}</p>`;
  const h=m[1]==="##"?"h2":"h3";
  return `<${h}>${m[2]}</${h}>${m[3].trim()?`<p>${m[3].trim()}</p>`:""}`;
}).join("");
const personalIntro=`<p>My own writing: personal thoughts, experiences, life lessons, goals, reflections and stories by Ghanashyam (Shyam) Dahal.</p><p class="intro-links">See also <a href="#journey">My Journey</a> and the general <a href="#blog">Blog</a>.</p>`;
const cardPost=p=>({...p,byline:byline({...p,date:""})});
function personalList(n){
  if(!personal.length&&n>1)return notFound();
  return personalIntro+(personal.length?paged(personal.map(cardPost),"personal-blog",n):"<p>No personal blog posts have been published yet.</p>");
}
const personalPost=p=>`<article class="article"><p class="tag">${byline(p)}</p><h1>${p.title}</h1>${pic(p.image,p.imageAlt,";height:auto")}${p.body?writing(p.body):`${p.summary?`<p>${p.summary}</p>`:""}<p>The full text of this post has not been added yet.</p>`}<p class="intro-links"><a href="#personal-blog">All Personal Blog posts</a> · <a href="#journey">My Journey</a></p></article>`;
function article(p){
  const link=SITE.url?SITE.url+"#article-"+p.id:"";
  const text=encodeURIComponent(p.title+(link?" "+link:""));
  const rel=[...POSTS.filter(x=>x.cat===p.cat&&x!==p),...POSTS.filter(x=>x.cat!==p.cat)].slice(0,3);
  return `<article class="article"><p class="tag">${meta(p)}${SITE.demo?" · Demo":""}</p><h1>${p.title}</h1>${pic(p.image,p.imageAlt||p.title,";height:auto")}${p.body?writing(p.body):`${p.summary?`<p>${p.summary}</p>`:""}<p>The full text of this article has not been added yet.</p>`}<div class="row"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${text}">WhatsApp</a><a class="btn" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${text}">X</a>${link?`<a class="btn" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}">Facebook</a>`:""}<button id="copy" data-copy="${safe((p.title+" "+link).trim())}">Copy ${link?"link":"title"}</button></div><p id="status" role="status"></p></article>`+sec("Related articles",rel.length?cards(rel):"");
}
const notFound=()=>`<h1>404</h1><p>This page does not exist.</p><a class="btn solid" href="#home">Go home</a>`;
const views={
  home, about:()=>`<div style="display:flex;flex-wrap:wrap;gap:40px;align-items:flex-start"><div style="flex:1 1 320px">${about}</div><div style="flex:0 1 300px;margin:0 auto">${portrait()}</div></div>`+sec("Education",infoCards(education))+sec("Family",`<p>Family is the most important part of my life. My family includes my Father, Mother, Brothers and Sisters. I value them deeply and hold them close in everything I do.</p>`),
  journey:()=>'<h2 class="sr">Milestones</h2>'+infoCards([["Beginning","Taplejung, Nepal","My journey began in Taplejung."],["Milestone","From +2 to a Bachelor's","I completed my +2 in Commerce. My Bachelor's Degree is ongoing."],["Today","Content creator","Sharing stories about football, digital media, technology and more."],["Looking ahead","My goal","To keep learning, growing and building something meaningful."]]),
  "personal-blog":personalList,
  portfolio:()=>projects(list("PROJECTS"))||emptyBox("Projects are not here yet","This is where my projects will appear once they are ready to share. Until then, you can get to know me and my journey.",["about","journey"]), gallery:()=>photos(list("PHOTOS"))||emptyBox("No photos yet","Photos will appear here once I have chosen some to share. For now, you can read more about me.",["about","journey"]),
  videos:()=>videos(list("VIDEOS"))||emptyBox("No videos yet","Videos will appear here when I publish them. Meanwhile, you can visit my Personal Blog or browse Football.",["personal-blog","football"]),
  contact:()=>(SITE.email?"<p>Thank you for visiting. If you have a question or an idea to share, send me a message.</p>"+contactForm():emptyBox("Thank you for visiting","I am glad you are interested in getting in touch. Direct contact details have not been added yet, so messages cannot be sent from this page for now.",["about","journey"]))+sec("Follow me",social()),
  privacy:()=>"<p>This website does not add advertising or analytics tools, and it has no accounts or sign-up forms.</p><p>Your light or dark mode choice is saved in your browser. Search words appear in the page address, so your browser may keep them in its history.</p><p>Fonts load from Google Fonts, which receives technical data such as your IP address.</p>",
  terms:()=>(demo()?"<p>Articles on this site are demonstration content and must not be relied on as news or advice.</p>":"")+"<p>The content on this website is shared for general information and may be updated or removed.</p><p>Please do not copy my writing or photos without my permission.</p>"
};
// Search: whole word for 1-2 letters, start of a word for longer ones.
const words=t=>t.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)||[];
function findPosts(q){
  const wanted=words(q);
  if(!wanted.length)return [];
  return POSTS.concat(personal).filter(p=>{
    const have=words([p.title,p.summary,p.body,known(p.cat)?NAMES[p.cat]:""].join(" "));
    return wanted.every(w=>have.some(h=>w.length<3?h===w:h.startsWith(w)));
  });
}
const searchKey=q=>q?"search-q-"+encodeURIComponent(q):"search";
const topics=()=>row(EDITORIAL);
function searchView(n){
  if(!POSTS.length&&!personal.length)return "<p>No articles have been published yet.</p>";
  if(!query)return "<p>Enter a word or topic in the search box, or browse a section below.</p>"+topics();
  const found=findPosts(query);
  if(!found.length)return `<p role="status">No articles match “${safe(query)}”.</p><p>Check the spelling, try fewer words, or browse a section below.</p>`+topics();
  return `<p role="status">${found.length} ${found.length===1?"article matches":"articles match"} “${safe(query)}”</p>`+paged(found,searchKey(query),n);
}
// Turn escaped text back into plain text for the tab title and description.
const plain=t=>t.replace(/&#(\d+);/g,(m,c)=>String.fromCharCode(c));
const INTROS={
  football:"Articles and explanations about football: the game, its rules, players and competitions.",
  ai:"Clear, practical writing about artificial intelligence and how to use it wisely.",
  technology:"Guides and insights on everyday technology, apps and staying safe online.",
  education:"Writing about learning, study skills and education.",
  "content-creation":"Ideas and guides on creating content and using digital media.",
  blog:'Articles and guides on topics I follow. For my own experiences and reflections, visit <a href="#personal-blog">Personal Blog</a>.'
};
function show(){
  const h=location.hash.slice(1)||"home";
  if(h==="main")return;
  const all={...PAGES,...EXTRA};
  let [,k,num]=h.match(/^(.*?)(?:-page-(\d+))?$/), n=Number(num||1);
  if(k==="search"||k.indexOf("search-q-")===0){
    try{query=decodeURIComponent(k.slice(9)).trim()}catch(e){query=""}
    k="search";$("q").value=query;
  }else $("q").value="";
  const post=POSTS.find(p=>"article-"+p.id===h), mine=personal.find(p=>p.href==="#"+h);
  // On the built website each article has its own page, so old # links go there.
  const own=(post||mine||{}).url;
  if(own){location.replace(own);return}
  let html;
  if(post)html=article(post);
  else if(mine){html=personalPost(mine);k="personal-blog"}
  else if(!Object.prototype.hasOwnProperty.call(all,k)||n<1||(n>1&&!["news","search","personal-blog",...NEWS,...EDITORIAL].includes(k))){html=notFound();k=""}
  else if(k==="home")html=home();
  else{
    let body;
    if(k==="news")body=filters(k)+(!news.length&&n===1?emptyNews("No news yet",["personal-blog","journey"]):paged(news,k,n));
    else if(NEWS.includes(k)){
      const found=POSTS.filter(p=>p.cat===k);
      const EMPTY={nepal:["No Nepal news yet",["personal-blog","journey"]],world:["No world news yet",["personal-blog","technology"]],sports:["No sports news yet",["football","personal-blog"]],entertainment:["No entertainment news yet",["personal-blog","videos"]]};
      body=filters(k)+(!found.length&&n===1&&EMPTY[k]?emptyNews(...EMPTY[k]):paged(found,k,n));
    }
    else if(EDITORIAL.includes(k))body=(INTROS[k]?`<p class="intro-links">${INTROS[k]}</p>`:"")+row(EDITORIAL,k)+paged(POSTS.filter(p=>p.cat===k),k,n);
    
    else if(k==="search")body=searchView(n);
    else if(k==="personal-blog")body=personalList(n);
    else body=views[k]();
    // A page number that does not exist shows only the 404 message.
    if(body.includes(notFound())){html=notFound();k=""}
    else html=`<h1 class="page-title">${all[k]}</h1>`+body;
  }
  $("main").innerHTML=html;
  $("nav").innerHTML=NAV_GROUPS.map(([name,ids])=>`<div class="navg" role="group" aria-label="${name}"><span class="navl" aria-hidden="true">${name}</span>${ids.map(id=>`<a href="#${id}"${id===k?' aria-current="page"':""}>${PAGES[id]}</a>`).join("")}</div>`).join("");
  $("nav").classList.remove("open");$("menu").setAttribute("aria-expanded",false);
  document.title=k==="home"?HOME_TITLE:(mine?plain(mine.title):post?post.title:all[k]||"Page not found")+" | Ghanashyam Dahal";
  $("desc").content=mine?plain(mine.summary||mine.title):post?post.summary||post.title:DESC[k]||HOME_DESC;
  wire();scrollTo(0,0);
}
function wire(){
  if($("cf"))$("cf").onsubmit=e=>{e.preventDefault();const f=e.target;location.href=`mailto:${SITE.email}?subject=${encodeURIComponent("Message from "+f.n.value)}&body=${encodeURIComponent(f.m.value)}`};
  if($("copy"))$("copy").onclick=async e=>{try{await navigator.clipboard.writeText(e.target.dataset.copy);$("status").textContent="Copied."}catch(x){$("status").textContent="Copy this: "+e.target.dataset.copy}};
  document.querySelectorAll("[data-zoom]").forEach(b=>b.onclick=()=>{const x=list("PHOTOS")[b.dataset.zoom];$("boxin").innerHTML=pic(x.src,x.caption||"Photo",";height:auto");$("box").showModal()});
}
$("search").onsubmit=e=>{e.preventDefault();$("q").blur();
  const q=$("q").value.trim(), target=searchKey(q)+(q?"-page-1":"");if(location.hash==="#"+target)show();else location.hash=target};
$("skip").onclick=e=>{e.preventDefault();$("main").tabIndex=-1;$("main").focus()};
$("menu").onclick=()=>$("menu").setAttribute("aria-expanded",$("nav").classList.toggle("open"));
const root=document.documentElement;
try{const t=localStorage.getItem("theme");if(t)root.dataset.theme=t}catch(e){}
$("theme").onclick=()=>{const t=root.dataset.theme==="light"?"dark":"light";root.dataset.theme=t;try{localStorage.setItem("theme",t)}catch(e){}};
$("tick").textContent=(SITE.demo?"DEMO HEADLINES: ":"HEADLINES: ")+news.slice(0,3).map(p=>p.title).join("  •  ");
$("tick").parentElement.hidden=!news.length;
addEventListener("hashchange",show);show();
// Link to the page already open: hashchange does not fire, so close the menu and go to the top here.
document.addEventListener("click",e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||a.id==="skip"||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(a.getAttribute("href")!=="#"+(location.hash.slice(1)||"home"))return;
  e.preventDefault();
  $("nav").classList.remove("open");$("menu").setAttribute("aria-expanded",false);
  const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
  scrollTo({top:0,behavior:calm?"auto":"smooth"});
});
// Escape closes the mobile menu and returns focus to the Menu button.
document.addEventListener("keydown",e=>{
  if(e.key!=="Escape"||!$("nav").classList.contains("open"))return;
  $("nav").classList.remove("open");$("menu").setAttribute("aria-expanded",false);$("menu").focus();
});
