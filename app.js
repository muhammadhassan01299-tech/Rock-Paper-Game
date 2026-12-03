const choices = ['rock','paper','scissors'];
const beats = {rock:'scissors', paper:'rock', scissors:'paper'};
const icons = {rock:'◼',paper:'▤',scissors:'✂'};
let state = { player:0, cpu:0, draws:0, round:0, history:[], moves:{rock:0,paper:0,scissors:0}, started:Date.now(), sound:true };
const $ = (id) => document.getElementById(id);

function choose(playerChoice){
  const cpuChoice = choices[Math.floor(Math.random()*3)];
  const result = playerChoice === cpuChoice ? 'draw' : beats[playerChoice] === cpuChoice ? 'win' : 'loss';
  state.round++; state.moves[playerChoice]++; state.history.unshift({playerChoice,cpuChoice,result});
  if(result==='win') state.player++; else if(result==='loss') state.cpu++; else state.draws++;
  document.querySelectorAll('.choice').forEach(button=>button.classList.toggle('selected',button.dataset.choice===playerChoice));
  $('playerScore').textContent=String(state.player).padStart(2,'0'); $('cpuScore').textContent=String(state.cpu).padStart(2,'0');
  $('roundNumber').textContent=String(state.round+1).padStart(2,'0'); $('resultText').textContent=result==='win'?'ROUND WON':result==='loss'?'ROUND LOST':'DRAW ROUND';
  $('resultText').style.color=result==='win'?'var(--lime)':result==='loss'?'var(--red)':'var(--cyan)'; $('matchup').innerHTML=`<span>${playerChoice.toUpperCase()}</span><b>${icons[playerChoice]}  ×  ${icons[cpuChoice]}</b><span>${cpuChoice.toUpperCase()}</span>`;
  updateStats(); renderHistory(); drawChart(); toast(result==='win'?'Clean read. You took the round.':result==='loss'?'Nova saw that coming.':'Perfect mirror. Reset and strike again.');
}
function updateStats(){
  const total=state.round||1, rate=Math.round(state.player/total*100); $('winRate').textContent=`${rate}%`; $('momentumChange').textContent=state.round?`${state.player>state.cpu?'+':'−'}${Math.abs(state.player-state.cpu)} SCORE`: '—'; $('totalRounds').textContent=`${state.round} ROUNDS`;
  ['rock','paper','scissors'].forEach(move=>$(move+'Stat').textContent=`${Math.round(state.moves[move]/total*100)}%`);
  const top=choices.slice().sort((a,b)=>state.moves[b]-state.moves[a])[0]; $('patternText').textContent=state.round?`YOU FAVOR ${top.toUpperCase()}`:'UNDECIDED';
}
function renderHistory(){ $('historyList').innerHTML=state.history.length?state.history.slice(0,4).map((item,index)=>`<div class="history-item"><span class="history-icon ${item.result}">${icons[item.playerChoice]}</span><div><b>${item.playerChoice.toUpperCase()} <span style="color:#555d71">vs</span> ${item.cpuChoice.toUpperCase()}</b><small>ROUND ${String(state.round-index).padStart(2,'0')}</small></div><span class="${item.result}">${item.result==='win'?'VICTORY':item.result==='loss'?'DEFEAT':'DRAW'}</span><b>${item.result==='win'?'+1':item.result==='loss'?'+0':'—'}</b></div>`).join(''):'<div class="empty-history">Your match history will appear here.<br><span>Choose a move to begin.</span></div>'; }
function drawChart(){ const canvas=$('momentumChart'), ctx=canvas.getContext('2d'), width=canvas.clientWidth*devicePixelRatio, height=150*devicePixelRatio; canvas.width=width;canvas.height=height;ctx.clearRect(0,0,width,height);const vals=[38,48,42,62,54,70,Math.max(72,48+state.player*7-state.cpu*5)];ctx.strokeStyle='#252b38';ctx.lineWidth=1;for(let y=25;y<height;y+=35){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(width,y);ctx.stroke()}const points=vals.map((v,i)=>[i*(width/6),height-(v/100*height*.8)-8]);const grad=ctx.createLinearGradient(0,0,width,0);grad.addColorStop(0,'#8f75ff');grad.addColorStop(1,'#d6ff59');ctx.strokeStyle=grad;ctx.lineWidth=3;ctx.lineJoin='round';ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();points.forEach(p=>{ctx.fillStyle='#d6ff59';ctx.beginPath();ctx.arc(...p,3,0,Math.PI*2);ctx.fill()}); }
function toast(message){const t=$('toast');t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
document.querySelectorAll('.choice').forEach(button=>button.addEventListener('click',()=>choose(button.dataset.choice)));
document.addEventListener('keydown',e=>{const key={r:'rock',p:'paper',s:'scissors'}[e.key.toLowerCase()];if(key)choose(key)});
$('soundToggle').addEventListener('click',()=>{state.sound=!state.sound;$('soundToggle').textContent=state.sound?'⌁':'×';toast(state.sound?'Sound cues enabled':'Sound cues muted')});
setInterval(()=>{const seconds=Math.floor((Date.now()-state.started)/1000);$('sessionTime').textContent=`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`},1000);
window.addEventListener('resize',drawChart); updateStats(); drawChart();
