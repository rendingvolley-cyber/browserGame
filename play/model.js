(function(root){
'use strict';
const C={hp:120,attack:20,defense:20,enemyDefense:10,enemyHP:95,normalTime:.6,markTime:6,releaseTime:6,dodgeTime:2,markDuration:4,speed:4,arena:8};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const damage=(attack,mult,def,crit=false)=>Math.max(1,Math.round(attack*mult*100/(100+Math.max(0,def))*(crit?1.5:1)));
function create(random=Math.random){return {random,time:0,player:{x:-3,y:1,hp:C.hp,dir:{x:1,y:0},next:0,mark:0,release:0,dodge:0,invuln:0,combo:0},enemies:[[.4,-.2],[2,-1.3],[2,1.2],[3.5,.1]].map(([x,y],id)=>({id,x,y,hp:C.enemyHP,mark:0,next:1+id*.4,wind:0,hit:0})),target:null,engaged:false,fx:[],kills:0,followups:0,outcome:null,combatStart:null};}
function living(s){return s.enemies.filter(e=>e.hp>0)}
function choose(s){let p=s.player;let locked=living(s).find(e=>e.id===s.target);if(locked&&dist(p,locked)<=3.5)return locked;s.target=null;return living(s).filter(e=>dist(p,e)<=3.5&&((e.x-p.x)*p.dir.x+(e.y-p.y)*p.dir.y)>=-.05).sort((a,b)=>dist(p,a)-dist(p,b))[0];}
function hit(s,e,mult){if(e.hp<=0)return;let crit=s.random()<.1;let d=damage(C.attack,mult,C.enemyDefense,crit);e.hp=Math.max(0,e.hp-d);e.hit=s.time+.14;s.fx.push({kind:'number',x:e.x,y:e.y,text:String(d),crit,end:s.time+.7});if(!e.hp)s.kills++;}
function aim(s){const p=s.player,e=choose(s);if(e){let d=dist(p,e)||1;p.dir={x:(e.x-p.x)/d,y:(e.y-p.y)/d};}}
function attack(s,kind='normal'){const p=s.player,t=s.time;if(s.outcome||t<p.next||t<p[kind]&&kind!=='normal')return false;aim(s);let range=kind==='normal'?2.05:2.8,cos=kind==='normal'?.15:-.05;
 const targets=living(s).filter(e=>{let d=dist(p,e);return d<=range&&(d<.2||((e.x-p.x)*p.dir.x+(e.y-p.y)*p.dir.y)/d>=cos)}).sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,kind==='normal'?3:6);
 if(!targets.length)return false;
 if(s.combatStart===null)s.combatStart=t;s.engaged=true;
 p.next=t+C.normalTime;
 if(kind!=='normal')p[kind]=t+6;
 const marked=kind==='release'?targets.filter(e=>e.mark>t):[];
 if(kind==='normal')p.combo=(p.combo+1)%3;
 for(const e of targets){if(kind==='mark'||kind==='normal'&&p.combo===0)e.mark=t+C.markDuration;if(kind==='release')e.mark=0;hit(s,e,kind==='normal'?1:kind==='mark'?1.5:2);}
 if(marked.length){let origin=marked[0];s.followups++;s.fx.push({kind:'burst',x:origin.x,y:origin.y,end:t+.45});for(const e of living(s).filter(e=>dist(origin,e)<=2.2).sort((a,b)=>dist(origin,a)-dist(origin,b)).slice(0,6))hit(s,e,.5);}
 s.fx.push({kind:kind==='release'?'release':'slash',x:p.x,y:p.y,dir:{...p.dir},end:t+.24});
 settle(s);return true;
}
function settle(s){if(s.player.hp<=0)s.outcome='lost';else if(s.kills===s.enemies.length)s.outcome='won';}
function dodge(s,dir){let p=s.player;if(s.outcome||s.time<p.dodge)return false;let d=Math.hypot(dir.x,dir.y);if(!d){dir=p.dir;d=1;}p.x=clamp(p.x+3*dir.x/d,-C.arena,C.arena);p.y=clamp(p.y+3*dir.y/d,-C.arena,C.arena);p.invuln=s.time+.2;p.dodge=s.time+2;p.next=Math.min(p.next,s.time+.2);s.fx.push({kind:'burst',x:p.x,y:p.y,end:s.time+.3});return true;}
function step(s,dt,input={}){if(s.outcome)return;dt=clamp(dt,0,.05);s.time+=dt;const p=s.player,t=s.time,m=input.move||{x:0,y:0},mag=Math.hypot(m.x,m.y);if(mag){p.x=clamp(p.x+m.x/mag*C.speed*dt,-C.arena,C.arena);p.y=clamp(p.y+m.y/mag*C.speed*dt,-C.arena,C.arena);if(s.target===null)p.dir={x:m.x/mag,y:m.y/mag};}
 if(input.dodge)dodge(s,m);
 if(input.mark)attack(s,'mark');
 else if(input.release)attack(s,'release');
 else if(input.normal&&input.auto&&t>=p.release&&living(s).some(e=>e.mark>t&&dist(p,e)<=2.8)){if(!attack(s,'release'))attack(s);}
 else if(input.normal)attack(s);
 if(!s.engaged&&living(s).some(e=>dist(p,e)<=2.7||e.wind))s.engaged=true;
 for(const e of living(s)){if(!s.engaged)continue;let d=dist(p,e);if(e.wind){if(t>=e.wind.end){if(dist(p,e.wind)<=1.25&&t>=p.invuln){p.hp=Math.max(0,p.hp-18);s.fx.push({kind:'number',x:p.x,y:p.y,text:'−18',crit:false,hurt:true,end:t+.7});}e.wind=0;e.next=t+1.6;}continue;}
 if(d<1.75&&t>=e.next){e.wind={x:p.x,y:p.y,end:t+.6};continue;}if(d>1.1&&d<6.2){let dx=(p.x-e.x)/d,dy=(p.y-e.y)/d;e.x+=dx*1.55*dt;e.y+=dy*1.55*dt;}}
 const enemies=living(s);for(let a=0;a<enemies.length;a++)for(let b=a+1;b<enemies.length;b++){let e=enemies[a],f=enemies[b],d=dist(e,f);if(d<.82){let x=d?(e.x-f.x)/d:1,y=d?(e.y-f.y)/d:0;let n=(.82-d)/2;e.x=clamp(e.x+x*n,-8,8);e.y=clamp(e.y+y*n,-8,8);f.x=clamp(f.x-x*n,-8,8);f.y=clamp(f.y-y*n,-8,8);}}
 s.fx=s.fx.filter(f=>f.end>t);settle(s);}
 const api={C,create,dist,damage,attack,dodge,step,living};if(typeof module!=='undefined')module.exports=api;else root.Moss=api;
})(typeof window!=='undefined'?window:globalThis);
