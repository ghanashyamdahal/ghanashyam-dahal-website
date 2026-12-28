document.addEventListener("keydown",e=>{const n=document.getElementById("nav"),m=document.getElementById("menu");if(e.key==="Escape"&&n.classList.contains("open")){n.classList.remove("open");m.setAttribute("aria-expanded",false);m.focus()}});
const $=id=>document.getElementById(id), root=document.documentElement;
$("copy").onclick=async e=>{const t=e.target.dataset.copy;try{await navigator.clipboard.writeText(t);$("status").textContent="Copied."}catch(x){$("status").textContent="Copy this: "+t}};
$("theme").onclick=()=>{const t=root.dataset.theme==="light"?"dark":"light";root.dataset.theme=t;try{localStorage.setItem("theme",t)}catch(e){}};
$("menu").onclick=()=>$("menu").setAttribute("aria-expanded",$("nav").classList.toggle("open"));
$("search").onsubmit=e=>{e.preventDefault();const q=$("q").value.trim();location.href="../index.html#"+(q?"search-q-"+encodeURIComponent(q)+"-page-1":"search")};
