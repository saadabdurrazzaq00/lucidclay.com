import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BLOCKS} from '../src/mark/blocks.js';
import {BLOCK_DURATION, RETURN_DURATION, FOOTER_BOUNDS, FOOTER_ORBIT_BOUND, footerBounds, footerGeometry, footerPose, footerView, initFooterMark} from '../src/scripts/footer-mark.js';

const close=(a,b)=>Math.abs(a-b)<1e-6;
const identity=[1,0,0,0,1,0,0,0,1];
const original=BLOCKS.map(b=>b.pos.map(v=>v-.5));

test('all eight exact brand profiles generate valid outward triangles',()=>{
  assert.equal(BLOCKS.length,8);
  for(const block of BLOCKS){
    const vertices=footerGeometry(block);
    assert.ok(vertices.length>0 && vertices.length%18===0);
    assert.ok(vertices.every(Number.isFinite));
    for(let k=0;k<vertices.length;k+=18){
      const a=Array.from(vertices.slice(k,k+3)), b=Array.from(vertices.slice(k+6,k+9)), c=Array.from(vertices.slice(k+12,k+15));
      const n=Array.from(vertices.slice(k+3,k+6));
      const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
      const cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      assert.ok(n.reduce((s,x,i)=>s+x*cross[i],0)>0,block.id);
      assert.ok(close(Math.hypot(...n),1));
    }
  }
  // Curved shapes retain more facets than the hidden plain cube.
  assert.ok(footerGeometry(BLOCKS[0]).length>footerGeometry(BLOCKS[7]).length);
});

test('each individual piece takes its turn, returns home, and loops seamlessly',()=>{
  for(let i=0;i<8;i++){
    const start=footerPose(i*BLOCK_DURATION);
    assert.deepEqual(start.poses.map(p=>p.centre),original);
    assert.equal(start.active,i);
    const move=footerPose((i+.53)*BLOCK_DURATION);
    assert.equal(move.active,i);
    for(let j=0;j<8;j++){
      if(j===i){
        assert.ok(Math.hypot(...move.poses[j].centre.map((v,k)=>v-original[j][k]))>1);
        assert.notDeepEqual(move.poses[j].matrix,identity);
        // Rotation matrix remains orthonormal.
        const m=move.poses[j].matrix;
        for(let k=0;k<3;k++)assert.ok(close(Math.hypot(...m.slice(k*3,k*3+3)),1));
      }else{
        assert.deepEqual(move.poses[j].centre,original[j]);
        assert.deepEqual(move.poses[j].matrix,identity);
      }
    }
    assert.deepEqual(footerPose((i+.99)*BLOCK_DURATION).poses.map(p=>p.centre),original);
  }
  assert.deepEqual(footerPose(8*BLOCK_DURATION),footerPose(0));
});
test('projection envelope accommodates the complete sequence',()=>{
  const actual=footerBounds();
  assert.ok(actual.every((n,i)=>n<=FOOTER_BOUNDS[i]),String(actual));
});
test('whole-mark rotation is orthonormal and safe at every drag angle',()=>{
  assert.deepEqual(footerView(),identity);
  const m=footerView(.8,-.5);
  assert.notDeepEqual(m,identity);
  for(let i=0;i<3;i++){
    const a=m.slice(i*3,i*3+3);
    assert.ok(close(Math.hypot(...a),1));
    for(let j=i+1;j<3;j++){
      assert.ok(close(a.reduce((s,x,k)=>s+x*m[j*3+k],0),0));
    }
  }
  for(let i=0;i<8;i++){
    // Each centre follows a straight path. Rotation preserves the radius
    // of each vertex. The isometric projection has norm sqrt(1.5).
    const vertices=footerGeometry(BLOCKS[i]);
    let radius=0;
    for(let j=0;j<vertices.length;j+=6)radius=Math.max(radius,Math.hypot(...vertices.subarray(j,j+3)));
    const away=footerPose((i+.53)*BLOCK_DURATION).poses[i].centre;
    const maxR=Math.max(Math.hypot(...original[i]),Math.hypot(...away))+radius;
    assert.ok(maxR*Math.sqrt(1.5)+.2<=FOOTER_ORBIT_BOUND);
  }
});

