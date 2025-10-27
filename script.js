// 3D Tic Tac Toe (mobile friendly)
// Simple, small minimax AI and polished UI interactions.

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const scoreXEl = document.getElementById('scoreX');
const scoreOEl = document.getElementById('scoreO');
const resetBtn = document.getElementById('resetBtn');
const aiToggle = document.getElementById('aiToggle');
const confettiCanvas = document.getElementById('confetti');

let board = Array(9).fill(null);
let current = 'X';
let scores = { X: 0, O: 0 };
let isAITurn = false;
let aiPlayer = 'O';
let humanPlayer = 'X';

// Load scores
try {
  const s = JSON.parse(localStorage.getItem('ttt-scores'));
  if (s) scores = s;
} catch(e){}
updateScores();

// Create 9 cells
const cellTpl = document.getElementById('cellTpl');
for (let i = 0; i < 9; i++) {
  const node = cellTpl.content.firstElementChild.cloneNode(true);
  node.setAttribute('data-index', i);
  node.setAttribute('role','button');
  node.setAttribute('aria-label',`Cell ${i+1}`);
  boardEl.appendChild(node);
}

function render() {
  const cells = boardEl.querySelectorAll('.cell');
  cells.forEach((el, idx) => {
    const tile = el.querySelector('.tile');
    const back = el.querySelector('.back');
    back.innerHTML = '';
    tile.classList.remove('flipped','winning');
    if (board[idx]) {
      tile.classList.add('flipped');
      const token = document.createElement('div');
      token.className = 'token ' + board[idx].toLowerCase();
      token.innerHTML = board[idx] === 'X' ? svgX() : svgO();
      back.appendChild(token);
    }
  });
}

