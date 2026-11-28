// QR Model 2, version 1-L, byte mode, mask 0. Order IDs fit in 17 bytes.
const size=21;
function multiply(a,b) {
 let result=0;
 for(let i=0;i<8;i++) {
  if(b&1) result^=a;
  b>>=1;
  a=(a<<1)^((a&128)?285:0);
 }
 return result;
}
export function demoQR(orderId) {
 const bits=[];
 const push=(n,len)=>{for(let i=len-1;i>=0;i--) bits.push(n>>i&1);};
 const id=orderId.slice(0,17);
 push(4,4);
 push(id.length,8);
 for(const c of id) push(c.charCodeAt(0),8);
 push(0,4);
 while(bits.length%8) bits.push(0);
 let pad=0;
 while(bits.length<152) push(pad++%2?17:236,8);
 const data=Array.from({length:19},(_,i)=>bits.slice(i*8,i*8+8).reduce((n,b)=>n*2+b,0));
 const generator=[127,122,154,164,11,68,117];
 const remainder=Array(7).fill(0);
 for(const byte of data) {
  const factor=byte^remainder.shift();
  remainder.push(0);
  generator.forEach((n,i)=>{remainder[i]^=multiply(n,factor);});
 }
 for(const byte of remainder) push(byte,8);
 const grid=Array.from({length:size},()=>Array(size).fill(null));
 const set=(x,y,v)=>{if(x>=0&&x<size&&y>=0&&y<size) grid[y][x]=v;};
 for(const [cx,cy] of [[3,3],[17,3],[3,17]]) {
  for(let dy=-4;dy<=4;dy++) for(let dx=-4;dx<=4;dx++) {
   const distance=Math.max(Math.abs(dx),Math.abs(dy));
   set(cx+dx,cy+dy,distance!==2&&distance!==4);
  }
 }
 for(let i=8;i<13;i++){set(i,6,i%2===0);set(6,i,i%2===0);}
 const format=0x77c4;
 for(let i=0;i<15;i++){
  const v=(format>>i&1)===1;
  if(i<6) set(8,i,v);
  else if(i<8) set(8,i+1,v);
  else if(i===8) set(7,8,v);
  else set(14-i,8,v);
  if(i<8) set(20-i,8,v);
  else set(8,6+i,v);
 }
 set(8,13,true);
 let index=0, up=true;
 for(let right=20;right>=1;right-=2) {
  if(right===6) right=5;
  for(let i=0;i<21;i++) {
   const y=up?20-i:i;
   for(let x=right;x>=right-1;x--) if(grid[y][x]===null) set(x,y,Boolean(bits[index++]^((x+y)%2===0)));
  }
  up=!up;
 }
 const path=grid.map((row,y)=>row.map((v,x)=>v?'M'+(x+4)+' '+(y+4)+'h1v1h-1z':'').join('')).join('');
 return '<svg class="qr" role="img" aria-label="Código QR de demostración" viewBox="0 0 29 29" shape-rendering="crispEdges"><rect width="29" height="29" fill="white"/><path d="'+path+'" fill="black"/></svg>';
}
