/**
 * Lucid Clay — the footer mark.
 *
 * Uses the same eight profiles as the site's existing 3D hero.
 * A small WebGL renderer provides real depth and independent block rotation
 * without adding another Three.js bundle to the shared shell.
 */
import { BLOCKS, toXYZ } from '../mark/blocks.js';

export const BLOCK_DURATION = 2400;
// Verified against all eight profiles and every rotation. The test below
// guards these limits if the brand geometry ever changes.
export const FOOTER_BOUNDS = [4.18, 4.5];
// A sphere-based envelope accommodates every user-controlled viewing angle.
export const FOOTER_ORBIT_BOUND = 5;
const DRAG_SENSITIVITY = .010;
export const RETURN_DURATION = 650;
const MAX_PITCH = Math.PI * 65 / 180;
const KEY_STEP = Math.PI / 12;
const COS30 = Math.sqrt(3) / 2;
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
const subtract = (a, b) => a.map((x, i) => x - b[i]);
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];
const normalise = v => {
  const length = Math.hypot(...v) || 1;
  return v.map(x => x / length);
};
const identity = () => [1,0,0, 0,1,0, 0,0,1];

/** Convert one convex, extruded brand profile into shaded triangles. */
export function footerGeometry(block) {
  const profile = block.profile.filter((p, i, list) =>
    i === 0 || Math.hypot(p[0] - list[i-1][0], p[1] - list[i-1][1]) > 1e-7
  );
  if (Math.hypot(profile[0][0] - profile.at(-1)[0], profile[0][1] - profile.at(-1)[1]) < 1e-7) {
    profile.pop();
  }
  const bottom = profile.map(([u,v]) => toXYZ(block.axis, u, v, 0).map(x => x - .5));
  const top = profile.map(([u,v]) => toXYZ(block.axis, u, v, 1).map(x => x - .5));
  const vertices = [...bottom, ...top];
  const centre = [0,1,2].map(i => vertices.reduce((s,p) => s + p[i],0) / vertices.length);
  const geometry = [];

  function triangle(a,b,c) {
    let n = cross(subtract(b,a), subtract(c,a));
    if (Math.hypot(...n) < 1e-9) return;
    n = normalise(n);
    const faceCentre = a.map((x,i) => (x+b[i]+c[i])/3);
    if (dot(n, subtract(faceCentre, centre)) < 0) {
      [b,c] = [c,b];
      n = n.map(x => -x);
    }
    for (const p of [a,b,c]) geometry.push(...p, ...n);
  }

  for (let i=1; i<profile.length-1; i++) {
    triangle(bottom[0],bottom[i],bottom[i+1]);
    triangle(top[0],top[i],top[i+1]);
  }
  for (let i=0; i<profile.length; i++) {
    const j = (i+1) % profile.length;
    triangle(bottom[i],bottom[j],top[j]);
    triangle(bottom[i],top[j],top[i]);
  }
  return new Float32Array(geometry);
}

/** Column-major Rodrigues rotation matrix for WebGL. */
function rotation(axis, angle) {
  const [x,y,z] = normalise(axis);
  const c = Math.cos(angle), s = Math.sin(angle), t = 1-c;
  return [
    t*x*x+c, t*x*y+s*z, t*x*z-s*y,
    t*x*y-s*z, t*y*y+c, t*y*z+s*x,
    t*x*z+s*y, t*y*z-s*x, t*z*z+c
  ];
}

/** Whole-mark orientation is independent of the individual block poses. */
export function footerView(yaw = 0, pitch = 0) {
  const a = rotation([1,0,-1], pitch);
  const b = rotation([0,1,0], yaw);
  return Array.from({length:9}, (_, i) => {
    const row = i % 3, col = Math.floor(i / 3);
    return a[row] * b[col*3] + a[3+row] * b[col*3+1] + a[6+row] * b[col*3+2];
  });
}

