// Русские шашки: обязательное взятие, серии и летающие дамки.
const D = [[1,1],[1,-1],[-1,1],[-1,-1]];
const inside = (r,c) => r>=0 && r<8 && c>=0 && c<8;
function initial() {
  const board = Array.from({length:8},()=>Array(8).fill(null));
  for(let r=0;r<8;r++) for(let c=0;c<8;c++) if((r+c)%2===1) {
    if(r<3) board[r][c]='b'; else if(r>4) board[r][c]='w';
  }
  const key=JSON.stringify([board,'w']);
  return {board,turn:'w',forced:null,captured:[],quiet:0,history:{[key]:1}};
}
function captures(board,r,c,captured=[]) {
  const p=board[r][c], out=[]; if(!p)return out;
  const side=p.toLowerCase(), king=p===p.toUpperCase();
  for(const [dr,dc] of D) {
    let y=r+dr,x=c+dc, enemy=null;
    while(inside(y,x)) {
      const q=board[y][x];
      if(q) {
        if(captured.some(([cy,cx])=>cy===y&&cx===x) || q.toLowerCase()===side || enemy) break;
        enemy=[y,x];
      } else if(enemy) {
        out.push({from:[r,c],to:[y,x],capture:enemy});
        if(!king) break;
      } else if(!king) break;
      y+=dr;x+=dc;
    }
  }
  return out;
}
function legal(s) {
  let hits=[], steps=[];
  for(let r=0;r<8;r++) for(let c=0;c<8;c++) {
    const p=s.board[r][c]; if(!p || p.toLowerCase()!==s.turn) continue;
    if(s.forced && (s.forced[0]!==r || s.forced[1]!==c)) continue;
    hits.push(...captures(s.board,r,c,s.captured));
    if(s.forced) continue;
    const king=p===p.toUpperCase();
    for(const [dr,dc] of D) {
      if(!king && dr!==(s.turn==='w'?-1:1)) continue;
      let y=r+dr,x=c+dc;
      while(inside(y,x) && !s.board[y][x]) {
        steps.push({from:[r,c],to:[y,x]}); if(!king)break; y+=dr;x+=dc;
      }
    }
  }
  return hits.length?hits:steps;
}
function move(s,from,to) {
  const m=legal(s).find(m=>m.from[0]===from[0] && m.from[1]===from[1] && m.to[0]===to[0] && m.to[1]===to[1]);
  if(!m)return false;
  const [r,c]=m.from,[y,x]=m.to; let p=s.board[r][c];
  s.board[r][c]=null; if(m.capture)s.captured.push(m.capture);
  if((p==='w'&&y===0)||(p==='b'&&y===7))p=p.toUpperCase();
  s.board[y][x]=p;
  s.quiet=(m.capture||p!==p.toUpperCase())?0:s.quiet+1;
  if(m.capture && captures(s.board,y,x,s.captured).length) { s.forced=[y,x]; return true; }
  for(const [cy,cx] of s.captured)s.board[cy][cx]=null;
  s.captured=[];s.forced=null;s.turn=s.turn==='w'?'b':'w';
  const key=JSON.stringify([s.board,s.turn]);s.history[key]=(s.history[key]||0)+1;
  return true;
}
function result(s) {
  if(!legal(s).length)return {winner:s.turn==='w'?'b':'w',reason:'Нет возможных ходов'};
  if(s.quiet>=30)return {winner:null,reason:'Ничья: 15 ходов дамками без взятия'};
  const key=JSON.stringify([s.board,s.turn]); if((s.history[key]||0)>=3)return {winner:null,reason:'Ничья: повторение позиции'};
  return null;
}
module.exports={initial,legal,move,result};
