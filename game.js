
const canvas=document.getElementById('game');
const ctx=canvas.getContext('2d');
const W=90,H=60,CELL=10;

let lives=3, level=1;
const livesEl=lives=document.getElementById('lives');
const levelEl=document.getElementById('level');
const percentEl=document.getElementById('percent');

let grid=Array.from({length:H},(_,y)=>
 Array.from({length:W},(_,x)=>
 (x===0||y===0||x===W-1||y===H-1)?1:0));

let p={x:0,y:0,drawing:false};
let trail=[];

const enemies=[];
function spawnEnemies(){
 enemies.length=0;
 for(let i=0;i<level+2;i++){
  enemies.push({x:20+Math.random()*50,y:10+Math.random()*40,vx:(Math.random()*0.15+0.05)*(Math.random()<0.5?-1:1),vy:(Math.random()*0.15+0.05)*(Math.random()<0.5?-1:1)});
 }
}
spawnEnemies();

const keys={};
onkeydown=e=>keys[e.key]=true;
onkeyup=e=>keys[e.key]=false;

function floodFill(sx,sy,blocked){
 const q=[[sx,sy]], seen=new Set([sx+","+sy]);
 while(q.length){
   const [x,y]=q.pop();
   [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{
      const nx=x+dx, ny=y+dy, k=nx+","+ny;
      if(nx<0||ny<0||nx>=W||ny>=H) return;
      if(seen.has(k)||blocked.has(k)||grid[ny][nx]===1) return;
      seen.add(k); q.push([nx,ny]);
   });
 }
 return seen;
}

function capture(){
 const blocked=new Set(trail.map(t=>t.x+","+t.y));
 trail.forEach(t=>grid[t.y][t.x]=1);

 let keep=new Set();
 enemies.forEach(e=>{
   const fx=Math.floor(e.x), fy=Math.floor(e.y);
   floodFill(fx,fy,blocked).forEach(v=>keep.add(v));
 });

 for(let y=1;y<H-1;y++)
  for(let x=1;x<W-1;x++)
   if(grid[y][x]===0 && !keep.has(x+","+y)) grid[y][x]=1;

 trail=[];
}

function resetPlayer(){
 p.x=0;p.y=0;p.drawing=false;trail=[];
}

function loseLife(){
 let v=parseInt(document.getElementById('lives').textContent)-1;
 document.getElementById('lives').textContent=v;
 if(v<=0){alert("Oyun Bitti");location.reload();}
 resetPlayer();
}

function update(){
 let dx=0,dy=0;
 if(keys.ArrowLeft)dx=-1;
 if(keys.ArrowRight)dx=1;
 if(keys.ArrowUp)dy=-1;
 if(keys.ArrowDown)dy=1;

 const nx=Math.max(0,Math.min(W-1,p.x+dx));
 const ny=Math.max(0,Math.min(H-1,p.y+dy));

 if(dx||dy){
   if(grid[ny][nx]===0){
      p.drawing=true;
      trail.push({x:nx,y:ny});
   }else if(p.drawing){
      p.x=nx;p.y=ny;
      capture();
      p.drawing=false;
   }
   p.x=nx;p.y=ny;
 }

 enemies.forEach(e=>{
   e.x+=e.vx; e.y+=e.vy;
   if(e.x<1||e.x>W-2)e.vx*=-1;
   if(e.y<1||e.y>H-2)e.vy*=-1;

   trail.forEach(t=>{
      if(Math.hypot(e.x-t.x,e.y-t.y)<0.7) loseLife();
   });
 });

 let filled=0,total=(W-2)*(H-2);
 for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++) if(grid[y][x]===1) filled++;
 let pct=Math.floor(filled/total*100);
 percentEl.textContent=pct;

 if(pct>=75){
   level++;
   levelEl.textContent=level;
   grid=Array.from({length:H},(_,y)=>
    Array.from({length:W},(_,x)=>
    (x===0||y===0||x===W-1||y===H-1)?1:0));
   resetPlayer();
   spawnEnemies();
  }
}

function draw(){
 ctx.clearRect(0,0,canvas.width,canvas.height);

 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   if(grid[y][x]===1){
      ctx.fillStyle="#2244ff";
      ctx.fillRect(x*CELL,y*CELL,CELL,CELL);
   }
 }

 ctx.fillStyle="#ffff00";
 trail.forEach(t=>ctx.fillRect(t.x*CELL,t.y*CELL,CELL,CELL));

 ctx.fillStyle="#00ff00";
 ctx.fillRect(p.x*CELL,p.y*CELL,CELL,CELL);

 ctx.fillStyle="#ff3333";
 enemies.forEach(e=>{
   ctx.beginPath();
   ctx.arc(e.x*CELL,e.y*CELL,5,0,Math.PI*2);
   ctx.fill();
 });
}

function loop(){
 update();
 draw();
 requestAnimationFrame(loop);
}
loop();