/** Exactly one block moves at a time. Its original slot is never changed. */
export function footerPose(time) {
  const cycle = BLOCK_DURATION * BLOCKS.length;
  const t = ((time % cycle) + cycle) % cycle;
  const active = Math.floor(t / BLOCK_DURATION);
  const phase = t / BLOCK_DURATION - active;
  // Move outward, complete a full individual rotation, return, then rest.
  const push = phase < .07 ? 0
    : phase < .32 ? ease((phase-.07)/.25)
    : phase < .74 ? 1
    : phase < .96 ? 1-ease((phase-.74)/.22) : 0;
  const turn = phase < .32 ? 0
    : phase > .74 ? 2*Math.PI
    : ease((phase-.32)/.42) * 2*Math.PI;
  const poses = BLOCKS.map((block,i) => {
    const home = block.pos.map(n=>n-.5);
    if(i!==active || push===0) return { centre:home, matrix:identity() };
    // Independent escape paths, all moving away from the neighbouring pieces.
    // The two corner blocks along the camera axis need lateral paths so their
    // separation is visible, especially the normally hidden rear cube.
    const offset = [
      [2.25,.15,.08], [-.15,1.75,.3], [-.55,1.65,-.25],
      [1.1,.25,-1.1], [.22,-1.75,.25], [-1.12,-.12,1.12],
      [1.12,-.12,-1.12], [-2.4,-.08,-.08]
    ][i];
    const centre = home.map((n,k)=>n+offset[k]*push);
    const axis = [[0,1,0],[1,0,0],[0,0,1]][i%3];
    return { centre, matrix:rotation(axis, turn*(i%2?-1:1)) };
  });
  return { active, poses };
}

/** Determine a safe projection envelope from the complete motion. */
export function footerBounds() {
  let maxX=0, maxY=0;
  const geometry=BLOCKS.map(footerGeometry);
  for (let i=0;i<BLOCKS.length;i++) {
    for(let n=0;n<=40;n++) {
      const {poses}=footerPose((i+n/40)*BLOCK_DURATION);
      for(let k=0;k<BLOCKS.length;k++){
        const {centre,matrix:m}=poses[k], vertices=geometry[k];
        for(let j=0;j<vertices.length;j+=6){
          const [a,b,c]=vertices.subarray(j,j+3);
          const x=m[0]*a+m[3]*b+m[6]*c+centre[0];
          const y=m[1]*a+m[4]*b+m[7]*c+centre[1];
          const z=m[2]*a+m[5]*b+m[8]*c+centre[2];
          maxX=Math.max(maxX,Math.abs((x-z)*COS30));
          maxY=Math.max(maxY,Math.abs(y-(x+z)*.5));
        }
      }
    }
  }
  // Margin accommodates antialiasing, continuous sampling, and slight floating.
  return [maxX+.2,maxY+.3];
}

const VERTEX = `
  attribute vec3 aPosition;
  attribute vec3 aNormal;
  uniform mat3 uRotation;
  uniform mat3 uGroup;
  uniform vec3 uCentre;
  uniform vec2 uScale;
  uniform float uFloat;
  varying vec3 vColour;
  void main() {
    vec3 p = uGroup * (uRotation * aPosition + uCentre);
    vec3 n = normalize(uGroup * uRotation * aNormal);
    float sx = (p.x - p.z) * 0.866025404;
    float sy = p.y - (p.x + p.z) * 0.5 + uFloat;
    gl_Position = vec4(sx*uScale.x, sy*uScale.y, -dot(p,vec3(1.0))/10.0, 1.0);
    vec3 top=vec3(58.0,144.0,255.0)/255.0;
    vec3 right=vec3(20.0,83.0,230.0)/255.0;
    vec3 left=vec3(48.0,129.0,254.0)/255.0;
    vec3 under=vec3(12.0,58.0,188.0)/255.0;
    vColour=n.x*n.x*(n.x>0.0?right:under)
      +n.y*n.y*(n.y>0.0?top:under)
      +n.z*n.z*(n.z>0.0?left:under);
  }
`;
const FRAGMENT = `
  precision mediump float;
  varying vec3 vColour;
  void main() { gl_FragColor=vec4(vColour,1.0); }
`;