test('shared footer retains both CTAs, existing links and one static fallback',()=>{
  const html=readFileSync(new URL('../src/partials/site-footer.html',import.meta.url),'utf8');
  const css=readFileSync(new URL('../src/styles/footer.css',import.meta.url),'utf8');
  assert.ok(html.indexOf('Explore our capabilities')<html.indexOf('Start a project'));
  assert.match(html,/class="lc-footer-capabilities" href="\/capability-profile.html"/);
  assert.match(html,/class="lc-footer-project" href="\/#contact"/);
  assert.match(html,/class="lc-footer-mark-static" src="\/mark.svg"/);
  assert.doesNotMatch(html,/Pause motion|Pause logo animation|aria-pressed/);
  assert.match(html,/<div\s+class="lc-footer-mark"/);
  assert.match(css,/touch-action: pan-y pinch-zoom/);
  assert.match(css,/cursor: grabbing/);
  assert.match(css,/data-page="home"[\s\S]*--footer-entry: var\(--cobalt/);
  assert.match(css,/body\.lc-secondary:not\(\.lc-lost\)/);
  assert.match(css,/@media print[\s\S]*\.lc-footer \{ display: none !important/);
});

function lifecycle(t,{reduced=false,available=true}={}){
  const callbacks=new Map(), globalEvents=new Map(), canvasEvents=new Map();
  const attrs=new Map(),classes=new Set(),frames=new Map(),captures=new Set(),views=[],centres=[];
  let id=0,draws=0,contexts=0,observer,resize;
  const gl=new Proxy({}, {get(_,key){
    if(key==='getShaderParameter'||key==='getProgramParameter')return()=>true;
    if(key==='getAttribLocation')return()=>0;
    if(key==='getUniformLocation')return(_,name)=>name;
    if(key==='uniformMatrix3fv')return(name,_,m)=>{if(name==='uGroup')views.push([...m]);};
    if(key==='uniform3fv')return(name,v)=>{if(name==='uCentre')centres.push([...v]);};
    if(key==='createProgram'||key==='createShader'||key==='createBuffer')return()=>({});
    if(key==='isContextLost')return()=>false;
    if(key==='drawArrays')return()=>{draws++};
    return typeof key==='string' && /^[A-Z_]+$/.test(key)?1:()=>{};
  }});
  const canvas={clientWidth:285,clientHeight:240,width:0,height:0,getContext(){contexts++;return available?gl:null;},addEventListener(k,fn){canvasEvents.set(k,fn);}};
  const stage={dataset:{},tabIndex:-1,querySelector:()=>canvas,
    setPointerCapture:id=>captures.add(id),hasPointerCapture:id=>captures.has(id),releasePointerCapture:id=>captures.delete(id),
    getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,v),
    addEventListener(k,fn){callbacks.set(k,fn);},
    classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)}
  };
  const media={matches:reduced,addEventListener(k,fn){globalEvents.set('media',fn);}};
  const originalGlobals={};
  const replacements={
    document:{hidden:false,querySelector:()=>stage,addEventListener(k,fn){globalEvents.set(k,fn);}},
    window:{matchMedia:()=>media},
    IntersectionObserver:class{constructor(fn){observer=fn;}observe(){}},
    ResizeObserver:class{constructor(fn){resize=fn;}observe(){}},
    requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},
    cancelAnimationFrame:n=>frames.delete(n)
  };
  for(const [k,v] of Object.entries(replacements)){originalGlobals[k]=Object.getOwnPropertyDescriptor(globalThis,k);Object.defineProperty(globalThis,k,{configurable:true,writable:true,value:v});}
  window.IntersectionObserver=IntersectionObserver;window.ResizeObserver=ResizeObserver;
  t.after(()=>{for(const [k,v]of Object.entries(originalGlobals)){if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k];}});
  initFooterMark();
  return {stage,canvas,attrs,classes,frames,callbacks,globalEvents,canvasEvents,media,captures,views,centres,
    count:()=>draws,contexts:()=>contexts,
    visible:v=>observer([{isIntersecting:v}]),
    advance:time=>{const batch=[...frames.values()];frames.clear();batch.forEach(fn=>fn(time));},
    resize:()=>resize()
  };
}
test('clicking does nothing; dragging rotates the whole mark without interrupting the pieces',t=>{
  const f=lifecycle(t);
  assert.equal(f.contexts(),0);
  f.visible(true);assert.equal(f.contexts(),1);assert.equal(f.count(),8);
  assert.ok(f.classes.has('is-rendered'));assert.equal(f.stage.tabIndex,0);
  assert.equal(f.callbacks.has('click'),false);
  assert.equal(f.attrs.has('aria-pressed'),false);
  const event=(x,y,id=12,pointerType='mouse')=>({button:0,pointerId:id,clientX:x,clientY:y,pointerType});
  f.callbacks.get('pointerdown')(event(30,30));
  assert.ok(f.captures.has(12));assert.ok(f.classes.has('is-dragging'));
  f.advance(100);
  f.callbacks.get('pointermove')(event(95,65));
  f.advance(164);
  const view=f.views.at(-1);
  assert.notDeepEqual(view,identity);
  assert.equal(f.frames.size,1);
  const prior=f.centres.slice(-8);
  for(let i=1;i<=15;i++)f.advance(164+i*64);
  assert.notDeepEqual(f.centres.slice(-8),prior);
  assert.deepEqual(f.views.at(-1),view);
  const beforeReturn=f.centres.slice(-8);
  f.callbacks.get('pointerup')(event(95,65));
  assert.equal(f.captures.size,0);assert.equal(f.classes.has('is-dragging'),false);
  assert.equal(f.frames.size,1);
  f.advance(1200);
  assert.notDeepEqual(f.views.at(-1),view);
  assert.notDeepEqual(f.views.at(-1),identity);
  for(let i=1;i<=Math.ceil(RETURN_DURATION/64);i++)f.advance(1200+i*64);
  assert.deepEqual(f.views.at(-1),identity);
  assert.notDeepEqual(f.centres.slice(-8),beforeReturn);
  assert.equal(f.frames.size,1);
  f.callbacks.get('keydown')({key:'Home',preventDefault(){}});
  f.advance(2000);assert.deepEqual(f.views.at(-1),identity);
  f.callbacks.get('keydown')({key:'ArrowRight',preventDefault(){}});
  f.advance(2064);assert.notDeepEqual(f.views.at(-1),identity);
  f.callbacks.get('keydown')({key:' ',preventDefault(){throw Error('space must not be intercepted')}});
  assert.equal(f.frames.size,1);
  // Touch uses horizontal drag and leaves vertical gestures for scrolling.
  f.callbacks.get('pointerdown')(event(20,30,13,'touch'));
  f.callbacks.get('pointermove')(event(20,100,13,'touch'));
  const old=f.views.at(-1);
  f.advance(2128);assert.deepEqual(f.views.at(-1),old);
  f.callbacks.get('pointermove')(event(100,100,13,'touch'));
  f.advance(2192);assert.notDeepEqual(f.views.at(-1),old);
  f.callbacks.get('pointercancel')(event(100,100,13,'touch'));
  assert.equal(f.captures.size,0);assert.equal(f.frames.size,1);
  for(let i=1;i<=Math.ceil(RETURN_DURATION/64);i++)f.advance(2192+i*64);
  assert.deepEqual(f.views.at(-1),identity);
});
test('release takes the short route home and a new drag interrupts the return',t=>{
  const f=lifecycle(t);
  const event=x=>({button:0,pointerId:12,clientX:x,clientY:0,pointerType:'mouse'});
  f.visible(true);f.advance(100);
  f.callbacks.get('pointerdown')(event(0));
  // 350 degrees around, so the nearest home position is only 10 degrees away.
  f.callbacks.get('pointermove')(event(350*Math.PI/180/.01));
  f.advance(164);
  const start=f.views.at(-1);
  const error=m=>Math.hypot(...m.map((v,i)=>v-identity[i]));
  f.callbacks.get('pointerup')(event(350*Math.PI/180/.01));
  f.advance(228);f.advance(292);f.advance(356);
  assert.ok(error(f.views.at(-1))<error(start));
  assert.ok(error(f.views.at(-1))>0);
  f.callbacks.get('pointerdown')(event(0));
  const interrupted=f.views.at(-1);
  f.advance(420);assert.deepEqual(f.views.at(-1),interrupted);
  f.callbacks.get('pointermove')(event(80));
  f.advance(484);assert.notDeepEqual(f.views.at(-1),interrupted);
  f.callbacks.get('pointerup')(event(80));
  for(let i=1;i<=Math.ceil(RETURN_DURATION/64);i++)f.advance(484+i*64);
  assert.deepEqual(f.views.at(-1),identity);
  assert.equal(f.frames.size,1);
});
test('offscreen and background suspension remain; reduced motion retains static mark',t=>{
  const f=lifecycle(t);
  f.visible(true);
  document.hidden=true;f.globalEvents.get('visibilitychange')();assert.equal(f.frames.size,0);
  document.hidden=false;f.globalEvents.get('visibilitychange')();assert.equal(f.frames.size,1);
  f.visible(false);assert.equal(f.frames.size,0);
  f.visible(true);assert.equal(f.frames.size,1);
  f.media.matches=true;f.globalEvents.get('media')();
  assert.equal(f.frames.size,0);assert.equal(f.stage.tabIndex,-1);assert.equal(f.classes.has('is-rendered'),false);
});
test('missing WebGL retains the static original mark',t=>{
  const f=lifecycle(t,{available:false});f.visible(true);
  assert.equal(f.contexts(),1);assert.equal(f.frames.size,0);assert.equal(f.stage.tabIndex,-1);assert.equal(f.classes.has('is-rendered'),false);
});
test('reduced motion never creates a WebGL context',t=>{
  const f=lifecycle(t,{reduced:true});f.visible(true);
  assert.equal(f.contexts(),0);assert.equal(f.frames.size,0);assert.equal(f.stage.tabIndex,-1);
});
test('WebGL loss restores static fallback and recovers on context restoration',t=>{
  const f=lifecycle(t);f.visible(true);
  f.canvasEvents.get('webglcontextlost')({preventDefault(){}});
  assert.equal(f.classes.has('is-rendered'),false);assert.equal(f.frames.size,0);
  f.canvasEvents.get('webglcontextrestored')();
  assert.equal(f.contexts(),2);assert.ok(f.classes.has('is-rendered'));assert.equal(f.frames.size,1);
});
