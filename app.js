/* DriveNest shared app logic — accounts, bookings and favourites live in the browser. */
const DN={
 get(k,d){try{const v=localStorage.getItem("dn_"+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){localStorage.setItem("dn_"+k,JSON.stringify(v))},
 money(n){return "$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:0,maximumFractionDigits:2})},
 toast(msg,err){let t=document.querySelector(".toast");if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t)}t.textContent=msg;t.className="toast show"+(err?" err":"");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3400)},
 async hash(text,salt){const data=new TextEncoder().encode(salt+"::"+text);if(crypto&&crypto.subtle){const buf=await crypto.subtle.digest("SHA-256",data);return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("")}let h=0;for(const c of salt+text){h=(h*31+c.charCodeAt(0))>>>0}return "h"+h.toString(16)},
 users(){return DN.get("users",[])},
 session(){return DN.get("session",null)},
 currentUser(){const s=DN.session();return s?DN.users().find(u=>u.email===s)||null:null},
 requireLogin(next){if(!DN.currentUser()){DN.toast("Please sign in to continue.",true);setTimeout(()=>location.href="login.html?next="+encodeURIComponent(next||location.pathname.split("/").pop()),700);return false}return true},
 favs(){return DN.get("favs",[])},
 toggleFav(id){let f=DN.favs();const on=f.includes(id);f=on?f.filter(x=>x!==id):[...f,id];DN.set("favs",f);DN.toast(on?"Removed from favourites.":"Saved to favourites.");return !on},
 bookings(){return DN.get("bookings",[])},
 daysBetween(a,b){const ms=new Date(b)-new Date(a);return Math.max(1,Math.round(ms/86400000))},
 car(id){return (window.DN_CARS||[]).find(c=>c.id===id)},
 loc(id){return (window.DN_LOCATIONS||[]).find(l=>l.id===id)},
 esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
};
function dnCarCard(c){
 const fav=DN.favs().includes(c.id);
 return `<article class="card"><div class="ph"><img src="${c.img}" alt="${DN.esc(c.name)}"><span class="badge">${DN.esc(c.cat)}</span><button class="fav ${fav?"on":""}" data-fav="${c.id}" aria-label="Save ${DN.esc(c.name)} to favourites">${fav?"♥":"♡"}</button></div>
 <div class="body"><h3>${DN.esc(c.name)}</h3><div class="specs"><span>★ ${c.rating} (${c.trips.toLocaleString()} trips)</span></div>
 <div class="specs"><span>👥 ${c.seats} seats</span><span>🧳 ${c.bags} bags</span><span>⚙️ ${c.trans}</span><span>⛽ ${c.fuel}</span></div>
 <div class="price"><div><b>${DN.money(c.price)}</b> <small>/ day</small><br><small><s>${DN.money(c.old)}</s> · free cancellation</small></div><a class="btn small" href="car.html?id=${c.id}">View & book</a></div></div></article>`;
}
function dnBindFavs(root){(root||document).querySelectorAll("[data-fav]").forEach(b=>b.onclick=e=>{e.preventDefault();const on=DN.toggleFav(b.dataset.fav);b.classList.toggle("on",on);b.textContent=on?"♥":"♡"})}
document.addEventListener("DOMContentLoaded",()=>{
 const theme=DN.get("theme","light");document.documentElement.dataset.theme=theme;
 const tt=document.getElementById("themeBtn");if(tt){tt.textContent=theme==="dark"?"☀️":"🌙";tt.onclick=()=>{const n=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=n;DN.set("theme",n);tt.textContent=n==="dark"?"☀️":"🌙"}}
 const burger=document.getElementById("burger"),nav=document.getElementById("mainNav");
 if(burger&&nav)burger.onclick=()=>nav.classList.toggle("open");
 const page=location.pathname.split("/").pop()||"index.html";
 document.querySelectorAll("#mainNav a").forEach(a=>{if(a.getAttribute("href")===page)a.classList.add("active")});
 const authBox=document.getElementById("authBox"),user=DN.currentUser();
 if(authBox){authBox.innerHTML=user?`<a class="btn small dark" href="dashboard.html">👤 ${DN.esc(user.name.split(" ")[0])}</a>`:`<a class="btn small" href="login.html">Sign in</a>`}
 const nl=document.getElementById("newsletterForm");
 if(nl)nl.onsubmit=e=>{e.preventDefault();const em=nl.email.value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){DN.toast("Please enter a valid email address.",true);return}const list=DN.get("newsletter",[]);if(!list.includes(em))list.push(em);DN.set("newsletter",list);nl.reset();DN.toast("You're on the list — road-trip deals coming your way!")};
});
