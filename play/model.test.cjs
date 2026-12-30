const assert=require('node:assert/strict');const M=require('./model.js');const {C}=M;
const fresh=()=>M.create(()=>.9);
function close(s, positions){s.player.x=0;s.player.y=0;s.player.dir={x:1,y:0};s.enemies=positions.map(([x,y],id)=>({id,x,y,hp:95,mark:0,next:100,wind:0}));}
assert.equal(M.damage(20,1,10),18);assert.equal(M.damage(20,1,10,true),27);
let s=fresh();close(s,[[1,0],[1,.8],[1,-.8],[1,1.2]]);
assert(M.attack(s));assert.equal(s.enemies.filter(e=>e.hp<95).length,3);
assert(!M.attack(s));s.time=.61;assert(M.attack(s));s.time=1.22;assert(M.attack(s));assert.equal(s.enemies.filter(e=>e.mark>s.time).length,3);
s.time=1.83;assert(M.attack(s,'release'));assert.equal(s.followups,1);assert(s.enemies.every(e=>e.mark===0));assert(!M.attack(s,'release'));
s=fresh();close(s,[[1,0]]);s.enemies[0].hp=5;assert(M.attack(s));assert.equal(s.outcome,'won');assert.equal(s.kills,1);assert(!M.attack(s));
s=fresh();close(s,[[1,0]]);s.enemies[0].wind={x:0,y:0,end:.02};assert(M.dodge(s,{x:1,y:0}));M.step(s,.05);assert.equal(s.player.hp,120);assert(!M.dodge(s,{x:1,y:0}));
s=fresh();close(s,[[1,0]]);s.enemies[0].wind={x:0,y:0,end:.02};M.step(s,.05);assert.equal(s.player.hp,102);
s=fresh();close(s,[[-1,0],[1,0]]);s.target=0;assert(M.attack(s));assert(s.enemies[0].hp<95);assert.equal(s.enemies[1].hp,95);
s=fresh();let x=s.player.x;for(let i=0;i<20;i++)M.step(s,.05,{move:{x:1,y:0}});assert(Math.abs(s.player.x-x-4)<1e-9);for(let i=0;i<200;i++)M.step(s,.05,{move:{x:1,y:0}});assert(s.player.x<=8);
s=fresh();close(s,[[1,0]]);assert(M.attack(s,'mark'));s.time=.61;M.step(s,.01,{normal:true,auto:true});assert.equal(s.followups,1);
s=fresh();for(let i=0;i<600;i++)M.step(s,.05);assert.equal(s.player.hp,120);assert.equal(s.engaged,false);
console.log('PASS: idle safety, damage, multi-hit cap, cadence, third-hit marks, one followup, victory, dodge, incoming damage, target lock, movement, auto-release');