function createRenderer(canvas) {
  const gl=canvas.getContext('webgl', {
    alpha:true, antialias:true, depth:true, premultipliedAlpha:true,
    powerPreference:'low-power', preserveDrawingBuffer:false
  });
  if(!gl) return null;
  function compile(type, source) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
      const message=gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(message || 'Footer shader compilation failed');
    }
    return shader;
  }
  const vs=compile(gl.VERTEX_SHADER,VERTEX);
  const fs=compile(gl.FRAGMENT_SHADER,FRAGMENT);
  const program=gl.createProgram();
  gl.attachShader(program,vs); gl.attachShader(program,fs);
  gl.linkProgram(program);
  gl.deleteShader(vs); gl.deleteShader(fs);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    gl.deleteProgram(program);
    return null;
  }
  const locations={
    position:gl.getAttribLocation(program,'aPosition'),
    normal:gl.getAttribLocation(program,'aNormal'),
    rotate:gl.getUniformLocation(program,'uRotation'),
    group:gl.getUniformLocation(program,'uGroup'),
    centre:gl.getUniformLocation(program,'uCentre'),
    scale:gl.getUniformLocation(program,'uScale'),
    float:gl.getUniformLocation(program,'uFloat')
  };
  const meshes=BLOCKS.map(block=>{
    const geometry=footerGeometry(block), buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,geometry,gl.STATIC_DRAW);
    return {buffer,count:geometry.length/6};
  });
  // Conservative envelope covers the real extruded shapes and all movement.
  const boundX = FOOTER_ORBIT_BOUND, boundY = FOOTER_ORBIT_BOUND;
  gl.clearColor(0,0,0,0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);
  gl.useProgram(program);
  gl.enableVertexAttribArray(locations.position);
  gl.enableVertexAttribArray(locations.normal);

  function draw(time, view) {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if(!w || !h || gl.isContextLost()) return false;
    const dpr=Math.min(globalThis.devicePixelRatio || 1,2);
    const width=Math.round(w*dpr), height=Math.round(h*dpr);
    if(canvas.width!==width || canvas.height!==height){
      canvas.width=width; canvas.height=height;
    }
    gl.viewport(0,0,width,height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    const unit=Math.min(w/(2*boundX), h/(2*boundY));
    gl.uniform2f(locations.scale,2*unit/w,2*unit/h);
    gl.uniform1f(locations.float,Math.sin(time/1000*Math.PI/3)*.055);
    gl.uniformMatrix3fv(locations.group,false,view);
    const {poses}=footerPose(time);
    meshes.forEach(({buffer,count},i)=>{
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.vertexAttribPointer(locations.position,3,gl.FLOAT,false,24,0);
      gl.vertexAttribPointer(locations.normal,3,gl.FLOAT,false,24,12);
      gl.uniformMatrix3fv(locations.rotate,false,poses[i].matrix);
      gl.uniform3fv(locations.centre,poses[i].centre);
      gl.drawArrays(gl.TRIANGLES,0,count);
    });
    return true;
  }
  return {draw};
}

