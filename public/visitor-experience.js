(()=>{"use strict";
const $=id=>document.getElementById(id),dialog=$("ss-welcome"),dismiss=$("ss-dismiss");
if(dialog&&typeof dialog.showModal==="function"){
 const key="ssza.welcome.session.v1";
 let seen=false;try{seen=sessionStorage.getItem(key)==="1"}catch{}
 function closeWelcome(){if(dialog.open)dialog.close()}
 dismiss.addEventListener("click",closeWelcome);
 dialog.querySelectorAll("[data-welcome-link]").forEach(link=>link.addEventListener("click",closeWelcome));
 dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeWelcome()}});
 if(!seen&&!location.hash){try{dialog.showModal();try{sessionStorage.setItem(key,"1")}catch{}}catch{}}
}
const board=$("ss-board"),start=$("ss-start"),timeEl=$("ss-time"),scoreEl=$("ss-score"),streakEl=$("ss-streak"),progress=$("ss-progress"),status=$("ss-status"),leader=$("ss-leaderboard"),creditEl=$("ss-credits"),note=$("ss-storage-note");
if(!board||!start||!timeEl||!scoreEl||!streakEl||!progress||!status||!leader||!creditEl||!note)return;
const tiles=[...board.querySelectorAll("[data-tile]")],DURATION=30000,KEY="ssza.signal-sprint.v1";
let running=false,deadline=0,target=-1,score=0,streak=0,hits=0,timer=null,memory={scores:[],credits:0,rounds:0},persistent=true;
function cleanInt(value,max){return Number.isSafeInteger(value)&&value>=0?Math.min(value,max):0}
try{const saved=JSON.parse(localStorage.getItem(KEY)||"null");if(saved&&typeof saved==="object"){memory.scores=Array.isArray(saved.scores)?saved.scores.filter(x=>x&&Number.isSafeInteger(x.score)&&x.score>=0&&Number.isSafeInteger(x.round)&&x.round>0).map(x=>({score:cleanInt(x.score,1000000),round:cleanInt(x.round,100000000)})).sort((a,b)=>b.score-a.score||a.round-b.round).slice(0,5):[];memory.credits=cleanInt(saved.credits,100000000);memory.rounds=Math.max(cleanInt(saved.rounds,100000000),...memory.scores.map(x=>x.round),0)}}catch{persistent=false}
function save(){try{localStorage.setItem(KEY,JSON.stringify(memory))}catch{persistent=false}if(!persistent)note.textContent="Storage is unavailable. Scores and credits last only until this page closes. Credits are free virtual points, not redeemable or transferable."}
function leaderboard(){creditEl.textContent=String(memory.credits);leader.replaceChildren();if(!memory.scores.length){const li=document.createElement("li");li.className="ss-empty";li.textContent="No scores yet. Play your first round!";leader.append(li);return}memory.scores.forEach((entry,i)=>{const li=document.createElement("li"),rank=document.createElement("span"),round=document.createElement("span"),points=document.createElement("strong");rank.textContent="#"+(i+1);round.textContent="Round "+entry.round;points.textContent=entry.score+" pts";li.append(rank,round,points);leader.append(li)})}
function render(){scoreEl.textContent=String(score);streakEl.textContent=String(streak);tiles.forEach((tile,i)=>{tile.disabled=!running;tile.classList.toggle("is-signal",running&&i===target);tile.setAttribute("aria-label","Tile "+(i+1)+(running&&i===target?", active signal":""))})}
function nextTarget(){const n=Math.floor(Math.random()*(target<0?tiles.length:tiles.length-1));target=n>=target&&target>=0?n+1:n;if(target<0||target>=tiles.length)target=0}
function finish(){if(!running)return;running=false;clearInterval(timer);timer=null;target=-1;timeEl.textContent="0s";progress.value=0;const earned=Math.floor(score/50),best=memory.scores.length===0||score>memory.scores[0].score;memory.rounds=Math.min(memory.rounds+1,100000000);memory.credits=Math.min(memory.credits+earned,100000000);memory.scores.push({score,round:memory.rounds});memory.scores.sort((a,b)=>b.score-a.score||a.round-b.round);memory.scores=memory.scores.slice(0,5);save();leaderboard();render();start.disabled=false;start.textContent="Play again";status.textContent=(best?"New personal best! ":"Round complete! ")+score+" points · "+hits+" signals · +"+earned+" Innovation Credit"+(earned===1?"":"s")+". ";if(board.contains(document.activeElement))start.focus({preventScroll:true})}
function tick(){if(!running)return;const ms=Math.max(0,deadline-performance.now());const secs=Math.ceil(ms/1000);timeEl.textContent=secs+"s";progress.value=ms/1000;if(ms<=0)finish()}
function hit(i){if(!running)return;if(performance.now()>=deadline){finish();return}if(i===target){hits++;streak++;score+=10+(streak%3===0?5:0);nextTarget();status.textContent="Signal connected! Next signal: tile "+(target+1)+". Score "+score+"."}else{streak=0;status.textContent="Missed signal. Streak reset. Find tile "+(target+1)+"."}render()}
function begin(){if(running)return;score=0;streak=0;hits=0;target=-1;running=true;deadline=performance.now()+DURATION;start.disabled=true;timeEl.textContent="30s";progress.value=30;nextTarget();render();status.textContent="Go! Find signal tile "+(target+1)+".";tiles[0].focus({preventScroll:true});timer=setInterval(tick,100)}
tiles.forEach((tile,i)=>tile.addEventListener("click",()=>hit(i)));
board.addEventListener("keydown",e=>{if(!running||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;if(/^[1-9]$/.test(e.key)){e.preventDefault();hit(Number(e.key)-1)}});
start.addEventListener("click",begin);leaderboard();render();if(!persistent)note.textContent="Storage is unavailable. Scores and credits last only until this page closes. Credits are free virtual points, not redeemable or transferable.";
})();