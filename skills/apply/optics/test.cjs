const assert = require('node:assert/strict');
const fs = require('node:fs');
const lessons = require('./lessons.js');
const draw = require('./draw.js');
const guide = require('./guide.cjs');
assert.equal(fs.readFileSync(guide.file,'utf8'),guide.text,'Regenerate the optical alignment guide');
assert.equal(new Set(lessons.map(l=>l.id)).size, lessons.length);
let count=0;
for(const item of lessons){
  const {id,state}=item;
  assert.match(id,/^[a-z-]+$/);
  for(const key of ['group','title','question','why','tryIt','check','code']) assert.ok(item[key]?.trim(),id+' '+key);
  assert.ok(guide.text.includes('index.html#'+id+')'));
  const initial=draw(id,0,id==='loading',false);
  assert.notEqual(initial,draw(id,1,id==='loading',false),id);
  if(state) assert.notEqual(draw(id,0,false,false),draw(id,0,true,false),id);
  for(const alt of state?[false,true]:[false]){
    for(const t of [0,.25,.5,.75,1]){
      const svg=draw(id,t,alt,false);
      assert.doesNotMatch(svg,/NaN|Infinity|undefined|(?:width|height|rx)="-/);
      assert.notEqual(svg,draw(id,t,alt,true),id+' guides');
      count+=2;
    }
  }
}
assert.match(draw('play',1,false,false),/M110 45l30/);
assert.match(draw('play',1,true,false),/M130 45l-30/);
assert.match(draw('corners',1,false,false),/rx="18"/);
assert.match(draw('progress',1,false,false),/width="5.4"/);
for(const state of [true,false]){
  assert.match(draw('loading',1,state,false),/x="186" y="70"/);
  assert.match(draw('switch',1,state,false),state?/x="124" y="44"/:/x="76" y="44"/);
}
console.log(lessons.length+' studies, '+count+' drawing variants, geometry and guide checks passed');

for (const alt of [false,true]) {
  assert.match(draw('badge',1,alt,false), /x="132" y="37"/);
  assert.match(draw('chevron',1,alt,false), /stroke-linejoin="round"/);
  assert.match(draw('slider',1,alt,false), /x="42" y="61" width="156"/);
}
assert.match(draw('cap',1,false,false), /x="57" y="47.5" width="32"/);
const pointer = lessons.find(item=>item.id==='tail');
assert.ok(pointer.code.includes('clamp(26px, var(--anchor-x), calc(100% - 26px))'));