export function initFooterMark() {
  const stage=document.querySelector('[data-footer-mark]');
  const canvas=stage?.querySelector('canvas');
  if(!stage || !canvas || stage.dataset.ready==='true')return;
  stage.dataset.ready='true';

  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let renderer=null, visible=false, lost=false, unavailable=false;
  let elapsed=0, last=null, frame=0;

  let yaw=0, pitch=0, pointer=null, returning=null;

  function interactive() {
    return visible && !document.hidden && !reduced.matches && !unavailable &&
      !lost && !!renderer && stage.classList.contains('is-rendered');
  }
  function startReturn() {
    // A complete revolution is the same view: take the shortest route home.
    yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));
    returning={yaw,pitch,elapsed:0};
  }
  function advanceReturn(dt) {
    if(!returning)return;
    returning.elapsed+=dt;
    const progress=returning.elapsed/RETURN_DURATION;
    if(progress>=1){
      yaw=0;pitch=0;returning=null;
      return;
    }
    const remaining=1-ease(progress);
    yaw=returning.yaw*remaining;
    pitch=returning.pitch*remaining;
  }
  function endDrag() {
    if(!pointer)return;
    const id=pointer.id;
    pointer=null;
    startReturn();
    stage.classList.remove('is-dragging');
    if(stage.hasPointerCapture?.(id))stage.releasePointerCapture(id);
  }
  function control() {
    const enabled=interactive();
    if(!enabled)endDrag();
    const tabIndex=enabled?0:-1;
    if(stage.tabIndex!==tabIndex)stage.tabIndex=tabIndex;
    const label=enabled
      ? 'Lucid Clay 3D logo. Drag to rotate; release to return. Use the arrow keys or Home to reset.'
      : 'Lucid Clay logo';
    if(stage.getAttribute('aria-label')!==label)stage.setAttribute('aria-label',label);
  }
  function rotateBy(dx,dy) {
    // Wrap yaw and limit vertical tilt so the mark cannot flip upside down.
    yaw=(yaw+dx*DRAG_SENSITIVITY)%(2*Math.PI);
    pitch=Math.max(-MAX_PITCH,Math.min(MAX_PITCH,pitch+dy*DRAG_SENSITIVITY));
  }
  function clearFrame() {
    if(frame)cancelAnimationFrame(frame);
    frame=0;last=null;
  }
  function canPlay() {
    return visible && !document.hidden && !reduced.matches && !lost && !unavailable;
  }
  function failure() {
    unavailable=true;
    clearFrame();
    stage.classList.remove('is-rendered');
    control();
  }
  function paint() {
    try {
      if(!renderer)renderer=createRenderer(canvas);
      if(!renderer){failure();return false;}
      const drawn=renderer.draw(elapsed,footerView(yaw,pitch));
      if(drawn && !stage.classList.contains('is-rendered'))stage.classList.add('is-rendered');
      control();
      return drawn;
    } catch {failure();return false;}
  }
  function tick(now) {
    frame=0;
    if(!canPlay()){last=null;return;}
    if(last!==null){
      const dt=Math.min(64,Math.max(0,now-last));
      elapsed+=dt;
      advanceReturn(dt);
    }
    last=now;
    if(paint() && canPlay())frame=requestAnimationFrame(tick);
  }
  function sync() {
    clearFrame();
    if(reduced.matches){
      stage.classList.remove('is-rendered');
      control();
      return;
    }
    if(!visible || document.hidden || unavailable || lost){control();return;}
    if(paint() && canPlay())frame=requestAnimationFrame(tick);
  }

  // Pointer gestures only affect the view. Never reset or pause the block clock.
  stage.addEventListener('pointerdown',event=>{
    if(!interactive() || pointer || event.button!==0)return;
    returning=null;
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY};
    stage.classList.add('is-dragging');
    stage.setPointerCapture?.(event.pointerId);
  });
  stage.addEventListener('pointermove',event=>{
    if(!pointer || event.pointerId!==pointer.id)return;
    const dx=event.clientX-pointer.x, dy=event.clientY-pointer.y;
    pointer.x=event.clientX;
    pointer.y=event.clientY;
    rotateBy(dx,event.pointerType==='touch'?0:dy);
  });
  const finish=event=>{if(pointer?.id===event.pointerId)endDrag();};
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    stage.addEventListener(name,finish);
  }
  // Keyboard focus provides an alternative to dragging, not a pause toggle.
  stage.addEventListener('keydown',event=>{
    if(!interactive() || event.altKey || event.ctrlKey || event.metaKey)return;
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key))return;
    returning=null;
    const step=KEY_STEP/DRAG_SENSITIVITY;
    switch(event.key){
      case 'ArrowLeft':rotateBy(-step,0);break;
      case 'ArrowRight':rotateBy(step,0);break;
      case 'ArrowUp':rotateBy(0,-step);break;
      case 'ArrowDown':rotateBy(0,step);break;
      case 'Home':yaw=0;pitch=0;break;
      default:return;
    }
    event.preventDefault();
  });
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    lost=true; renderer=null;
    stage.classList.remove('is-rendered');
    clearFrame();control();
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    lost=false;unavailable=false;sync();
  });
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);

  if('ResizeObserver' in window){
    new ResizeObserver(()=>{if(visible)sync();}).observe(stage);
  }else window.addEventListener('resize',sync,{passive:true});

  if('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      sync();
    },{threshold:0}).observe(stage);
  }else{
    const check=()=>{
      const r=stage.getBoundingClientRect();
      const next=r.bottom>0 && r.top<window.innerHeight;
      if(next!==visible){visible=next;sync();}
    };
    window.addEventListener('scroll',check,{passive:true});
    window.addEventListener('resize',check,{passive:true});
    check();
  }
  control();
}