function svgX(){
  return `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6L18 18M6 18L18 6" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function svgO(){
  return `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="6" stroke="white" stroke-width="2.5"/></svg>`;
}

// Click / touch handler
boardEl.addEventListener('click', e => {
  const cell = e.target.closest('.cell');
  if (!cell) return;
  const idx = Number(cell.dataset.index);
  humanPlay(idx);
});

function humanPlay(idx){
  if (isGameOver() || board[idx]) return;
  if (isAITurn) return; // prevent touches while AI thinking
  place(idx, humanPlayer);
  afterMove();
}

function place(idx, player){
  board[idx] = player;
  render();
  vibrate(10);
}

function afterMove(){
  const winner = checkWinner(board);
  if (winner) return finish(winner);
  if (board.every(Boolean)) return finish('draw');

  current = current === 'X' ? 'O' : 'X';
  statusEl.textContent = current === humanPlayer ? "Your move" : (aiToggle.checked ? "AI thinking..." : "Opponent's move");

  if (aiToggle.checked && current === aiPlayer) {
    isAITurn = true;
    setTimeout(() => {
      const move = bestMove(board, aiPlayer);
      place(move, aiPlayer);
      isAITurn = false;
      afterMove();
    }, 420 + Math.random()*400);
  }
}

function isGameOver(){
  return !!checkWinner(board) || board.every(Boolean);
}

function finish(result){
  if (result === 'draw'){
    statusEl.textContent = "It's a draw";
    burstConfetti();
    vibrate([30,20,30]);
    return;
  }
  const win = result.winner || result;
  statusEl.textContent = `${win} wins!`;
  // highlight winning tiles
  (result.line || result).line?.forEach?.(i => {
    const cell = boardEl.querySelector(`.cell[data-index='${i}'] .tile`);
    if (cell) cell.classList.add('winning');
  });

  scores[win]++;
  updateScores();
  burstConfetti();
  vibrate([60,30,60]);
}

function updateScores(){
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  localStorage.setItem('ttt-scores', JSON.stringify(scores));
}

resetBtn.addEventListener('click', resetGame);
aiToggle.addEventListener('change', e => {
  // keep current player mapping
  if (e.target.checked) {
    // AI plays O by default; let human be X
    aiPlayer = 'O';
    humanPlayer = 'X';
  }
});

function resetGame(){
  board = Array(9).fill(null);
  current = 'X';
  statusEl.textContent = 'Your move';
  render();
}

// Winner detection
const winLines = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function checkWinner(b){
  for (let line of winLines) {
    const [a,b1,c] = line;
    if (b[a] && b[a] === b[b1] && b[a] === b[c]){
      return { winner: b[a], line };
    }
  }
  return null;
}

// Simple minimax for optimal play (small board, fine performance)
function bestMove(boardState, player){
  const opponent = player === 'X' ? 'O' : 'X';

  // if can win quickly, return immediate
  for (let i=0;i<9;i++){
    if (!boardState[i]){
      boardState[i] = player;
      if (checkWinner(boardState)){
        boardState[i] = null; return i;
      }
      boardState[i] = null;
    }
  }

  function minimax(b, turn){
    const w = checkWinner(b);
    if (w) return (w.winner === player) ? 10 : -10;
    if (b.every(Boolean)) return 0;
    const moves = [];
    for (let i=0;i<9;i++){
      if (!b[i]){
        b[i] = turn;
        const score = minimax(b, turn === 'X' ? 'O':'X');
        moves.push({i,score});
        b[i] = null;
      }
    }
    if (turn === player) {
      // maximize
      return Math.max(...moves.map(m=>m.score));
    } else {
      return Math.min(...moves.map(m=>m.score));
    }
  }

  let bestScore = -Infinity;
  let bestIdx = null;
  for (let i=0;i<9;i++){
    if (!boardState[i]){
      boardState[i] = player;
      const score = minimax(boardState, opponent);
      boardState[i] = null;
      if (score > bestScore){ bestScore = score; bestIdx = i }
    }
  }
  // fallback to random empty
  if (bestIdx === null){
    const empties = boardState.map((v,i)=>v?null:i).filter(v=>v!==null);
    return empties[Math.floor(Math.random()*empties.length)];
  }
  return bestIdx;
}

// tiny confetti effect
function burstConfetti(){
  if (!confettiCanvas) return;
  const c = confettiCanvas;
  const ctx = c.getContext('2d');
  const w = c.width = innerWidth * devicePixelRatio;
  const h = c.height = innerHeight * devicePixelRatio;
  ctx.scale(devicePixelRatio,devicePixelRatio);
  const pieces = [];
  for (let i=0;i<80;i++) pieces.push({x:Math.random()*innerWidth,y:Math.random()*-200+10,w:6+Math.random()*10,h:6+Math.random()*10,vy:2+Math.random()*6,rot:Math.random()*360,color:`hsl(${Math.random()*360} 80% 60%)`});
  let t=0;
  function loop(){
    t++; ctx.clearRect(0,0,innerWidth,innerHeight);
    pieces.forEach(p=>{
      p.y += p.vy; p.vy += 0.05; p.rot += (p.vy/3);
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
      ctx.fillStyle = p.color; ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);
      ctx.restore();
    });
    if (t < 140) requestAnimationFrame(loop); else ctx.clearRect(0,0,innerWidth,innerHeight);
  }
  loop();
}

function vibrate(pattern){
  try{ if (navigator.vibrate) navigator.vibrate(pattern); }catch(e){}
}

// init
render();

// small guard: if AI on and AI starts, let AI play
if (aiToggle.checked && current === aiPlayer){
  isAITurn = true; setTimeout(()=>{ place(bestMove(board,aiPlayer), aiPlayer); isAITurn=false; afterMove(); }, 500);
}

// helpful: reset scores on long press of reset
let resetHold;
resetBtn.addEventListener('pointerdown', ()=>{ resetHold = setTimeout(()=>{ scores={X:0,O:0}; updateScores(); },1200)});
resetBtn.addEventListener('pointerup', ()=>{ clearTimeout(resetHold) });

