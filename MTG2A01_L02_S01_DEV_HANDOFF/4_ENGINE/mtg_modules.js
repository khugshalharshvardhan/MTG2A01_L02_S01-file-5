/* =====================================================================================
   [MTG2A01] MTG2A01_L02_S01 «टप्पू मेंढक की कूद» — lesson modules (additive)
   BRIDGE_TEACH · JUMP_PICK · SEQ_FILL · SPACE_PODS
   Registered into the engine's SlideModules; nothing existing is changed. Every module owns its
   audio (state.ownsAudio) and runs on a mount token, so leaving a slide cancels its timeline.
   CSS lives in mtg_styles.css (scoped under .mtg-*, .br-*, .jp-*, .sf-*, .sp-*).
   ===================================================================================== */
let _mtgTok = 0;
const MTG_STOP = "__mtg_stop__";
function mtgToken(){ mtgStopFoley(); return ++_mtgTok; }
function mtgAlive(tok){ if(tok !== _mtgTok) throw MTG_STOP; }
function mtgWait(ms, tok){ return new Promise((res, rej)=> setTimeout(()=> (tok === _mtgTok ? res() : rej(MTG_STOP)), ms)); }
function mtgSrc(id){ if(!id) return null; return (CARD.assets && CARD.assets.audio && CARD.assets.audio[id]) || ("assets/Audio/" + id + "." + AUDIO_EXT); }
function mtgText(id){ return (CARD.assets && CARD.assets.audio_text && CARD.assets.audio_text[id]) || ""; }
function mtgSay(id, tok){ return new Promise((res, rej)=> play(mtgSrc(id), ()=> (tok === _mtgTok ? res() : rej(MTG_STOP)))); }
function mtgRun(fn){ fn().catch(e => { if(e !== MTG_STOP) console.error("[mtg]", e); }); }
function mtgEl(tag, cls, html){ const e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
/* file4's right / wrong feedback recordings (sfx_fb_*), with the engine's synthesised tone as the
   fallback; the lesson music steps back while they sound, as file4's sfxFile does */
function mtgFx(name, fallback, vol){
  try{
    const a = new Audio((typeof _av === "function") ? _av("assets/Audio/" + name + "." + AUDIO_EXT) : "assets/Audio/" + name + "." + AUDIO_EXT);
    a.volume = (vol != null) ? vol : 0.55;
    if(window.__lessonBgm && window.__lessonBgm.track) window.__lessonBgm.track(a);
    a.play().catch(()=>{ if(fallback) fallback(); });
  }catch(e){ if(fallback) fallback(); }
}
const mtgRight = (reference=false)=> mtgFx(reference ? "sfx_ref_correct" : "sfx_fb_correct", ()=>{ if(typeof sfxCorrect === "function") sfxCorrect(); });
const mtgWrong = (reference=false)=> mtgFx(reference ? "sfx_ref_wrong" : "sfx_fb_incorrect", ()=>{ if(typeof sfxWrongSoft === "function") sfxWrongSoft(); });
const mtgFoley = new Set();
function mtgStopFoley(){ mtgFoley.forEach(a=>{a.pause();a.removeAttribute("src");});mtgFoley.clear(); }
function mtgSound(id,volume=.2,rate=1){
  if(document.hidden)return;
  const a=new Audio((typeof _av==="function"?_av: String)("assets/Audio/"+id+".m4a"));   // [R11-14] audio is AAC .m4a
  a.volume=Math.min(1,volume);mtgFoley.add(a);
  if(rate!==1){a.preservesPitch=false;a.playbackRate=rate;}
  if(window.__lessonBgm&&window.__lessonBgm.track)window.__lessonBgm.track(a);   // the music dips under every sound effect
  const clear=()=>mtgFoley.delete(a);a.onended=clear;a.onerror=clear;
  a.play().catch(clear);
}
function mtgImg(key){ return "assets/Images/" + key + ".webp"; }
function mtgOst(t){ const p = $("promptText"); if(p && t != null) p.textContent = t; }
function mtgPulse(el, cls, ms){ if(!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); if(ms) setTimeout(()=> el.classList.remove(cls), ms); }
const MTG_SVG = "http://www.w3.org/2000/svg";
/* dotted red jump arc with an arrowhead, from x1 to x2 at baseline y, into an <svg> */
function mtgArc(svg, x1, x2, y, lift, label, motion={}){
  const tok=_mtgTok, g=document.createElementNS(MTG_SVG,"g");
  g.setAttribute("class","mtg-arc show");
  const mx=(x1+x2)/2, cy=y-2*lift;
  const paths=["mtg-arc-halo","mtg-arc-path","mtg-arc-head"].map(cls=>{
    const p=document.createElementNS(MTG_SVG,"path");p.setAttribute("class",cls);g.appendChild(p);return p;
  });
  const point=t=>({x:x1+(x2-x1)*t,y:y-4*lift*t*(1-t)});
  // Reveal a subcurve of the same quadratic; the head follows its actual tangent.
  function draw(t){
    const tip=point(t),tx=x2-x1,ty=4*lift*(2*t-1),length=Math.hypot(tx,ty)||1;
    const ux=tx/length,uy=ty/length,head=Math.min(16,Math.abs(x2-x1)*t*.45),hw=head*.48;
    const u=Math.max(0,t-head/length),base=point(u);
    const d="M"+x1+","+y+" Q"+(x1+(mx-x1)*u)+","+(y+(cy-y)*u)+" "+base.x+","+base.y;
    paths[0].setAttribute("d",d);paths[1].setAttribute("d",d);
    paths[2].setAttribute("d","M"+tip.x+","+tip.y+" L"+(tip.x-ux*head-uy*hw)+","+(tip.y-uy*head+ux*hw)+" L"+(tip.x-ux*head+uy*hw)+","+(tip.y-uy*head-ux*hw)+" Z");
    g.dataset.progress=t.toFixed(3);
  }
  if(label){
    const t=document.createElementNS(MTG_SVG,"text");t.setAttribute("x",mx);t.setAttribute("y",y-lift-12);
    t.setAttribute("class","mtg-arc-lbl");t.textContent=label;g.appendChild(t);
  }
  svg.appendChild(g);
  if(!motion.duration||matchMedia("(prefers-reduced-motion: reduce)").matches){draw(1);return g;}
  const start=performance.now(),duration=motion.duration;
  g.dataset.animating="true";draw(0);
  function frame(now){
    if(tok!==_mtgTok||!g.isConnected)return;
    const elapsed=(now-start)/duration;
    const t=Math.max(0,Math.min(1,(elapsed-(motion.start||0))/((motion.end||1)-(motion.start||0))));
    draw(t);
    if(elapsed<1)requestAnimationFrame(frame);else{draw(1);g.dataset.animating="false";}
  }
  requestAnimationFrame(frame);return g;
}
function mtgMoveArc(g,x1,x2,y,lift){
  const svg=g.parentNode,replacement=mtgArc(svg,x1,x2,y,lift,g.querySelector("text")?.textContent);
  ["mtg-arc-halo","mtg-arc-path","mtg-arc-head"].forEach(cls=>g.querySelector("."+cls).setAttribute("d",replacement.querySelector("."+cls).getAttribute("d")));
  const t=g.querySelector("text"),rt=replacement.querySelector("text");if(t&&rt){t.setAttribute("x",rt.getAttribute("x"));t.setAttribute("y",rt.getAttribute("y"));}
  replacement.remove();
}
/* टप्पू's mid-air frame (legs stretched wide, from 1_SPEC/make_leap_pose.py): same head and body scale as the
   sitting sprite, centred on it, extending below it. Loaded once; a hop before it loads simply skips it. */
const MTG_LEAP_CANVAS = 1760 / 1024;   // leap canvas width ÷ sitting canvas width (printed by make_leap_pose.py)
const _mtgLeap = new Image(); _mtgLeap.src = "assets/Images/lesson_frog_leap.webp";
function mtgLeapTwin(el){
  if(!/lesson_frog\.webp/.test(el.currentSrc || el.src) || !_mtgLeap.naturalWidth || !el.naturalWidth) return null;
  const w = el.offsetWidth * MTG_LEAP_CANVAS, h = w * _mtgLeap.naturalHeight / _mtgLeap.naturalWidth;
  const t = mtgEl("img", "mtg-leap " + (el.matches(".br-frog") ? "br-frog" : "jp-frog")); t.src = _mtgLeap.src; t.alt = ""; t.setAttribute("aria-hidden", "true");
  t.style.cssText = "left:" + el.style.left + ";top:" + el.offsetTop + "px;width:" + w + "px;height:" + h + "px;opacity:0;object-fit:fill;animation:none";
  el.parentNode.appendChild(t); return t;
}
/* Feet-anchored hop: frog anticipation, flight and soft landing share one clock. */
function mtgHop(el, x1, x2, lift, ms, cues={}){
  const frog=el.matches(".br-frog,.jp-frog");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tok=_mtgTok;
  const facing=el.dataset.faceFlip==='true'?-1:1,restTransform='translate(-50%,0) scaleX('+facing+')';
  const voice=()=>{
    mtgSound(frog?"sfx_frog_hop":"sfx_animal_hop",.7);
    if(frog)mtgSound("sfx_frog_croak",.45);
  };
  lift=Math.max(0,Math.min(lift,el.offsetTop-(el.matches(".jp-frog")?10:frog?22:12)));
  if(reduced){
    voice();if(el.matches(".br-frog"))mtgSound("sfx_water_splash",.85);
    el.style.left=x2+"px";el.style.transform=restTransform;
    return Promise.resolve();
  }
  return new Promise(resolve=>{
    const start=performance.now(),direction=Math.sign(x2-x1)||1;
    let shadow=null,tookOff=false,landed=false;
    const leap=frog?mtgLeapTwin(el):null;
    if(frog){
      shadow=mtgEl("span","mtg-hop-shadow");shadow.setAttribute("aria-hidden","true");
      shadow.style.cssText="left:"+x1+"px;top:"+(el.offsetTop+el.offsetHeight-4)+"px;width:"+(el.offsetWidth*.66)+"px";
      el.parentNode.appendChild(shadow);
    }
    el.classList.add("hopping");
    function finish(){
      if(shadow)shadow.remove();
      if(leap){leap.remove();el.style.opacity="";}
      el.style.transform=restTransform;
      el.classList.remove("hopping");delete el.dataset.hopPhase;
      resolve();
    }
    function frame(now){
      if(tok!==_mtgTok||!el.isConnected){finish();return;}
      const t=Math.min(1,(now-start)/ms);
      let x=x1,y=0,sx=1,sy=1,tilt=0,height=0;
      if(frog){
        if(t<.12){
          const p=Math.sin((t/.12)*Math.PI/2);
          sx=1+.08*p;sy=1-.1*p;el.dataset.hopPhase="prepare";
        }else if(t<.84){
          const u=(t-.12)/.72,stretch=Math.sin(Math.PI*u),push=Math.exp(-18*u);
          x=x1+(x2-x1)*u;height=4*u*(1-u);y=-lift*height;
          sx=1+.08*push-.04*stretch;sy=1-.1*push+.07*stretch;
          // nose up while rising, down while falling, and level at both ends (it used to snap to ±12° there)
          tilt=-direction*(leap?10:5)*Math.sin(2*Math.PI*u);el.dataset.hopPhase="air";
          if(!tookOff){tookOff=true;voice();if(cues.onTakeoff)cues.onTakeoff();}
        }else{
          x=x2;const p=Math.sin(Math.PI*(t-.84)/.16);
          sx=1+.10*p;sy=1-.12*p;el.dataset.hopPhase="land";
          if(!landed){landed=true;if(el.matches(".br-frog"))mtgSound("sfx_water_splash",.85);if(cues.onLand)cues.onLand();}
        }
      }else{
        if(!tookOff){tookOff=true;voice();}
        const ease=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
        x=x1+(x2-x1)*ease;y=-Math.sin(Math.PI*t)*lift;
      }
      el.style.left=x+"px";
      el.style.transform="translate(-50%,"+y+"px) rotate("+tilt+"deg) scale("+(sx*facing)+","+sy+")";
      if(leap){
        // legs out only once he is high enough that they clear the pad: a short cross-fade, not a swap at take-off
        // and landing (which flashed the long legs into the water and popped back on landing)
        const out=Math.max(0,Math.min(1,(height-.22)/.16));
        leap.style.opacity=String(out);el.style.opacity=String(1-out);
        leap.style.left=x+"px";leap.style.transformOrigin="50% "+el.offsetHeight+"px";   // the same pivot as the sitting frog: his feet
        leap.style.transform="translate(-50%,"+y+"px) rotate("+tilt+"deg) scale("+facing+",1)";
      }
      if(shadow){
        shadow.style.left=x+"px";shadow.style.opacity=String(.22-.13*height);
        shadow.style.transform="translateX(-50%) scale("+(1-.35*height)+")";
      }
      if(t<1)requestAnimationFrame(frame);else{el.style.left=x2+"px";finish();}
    }
    frame(start);
  });
}
/* Page 7 grasshopper: lift, wing-powered glide, then a soft touchdown. */
/* The rabbit's hop: a crouch to wind up, a stretched lean through the air, a squash on landing and a small
   settle, on one clock with a ground shadow, so the move reads as one smooth bound rather than a slide-and-pop. */
function mtgBunnyHop(el,x1,x2,ms=820){
  const tok=_mtgTok;
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){el.style.left=x2+"px";el.style.transform="translate(-50%,0)";return Promise.resolve();}
  const dir=Math.sign(x2-x1)||1,lift=Math.max(20,Math.min(58,el.offsetTop-6)),start=performance.now();
  el.style.transformOrigin="50% 100%";
  const shadow=mtgEl("span","mtg-hop-shadow");shadow.setAttribute("aria-hidden","true");
  shadow.style.cssText="left:"+x1+"px;top:"+(el.offsetTop+el.offsetHeight-4)+"px;width:"+(el.offsetWidth*.55)+"px";
  el.parentNode.appendChild(shadow);
  let off=false,down=false;
  return new Promise(resolve=>{
    function frame(now){
      if(tok!==_mtgTok||!el.isConnected){shadow.remove();resolve();return;}
      const t=Math.min(1,(now-start)/ms);
      let x=x1,y=0,sx=1,sy=1,tilt=0,h=0;
      if(t<.16){const p=Math.sin(t/.16*Math.PI/2);sx=1+.07*p;sy=1-.12*p;}
      else if(t<.8){
        const u=(t-.16)/.64,e=u*u*(3-2*u);if(!off){off=true;mtgSound("sfx_animal_hop",.65);}
        x=x1+(x2-x1)*e;h=4*u*(1-u);y=-lift*h;
        sy=1+.09*Math.sin(Math.PI*u);sx=1-.05*Math.sin(Math.PI*u);tilt=dir*(-6+12*u);
      }else{
        x=x2;const p=(t-.8)/.2;if(!down){down=true;mtgSound("sfx_animal_hop",.35);}
        const s=Math.sin(Math.PI*p)*(1-p*.4);sx=1+.08*s;sy=1-.1*s;y=-3*Math.max(0,Math.sin(Math.PI*2*p))*(p>.5?1:0);
      }
      el.style.left=x+"px";el.style.transform="translate(-50%,"+y+"px) rotate("+tilt+"deg) scale("+sx+","+sy+")";
      shadow.style.left=x+"px";shadow.style.opacity=String(.22-.14*h);shadow.style.transform="translateX(-50%) scale("+(1-.4*h)+")";
      if(t<1)requestAnimationFrame(frame);
      else{el.style.left=x2+"px";el.style.transform="translate(-50%,0)";shadow.remove();resolve();}
    }
    requestAnimationFrame(frame);
  });
}
/* How far an animal can grow (scaled from its feet) and stay inside the clipping frame, with room left above it
   for the hearts: the frame is the nearest ancestor that hides overflow (.slide-stage). */
function mtgZoomRoom(el, want, headroom=70){
  let box = el.parentElement;
  while(box && box !== document.body && getComputedStyle(box).overflow === "visible") box = box.parentElement;
  if(!box || box === document.body) return want;
  const r = el.getBoundingClientRect(), top = box.getBoundingClientRect().top;
  const sc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
  return Math.max(1, Math.min(want, (r.bottom - top - headroom * sc) / r.height));
}
/* G5's rabbit eats the carrot it has been holding (the user's lesson_rabbit_carrot_hold). make_rabbit_eat.py split
   that picture into the same rabbit without the carrot and the carrot alone; all points below are in the sprite's
   own pixels (342×652). eat(): the rabbit steps up to the viewer (×1.9), the carrot tips up in its paws and it
   nibbles the top — leaves first, then five round bites — each a crunch with crumbs, then three chews with the mouth working, cheeks puffing and the head
   bobbing — the leafy top drops, a gulp, hearts, a happy hop. The page moves on only after that. */
const MTG_EAT = {W:342, H:652, piece:{x:178, y:301, w:164, h:206}, tip:{x:181, y:506}, base:{x:270, y:382},
  mouth:{x:223, y:323}, cheeks:[{x:142, y:318}, {x:279, y:288}], fur:"#f9e1cc", line:"#9c6a4e"};
function mtgRabbitEat(stage, animal){
  const tok=_mtgTok,E=MTG_EAT,reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bare=new Image();bare.src=mtgImg("lesson_rabbit_nocarrot");          // ready before it is needed: no flicker at the swap
  const box=mtgEl("div","sf-eat");box.setAttribute("aria-hidden","true");stage.appendChild(box);
  const pct=(v,of)=>(v/of*100)+"%";
  // the carrot as an SVG in sprite pixels, so bites (black circles) and the leaf cut can be masked out of it
  const CA=E.piece, mid="ce"+tok, ux0=(E.base.x-E.tip.x), uy0=(E.base.y-E.tip.y), L0=Math.hypot(ux0,uy0);
  const half=(b,sg)=>{const u=[ux0/L0,uy0/L0],p=[-u[1],u[0]],o=[E.tip.x+u[0]*b,E.tip.y+u[1]*b];   // half-plane beyond (sg 1) / below (sg -1) b px up the axis
    return [[o[0]+p[0]*300,o[1]+p[1]*300],[o[0]+p[0]*300+u[0]*400*sg,o[1]+p[1]*300+u[1]*400*sg],[o[0]-p[0]*300+u[0]*400*sg,o[1]-p[1]*300+u[1]*400*sg],[o[0]-p[0]*300,o[1]-p[1]*300]].map(q=>q.join(",")).join(" ");};
  const BITES=[[250,378,17],[270,386,17],[291,397,17],[258,400,16],[280,409,16]];   // the wide top, by the chin
  const pic=`<image href="${mtgImg("prop_carrot_piece")}" x="${CA.x}" y="${CA.y}" width="${CA.w}" height="${CA.h}"/>`;
  const carrot=document.createElementNS(MTG_SVG,"svg");carrot.setAttribute("class","sf-eat-carrot");carrot.setAttribute("viewBox",`${CA.x} ${CA.y} ${CA.w} ${CA.h}`);
  carrot.innerHTML=`<defs><mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="${E.W}" height="${E.H}"><rect width="${E.W}" height="${E.H}" fill="white"/>
      <polygon class="ce-leafcut" points="${half(L0+4,1)}" fill="black" opacity="0"/>${BITES.map(([x,y,r])=>`<circle class="ce-bite" cx="${x}" cy="${y}" r="${r}" fill="black" opacity="0"/>`).join("")}</mask>
    <clipPath id="${mid}l"><polygon points="${half(L0+4,1)}"/></clipPath></defs>
    <g mask="url(#${mid})">${pic}</g><g class="ce-leaves" clip-path="url(#${mid}l)" opacity="0">${pic}</g>`;
  carrot.style.cssText="left:"+pct(CA.x,E.W)+";top:"+pct(CA.y,E.H)+";width:"+pct(CA.w,E.W)+";height:"+pct(CA.h,E.H);
  const leafCut=carrot.querySelector(".ce-leafcut"),biteEls=[...carrot.querySelectorAll(".ce-bite")],fallingLeaves=carrot.querySelector(".ce-leaves");
  // the face overlay, in sprite pixels: puffing cheeks and a closed, chewing mouth over the open smile
  const face=document.createElementNS(MTG_SVG,"svg");face.setAttribute("class","sf-eat-face");face.setAttribute("viewBox","0 0 "+E.W+" "+E.H);
  face.innerHTML=E.cheeks.map((c,i)=>`<g class="sf-cheek" style="transform-origin:${c.x}px ${c.y}px"><ellipse cx="${c.x}" cy="${c.y}" rx="${i?22:28}" ry="${i?18:21}" fill="${E.fur}"/><ellipse cx="${c.x}" cy="${c.y+2}" rx="${i?15:20}" ry="${i?10:12}" fill="#f7a9a8" opacity=".55"/></g>`).join("")
    +`<g class="sf-muzzle"><ellipse cx="${E.mouth.x}" cy="${E.mouth.y}" rx="27" ry="21" fill="${E.fur}"/>`
    +`<path class="sf-chew" d="M${E.mouth.x-15},${E.mouth.y-4} q8,9 15,0 q7,9 15,0" fill="none" stroke="${E.line}" stroke-width="4" stroke-linecap="round"/></g>`;
  box.appendChild(carrot);box.appendChild(face);
  const cheeks=[...face.querySelectorAll(".sf-cheek")],muzzle=face.querySelector(".sf-muzzle"),chewLine=face.querySelector(".sf-chew");
  (function follow(){                                                       // same box and transform as the rabbit, every frame
    if(tok!==_mtgTok||!box.isConnected)return;
    const cs=getComputedStyle(animal);
    box.style.left=animal.style.left;box.style.top=animal.offsetTop+"px";box.style.width=animal.offsetWidth+"px";box.style.height=animal.offsetHeight+"px";
    box.style.transform=cs.transform==="none"?"":cs.transform;box.style.transformOrigin=cs.transformOrigin;
    requestAnimationFrame(follow);
  })();
  // carrot geometry: its axis from the tip (down by the paws) to the leaf base (up by the chin)
  const ax=E.base.x-E.tip.x,ay=E.base.y-E.tip.y,len=Math.hypot(ax,ay),ux=ax/len,uy=ay/len;
  const k=()=>animal.offsetWidth/E.W;                                       // sprite px → box px
  // like the squirrel's acorn, the carrot never leaves the paws: it tips up toward the mouth (about the grip) and
  // is eaten from the top — the leaves, then five round bites — so the repainted belly behind it never shows
  const GRIP={x:236,y:442};
  carrot.style.transformOrigin=pct(GRIP.x-E.piece.x,E.piece.w)+" "+pct(GRIP.y-E.piece.y,E.piece.h);
  const TIP="rotate(-22deg)",lean=()=>`translate(${-8*k()}px,${-20*k()}px) rotate(-26deg)`;
  let zoom=1;
  const pose=(z,y=0,sx=1,sy=1)=>`translate(-50%,${y}px) scale(${z*sx},${z*sy})`;
  function chew(times){
    if(reduced())return mtgWait(300*times,tok);
    const ms=260*times,c=[];for(let i=0;i<=times*2;i++)c.push(i%2?{transform:pose(zoom,1.5,1.02,.975)}:{transform:pose(zoom)});
    animal.animate(c,{duration:ms,easing:"ease-in-out"});
    chewLine.animate([{transform:"translateY(0)"},{transform:"translateY(5px)"},{transform:"translateY(0)"}],{duration:260,iterations:times});
    cheeks.forEach((ch,i)=>ch.animate([{transform:"scale(1)"},{transform:"scale(1.16)"},{transform:"scale(1)"}],{duration:260,iterations:times,delay:i*60}));
    return mtgWait(ms,tok);
  }
  function crumbs(){
    for(let i=0;i<5;i++){
      const c=mtgEl("i","sf-crumb");c.style.left=pct(E.mouth.x+10,E.W);c.style.top=pct(E.mouth.y+12,E.H);box.appendChild(c);
      const dx=(Math.random()*2-1)*18,dy=20+Math.random()*30;
      c.animate([{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${dx*8}deg)`,opacity:0}],{duration:600+Math.random()*250,easing:"cubic-bezier(.2,.6,.4,1)"}).onfinish=()=>c.remove();
    }
  }
  async function bite(b){                                                   // lean in, crunch, chew three times
    carrot.style.transition="transform .15s ease-out";carrot.style.transform=lean();await mtgWait(160,tok);
    b.setAttribute("opacity","1");muzzle.style.opacity="1";mtgSound("sfx_eating",.7);crumbs();
    carrot.style.transition="transform .3s ease-out";carrot.style.transform=TIP;
    await chew(3);muzzle.style.opacity="0";await mtgWait(110,tok);
  }
  async function eat(){
    if(tok!==_mtgTok)return;
    // step up to the viewer, so the eating is big enough to see
    zoom=reduced()?1:mtgZoomRoom(animal,1.9);animal.style.transformOrigin="50% 100%";
    animal.style.transition="transform .6s cubic-bezier(.3,1.25,.5,1)";animal.style.transform=pose(zoom);
    await mtgWait(650,tok);animal.style.transition="";
    // the carrot becomes its own piece, exactly where it was painted, and tips up toward the mouth
    await bare.decode().catch(()=>{});
    carrot.style.transition="none";carrot.style.transform="none";carrot.style.display="block";animal.src=bare.src;box.classList.add("on");
    void carrot.offsetWidth;carrot.style.transition="transform .5s cubic-bezier(.3,1.2,.5,1)";carrot.style.transform=TIP;
    await mtgWait(550,tok);
    // the leafy top is nipped off and drops away
    leafCut.setAttribute("opacity","1");fallingLeaves.setAttribute("opacity","1");
    if(!reduced())fallingLeaves.animate([{transform:"translate(0,0) rotate(0)",opacity:1},{transform:"translate(30px,170px) rotate(50deg)",opacity:0}],{duration:800,easing:"cubic-bezier(.5,0,.8,.5)",fill:"forwards"});
    else fallingLeaves.remove();
    muzzle.style.opacity="1";mtgSound("sfx_eating",.6);await chew(2);muzzle.style.opacity="0";await mtgWait(110,tok);
    // then round bites from the carrot's wide top, like the squirrel's acorn: most of the carrot stays in the paws
    for(const b of biteEls) await bite(b);
    // the nibbled carrot settles back in the paws; a gulp; hearts; a happy hop
    carrot.style.transition="transform .45s ease-in-out";carrot.style.transform="none";
    if(!reduced())animal.animate([{transform:pose(zoom)},{transform:pose(zoom,2,.98,1.03)},{transform:pose(zoom)}],{duration:320});
    await mtgWait(420,tok);
    for(let i=0;i<3;i++){
      const h=mtgEl("span","sf-heart","♥");h.style.left=(parseFloat(animal.style.left)+(i-1)*30)+"px";h.style.top=(animal.offsetTop-animal.offsetHeight*(zoom-1)+32)+"px";
      h.style.animationDelay=(i*140)+"ms";animal.parentNode.appendChild(h);setTimeout(()=>h.remove(),1700);
    }
    if(!reduced())await animal.animate([{transform:pose(zoom)},{transform:pose(zoom,4,1.04,.94),offset:.18},{transform:pose(zoom,-34,.96,1.05),offset:.55},{transform:pose(zoom,2,1.05,.95),offset:.85},{transform:pose(zoom)}],{duration:700,easing:"ease-out"}).finished.catch(()=>{});
    await mtgWait(500,tok);
  }
  return {eat};
}
/* Pages 8–10 (user's reference, 2026-12-02): the food waits on the LAST number box from the start (a carrot for the
   rabbit, an acorn for the squirrel, a leaf for the earthworm); after the last answer the animal goes to it and eats it. */
// Attachment points and scalloped cutouts use the coordinates of the food illustration.
// The last two numbers of a bite locate the edge that actually meets the lips.
const MTG_FOOD = {
  carrot: {img:"prop_food_carrot", w:627, h:858, dw:40, restAt:.70, angle:9, biteAngle:-12, crumb:"#ff8a1f",
    pickup:[[344,410],[170,435]], grip:[[235,655],[126,690]],
    bites:[[454,168,291,234,282],[235,359,120,141,364],[226,490,140,100,485],[195,600,145,70,600]]},
  acorn: {img:"prop_food_acorn", w:81, h:110, dw:34, restAt:.96, angle:11, biteAngle:65, crumb:"#d99a4e",
    pickup:[[62,41],[24,49]], grip:[[64,51],[38,60]],
    bites:[[13,65,18,4,54],[28,81,19,24,81],[43,84,20,40,66],[56,76,20,44,64]]},
};
/* [R10-S] where the food rests on pages 8–9, measured on the user's reference screens
   (1_SPEC/art_user_src/page8_reference.png, page9_reference.png), in reference px:
   box = the last box's left/right edge, bbox = the food's drawn left/right edge, below = its bottom below the
   strip's top edge, angle = its tilt (the carrot lies on its side, leaves up-right), art = the drawn bbox of the
   artwork once turned by that angle about its top-left corner (art px). Scaled by the last box's width. */
const MTG_FOOD_REST = {
  /* [R10-T] user: smaller, and at the last box's RIGHT edge so the landed animal never covers it —
     the carrot 177 → 128 px wide (ref), the acorn 134 → 100, both ending just past the box's right edge */
  carrot: {box:[1266,1435], bbox:[1319,1447], below:7, angle:29, art:[-407.4,192.3,476.4,765.7]},
  acorn:  {box:[1217,1393], bbox:[1299,1399], below:11, angle:0, art:[1,1,79,108]},
};
// minLeft: the food's drawn left edge never comes left of this (the landed animal's right side)
function mtgRestFood(el, kind, box, strip, minLeft = -Infinity){
  const f = MTG_FOOD[kind], R = MTG_FOOD_REST[kind]; if(!R) return;
  const s = box.offsetWidth / (R.box[1] - R.box[0]);
  const q = (R.bbox[1] - R.bbox[0]) * s / (R.art[2] - R.art[0]);          // stage px per art px
  const left = Math.max(box.offsetLeft + (R.bbox[0] - R.box[0]) * s, minLeft);
  const x = left - R.art[0] * q;
  const y = strip.offsetTop + R.below * s - R.art[3] * q;
  const scale = q / (f.dw / f.w);
  el.style.left = x + "px"; el.style.top = y + "px"; el.style.transform = `rotate(${R.angle}deg) scale(${scale})`;
  el.dataset.restAngle = R.angle; el.dataset.restScale = scale;            // mtgEatFood picks it up from this pose
}
// Food and paw anchors as fractions of the original artwork.
const MTG_MOUTH = {
  lesson_rabbit_nocarrot: {x:.652, y:.495},
  lesson_rabbit_cute: {x:.66, y:.572},
  lesson_rabbit_user: {x:376 / 529, y:498 / 1024, paw:[.61,.70]},
  lesson_squirrel_cute: {x:786 / 1024, y:341 / 714, paw:[.71,.73]},
};

// Trace the smile on each source sprite so the animated mouth blends into its muzzle.
const MTG_EATING_FACE = {
  lesson_rabbit_user: {
    size:[529,1024], pose:"translate(348 479) rotate(-12) scale(40 44)", skin:["#f9e6d6","#fce9da"],
    patch:"M299 479Q306 468 320 478Q347 492 369 462Q378 469 394 463L399 479Q385 501 379 523Q369 541 348 533Q328 527 299 479Z",
    lip:"#9c5d48", cavity:"#682619", teeth:true,
  },
  lesson_squirrel_cute: {
    size:[1024,714], pose:"translate(775 316) rotate(-3) scale(36 37)", skin:["#fbd6ab","#fcd4a6"],
    patch:"M735 310Q741 299 750 307Q775 323 795 302Q808 308 819 299L818 324Q806 365 782 365Q758 362 735 310Z",
    lip:"#995532", cavity:"#702c1c", teeth:true,
  },
  lesson_earthworm_green: {
    size:[1024,630], pose:"translate(896 319) rotate(-8) scale(42 41)", skin:["#96e97a","#8cf06f"],
    patch:"M850 315Q857 310 865 316Q896 337 931 311L945 303Q949 316 936 335Q925 373 902 374Q872 376 850 329Z",
    lip:"#4f9227", cavity:"#693020", teeth:false,
  },
};

function mtgEatingFace(animal, key, tok){
  const art = MTG_EATING_FACE[key];
  if(!art || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  const face = document.createElementNS(MTG_SVG, "svg"), id = "eat" + tok;
  face.setAttribute("class", "sf-eating-face");
  face.setAttribute("viewBox", "0 0 " + art.size.join(" "));
  face.setAttribute("preserveAspectRatio", "xMidYMax meet");
  face.setAttribute("aria-hidden", "true");
  face.innerHTML = `<defs>
      <linearGradient id="${id}-fur" x2="0" y2="1">
        <stop stop-color="${art.skin[0]}"/><stop offset="1" stop-color="${art.skin[1]}"/>
      </linearGradient>
      <filter id="${id}-blend" x="-.15" y="-.25" width="1.3" height="1.5">
        <feGaussianBlur stdDeviation="3"/>
      </filter>
    </defs>
    <g class="sf-eating-head">
      <path d="${art.patch}" fill="url(#${id}-fur)" filter="url(#${id}-blend)"/>
      <g transform="${art.pose}">
      <path d="M-1 0Q0 .21 1 0Q0 .35 -1 0Z" fill="${art.lip}"/>
      <g class="sf-jaw">
        <path d="M-1 0Q0 .21 1 0C.74 .51 .54 1.03 0 1.03C-.57 1.03 -.82 .47 -1 0Z" fill="${art.lip}"/>
        <path d="M-.92 .035Q0 .24 .92 .035C.66 .51 .46 .94 0 .94C-.48 .94 -.74 .46 -.92 .035Z" fill="${art.cavity}"/>
        <path d="M-.51 .68C-.37 .49 -.07 .53 .02 .58C.18 .52 .42 .61 .48 .71Q.26 .91 0 .91Q-.29 .91 -.51 .68Z" fill="#d87168"/>
        ${art.teeth ? '<path d="M-.26 .119Q0 .144 .28 .116L.25 .37Q.15 .43 .03 .38L0 .31L-.02 .38Q-.15 .42 -.24 .35Z" fill="#fff4df"/>' : ""}
      </g>
      </g>
    </g>`;
  const jaw = face.querySelector(".sf-jaw");
  const head = face.querySelector(".sf-eating-head");
  animal.parentNode.appendChild(face);
  // Copy the sprite's layout and any in-flight body pose (such as the worm's lunge).
  function follow(){
    if(tok !== _mtgTok || !face.isConnected) return;
    const style = getComputedStyle(animal);
    face.style.cssText = `left:${style.left};top:${style.top};width:${style.width};height:${style.height};
      transform:${style.transform};transform-origin:${style.transformOrigin}`;
    requestAnimationFrame(follow);
  }
  follow();
  let motion;
  function animate(poses, duration){
    motion?.cancel();
    motion = jaw.animate(poses.map(([offset, opening]) => ({
      offset, transform:`scaleY(${opening})`, easing:"ease-in-out",
    })), {duration, fill:"forwards"});
  }
  return {
    offset(x, y){ head.setAttribute("transform", `translate(${x} ${y})`); },
    open(duration){
      face.classList.add("on");
      animate([[0, .05], [.30, .08], [.80, .89], [1, .82]], duration);
    },
    chew(duration){
      // Quick bite closure, then smaller chews with a pause at the closed position.
      animate([[0, .82], [.10, .03], [.23, .03], [.39, .42], [.49, .05],
        [.58, .05], [.71, .29], [.82, .04], [.90, .13], [1, .03]], duration);
    },
    remove(){ face.remove(); motion?.cancel(); },
  };
}
function mtgFood(stage, kind, x, baseY){
  const f = MTG_FOOD[kind], id = "fd" + _mtgTok, dh = f.dw * f.h / f.w;
  const el = mtgEl("div", "sf-food sf-food-" + kind); el.setAttribute("aria-hidden", "true"); el.dataset.kind = kind;
  el.style.cssText = `left:${x - f.dw / 2}px;top:${baseY - dh}px;width:${f.dw}px;height:${dh}px`;
  el.innerHTML = `<svg viewBox="0 0 ${f.w} ${f.h}"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${f.w + 40}" height="${f.h + 40}">
      <rect x="-20" y="-20" width="${f.w + 40}" height="${f.h + 40}" fill="white"/>${f.bites.map(([bx, by, r]) => `<circle class="fd-bite" cx="${bx}" cy="${by}" r="${r}" fill="black" opacity="0"/>`).join("")}</mask></defs>
    <g mask="url(#${id})"><image href="${mtgImg(f.img)}" width="${f.w}" height="${f.h}"/></g></svg>`;
  stage.appendChild(el); return el;
}

// The original paws are cut out in sprite coordinates. Short, rounded forelegs connect
// them to the shoulders when the animals reach or bring their food up to their mouths.
// A painted torso fills only the areas revealed when the limbs leave their resting positions.
const MTG_REWARD_ARMS = {
  lesson_rabbit_user: {
    step:9, lean:13, dip:[-45,48],
    head:"M0 0H529V547L386 574Q353 587 299 596Q243 613 195 605Q141 603 96 579L0 565Z",
    torso:"M200 590Q330 551 390 618Q413 654 404 715Q410 780 383 804H180Q171 772 180 722Q166 660 200 590Z",
    fur:["#e8c5a6","#fae4cf","#eac8a9"],
    far:{shoulder:[383,631], paw:[414,682], width:51, light:"#f7dfca", shade:"#c89e7d",
      path:"M375 641Q396 628 421 627C450 627 463 650 462 681C461 708 446 732 421 737Q397 739 384 716Q367 684 375 641Z"},
    near:{shoulder:[205,651], paw:[318,681], width:75, light:"#fce7d3", shade:"#bc906a", shadow:"#eed0b6",
      path:"M173 641Q200 607 226 616Q245 626 259 651C286 638 305 632 326 645C351 659 348 691 339 711Q327 733 286 730C261 750 227 755 193 744C163 734 147 714 148 685Q149 659 173 641Z"},
  },
  lesson_squirrel_cute: {
    step:19, lean:16, dip:[-83,60],
    head:"M492 0H1024V373L838 407Q775 429 706 425Q636 426 586 404Q542 383 521 359Q509 333 512 305Q516 274 530 240L539 191Q514 185 505 165L493 129Z",
    torso:"M543 414Q710 395 775 415C812 449 811 489 794 541Q785 591 755 611H580Q587 563 550 524Q529 493 543 414Z",
    fur:["#ad582b","#d28a50","#bc632d"],
    chest:"M699 415Q741 403 778 424Q789 464 789 500Q788 536 772 576Q765 596 755 611H633Q625 570 606 548Q653 531 675 484Z",
    far:{shoulder:[772,455], paw:[775,526], width:56, light:"#df803e", shade:"#a85424",
      path:"M778 413Q813 429 827 465C844 498 833 525 802 542Q771 560 750 544Q725 527 744 492Q751 467 769 461Z"},
    near:{shoulder:[581,468], paw:[712,523], width:69, light:"#dc7a35", shade:"#9b451a", shadow:"#b95922",
      path:"M552 445Q568 410 595 415Q620 426 642 454C676 458 714 474 733 497C750 518 735 551 709 555Q685 557 670 540Q626 548 588 531C560 517 551 496 548 472Z"},
  },
};

function mtgRewardArms(animal, key, tok){
  const art = MTG_REWARD_ARMS[key];
  if(!art) return null;
  const [w, h] = MTG_EATING_FACE[key].size, id = "paw" + tok;
  const parent = animal.parentNode, ax = animal.offsetLeft, ay = animal.offsetTop;
  const scale = Math.min(animal.offsetWidth / w, animal.offsetHeight / h);
  const left = ax - w * scale / 2, top = ay + animal.offsetHeight - h * scale;
  const originalTransform = animal.style.transform, originalOrigin = animal.style.transformOrigin;
  const image = `<image href="${animal.currentSrc || animal.src}" width="${w}" height="${h}"/>`;
  function layer(name, markup){
    const svg = document.createElementNS(MTG_SVG, "svg");
    svg.setAttribute("class", "sf-paw-art " + name);
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = markup;
    parent.appendChild(svg);
    return svg;
  }
  const arms = [art.far, art.near].map(arm => {
    const {shoulder, paw} = arm;
    const dx = paw[0] - shoulder[0], dy = paw[1] - shoulder[1];
    const length = Math.hypot(dx, dy);
    return {...arm, angle:Math.atan2(dy, dx) * 180 / Math.PI, length, wrist:length * .64};
  });
  const vacated = arms.map(arm => `<path d="${arm.path}"/>`).join("");
  function paw(arm, name){
    const frame = `translate(${arm.shoulder.join(" ")}) rotate(${arm.angle})`;
    return `<defs>
      <clipPath id="${id}-${name}"><path d="${arm.path}"/></clipPath>
      <clipPath id="${id}-${name}-paw"><rect x="${arm.wrist}" y="${-h}" width="${w}" height="${2*h}" transform="${frame}"/></clipPath>
    </defs>
    <g class="sf-${name}-rest" clip-path="url(#${id}-${name})">${image}</g>
    <g class="sf-grip-${name}"><g clip-path="url(#${id}-${name}-paw)"><g clip-path="url(#${id}-${name})">${image}</g></g></g>`;
  }
  function foreleg(arm, name){
    return `<defs><linearGradient id="${id}-${name}-fur" gradientUnits="userSpaceOnUse" x1="0" x2="0">
      <stop stop-color="${arm.light}"/><stop offset="1" stop-color="${arm.shadow || arm.shade}"/>
    </linearGradient></defs>
    <g class="sf-foreleg-${name}" fill="none" stroke-linecap="round">
      <path stroke="${arm.shade}" stroke-width="${arm.width + 4}"/>
      <path stroke="url(#${id}-${name}-fur)" stroke-width="${arm.width}"/>
    </g>`;
  }
  const back = layer("sf-paw-body", `<defs>
      <clipPath id="${id}-head"><path d="${art.head}"/></clipPath>
      <filter id="${id}-arm-edge"><feGaussianBlur stdDeviation="3"/></filter>
      <mask id="${id}-body" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">
        <rect width="${w}" height="${h}" fill="white"/>
        <g fill="black" stroke="black" stroke-width="12" stroke-linejoin="round" filter="url(#${id}-arm-edge)">${vacated}</g>
        <path fill="black" d="${art.head}"/>
      </mask>
      <linearGradient id="${id}-fur">
        <stop stop-color="${art.fur[0]}"/><stop offset=".63" stop-color="${art.fur[1]}"/><stop offset="1" stop-color="${art.fur[2]}"/>
      </linearGradient>
      ${art.chest ? `<linearGradient id="${id}-chest" x2="12%" y2="100%">
        <stop stop-color="#e9ac75"/><stop offset=".72" stop-color="#f8cc97"/><stop offset="1" stop-color="#f7cb98"/>
      </linearGradient>` : ""}
    </defs>
    <g class="sf-paw-pose">
      <path d="${art.torso}" fill="url(#${id}-fur)"/>
      ${art.chest ? `<path d="${art.chest}" fill="url(#${id}-chest)"/>` : ""}
      <g mask="url(#${id}-body)">${image}</g>
      ${foreleg(arms[0], "far")}
      ${foreleg(arms[1], "near")}
      <g class="sf-dipping-head"><g clip-path="url(#${id}-head)">${image}</g></g>
      ${paw(arms[0], "far")}
    </g>`);
  const front = layer("sf-paw-front", `<g class="sf-paw-pose">${paw(arms[1], "near")}</g>`);
  const posers = [back, front].map(svg => svg.querySelector(".sf-paw-pose"));
  const paws = [back.querySelector(".sf-grip-far"), front.querySelector(".sf-grip-near")];
  const legs = ["far","near"].map((name,i) => {
    const sleeve = back.querySelector(".sf-foreleg-" + name);
    return {
      sleeve, paths:[...sleeve.querySelectorAll("path")],
      gradient:back.querySelector("#" + id + "-" + name + "-fur"),
      idle:(i === 0 ? back : front).querySelector(".sf-" + name + "-rest"),
    };
  });
  const head = back.querySelector(".sf-dipping-head");
  const rest = arms.map(({paw:[x,y]}) => ({x:left + x * scale, y:top + y * scale}));
  animal.style.transformOrigin = "50% 100%";
  function draw(points, lean, foodAngle = 0, dip = 0, squat = 0){
    const crouch = 1 - lean * .008 - squat, yScale = scale * crouch;   // [R11-13] squat: the deeper crouch of the pickup
    const bodyTop = top + h * (scale - yScale);
    // The untouched sprite supplies the position of the mouth during the pickup.
    animal.style.left = ax + lean + "px";
    animal.style.transform = `translate(-50%,0) scaleY(${crouch})`;
    posers.forEach(g => g.setAttribute("transform", `translate(${left + lean} ${bodyTop}) scale(${scale} ${yScale})`));
    head.setAttribute("transform", `translate(${art.dip[0] * dip} ${art.dip[1] * dip})`);
    arms.forEach(({shoulder:[x,y], paw:[px,py], angle:restAngle, length, wrist, width}, i) => {
      const handX = (points[i].x - left - lean) / scale, handY = (points[i].y - bodyTop) / yScale;
      // A small curl follows the lift. In particular, the far wrist doesn't follow the elbow's angle.
      const turn = 18 * Math.tanh(((handY - py) * .18 + foodAngle * .45) / 18);
      const radians = (restAngle + turn) * Math.PI / 180;
      const ux = Math.cos(radians), uy = Math.sin(radians);
      const wristX = handX - ux * (length - wrist), wristY = handY - uy * (length - wrist);
      paws[i].setAttribute("transform", `translate(${handX} ${handY}) rotate(${turn}) translate(${-px} ${-py})`);
      const dx = wristX - x, dy = wristY - y, span = Math.hypot(dx, dy);
      // At the limit of the reach the shoulder rolls forward while the paw stays on the food.
      const roll = 1 - Math.min(1, wrist * 1.10 / Math.max(span, 1));
      const shoulderX = x + dx * roll, shoulderY = y + dy * roll;
      const elbowX = (shoulderX + wristX) / 2;
      const elbowY = (shoulderY + wristY) / 2 + Math.min(span * .14, width * .2);
      const curve = `M${shoulderX} ${shoulderY} Q${elbowX} ${elbowY} ${wristX} ${wristY}`;
      const blend = Math.min(1, Math.hypot(handX - px, handY - py) / 22);
      const leg = legs[i];
      leg.idle.setAttribute("opacity", 1 - blend);
      leg.sleeve.setAttribute("opacity", blend);
      paws[i].setAttribute("opacity", blend);
      leg.paths.forEach(path => path.setAttribute("d", curve));
      leg.gradient.setAttribute("y1", Math.min(shoulderY, wristY) - width / 2);
      leg.gradient.setAttribute("y2", Math.max(shoulderY, wristY) + width / 2);
    });
  }
  draw(rest, 0);
  animal.classList.add("sf-paws-active");
  return {
    rest, draw, scale,
    remove(){
      back.remove(); front.remove();
      animal.classList.remove("sf-paws-active"); animal.style.left = ax + "px";
      animal.style.transform = originalTransform; animal.style.transformOrigin = originalOrigin;
    },
  };
}

function mtgRewardMotion(ms, tok, draw){
  mtgAlive(tok);
  if(!ms){ draw(1); return Promise.resolve(); }
  const start = performance.now();
  return new Promise((resolve, reject) => {
    function frame(now){
      if(tok !== _mtgTok){ reject(MTG_STOP); return; }
      const t = Math.min(1, (now - start) / ms);
      draw(t * t * (3 - 2 * t));
      if(t < 1) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });
}

async function mtgEatFood(animal, food, key, tok){
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bites = [...food.querySelectorAll(".fd-bite")], m = MTG_MOUTH[key];
  /* [R11-13] user: the rabbit's arm shot out of its body to grab the carrot. Since R10-T the food rests at the last
     box's right edge, ~50 px from the paws, while a drawn foreleg is ~13 px long, so the reach stretched it ~4×.
     Now the animal first hops over to the food, so its paws come down right above it, then crouches and lifts it:
     the forelegs only bend a little, like a real pick-up. */
  {
    const rig = MTG_REWARD_ARMS[key], size = MTG_EATING_FACE[key]?.size, F = MTG_FOOD[food.dataset.kind];
    if(rig && size && F){
      const s = Math.min(animal.offsetWidth / size[0], animal.offsetHeight / size[1]), x0 = parseFloat(animal.style.left) || animal.offsetLeft;
      const pawX = x0 + ((rig.far.paw[0] + rig.near.paw[0]) / 2 - size[0] / 2) * s;
      const r = (+(food.dataset.restAngle || 0)) * Math.PI / 180, q = (+(food.dataset.restScale || 1)) * F.dw / F.w;
      const gx = parseFloat(food.style.left) + F.pickup.reduce((a, [x, y]) => a + q * (x * Math.cos(r) - y * Math.sin(r)), 0) / F.pickup.length;
      const dx = gx - pawX - (rig.lean || 0) - 2;
      if(dx > 4){ await mtgBunnyHop(animal, x0, x0 + dx, 560); mtgAlive(tok); await mtgWait(reduced ? 0 : 120, tok); }
    }
  }
  const face = mtgEatingFace(animal, key, tok);
  const arms = mtgRewardArms(animal, key, tok);
  const f = MTG_FOOD[food.dataset.kind], k = f.dw / f.w;
  const crumbs = (bx, by) => {
    for(let i = 0; i < 5; i++){
      const c = mtgEl("i", "sf-crumb2"); c.style.background = f.crumb;
      c.style.left = bx + "px"; c.style.top = by + "px"; food.parentNode.appendChild(c);
      const dx = -10 - Math.random() * 26, dy = 16 + Math.random() * 30;
      c.animate([{transform:"translate(0,0) rotate(0)", opacity:1}, {transform:`translate(${dx}px,${dy}px) rotate(${dx * 9}deg)`, opacity:0}], {duration:650 + Math.random() * 200, easing:"cubic-bezier(.2,.6,.4,1)"}).onfinish = () => c.remove();
    }
  };
  const W = animal.offsetWidth, H = animal.offsetHeight, ax = animal.offsetLeft, ay = animal.offsetTop;
  const pt = fr => ({x: ax + (fr[0] - .5) * W, y: ay + fr[1] * H});
  const paw = pt(m?.paw || [.65,.67]), mouth = pt(m ? [m.x,m.y] : [.65,.5]);
  const art = MTG_REWARD_ARMS[key];
  const [dipX, dipY] = art?.dip || [0,0];
  const bitePoint = arms ? {x:mouth.x + dipX * arms.scale, y:mouth.y + dipY * arms.scale} : mouth;
  const dist = (pose, [x,y]) => {
    const r = pose.angle * Math.PI / 180, s = pose.scale * k;
    return {x:s * (x * Math.cos(r) - y * Math.sin(r)), y:s * (x * Math.sin(r) + y * Math.cos(r))};
  };
  const at = (pixel, point, angle, scale = 1) => {
    const offset = dist({angle,scale}, pixel);
    return {x:point.x - offset.x, y:point.y - offset.y, angle, scale};
  };
  const foodPoint = (pose, pixel) => {
    const p = dist(pose, pixel);
    return {x:pose.x + p.x, y:pose.y + p.y};
  };
  const grips = (pose, sockets = f.grip) => sockets.map(pixel => foodPoint(pose, pixel));
  const lerp = (a,b,t) => a + (b - a) * t;
  const ground = {x:parseFloat(food.style.left), y:parseFloat(food.style.top), angle:+(food.dataset.restAngle || 0), scale:+(food.dataset.restScale || 1)};
  const grip = f.grip[1];
  const hold = at(grip, paw, f.angle, .93);
  const reachLean = art?.lean || 0;
  const SQUAT = reduced ? 0 : .13;                                          // [R11-13] how deep it crouches to lift the food
  let here = ground, lean = reachLean, headDip = 0, squat = SQUAT;
  function draw(pose, bodyLean, sockets, dip = 0, sq = 0){
    food.style.left = pose.x + "px"; food.style.top = pose.y + "px";
    food.style.transform = `rotate(${pose.angle}deg) scale(${pose.scale})`;
    arms?.draw(grips(pose, sockets), bodyLean, pose.angle, dip, sq);
    face?.offset(dipX * dip, dipY * dip);
  }
  async function move(to, duration, {pickingUp = false, dip = 0} = {}){
    // Move the grip itself along the path, so turning or shrinking the food can't swing it away.
    const fromGrip = foodPoint(here, grip), toGrip = foodPoint(to, grip);
    await mtgRewardMotion(reduced ? 0 : duration, tok, t => {
      const point = {x:lerp(fromGrip.x, toGrip.x, t), y:lerp(fromGrip.y, toGrip.y, t)};
      if(pickingUp) point.y -= Math.sin(t * Math.PI) * 4;
      const pose = at(grip, point, lerp(here.angle, to.angle, t), lerp(here.scale, to.scale, t));
      const sockets = pickingUp ? f.pickup.map(([x,y],i) => {
        // One paw remains planted while the other adjusts along the food.
        const progress = Math.max(0, Math.min(1, t * 2 - i));
        const regrip = progress * progress * (3 - 2 * progress);
        return [lerp(x, f.grip[i][0], regrip), lerp(y, f.grip[i][1], regrip)];
      }) : f.grip;
      draw(pose, lerp(lean, 0, t), sockets, lerp(headDip, dip, t), lerp(squat, 0, t));
    });
    here = to; lean = 0; headDip = dip; squat = 0;
  }

  // Keep the reward on the strip until the paws close around it.
  if(arms){
    const targets = grips(ground, f.pickup);
    await mtgRewardMotion(reduced ? 0 : 465, tok, t => arms.draw(arms.rest.map((p,i) => {
      const reach = i === 0 ? t * t : t;
      return {x:lerp(p.x, targets[i].x, reach), y:lerp(p.y, targets[i].y, reach) - Math.sin(reach * Math.PI) * 5};
    }), t * reachLean, 0, 0, t * SQUAT));
    await mtgWait(reduced ? 100 : 145, tok);
  }
  food.classList.add("held");
  draw(ground, reachLean, f.pickup, 0, SQUAT);
  mtgSound("sfx_pop", .45);
  await move(hold, 510, {pickingUp:true});
  await mtgWait(270, tok);

  for(const [i, b] of bites.entries()){
    const reach = 320, chew = reduced ? 300 : 850;
    const last = i === bites.length - 1;
    const hit = f.bites[i].slice(3);
    face?.open(reach);
    await move(at(hit, bitePoint, f.biteAngle, i === 0 ? .93 : .80), reach, {dip:1});
    mtgAlive(tok);
    b.setAttribute("opacity", "1"); mtgSound("sfx_eating", .8);
    const chewStart = performance.now();
    face?.chew(chew);
    if(!reduced) crumbs(bitePoint.x, bitePoint.y + 3);
    await mtgWait(reduced ? 0 : 110, tok); // Let the jaws close before lowering the food.
    if(last){
      const end = {x:bitePoint.x + 2, y:bitePoint.y + 4};
      food.style.transition = reduced ? "none" : "opacity .20s";
      food.style.opacity = "0";
      await move(at(grip, end, here.angle, .22), 235, {dip:1});
      if(arms){
        const released = grips(here);
        await mtgRewardMotion(reduced ? 0 : 290, tok, t => {
          arms.draw(arms.rest.map((p,i) => ({
            x:lerp(released[i].x, p.x, t), y:lerp(released[i].y, p.y, t),
          })), 0, lerp(here.angle, 0, t), 1 - t);
          face?.offset(dipX * (1 - t), dipY * (1 - t));
        });
      }
    } else await move(at(grip, paw, f.angle, i === 0 ? .93 : .80), 325);
    await mtgWait(Math.max(0, chew - (performance.now() - chewStart)), tok);
  }
  arms?.remove();
  face?.remove();
  animal.style.transform = "translate(-50%,0)";
  for(let i = 0; i < 3; i++){
    const h = mtgEl("span", "sf-heart", "♥"); h.style.left = (parseFloat(animal.style.left) + (i - 1) * 30) + "px"; h.style.top = (animal.offsetTop + 28) + "px";
    h.style.animationDelay = (i * 140) + "ms"; animal.parentNode.appendChild(h); setTimeout(() => h.remove(), 1700);
  }
  const x = parseFloat(animal.style.left) || 0; await mtgBunnyHop(animal, x, x, 640);
  mtgAlive(tok); await mtgWait(500, tok);
}
/* The earthworm crawls rather than jumps: a run of inch-pulses — each one stretches the body long and low as it
   creeps forward, then bunches it up again — with a slight head rise and wriggle. Feet (belly) stay on the strip. */
function mtgCrawl(el,x1,x2){
  const tok=_mtgTok,dist=Math.abs(x2-x1),pulses=Math.max(3,Math.round(dist/40)),ms=pulses*360;
  el.classList.remove("idle");
  if(matchMedia("(prefers-reduced-motion: reduce)").matches||!dist){el.style.left=x2+"px";el.style.transform="translate(-50%,0)";el.classList.add("idle");return Promise.resolve();}
  const dir=Math.sign(x2-x1),start=performance.now();
  for(let k=0;k<pulses;k+=3)setTimeout(()=>{if(tok===_mtgTok)mtgSound("sfx_wriggle",.6);},k*360);   // a squelch every three inches
  return new Promise(resolve=>{
    function frame(now){
      if(tok!==_mtgTok||!el.isConnected){resolve();return;}
      const t=Math.min(1,(now-start)/ms),k=Math.min(pulses-1,Math.floor(t*pulses)),f=t*pulses-k;
      const ease=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2,wave=Math.sin(Math.PI*f);
      const x=x1+(x2-x1)*(k+ease)/pulses;
      el.style.left=x+"px";
      el.style.transform="translate(-50%,"+(-3*wave)+"px) rotate("+(dir*-2.5*wave)+"deg) scale("+(dir*(1+.17*wave))+","+(1-.11*wave)+")";
      if(t<1)requestAnimationFrame(frame);
      else{el.style.left=x2+"px";el.style.transform="translate(-50%,0)";el.classList.add("idle");resolve();}
    }
    requestAnimationFrame(frame);
  });
}
/* G4 / G7 endings (SME, 2026-12-02). A big leaf waits just past the number strip. The grasshopper flies onto it and
   lands with a bounce that rocks the leaf; the earthworm crawls to it and takes a big bite out of it. */
const MTG_LEAF_SVG = `<svg viewBox="0 0 220 150"><defs><linearGradient id="bgLeaf" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9be36b"/><stop offset="1" stop-color="#3f9a45"/></linearGradient></defs>
  <path d="M14 112C30 40 110 8 206 18C196 92 132 140 40 136C30 135 20 126 14 112Z" fill="url(#bgLeaf)" stroke="#2f7a36" stroke-width="5" stroke-linejoin="round"/>
  <path d="M30 124C90 96 150 58 196 26M72 100L64 66M108 80L104 44M144 60L144 30M90 92L124 104M128 70L160 80" fill="none" stroke="#d9f7b0" stroke-width="4" stroke-linecap="round" opacity=".75"/></svg>`;
function mtgBigLeaf(stage, strip){
  const leaf = mtgEl("div", "sf-bigleaf"); leaf.setAttribute("aria-hidden", "true");
  leaf.innerHTML = `<div class="sf-bigleaf-art">${MTG_LEAF_SVG}</div>`;
  leaf.style.left = (strip.offsetLeft + strip.offsetWidth + 104) + "px";
  stage.appendChild(leaf); return leaf;
}
async function mtgLandOnLeaf(el, leaf, tok){
  const x1 = parseFloat(el.style.left) || 0, x2 = leaf.offsetLeft;   // the leaf is centred on its left (translate -50%)
  const lift = el.offsetTop - (leaf.offsetTop + leaf.offsetHeight * .55 - el.offsetHeight);   // feet on the leaf's middle
  leaf.classList.add("show"); await mtgWait(450, tok);
  el.style.transition = "top .9s cubic-bezier(.3,0,.3,1)"; el.style.top = (el.offsetTop - lift) + "px";
  await mtgGrasshopperFlight(el, x1, x2, 1000);
  el.style.transition = "";
  mtgSound("sfx_animal_hop", .7); mtgPulse(leaf, "landed", 700);
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)
    await el.animate([{transform:"translate(-50%,0) scale(1,1)"},{transform:"translate(-50%,3px) scale(1.12,.86)",offset:.2},{transform:"translate(-50%,-26px) scale(.94,1.08)",offset:.55},{transform:"translate(-50%,0) scale(1.06,.94)",offset:.85},{transform:"translate(-50%,0) scale(1,1)"}],{duration:760,easing:"ease-out"}).finished.catch(()=>{});
  mtgAlive(tok); await mtgWait(600, tok);
}
async function mtgWormBite(el, leaf, tok){
  leaf.classList.add("show"); await mtgWait(450, tok);
  const x1 = parseFloat(el.style.left) || 0, x2 = leaf.offsetLeft - leaf.offsetWidth * .5 + 6 - el.offsetWidth * .36;   // its head (86% across the picture) onto the last block, at the leaf's edge
  await mtgCrawl(el, x1, x2); mtgAlive(tok);
  el.classList.remove("idle");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const face = mtgEatingFace(el, "lesson_earthworm_green", tok);
  const rest = "translate(-50%,0) rotate(0) scale(1)";
  const reach = "translate(-50%,13px) rotate(10deg) scale(1.05,.94)";
  const biteMs = 420;
  face?.open(biteMs);
  let lunge;
  if(!reduced){
    lunge = el.animate([{transform:rest}, {transform:"translate(-50%,-5px) rotate(-4deg) scale(.98,1.02)",offset:.35},
      {transform:reach}], {duration:biteMs,easing:"ease-in-out",fill:"forwards"});
    await lunge.finished;
  }
  mtgAlive(tok);
  leaf.classList.add("bitten"); mtgSound("sfx_eating", .75);
  if(!reduced){
    face?.chew(1100);
    for(let i = 0; i < 6; i++){
      const c = mtgEl("i", "sf-leafbit"); c.style.left = "8%"; c.style.top = (30 + i * 6) + "%"; leaf.appendChild(c);
      const dx = -20 - Math.random() * 30, dy = 30 + Math.random() * 40;
      c.animate([{transform:"translate(0,0) rotate(0)", opacity:1}, {transform:`translate(${dx}px,${dy}px) rotate(${dx * 6}deg)`, opacity:0}], {duration:700, easing:"cubic-bezier(.2,.6,.4,1)"}).onfinish = () => c.remove();
    }
    await mtgWait(110, tok);
    lunge.cancel();
    el.animate([{transform:reach}, {transform:rest}], {duration:390,easing:"ease-out"});
    await mtgWait(990, tok);
    face?.remove();
    await el.animate([{transform:rest},{transform:"translate(-50%,-14px) scale(1.05)",offset:.5},{transform:rest}],{duration:600,easing:"ease-out"}).finished;
  } else await mtgWait(800, tok);
  el.style.transform = "translate(-50%,0)"; el.classList.add("idle");
  mtgAlive(tok); await mtgWait(500, tok);
}
/* page 7: a branch reaching in from the right edge with a big leaf at its tip, just past the number strip.
   [R10-Q] The art is cut from the user's own page-7 screen (make_g4_branch_ref.py → prop_branch_g4_ref + _leaf,
   one 499×185 canvas, the big leaf on its own layer so it can sway) and placed exactly as in that screen,
   measured against the number strip: strip 808 px wide (x 467–1274, top 470); the branch canvas starts 1 px
   past the strip's right edge and 103 px above its top, and runs to the frame's right edge.
   The grasshopper ends its page by flying onto that leaf. */
function mtgBranch(stage, strip){
  const CW = 499, CH = 185, STALK = {x:191, y:91}, LAND = {x:96, y:70};   // canvas px: the leaf's stalk, a spot on its upper surface
  const r = strip.offsetWidth / 808;                                       // reference px → stage px
  const sc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
  const frame = stage.closest(".slide-stage") || stage.parentNode;
  const frameR = (frame.getBoundingClientRect().right - stage.getBoundingClientRect().left) / sc;
  const x0 = strip.offsetLeft + strip.offsetWidth + r;
  // as big as in the reference, reaching the frame's right edge (a little larger or smaller if the frame is wider / narrower)
  const k = Math.max(r * .8, Math.min(r * 1.3, (frameR - x0) / CW));
  const y0 = strip.offsetTop - 103 * r;
  const br = mtgEl("div", "sf-branch"); br.setAttribute("aria-hidden", "true");
  br.style.cssText = `left:${x0}px;top:${y0}px;width:${CW * k}px;height:${CH * k}px`;
  br.innerHTML = `<img class="br-wood" src="${mtgImg("prop_branch_g4_ref")}" alt="" style="left:0;top:0;width:${CW * k}px;height:${CH * k}px">`
    + `<img class="br-leaf" src="${mtgImg("prop_branch_g4_ref_leaf")}" alt="" style="left:0;top:0;width:${CW * k}px;height:${CH * k}px;transform-origin:${STALK.x * k}px ${STALK.y * k}px">`;
  stage.appendChild(br);
  br.dataset.landX = x0 + LAND.x * k;
  br.dataset.landY = y0 + LAND.y * k;                                       // the leaf's upper surface
  return br;
}
async function mtgFlyToBranch(el, br, tok){
  const x1 = parseFloat(el.style.left) || 0, x2 = +br.dataset.landX;
  el.style.transition = "top 1s cubic-bezier(.3,0,.3,1)"; el.style.top = (+br.dataset.landY - el.offsetHeight) + "px";   // feet on the leaf
  await mtgGrasshopperFlight(el, x1, x2, 1000);
  el.style.transition = "";
  mtgSound("sfx_animal_hop", .7);
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
    br.querySelector(".br-leaf").animate([{transform:"rotate(0)"}, {transform:"rotate(-8deg)"}, {transform:"rotate(4deg)"}, {transform:"rotate(0)"}], {duration:800, easing:"ease-out"});
    await el.animate([{transform:"translate(-50%,0) scale(1,1)"}, {transform:"translate(-50%,3px) scale(1.12,.86)", offset:.2}, {transform:"translate(-50%,-24px) scale(.94,1.08)", offset:.55}, {transform:"translate(-50%,0) scale(1.06,.94)", offset:.85}, {transform:"translate(-50%,0) scale(1,1)"}], {duration:760, easing:"ease-out"}).finished.catch(()=>{});
  }
  mtgAlive(tok); await mtgWait(600, tok);
}
function mtgGrasshopperFlight(el,x1,x2,ms=1000){
  const tok=_mtgTok,reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced){el.style.left=x2+"px";el.style.transform="translate(-50%,0)";return Promise.resolve();}
  const parent=el.parentNode,w=el.offsetWidth,h=el.offsetHeight;
  const wings=mtgEl("div","sf-flight-wings");wings.setAttribute("aria-hidden","true");
  wings.style.cssText="left:"+x1+"px;top:"+el.offsetTop+"px;width:"+w+"px;height:"+h+"px";
  const art='<path d="M92 72C62 78 5 48 6 18C8-5 57-2 92 72Z" fill="#e8f5ce" fill-opacity=".9" stroke="#a1bd65" stroke-width="2"/><path d="M91 71L17 20M70 54L28 15M66 55L22 39M48 38L42 13" fill="none" stroke="#b4cf83" stroke-width="1.4" opacity=".8"/>';
  ["far","near"].forEach(side=>{
    const wing=document.createElementNS(MTG_SVG,"svg");
    wing.setAttribute("viewBox","0 0 100 80");wing.setAttribute("class","sf-flight-wing sf-flight-wing-"+side);
    wing.innerHTML=art;wings.appendChild(wing);
  });
  const shadow=mtgEl("span","sf-flight-shadow");shadow.setAttribute("aria-hidden","true");
  shadow.style.cssText="left:"+x1+"px;top:"+(el.offsetTop+h-2)+"px;width:"+(w*.55)+"px";
  parent.appendChild(shadow);parent.appendChild(wings);el.classList.add("flying");
  mtgSound("sfx_grasshopper",.15);   // R11-12: .8 -> .15 so the VO stays clear over it. The user's grasshopper flight sound (1_SPEC/audio_user_src/grashopper sfx.mp3, 1.3 s cut)
  const lift=Math.min(22,Math.max(0,el.offsetTop-26)),direction=Math.sign(x2-x1)||1,start=performance.now();
  const smooth=t=>t*t*(3-2*t);
  return new Promise(resolve=>{
    function finish(){
      wings.remove();shadow.remove();el.classList.remove("flying");delete el.dataset.flightPhase;
      el.style.transform="translate(-50%,0)";resolve();
    }
    function frame(now){
      if(tok!==_mtgTok||!el.isConnected){finish();return;}
      const t=Math.min(1,(now-start)/ms),x=x1+(x2-x1)*smooth(t);
      let altitude;
      if(t<.2){altitude=smooth(t/.2);el.dataset.flightPhase="takeoff";}
      else if(t<.78){altitude=1;el.dataset.flightPhase="glide";}
      else{altitude=1-smooth((t-.78)/.22);el.dataset.flightPhase="landing";}
      const flutter=Math.sin(t*Math.PI*10)*1.2*Math.sin(Math.PI*t);
      const y=-lift*altitude+flutter,tilt=-direction*3*Math.sin(Math.PI*t);
      el.style.left=wings.style.left=x+"px";
      el.style.transform=wings.style.transform="translate(-50%,"+y+"px) rotate("+tilt+"deg)";
      wings.style.opacity=String(Math.min(1,t/.09,(1-t)/.12));
      shadow.style.left=x+"px";shadow.style.opacity=String(.18-.07*altitude);
      shadow.style.transform="translateX(-50%) scale("+(1-.18*altitude)+")";
      if(t<1)requestAnimationFrame(frame);else{el.style.left=x2+"px";finish();}
    }
    frame(start);
  });
}
function mtgPondRipple(parent,x,y,big){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches||!parent.isConnected)return;
  const ripple=mtgEl("div","br-splash");ripple.setAttribute("aria-hidden","true");
  ripple.style.left=x+"px";ripple.style.top=y+"px";
  ripple.appendChild(mtgEl("i","br-ripple"));
  ripple.appendChild(mtgEl("i","br-ripple br-ripple-late"));
  if(big){ripple.classList.add("big");ripple.appendChild(mtgEl("i","br-ripple br-ripple-wide"));}
  (big?[-34,-20,-8,8,20,34]:[-16,0,16]).forEach((dx,i,all)=>{
    const drop=mtgEl("i","br-droplet");
    drop.style.setProperty("--dx",dx+"px");drop.style.setProperty("--dy",(big?-22-12*Math.cos(dx/34*1.4):-14-(i===1?7:0))+"px");
    ripple.appendChild(drop);
  });
  parent.appendChild(ripple);setTimeout(()=>ripple.remove(),big?1100:680);
}
function mtgLeafBob(leaf,amount=1){
  if(!leaf||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const art=leaf.querySelector("img");
  if(art&&art.animate)art.animate([
    {transform:"translateY(0) rotate(0deg)"},
    {transform:"translateY("+(4*amount)+"px) rotate("+(3*amount)+"deg)",offset:.3},
    {transform:"translateY("+(-1*amount)+"px) rotate("+(-2*amount)+"deg)",offset:.7},
    {transform:"translateY(0) rotate(0deg)"}
  ],{duration:430,easing:"ease-out"});
}
/* our own hand cue (the engine's nudge hand lives in .slide-stage and is hidden by some layers) */
function mtgHand(parent, x, y){ const h = mtgEl("img", "mtg-hand"); h.src = "assets/UI/nudge_hand_new.svg"; h.style.left = (x-20) + "px"; h.style.top = (y-4) + "px"; parent.appendChild(h); return h; }

/* =====================================================================================
   BRIDGE_TEACH — टप्पू crosses the pond on lily pads (deck slides 4–6)
   data: lo, hi, step, heading, friend, camera?, steps[{cap, wait_tap?, clips[{vo, …actions}]}]
   R6: no caption (the VO carries it; `cap` stays in the card as the script). टप्पू starts on lo and
   the friend waits on hi; on the last jump the friend steps aside so both stand on that number.
   Every pad, frog and number keeps one scale: the camera zooms the whole world, never the spacing.
   ===================================================================================== */
SlideModules.BRIDGE_TEACH = { mount(host, slide){
  const d = slide.data, tok = mtgToken();
  state.ownsAudio = true;
  const card = host.closest(".tut-card");
  if(card){ card.classList.add("br-card"); const tp = card.querySelector(".tut-prompt"); if(tp) tp.textContent = d.heading || ""; }
  /* the scene bleeds to the frame's inner edges: measure the frame rather than assume its width */
  const _bleedL = card ? Math.max(0, host.offsetLeft - card.clientLeft) : 30;
  const VIEW_W = (card && card.clientWidth) ? card.clientWidth : 1113;
  /* the pond fills the frame's whole inner box: from the top of the slide host to the frame's inner bottom */
  const _sc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
  const VIEW_H = card ? Math.max(400, Math.round(card.clientHeight - ((host.getBoundingClientRect().top - card.getBoundingClientRect().top) / _sc - card.clientTop))) : 400;
  // the pond picture is anchored to the bottom at 125% height (mtg_styles.css), so its bank sits at 40%:
  // the pads ride the water just below it, clear of Swifty and the → button in the frame's bottom corners
  const HORIZON = VIEW_H * .4, FEET_Y = Math.round(HORIZON + 70);
  const span = d.hi - d.lo, START_SPACE = 84, END_SPACE = d.camera ? 178 : 142   /* room for the meeting leaf, which opens to the right */;
  const U = d.camera ? 118 : (VIEW_W - START_SPACE - END_SPACE) / span;
  const WORLD_W = d.camera ? START_SPACE + span * U + END_SPACE : VIEW_W;
  const X = n => START_SPACE + (n - d.lo) * U;
  const PW = Math.min(U * .97, 116), PH = PW * .46;                 // one pad size for every number (the lily seen at an angle)
  const FW = PW * .93, FH = FW * 813 / 1024;                         // toes to toes, टप्पू fits on one leaf (the sprite is 95% frog)
  const SIDE = FW * .52;                                             // the two frogs share the last pad, side by side with a gap
  // the meeting leaf opens out to the RIGHT only (its left edge stays put, so it never covers the leaf before it)
  const MEET_W = 2 * SIDE + FW * 1.02, MEET_C = X(d.hi) - PW / 2 + MEET_W / 2;
  const NUM_Y = FEET_Y + PH / 2 + 12;
  const LILY = mtgImg("prop_lily");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  const wrap = mtgEl("div", "br-wrap");
  const view = mtgEl("div", "br-view"); view.style.height = VIEW_H + "px"; view.style.width = VIEW_W + "px";
  const water = mtgEl("div", "br-water-fx"); water.style.top = Math.round(HORIZON + 6) + "px"; view.appendChild(water);   // the river keeps flowing
  const world = mtgEl("div", "br-world"); world.style.setProperty("--unit", U + "px"); world.style.width = WORLD_W + "px"; world.style.height = VIEW_H + "px";
  const stones = {}, nums = {};
  for(let n = d.lo; n <= d.hi; n++){
    const s = mtgEl("div", "br-rock" + (n % d.step === 0 ? " key" : ""));
    s.style.cssText = "left:"+X(n)+"px;top:"+(FEET_Y - PH * .5)+"px;width:"+PW+"px;height:"+PH+"px";
    const im = mtgEl("img"); im.src = LILY; im.alt = ""; s.appendChild(im);
    world.appendChild(s); stones[n] = s;
    const lb = mtgEl("div", "br-num", String(n));
    lb.style.left = X(n) + "px"; lb.style.top = NUM_Y + "px";
    world.appendChild(lb); nums[n] = lb;
  }
  const svg = document.createElementNS(MTG_SVG, "svg"); svg.setAttribute("class", "br-svg");
  svg.setAttribute("width", WORLD_W); svg.setAttribute("height", VIEW_H); world.appendChild(svg);
  const dot = mtgEl("div", "br-dot"); dot.style.top = (FEET_Y - 3) + "px"; world.appendChild(dot);
  const friend = mtgEl("img", "br-friend"); friend.src = mtgImg(d.friend || "lesson_friend_gold"); friend.alt = "टप्पू का दोस्त";
  // the friends' sprites carry different margins (teal's frog is 75% of its canvas): match टप्पू's visible size
  const FK = ({lesson_friend_teal: 1.22})[d.friend] || 1;
  friend.style.cssText = "left:"+X(d.hi)+"px;top:"+(FEET_Y - FH * 1.05 * FK)+"px;width:"+(FW * FK)+"px;height:"+(FH * 1.05 * FK)+"px;object-fit:contain;object-position:50% 100%";
  world.appendChild(friend);
  const frog = mtgEl("img", "br-frog"); frog.src = mtgImg("lesson_frog"); frog.alt = "टप्पू";
  frog.style.cssText = "width:"+FW+"px;height:"+FH+"px;object-fit:contain;top:"+(FEET_Y - FH)+"px";
  let at = d.lo; frog.style.left = X(at) + "px"; world.appendChild(frog);
  view.appendChild(world); wrap.appendChild(view);
  wrap.style.margin = `0 0 0 ${-_bleedL}px`; wrap.style.width = VIEW_W + "px";
  host.appendChild(wrap);

  // Camera: translate plus a uniform zoom about the feet line, on one animation clock.
  let camera = {x:0, z:1}, cameraFrame = 0, cameraFinish = null, recap = false, touring = null;
  function paintCamera(x, z){
    camera = {x, z}; world.style.setProperty("--z", z);
    world.style.transform = "translate("+(-x)+"px,"+(FEET_Y * (1 - z))+"px) scale("+z+")";
    Object.keys(nums).forEach(k=>{ const sx = X(+k) * z - x; nums[k].style.visibility = sx < 18 || sx > VIEW_W - 18 ? "hidden" : ""; });
  }
  function cameraTo(x, z, ms=700){
    if(!d.camera) return Promise.resolve();
    if(cameraFrame) cancelAnimationFrame(cameraFrame);
    if(cameraFinish) cameraFinish();
    x = Math.max(0, Math.min(WORLD_W * z - VIEW_W, x));
    const from = {...camera}, start = performance.now();
    world.dataset.cameraMoving = "true";
    return new Promise(resolve=>{
      cameraFinish = resolve;
      function tick(now){
        if(tok !== _mtgTok){ cameraFrame = 0; cameraFinish = null; resolve(); return; }
        const t = ms && !reduceMotion() ? Math.min(1, (now - start) / ms) : 1, e = t * t * (3 - 2 * t);
        paintCamera(from.x + (x - from.x) * e, from.z + (z - from.z) * e);
        if(t < 1) cameraFrame = requestAnimationFrame(tick);
        else { cameraFrame = 0; cameraFinish = null; world.dataset.cameraMoving = "false"; resolve(); }
      }
      tick(start);
    });
  }
  function rangeCamera(a, b, ms=700){
    const left = Math.max(0, X(Math.max(d.lo, a)) - 90), right = Math.min(WORLD_W, X(Math.min(d.hi, b)) + (b >= d.hi ? END_SPACE : 90));
    const z = Math.min(1, VIEW_W / (right - left));
    return cameraTo((left + right) * z / 2 - VIEW_W / 2, z, ms);
  }
  // the recap pans along the count, close enough to keep pads and frogs readable, rather than shrinking 0–50 into one frame
  const RECAP_Z = Math.min(1, Math.max(.72, VIEW_W / WORLD_W));
  const recapOn = n => cameraTo(X(n) * RECAP_Z - VIEW_W / 2, RECAP_Z, 600);
  async function tour(){           // «…दोस्त पुल के उस पार है»: glide to the friend, then back to टप्पू
    await cameraTo(WORLD_W, 1, 1700); await mtgWait(900, tok); await cameraTo(0, 1, 1400);
  }
  function applyCam(mode){
    if(!d.camera) return Promise.resolve();
    recap = mode === "recap";
    if(mode === "tour"){ touring = tour().catch(()=>{}); return Promise.resolve(); }   // runs under the VO
    if(mode === "recap") return cameraTo(0, RECAP_Z, 900);
    if(Array.isArray(mode)) return rangeCamera(mode[0], mode[1]);
    return rangeCamera(at, Math.min(d.hi, at + d.step));
  }
  paintCamera(0, 1);

  const visited = new Set();
  const glow = n => { mtgPulse(stones[n], "glow", 650); mtgPulse(nums[n], "glow", 650); };
  const mark = n => { visited.add(n); stones[n].classList.add("mark"); nums[n].classList.add("mark", "big"); };
  // the spoken count: each number pops out and back as its word starts
  const pop = n => { mtgPulse(nums[n], "pop", 720); mtgPulse(stones[n], "glow", 650); if(recap) recapOn(n); };
  const clearLit = () => Object.values(stones).forEach(s => s.classList.remove("lit"));
  // together at last — the SAME meeting on every screen (T1, T2, T3): both frogs light up, jump for joy
  // three times side by side on the one leaf, then the friend waves. Built in here, not per-slide data,
  // so no screen can miss it.
  let met = false;
  async function joy(){
    met = true;
    mtgPulse(frog, "focus", 2600); mtgPulse(friend, "focus", 2600);
    if(!reduceMotion()) for(let k = 0; k < 3; k++){
      frog.classList.add("joy"); friend.classList.add("joy");
      mtgSound("sfx_frog_hop", .6); if(k === 0) mtgSound("sfx_frog_croak", .45);
      await mtgWait(260, tok);
      mtgPondRipple(world, X(d.hi), FEET_Y + 5); mtgLeafBob(stones[d.hi], .6);
      await mtgWait(260, tok);
      frog.classList.remove("joy"); friend.classList.remove("joy"); void frog.offsetWidth;
    }
    mtgPulse(friend, "wave", 1400); mtgSound("sfx_frog_croak", .4);
    await mtgWait(700, tok);
  }
  function makeRoom(){
    // the last leaf opens out wide (not tall, so its number stays clear below) to hold both frogs side by side
    const home = stones[d.hi], w = MEET_W, h = PH * 1.25;
    home.classList.add("home"); home.style.left = MEET_C + "px"; home.style.width = w + "px"; home.style.height = h + "px"; home.style.top = (FEET_Y - h * .5) + "px";
    nums[d.hi].classList.add("home");
    friend.classList.add("scoot"); friend.style.left = (MEET_C + SIDE) + "px";
  }
  async function jump(a, b){
    clearLit(); dot.classList.remove("show");
    if(d.camera) await rangeCamera(a, b, 420);
    const meet = b === d.hi, to = meet ? MEET_C - SIDE : X(b);
    // a longer jump arcs higher (a quarter of its length), never so high that टप्पू reaches the heading
    const lift = Math.max(52, Math.min((X(b) - X(a)) * .3, FEET_Y - FH - 78));
    mark(a); // Keep the starting endpoint visible alongside every completed landing.
    view.dataset.jumpActive = "true";
    mtgArc(svg, X(a), X(b), FEET_Y - 4, lift, null, {duration:950, start:.12, end:.84});
    await mtgHop(frog, X(a), to, lift, 950, {
      onTakeoff:()=>{ mtgLeafBob(stones[a]); mtgPondRipple(world, X(a), FEET_Y + 5); mtgPulse(water, "stir", 700); if(meet) makeRoom(); },
      onLand:()=>{ mtgLeafBob(stones[b]); mtgPondRipple(world, X(b), FEET_Y + 5, true); mtgPulse(water, "surge", 900);
        [1, 2].forEach(k => [b - k, b + k].forEach(n => { if(stones[n]) setTimeout(()=> mtgLeafBob(stones[n], 1 / (k + 1)), k * 130); }));   // the landing wave rocks the neighbours
      }
    });
    view.dataset.jumpActive = "false";
    at = b; view.dataset.landedAt = String(at); mark(b); glow(b);
    if(meet) await joy();
  }
  async function spanLight(a, b){ for(let n = a + 1; n <= b; n++){ stones[n].classList.add("lit"); await mtgWait(85, tok); } }
  async function runClip(c){
    mtgAlive(tok);
    if(c.cam) await applyCam(c.cam);
    if(c.focus) mtgPulse(c.focus === "friend" ? friend : frog, "focus", 1600);
    if(c.wave) mtgPulse(friend, "wave", 1400);
    if(c.glow != null) glow(c.glow);
    if(c.dot != null){ dot.style.left = X(c.dot) + "px"; dot.classList.add("show"); stones[c.dot].classList.add("lit"); }
    if(c.mark != null) pop(c.mark);
    if(c.happy && !met){ mtgPulse(frog, "bounce", 900); mtgPulse(friend, "bounce", 900); }
    // a jump clip: टप्पू lands first (and, on the last leaf, the meeting plays out), THEN the VO
    // («…पर पहुँच गया!») — never narrating the arrival while he is still in the air
    if(c.jump){ await mtgWait(250, tok); if(c.span) await spanLight(c.jump[0], c.span[1]); await jump(c.jump[0], c.jump[1]); await mtgWait(150, tok); }
    await mtgSay(c.vo, tok);
    if(touring){ await touring; touring = null; }
    if(c.wave_end) mtgPulse(friend, "wave", 1400);
    if(c.glow_end != null) glow(c.glow_end);
    if(c.pause_after) await mtgWait(c.pause_after, tok);
  }
  function waitTap(){
    return new Promise((res, rej)=>{
      frog.classList.add("tappable");
      frog.setAttribute("role","button");frog.tabIndex=0;frog.setAttribute("aria-label","टप्पू को "+d.step+" कदम कुदाइए");
      let hand = mtgHand(world, X(at), FEET_Y - FH * .55);
      const again = setInterval(()=>{ if(tok !== _mtgTok){ clearInterval(again); return; } if(!hand){ hand = mtgHand(world, X(at), FEET_Y - FH * .55); setTimeout(()=>{ if(hand){ hand.remove(); hand = null; } }, 1800); } }, 6000);
      setTimeout(()=>{ if(hand){ hand.remove(); hand = null; } }, 1800);
      frog.onclick = ()=>{
        if(tok !== _mtgTok) return rej(MTG_STOP);
        frog.onclick = null; frog.classList.remove("tappable"); clearInterval(again);
        frog.tabIndex=-1;frog.removeAttribute("role");frog.onkeydown=null;
        if(hand){ hand.remove(); hand = null; }
        sfxTap(); SwiftPAL.emit("teach_tap", { slide_id: slide.id, at });
        res();
      };
      frog.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();frog.click();}};
    });
  }
  let done = false, lastStep = null;
  // the speaker after → has appeared: → stays on screen but greyed and disabled while the VO replays, then comes back
  state.replayAudio = ()=>{ if(!done || !lastStep) return;
    const nav = $("navBtn"); setNavActive(false); nav.classList.add("vo-wait");
    mtgRun(async()=>{ try{ for(const c of lastStep.clips) await mtgSay(c.vo, tok); } finally { if(tok === _mtgTok){ nav.classList.remove("vo-wait"); setNavActive(true); } } }); };
  mtgRun(async()=>{
    await mtgWait(350, tok);
    for(const st of d.steps){
      if(st.wait_tap) await waitTap();
      lastStep = st;
      for(const c of st.clips) await runClip(c);
      await mtgWait(250, tok);
    }
    done = true;
    SwiftPAL.emit("teach_done", { slide_id: slide.id });
    setNavActive(true);
  });
}};

/* =====================================================================================
   number line used by JUMP_PICK and the SEQ_FILL hint popup
   ===================================================================================== */
function mtgNumberLine(o){
  // o: lo, hi, width, height, baseY, every (label step), bigEvery
  const U = (o.width - 80) / (o.hi - o.lo), X = n => 40 + (n - o.lo) * U;
  const root = mtgEl("div", "nl " + (o.cls || "")); root.style.width = o.width + "px"; root.style.height = o.height + "px";
  const svg = document.createElementNS(MTG_SVG, "svg"); svg.setAttribute("width", o.width); svg.setAttribute("height", o.height); svg.setAttribute("class", "nl-svg");
  const ln = document.createElementNS(MTG_SVG, "path"); ln.setAttribute("class", "nl-axis");
  ln.setAttribute("d", `M10,${o.baseY} H${o.width - 10} M22,${o.baseY - 9} L8,${o.baseY} L22,${o.baseY + 9} M${o.width - 22},${o.baseY - 9} L${o.width - 8},${o.baseY} L${o.width - 22},${o.baseY + 9}`);
  if(o.noArrows) ln.setAttribute("d", `M${X(o.lo)},${o.baseY} H${X(o.hi)}`);
  svg.appendChild(ln);
  const segs = {}, labels = {}, ticks = {}, dots = {};
  for(let n = o.lo; n <= o.hi; n++){
    const big = o.bigEvery && n % o.bigEvery === 0;
    if(o.dots){ const c = document.createElementNS(MTG_SVG, "circle"); dots[n] = c; c.setAttribute("cx", X(n)); c.setAttribute("cy", o.baseY); c.setAttribute("r", 7); c.setAttribute("class", "nl-dotpt"); svg.appendChild(c); }
    else { const t = document.createElementNS(MTG_SVG, "path"); t.setAttribute("d", `M${X(n)},${o.baseY - (big ? 15 : 10)} V${o.baseY + (big ? 15 : 10)}`); t.setAttribute("class", "nl-tick" + (big ? " big" : "")); svg.appendChild(t); ticks[n] = t; }
    if(n < o.hi){ const s = document.createElementNS(MTG_SVG, "path"); s.setAttribute("d", `M${X(n)},${o.baseY} H${X(n + 1)}`); s.setAttribute("class", "nl-seg"); svg.appendChild(s); segs[n] = s; }
    if(!o.every || n % o.every === 0 || n === o.lo || n === o.hi){
      const l = mtgEl("div", "nl-lbl", String(n)); l.style.left = X(n) + "px"; l.style.top = (o.baseY + 18) + "px"; root.appendChild(l); labels[n] = l;
    }
  }
  root.appendChild(svg);
  return { root, svg, X, U, segs, labels,
    glow(n, ms){ const l = labels[n]; if(l) mtgPulse(l, "glow", ms || 1600); },
    hold(n){ const l = labels[n]; if(l) l.classList.add("landed"); },
    /* the number a frog stands on: its tick becomes a gold marker reaching up to the frog's feet (o.standY),
       with a dot on the line, and its label turns gold; the neighbours stay plain */
    here(n){
      Object.entries(ticks).forEach(([k, t]) => { if(t.classList.contains("here")){ t.classList.remove("here"); t.setAttribute("d", t.dataset.d); } });
      Object.values(labels).forEach(l => l.classList.remove("here"));
      svg.querySelectorAll(".nl-here-dot").forEach(c => c.remove());
      const t = ticks[n]; if(!t) return;
      t.dataset.d = t.getAttribute("d"); t.classList.add("here");
      t.setAttribute("d", `M${X(n)},${o.standY != null ? o.standY : o.baseY - 15} V${o.baseY}`); svg.appendChild(t);
      const c = document.createElementNS(MTG_SVG, "circle"); c.setAttribute("class", "nl-here-dot"); c.setAttribute("cx", X(n)); c.setAttribute("cy", o.baseY); c.setAttribute("r", 7); svg.appendChild(c);
      if(labels[n]) labels[n].classList.add("here");
    },
    /* the hint's steps, one at a time, each with a pop that rises a little in pitch so the counting is heard */
    async walk(a, b, tok){ Object.values(segs).forEach(s=>s.classList.remove("lit")); for(let n=a;n<b;n++){ if(segs[n])segs[n].classList.add("lit"); mtgSound("sfx_pop",.8,1+.06*(n-a)); if(ticks[n+1])mtgPulse(ticks[n+1],"step",600); if(labels[n+1])mtgPulse(labels[n+1],"step",600); await mtgWait(1000,tok); } },
    async count(a, b, tok){ const gap = b - a > 6 ? 260 : 380; for(let n=a+1;n<=b;n++){ if(dots[n]){dots[n].classList.add("lit");mtgPulse(dots[n],"step",500);} mtgSound("sfx_pop",.8,1+.06*(n-a-1)); await mtgWait(gap,tok); } },
    unwalk(){ Object.values(segs).forEach(s => s.classList.remove("lit")); } };
}

/* option tray shared by JUMP_PICK and SEQ_FILL */
function mtgOptions(host, values, onPick){
  const row = mtgEl("div", "mtg-opts");
  let lockedAnswer=null;
  const cells = values.map(v=>{
    const b = mtgEl("button", "mtg-opt", String(v)); b.type = "button"; b.dataset.v = v; b.disabled = true;
    b.setAttribute('aria-disabled','true');
    b.onclick = ()=> {if(b.disabled||(lockedAnswer!==null&&v!==lockedAnswer))return;mtgFx("sfx_ref_tap",null,.4);onPick(v, b);};
    row.appendChild(b); return b;
  });
  host.appendChild(row);
  return { row, cells,
    enable(on){
      if(on&&!row.classList.contains("revealed")){row.classList.add("revealed");cells.forEach((c,i)=>{c.style.setProperty("--option-delay",i*65+"ms");c.classList.add("option-enter");});}
      cells.forEach(c => {
        c.disabled=!on||c.classList.contains('used')||(lockedAnswer!==null&&+c.dataset.v!==lockedAnswer);
        c.setAttribute('aria-disabled',String(c.disabled));
      });
    },
    consume(b){
      const before=new Map(cells.filter(c=>c!==b&&!c.classList.contains("used")).map(c=>[c,c.getBoundingClientRect()]));
      b.classList.add("used");b.disabled=true;b.setAttribute("aria-hidden","true");
      const scale=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale"))||1;
      if(!matchMedia("(prefers-reduced-motion: reduce)").matches)before.forEach((r,c)=>{
        c.animate([{transform:"translateX("+((r.left-c.getBoundingClientRect().left)/scale)+"px)"},{transform:"translateX(0)"}],{duration:300,easing:"ease-out"});
      });
    },
    lockTo(answer){
      lockedAnswer=answer;
      cells.forEach(c=>{const wrong=+c.dataset.v!==answer&&!c.classList.contains('used');c.classList.toggle('faded',wrong);if(wrong||c.classList.contains('used')){c.disabled=true;c.setAttribute('aria-disabled','true');}});
    },
    clearLock(){lockedAnswer=null;cells.forEach(c=>c.classList.remove('faded','guide'));},
    wiggle(b){
      if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
      b.animate([{translate:"0 0"},{translate:"-9px 0"},{translate:"9px 0"},{translate:"-6px 0"},{translate:"6px 0"},{translate:"0 0"}],{duration:400,easing:"ease-in-out"});
    } };
}
/* the chosen option travels into its blank (stage coordinates are scaled by --scale) */
function mtgFlyInto(btn, box, tok){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();
  const sc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
  const r1 = btn.getBoundingClientRect(), r2 = box.getBoundingClientRect();
  const dx = (r2.left + r2.width / 2 - r1.left - r1.width / 2) / sc, dy = (r2.top + r2.height / 2 - r1.top - r1.height / 2) / sc;
  btn.style.zIndex = "30";
  const a = btn.animate([{transform:"translate(0,0) scale(1)"},{transform:`translate(${dx*.5}px,${dy*.5-40}px) scale(1.08)`,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.82)`}],
    {duration:520, easing:"cubic-bezier(.4,0,.3,1)", fill:"forwards"});
  return a.finished.then(()=>{ if(tok !== _mtgTok) throw MTG_STOP; }, ()=>{});
}
/* WA3: fade + disable everything except the answer, pulse it, hand cue — no tick before the tap */
function mtgGuideTo(opts, answer){
  opts.lockTo(answer);
  let target = null;
  opts.cells.forEach(c=>{
    if(+c.dataset.v === answer && !c.classList.contains("used")){ target = c; c.classList.add("guide"); }
    else if(!c.classList.contains("used")){ c.classList.add("faded"); c.disabled = true; }
  });
  if(target){
    target.animate([{boxShadow:"0 0 0 0 rgba(0,177,50,0)"},{boxShadow:"0 0 0 8px rgba(0,177,50,.32),0 10px 26px rgba(0,177,50,.34)"},{boxShadow:"0 0 0 0 rgba(0,177,50,0)"}],{duration:1100,iterations:matchMedia("(prefers-reduced-motion:reduce)").matches?1:3,easing:"ease-in-out"});
    pointNudgeAt(target, true);
  }
  return target;
}

/* =====================================================================================
   JUMP_PICK — guided Q1–Q3 (deck slide 7): where will the frog land?
   ===================================================================================== */
SlideModules.JUMP_PICK = { mount(host, slide){
  const d = slide.data, tok = mtgToken();
  // [R11-5] pages 4–6: the top line keeps the page's own instruction throughout (user, 2026-12-04) — «सही! 40»,
  // the hint and the wrong-try lines are heard in the VO only, never written over the question
  const mtgOst = ()=>{};
  state.ownsAudio = true;
  host.classList.add("mtg-question-center");
  const board = mtgEl("div", "jp-board");
  const span = d.hi - d.lo;
  const nl = mtgNumberLine({ lo: d.lo, hi: d.hi, width: 1000, height: 200, baseY: 140,
    every: span > 30 ? 5 : 1, bigEvery: span > 30 ? 10 : (d.step >= 5 ? 5 : 2), cls: "jp-nl", standY: 102 });   // feet 38 px above the line
  board.appendChild(nl.root);
  const jumpLift=46;
  d.prior.forEach(n=>nl.hold(n));
  for(let i=0;i+1<d.prior.length;i++){
    mtgArc(nl.svg,nl.X(d.prior[i]),nl.X(d.prior[i+1]),136,jumpLift);nl.hold(d.prior[i+1]);
  }
  const frog = mtgEl("img", "jp-frog"); frog.src = mtgImg(d.frog || "lesson_frog");frog.alt="मेंढक";frog.style.left = nl.X(d.at) + "px";
  if(d.frog){frog.dataset.faceFlip='true';frog.style.transform='translate(-50%,0) scaleX(-1)';}
  if(d.frog === "lesson_friend_teal"){ frog.style.width = (72 * 1.22) + "px"; frog.style.height = (57 * 1.22) + "px"; frog.style.top = (102 - 57 * 1.22) + "px"; }   // its sprite has wider margins
  nl.root.appendChild(frog); nl.here(d.at);
  host.appendChild(board);
  let tries = 0, busy = true, solved = false;
  const opts = mtgOptions(host, d.options, (v, b)=> pick(v, b));
  const playQ = async()=>{ for(const c of d.q){ mtgAlive(tok); await mtgSay(c.vo, tok); } };
  state.replayAudio = ()=>{ if(busy || solved) return; busy = true; opts.enable(false); mtgRun(async()=>{ await playQ(); busy = false; opts.enable(true); }); };
  function pick(v, b){
    if(busy || solved) return;
    if(v === d.answer){
      solved = true; busy = true; opts.enable(false); stopNudge(); nl.unwalk();
      b.classList.remove("guide"); b.classList.add("right");
      opts.cells.forEach(c=>{if(c!==b)c.classList.add("option-gone");});
      SwiftPAL.emit("jump_pick_correct", { slide_id: slide.id, attempts: tries + 1 });
      mtgOst(d.correct_ost);
      mtgRun(async()=>{
        mtgRight(true); confettiCannon(); setSwMood("celebrate");
        const voDone = mtgSay(d.correct, tok);
        const lift=jumpLift;
        mtgArc(nl.svg,nl.X(d.at),nl.X(d.answer),136,lift,null,{duration:900,start:.12,end:.84});
        await mtgHop(frog, nl.X(d.at), nl.X(d.answer), lift, 900);
        nl.hold(d.answer); nl.here(d.answer);
        await voDone;
        setNavActive(true);
      });
      return;
    }
    tries++; state.attempts = tries; busy = true; opts.enable(false);
    if(tries>=3)opts.lockTo(d.answer);
    opts.wiggle(b); mtgWrong(true); setSwMood("tryagain");
    SwiftPAL.emit("jump_pick_wrong", { slide_id: slide.id, attempt: tries, picked: v });
    mtgRun(async()=>{
      await mtgWait(450, tok);
      if(tries === 1){ mtgOst(d.wa1.ost); if(d.wa1.replay_q) await playQ(); else await mtgSay(d.wa1.vo, tok); }
      else if(tries === 2){ mtgOst(d.wa2.ost); state.hintUsed = true;
        const voDone = mtgSay(d.wa2.vo, tok); await mtgWait(300, tok); await nl.walk(d.at, d.answer, tok);nl.glow(d.answer,1500); await voDone; await mtgWait(500, tok); nl.unwalk(); }
      else { mtgOst(d.wa3.ost); state.scaffoldLevel = 3; await mtgSay(d.wa3.vo, tok); mtgGuideTo(opts, d.answer); }
      busy = false; opts.enable(true);
      if(tries >= 3) opts.cells.forEach(c => { if(c.classList.contains("faded")) c.disabled = true; });
    });
  }
  mtgRun(async()=>{ await mtgWait(400, tok); await playQ(); busy = false; opts.enable(true); });
}};

/* =====================================================================================
   SEQ_FILL — Q4–Q7 (deck slides 8–11): fill the missing numbers, one blank at a time.
   WA1 wiggle + VO · WA2 number-line hint popup «संकेत» · WA3 fade the rest, pulse + hand.
   ===================================================================================== */
/* Page 9: animate the user's squirrel artwork in its original pixel coordinates. */
function mtgSquirrelActor(){
  const a=mtgEl("div","sf-animal sf-nut-squirrel"),id="sq"+_mtgTok;
  a.setAttribute("role","img");a.setAttribute("aria-label","Squirrel holding a nut");
  const tail="M240 100H650L670 320L670 475L705 510Q605 520 565 630Q540 750 645 855L410 875L240 720Z";
  const nut="M738 522Q810 500 873 523Q880 460 955 458Q1020 459 1036 430Q1095 415 1108 465L1110 680L914 704L744 672Z";
  const pic=`<image href="assets/Images/lesson_squirrel_nut_hold.webp" x="270" y="72" width="838" height="855"/>`;
  a.innerHTML=`<svg class="sf-squirrel-rig" viewBox="270 72 838 855" aria-hidden="true"><defs>
    <clipPath id="${id}tail"><path d="${tail}"/></clipPath>
    <clipPath id="${id}body"><path clip-rule="evenodd" d="M0 0H1536V1024H0Z ${tail} ${nut}"/></clipPath>
    <clipPath id="${id}nut"><path d="${nut}"/></clipPath>
    <radialGradient id="${id}belly" cx="66%" cy="70%" r="72%"><stop offset="0" stop-color="#ffe3af"/><stop offset=".58" stop-color="#ffdaa0"/><stop offset="1" stop-color="#eb8a36"/></radialGradient>
    <mask id="${id}bites" maskUnits="userSpaceOnUse" x="0" y="0" width="1536" height="1024"><rect width="1536" height="1024" fill="white"/>${[[932,470,30],[912,498,30],[958,488,32],[925,526,32],[950,512,34]].map(([x,y,r])=>`<circle class="sq-bite" cx="${x}" cy="${y}" r="${r}" fill="black"/>`).join("")}</mask>
  </defs><g class="sq-tail" clip-path="url(#${id}tail)">${pic}</g>
  <g clip-path="url(#${id}nut)"><ellipse cx="920" cy="615" rx="179" ry="149" fill="url(#${id}belly)"/></g>
  <g class="sq-body" clip-path="url(#${id}body)">${pic}</g>
  <g class="sq-food-motion"><g clip-path="url(#${id}nut)" mask="url(#${id}bites)">${pic}</g></g>
  <radialGradient id="${id}puff"><stop offset="0" stop-color="#fca878"/><stop offset=".6" stop-color="#fdc493"/><stop offset="1" stop-color="#fed5a7" stop-opacity="0"/></radialGradient>
  <g class="sq-face"><g class="sq-cheek" style="transform-origin:800px 418px"><ellipse cx="800" cy="418" rx="44" ry="32" fill="url(#${id}puff)"/></g>
    <g class="sq-cheek" style="transform-origin:1042px 352px"><ellipse cx="1042" cy="352" rx="34" ry="28" fill="url(#${id}puff)"/></g>
    <g class="sq-muzzle"><ellipse cx="938" cy="404" rx="34" ry="24" fill="#fed5a7"/><path class="sq-chew-line" d="M918,400 q10,10 20,0 q10,10 20,0" fill="none" stroke="#8a4a2b" stroke-width="6" stroke-linecap="round"/></g></g>
  <g class="sq-crumbs"></g></svg>`;
  return a;
}
/* a little happy shake of the whole squirrel on each landing (the tail is never moved on its own: that opened a gap) */
async function mtgSquirrelShake(a,tok){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const rig=a.querySelector(".sf-squirrel-rig");
  await rig.animate([{transform:"rotate(0) scale(1,1)"},{transform:"rotate(-3deg) scale(1.03,.96)",offset:.15},{transform:"rotate(3deg) scale(.98,1.02)",offset:.35},
    {transform:"rotate(-2deg) scale(1.01,.99)",offset:.55},{transform:"rotate(1.5deg)",offset:.75},{transform:"rotate(0) scale(1,1)"}],{duration:620,easing:"ease-out"}).finished.catch(()=>{});
  mtgAlive(tok);
}
/* the acorn, eaten: the squirrel steps up to the viewer (×1.9) and lifts the acorn (with its paws) to its mouth;
   five bites, each a lean-in crunch with crumbs, then three chews — the mouth working, cheeks puffing, head bobbing;
   then the acorn comes down, a happy shake and hearts. The page moves on after this. */
async function mtgSquirrelEat(a,tok){
  mtgAlive(tok);a.setAttribute("aria-label","Squirrel eating its acorn");
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,z=reduced?1:mtgZoomRoom(a,1.9);
  const food=a.querySelector(".sq-food-motion"),bites=[...a.querySelectorAll(".sq-bite")],face=a.querySelector(".sq-face"),
    cheeks=[...a.querySelectorAll(".sq-cheek")],line=a.querySelector(".sq-chew-line"),crumbs=a.querySelector(".sq-crumbs");
  const pose=(y=0,sx=1,sy=1)=>`translate(-50%,${y}px) scale(${z*sx},${z*sy})`;
  const UP="translate(-4px,-10px) rotate(-3deg)",IN="translate(0,-17px) rotate(-2deg)";   // small tips toward the mouth: a real lift bares the layer cut under the paws
  a.style.transformOrigin="50% 100%";a.style.transition="transform .6s cubic-bezier(.3,1.25,.5,1)";a.style.transform=pose();
  await mtgWait(650,tok);a.style.transition="";
  food.style.transition="transform .5s cubic-bezier(.3,1.2,.5,1)";food.style.transform=UP;await mtgWait(560,tok);
  const chew=async n=>{
    if(reduced)return mtgWait(250*n,tok);
    const frames=[];for(let i=0;i<=n*2;i++)frames.push({transform:i%2?pose(1.5,1.015,.98):pose()});
    a.animate(frames,{duration:250*n,easing:"ease-in-out"});
    line.animate([{transform:"translateY(0)"},{transform:"translateY(6px)"},{transform:"translateY(0)"}],{duration:250,iterations:n});
    cheeks.forEach((c,i)=>c.animate([{transform:"scale(1)"},{transform:"scale(1.18)"},{transform:"scale(1)"}],{duration:250,iterations:n,delay:i*60}));
    await mtgWait(250*n,tok);
  };
  const crumb=()=>{
    for(let i=0;i<5;i++){
      const c=document.createElementNS(MTG_SVG,"circle");c.setAttribute("cx",930+Math.random()*24);c.setAttribute("cy",430);c.setAttribute("r",5+Math.random()*4);
      c.setAttribute("fill",i%2?"#a8652e":"#d99a4e");crumbs.appendChild(c);
      const dx=(Math.random()*2-1)*50,dy=60+Math.random()*80;
      c.animate([{transform:"translate(0,0)",opacity:1},{transform:`translate(${dx}px,${dy}px)`,opacity:0}],{duration:650+Math.random()*250,easing:"cubic-bezier(.2,.6,.4,1)"}).onfinish=()=>c.remove();
    }
  };
  face.classList.add("on");
  for(const b of bites){
    food.style.transition="transform .14s ease-out";food.style.transform=IN;await mtgWait(150,tok);   // lean in…
    b.style.opacity="1";face.classList.add("chewing");mtgSound("sfx_eating",.7);crumb();              // …crunch
    food.style.transition="transform .3s ease-out";food.style.transform=UP;
    await chew(3);
    face.classList.remove("chewing");await mtgWait(110,tok);
  }
  face.classList.add("chewing");await chew(2);face.classList.remove("chewing");
  food.style.transition="transform .5s ease-in-out";food.style.transform="";face.classList.remove("on");
  await mtgWait(420,tok);
  for(let i=0;i<3;i++){
    const h=mtgEl("span","sf-heart","♥");h.style.left=(parseFloat(a.style.left)+(i-1)*30)+"px";h.style.top=(a.offsetTop-a.offsetHeight*(z-1)+28)+"px";
    h.style.animationDelay=(i*140)+"ms";a.parentNode.appendChild(h);setTimeout(()=>h.remove(),1700);
  }
  await mtgSquirrelShake(a,tok);await mtgWait(500,tok);
}

SlideModules.SEQ_FILL = { mount(host, slide){
  const d = slide.data, tok = mtgToken();
  const mtgOst = ()=>{};   // the top line stays «अगली सही संख्या पर टैप कीजिए।» throughout (SME): nothing on this page rewrites it
  state.ownsAudio = true;
  host.classList.add("mtg-sequence-center");
  // [R10-S] pages 8–10 (G5–G7): plain pages, as in the user's reference screens — the garden / woodland edge art is gone
  // [R10-Q] page 7 (G4): a plain page, as in the user's reference: no meadow edges, only the branch (mtgBranch)
  const stage = mtgEl("div", "sf-stage");
  const strip = mtgEl("div", "sf-strip");
  const boxes = d.seq.map((n, i)=>{
    const b = mtgEl("div", "sf-box" + (n == null ? " blank" : ""), n == null ? "?" : String(n));
    // [R10-R] every number (and the «?») is on the strip from the start, as on pages 8–10; the intro only glows each one as it is counted
    strip.appendChild(b); return b;
  });
  const squirrel = slide.id === "G6" && /nut_hold/.test(d.animal);
  const animal = squirrel ? mtgSquirrelActor() : mtgEl("img", "sf-animal"); if(!squirrel) animal.src = mtgImg(d.animal);animal.alt=({lesson_grasshopper:"टिड्डा",lesson_rabbit:"खरगोश",lesson_rabbit_carrot_hold:"खरगोश",lesson_rabbit_nocarrot:"खरगोश",lesson_rabbit_user:"खरगोश",lesson_squirrel:"गिलहरी",lesson_earthworm:"केंचुआ"})[d.animal.replace(/_cute$/,'')]||"";
  stage.appendChild(animal); stage.appendChild(strip); host.appendChild(stage);
  const blanks = d.seq.map((n, i) => n == null ? i : -1).filter(i => i >= 0);
  let bi = 0, tries = 0, busy = true;
  const opts = mtgOptions(host, d.options, (v, b)=> pick(v, b));
  if(d.intro) opts.row.classList.add("hidden");
  // animal sits on the last filled box to the left of the active blank (Q4 starts on box 0)
  const boxX = i => boxes[i].offsetLeft + boxes[i].offsetWidth / 2;
  let animalAt = 0;
  function seatAnimal(i){ animalAt = i; animal.style.left = boxX(i) + "px"; }
  const lastFilledBefore = i => { for(let k = i - 1; k >= 0; k--) if(d.seq[k] != null || boxes[k].classList.contains("filled")) return k; return 0; };
  function activate(){ boxes.forEach(b => b.classList.remove("active")); if(bi < blanks.length) boxes[blanks[bi]].classList.add("active"); }
  const worm = /earthworm/.test(d.animal); if(worm) animal.classList.add("sf-worm", "idle");   // crawls, and breathes while it waits
  let branch = null;   // page 7's branch, placed once the strip has its layout
  // pages 8–10: the food on the last number, placed once the strip has its layout
  const FOOD = /rabbit/.test(d.animal) ? "carrot" : /squirrel/.test(d.animal) ? "acorn" : null, lastBox = d.seq.length - 1;
  let food = null, wormLeaf = null;
  function placeFood(){
    if(FOOD){
      const f = MTG_FOOD[FOOD];
      const last = boxes[lastBox];
      const x = last.offsetLeft + last.offsetWidth * f.restAt;
      food = mtgFood(stage, FOOD, x, strip.offsetTop - 4);
      // [R10-T] the food starts where the landed animal's right side will be, so they never overlap
      const size = MTG_EATING_FACE[d.animal]?.size;
      const aw = size ? animal.offsetHeight * size[0] / size[1] : animal.offsetWidth;
      mtgRestFood(food, FOOD, last, strip, landingX(lastBox) + aw * .45);
    }
    if(worm){
      wormLeaf = mtgBigLeaf(stage, strip); wormLeaf.classList.add("show", "on-box");
      /* [R10-T] page 10's leaf IS the user's reference leaf (make_g10_leaf_ref.py → prop_leaf_g10_ref, light green
         with a brown stalk), placed as on that screen: on box 100 (x 1191–1322), the picture spanning x 1193–1349,
         its bottom 17 px below the strip's top. The element is centred on its left (translate -50%). */
      wormLeaf.querySelector(".sf-bigleaf-art").innerHTML = `<img src="${mtgImg("prop_leaf_g10_ref")}" alt="" style="width:100%;height:100%;display:block">`;
      const lb = boxes[lastBox], s = lb.offsetWidth / 131, W = 156 * s, H = 100 * s;
      wormLeaf.style.width = W + "px"; wormLeaf.style.height = H + "px";
      wormLeaf.style.left = (lb.offsetLeft + (1271 - 1191) * s) + "px";
      wormLeaf.style.top = (strip.offsetTop + 17 * s - H) + "px";
    }
  }
  function landingX(i){
    const center = boxX(i);
    if(!food || i !== lastBox) return center;
    // Only the landing depends on the sprite. The reward is fixed to the number box.
    const size = MTG_EATING_FACE[d.animal]?.size;
    const width = size ? animal.offsetHeight * size[0] / size[1] : animal.offsetWidth;
    const bodyOffset = d.animal === "lesson_squirrel_cute" ? .12 * width : 0;
    return center - boxes[i].offsetWidth * .22 - bodyOffset + (MTG_REWARD_ARMS[d.animal]?.step || 0);
  }
  const bunny = /rabbit/.test(d.animal), carrot = /carrot_hold/.test(d.animal) ? mtgRabbitEat(stage, animal) : null;   // eats its carrot at the end
  async function hopTo(i){ const x1 = boxX(animalAt), x2 = landingX(i); if(slide.id==="G4") await mtgGrasshopperFlight(animal,x1,x2); else if(worm) await mtgCrawl(animal,x1,x2); else if(bunny || squirrel || /squirrel/.test(d.animal)) await mtgBunnyHop(animal,x1,x2); else await mtgHop(animal, x1, x2, 44, 650); animalAt = i; if(squirrel) await mtgSquirrelShake(animal,tok); }
  const playQ = async()=>{ for(const c of d.q){ mtgAlive(tok); if(c.reveal_blank) boxes.forEach(b => b.classList.remove("hidden")); await mtgSay(c.vo, tok); } };
  state.replayAudio = ()=>{ if(busy || bi >= blanks.length) return; busy = true; opts.enable(false); mtgRun(async()=>{ await playQ(); busy = false; opts.enable(true); }); };

  async function hintPopup(bl){
    const ov = mtgEl("div", "sf-hint-ov"), card = mtgEl("div", "sf-hint");
    const previous=bl.from-bl.step;
    const a=Math.min(bl.hint_range[0],previous),z=Math.max(bl.hint_range[1],bl.answer);
    const nl = mtgNumberLine({ lo: a, hi: z, width: 760, height: 190, baseY: 128, dots: true, noArrows: false, cls: "sf-hint-nl" });
    const pet = mtgEl("img", "sf-hint-animal"); pet.src = mtgImg(d.animal); pet.style.left = nl.X(bl.from) + "px";
    nl.root.appendChild(pet);
    const hintLift=66;mtgArc(nl.svg,nl.X(previous),nl.X(bl.from),124,hintLift,"+"+bl.step);nl.hold(previous);nl.hold(bl.from);
    card.appendChild(nl.root);
    ov.appendChild(card); $("stage").appendChild(ov);
    requestAnimationFrame(()=> ov.classList.add("show"));
    const opened = Date.now();
    nl.glow(bl.from,1200);
    const voDone = mtgSay(bl.hint, tok);
    await mtgWait(500, tok);
    await nl.count(bl.from, bl.answer, tok);                              // one pop per step, out loud
    mtgArc(nl.svg,nl.X(bl.from),nl.X(bl.answer),124,hintLift,"+"+bl.step,{duration:700});
    await mtgWait(700, tok);
    nl.hold(bl.answer);nl.glow(bl.answer,2600);
    await voDone;
    await mtgWait(Math.max(900, 5000 - (Date.now() - opened)), tok);   // deck: the popup stays ~5 s
    ov.classList.remove("show"); setTimeout(()=> ov.remove(), 300);
  }
  // a hint popup is outside the slide host — make sure leaving the slide removes it
  const killOv = ()=> document.querySelectorAll(".sf-hint-ov").forEach(o => o.remove());
  $("navBtn").addEventListener("click", killOv, { once: true });

  function pick(v, b){
    if(busy || bi >= blanks.length) return;
    const bl = d.blanks[bi], idx = blanks[bi];
    if(v === bl.answer){
      busy = true; opts.enable(false); stopNudge();
      b.classList.remove("guide");
      const last = bi === blanks.length - 1;
      if(last) opts.cells.forEach(c => { if(c !== b) c.classList.add("option-gone"); });
      SwiftPAL.emit("seq_fill_correct", { slide_id: slide.id, blank: bi, attempts: tries + 1 });
      mtgRun(async()=>{
        mtgRight(true); setSwMood("celebrate"); mtgOst(mtgText(bl.correct));
        const box = boxes[idx];
        await mtgFlyInto(b, box, tok);
        opts.consume(b); confettiCannon();
        box.textContent = String(v); box.classList.remove("blank", "active"); box.classList.add("filled");
        mtgPulse(box, "glow", 1500);
        const voDone = mtgSay(bl.correct, tok);
        await hopTo(idx);
        await voDone;
        bi++; tries = 0; state.attempts = 0;
        opts.clearLock();
        if(bi >= blanks.length){
          if(squirrel) await mtgSquirrelEat(animal,tok);
          if(branch) await mtgFlyToBranch(animal, branch, tok);                          // the grasshopper lands on the branch's leaf
          else if(wormLeaf) await mtgWormBite(animal, wormLeaf, tok);            // the earthworm takes a big bite out of the leaf on 100
          else if(food) await mtgEatFood(animal, food, d.animal, tok);          // the rabbit / squirrel eats the food on the last number
          // [R11-7] no closing glow wave over the numbers: the page moves on ~0.5 s after this, so the wave was cut off
          // mid-way and read as a stray flash on the boxes (user, 2026-12-04)
          if(carrot) await carrot.eat();      // all done: the rabbit eats its carrot before the page moves on
          setNavActive(true);
          killOv();
        } else { activate(); mtgOst(slide.data.ost); busy = false; opts.enable(true); }
      });
      return;
    }
    tries++; state.attempts = tries; busy = true; opts.enable(false);
    if(tries>=3)opts.lockTo(bl.answer);
    opts.wiggle(b); mtgWrong(true); setSwMood("tryagain");
    SwiftPAL.emit("seq_fill_wrong", { slide_id: slide.id, blank: bi, attempt: tries, picked: v });
    mtgRun(async()=>{
      await mtgWait(450, tok);
      if(tries === 1){ mtgOst(bl.wa1_ost || d.ost); await mtgSay(bl.wa1, tok); }
      else if(tries === 2){
        state.hintUsed = true;
        if(bl.pre_hint){ mtgOst(mtgText(bl.pre_hint)); await mtgSay(bl.pre_hint, tok); }
        mtgOst(mtgText(bl.hint));
        await hintPopup(bl);
        mtgOst(bl.after_hint_ost || mtgText(bl.after_hint) || d.ost);
        if(bl.after_hint) await mtgSay(bl.after_hint, tok);
      } else { mtgOst(mtgText(bl.wa3)); state.scaffoldLevel = 3; await mtgSay(bl.wa3, tok); mtgGuideTo(opts, bl.answer); }
      busy = false; opts.enable(true);
      if(tries >= 3) opts.cells.forEach(c => { if(c.classList.contains("faded")) c.disabled = true; });
    });
  }

  mtgRun(async()=>{
    await mtgWait(60, tok);
    seatAnimal(d.intro ? 0 : lastFilledBefore(blanks[0]));
    if(slide.id === "G4") branch = mtgBranch(stage, strip);
    placeFood();
    await mtgWait(350, tok);
    if(d.intro){
      for(const c of d.intro){
        mtgAlive(tok);
        if(c.reveal != null){ boxes[c.reveal].classList.remove("hidden"); mtgPulse(boxes[c.reveal], "glow", 700); }
        const voDone = mtgSay(c.vo, tok);
        if(c.hop) await hopTo(c.hop);
        await voDone;
      }
    }
    activate();
    await playQ();
    opts.row.classList.remove("hidden");
    busy = false; opts.enable(true);
  });
}};

/* =====================================================================================
   SPACE_PODS — independent game «अंतरिक्ष की सैर» (deck slides 12–16)
   Menu (2s / 5s / 10s) → 3 rounds each → back to the menu with a badge → all 3 done → next slide.
   R6 (SME: "playful, responsive, less VO"): the menu plays only its title line and its cards float;
   10 s idle → the cards call, then one short choose line. The first round of the game says who is
   seated and demonstrates once; later rounds play straight on under soft space music. A wrong seat
   is an engine sputter with smoke (no VO); every third wrong try, or 10 s idle, a faint ghost of the
   next animal floats to its pod and back. A full row chimes and lifts off at once. Waiting animals
   travel between places on the ground instead of wiggling on the spot.
   ===================================================================================== */
/* the game's own music: a soft loop that steps back under every spoken line */
const mtgSpaceMusic = {
  el: null, vol: 0, want: 0, timer: 0, BASE: .2, LOW: .06,
  start(){
    if(!this.el){ const s = "assets/Audio/bgm_space." + AUDIO_EXT; this.el = new Audio((typeof _av === "function") ? _av(s) : s); this.el.loop = true; this.el.volume = 0; }
    this.want = this.BASE; this.el.play().catch(()=>{});
    if(!this.timer) this.timer = setInterval(()=> this.tick(), 50);
  },
  duck(on){ if(this.want) this.want = on ? this.LOW : this.BASE; },
  stop(){ this.want = 0; },
  tick(){
    if(!this.el) return;
    this.vol += (this.want - this.vol) * (this.want < this.vol ? .35 : .08);
    if(Math.abs(this.want - this.vol) < .003) this.vol = this.want;
    try{ this.el.volume = Math.max(0, Math.min(1, this.vol)); }catch(e){}
    if(!this.want && this.vol < .004){ this.el.pause(); clearInterval(this.timer); this.timer = 0; }
  }
};
/* The space game's scenery: a sky per screen (menu, 2s, 5s, 10s — art_keyed/sc_space_*.svg, cross-faded), a planet
   per screen floating in the top-left corner (the menu's ringed pink planet, Mars, Jupiter, Saturn), twinkling stars
   and now and then a shooting star. */
const MTG_SPACE_THEMES = ["menu", "l2", "l5", "l10"];
const MTG_PLANETS = {
  menu: `<defs><linearGradient id="plP"><stop stop-color="#f9c6e6"/><stop offset="1" stop-color="#b391db"/></linearGradient></defs>
    <g transform="rotate(-24)"><circle r="74" fill="url(#plP)"/><path d="M-65-30q65 35 130 0M-73 3q73 35 146 0M-62 39q62 23 124 0" fill="none" stroke="#f6d2f1" stroke-width="7" opacity=".4"/>
    <ellipse rx="112" ry="24" fill="none" stroke="#ddc6ff" stroke-width="13" transform="rotate(-8)"/></g>`,
  l2: `<defs><radialGradient id="plM" cx="35%" cy="30%"><stop stop-color="#ffb38a"/><stop offset=".6" stop-color="#e0643a"/><stop offset="1" stop-color="#9c3420"/></radialGradient><clipPath id="plMc"><circle r="72"/></clipPath></defs>
    <circle r="72" fill="url(#plM)"/>
    <g clip-path="url(#plMc)"><g class="pl-craters" fill="#b84a2a" opacity=".5">${[-144,0,144].map(o=>`<circle cx="${o-24}" cy="-12" r="14"/><circle cx="${o+22}" cy="20" r="10"/><circle cx="${o-8}" cy="36" r="7"/><circle cx="${o+40}" cy="-28" r="6"/><circle cx="${o+60}" cy="8" r="9"/>`).join("")}</g></g>
    <path d="M-38-58q38-18 76 0q-38 10-76 0Z" fill="#fff2ea" opacity=".85"/>`,
  l5: `<defs><clipPath id="plJc"><circle r="84"/></clipPath><radialGradient id="plJs" cx="35%" cy="30%"><stop stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#5a2b14" stop-opacity=".35"/></radialGradient></defs>
    <g clip-path="url(#plJc)"><g class="pl-bands">   <!-- bands far wider than the planet: the drift never shows their end (it used to bare half the disc) --><rect x="-800" y="-84" width="1600" height="168" fill="#f3d7a8"/>
    ${[["#d89a62",-62,14],["#e9c08c",-40,10],["#c47a45",-18,16],["#f6dcb2",4,10],["#cf8a55",18,14],["#e5b37e",38,10],["#b86e3d",56,14]].map(([c,y,h])=>`<rect x="-800" y="${y}" width="1600" height="${h}" fill="${c}"/>`).join("")}
    <ellipse cx="26" cy="30" rx="20" ry="11" fill="#c8513a" stroke="#f0b190" stroke-width="3"/><ellipse cx="286" cy="30" rx="20" ry="11" fill="#c8513a" stroke="#f0b190" stroke-width="3"/><ellipse cx="-234" cy="30" rx="20" ry="11" fill="#c8513a" stroke="#f0b190" stroke-width="3"/></g>
    <circle r="84" fill="url(#plJs)"/></g>`,
  l10: `<defs><radialGradient id="plS" cx="35%" cy="30%"><stop stop-color="#fff0b8"/><stop offset=".6" stop-color="#e6c066"/><stop offset="1" stop-color="#b68a3a"/></radialGradient></defs>
    <g transform="rotate(-16)"><ellipse rx="128" ry="30" fill="none" stroke="#f1dfa2" stroke-width="16" opacity=".9"/><ellipse rx="128" ry="30" fill="none" stroke="#caa860" stroke-width="3"/>
    <circle r="62" fill="url(#plS)"/><path d="M-58-18q58 12 116 0M-61 6q61 12 122 0M-54 30q54 10 108 0" fill="none" stroke="#c9a253" stroke-width="6" opacity=".45"/>
    <path d="M-128 0a128 30 0 0 0 256 0" fill="none" stroke="#f1dfa2" stroke-width="16" opacity=".95"/><path d="M-128 0a128 30 0 0 0 256 0" fill="none" stroke="#caa860" stroke-width="3"/></g>`,
};
function mtgSpaceDecor(universe){
  const pl = mtgEl("div", "sp-planets");
  MTG_SPACE_THEMES.forEach(k => { const w = mtgEl("div", "sp-planet"); w.dataset.k = k;
    w.innerHTML = `<svg viewBox="-140 -140 280 280">${MTG_PLANETS[k]}</svg>`; pl.appendChild(w); });
  universe.appendChild(pl);
  const stars = mtgEl("div", "sp-twinkles");
  for(let i = 0; i < 30; i++){
    const t = mtgEl("i", "sp-tw" + (i % 5 ? "" : " big"));
    t.style.cssText = `left:${(i * 37.3) % 100}%;top:${4 + ((i * 53.7) % 62)}%;animation-duration:${1.8 + (i % 7) * .35}s;animation-delay:${-(i * .41) % 3}s`;
    stars.appendChild(t);
  }
  ["a","b"].forEach(k => stars.appendChild(mtgEl("i", "sp-shoot " + k)));
  universe.appendChild(stars);
}
SlideModules.SPACE_PODS = { mount(host, slide){
  const g = slide.data, tok = mtgToken();
  state.ownsAudio = true;
  // the engine's 7 s idle replay would re-read the prompt over the running game; the game owns its idle cues
  state.replayAudio = ()=>{};
  $("stage").classList.add("mtg-game"); document.body.classList.add("mtg-game");
  const root = mtgEl("div", "sp-root"); $("stage").appendChild(root);
  const done = new Set();
  let narrationPending=0,levelRunning=false,travel=0,introDone=false;
  const universe=mtgEl('div','sp-universe','<div class="sp-cosmos">'+MTG_SPACE_THEMES.map(k=>'<div class="sp-sky" data-k="'+k+'"></div>').join('')+'</div><div class="sp-rails"></div>');
  mtgSpaceDecor(universe);universe.dataset.theme='menu';
  universe.setAttribute('aria-hidden','true');document.body.prepend(universe);
  let scene = mtgEl("div", "sp-scene");root.appendChild(scene);
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  mtgSpaceMusic.start();
  let lastAnimal=-Infinity;
  function animalSound(cast){if(performance.now()-lastAnimal<450)return;lastAnimal=performance.now();mtgSound(cast==='sp_frog'?'sfx_frog_croak':cast==='sp_rabbit'?'sfx_space_rabbit':'sfx_space_squirrel',.16);}
  const narrationBusy = () => root.inert || isPlaying;
  function setNarrating(on){
    root.inert = on;
    root.dataset.narrating = String(on);
    root.querySelectorAll(".sp-card").forEach(card => { card.disabled = on || card.classList.contains("done"); });
    mtgSpaceMusic.duck(on);
  }
  let narrationQueue=Promise.resolve();
  const say = id=>{
    narrationPending++;
    setNarrating(true);
    const task = narrationQueue.then(()=>{
      mtgAlive(tok);
      return mtgSay(id,tok);
    }).finally(()=>{
      narrationPending--;
      if(!narrationPending && tok === _mtgTok) setNarrating(false);
    });
    narrationQueue=task.catch(()=>{});return task;
  };
  const CAST_ART={sp_frog:'spaceport_frog',sp_rabbit:'spaceport_rabbit',sp_squirrel:'spaceport_squirrel'};
  const castImg=cast=>mtgImg(CAST_ART[cast]||cast);
  const badgeAt = (cast)=> g.badge[cast] || [0.5, 0.65];
  function astronaut(cast, n, cls){
    const a = mtgEl("div", "sp-astro " + (cls || ""));
    const inner = mtgEl("div", "sp-astro-in");
    const im = mtgEl("img"); im.src = castImg(cast); im.draggable = false;im.alt='';
    const [bx, by] = badgeAt(cast);
    const bd = mtgEl("div", "sp-badge", String(n)); bd.style.left = (bx * 100) + "%"; bd.style.top = (by * 100) + "%";
    inner.appendChild(im); inner.appendChild(bd); a.appendChild(inner); a.dataset.n = n;
    return a;
  }
  /* The new sprites share a helmet-first silhouette, cropped inside the pod's glass dome. */
  function rider(cast, cls){
    const w = mtgEl("div", "sp-dome");
    const im = mtgEl("img", cls); im.src = castImg(cast); im.draggable = false; im.alt = "";
    w.appendChild(im); return w;
  }
  function seat(pod, cast, n){
    pod.classList.add("filled");
    pod.insertBefore(rider(cast, "sp-seated"), pod.firstChild);
    const nb = mtgEl("div", "sp-podnum", String(n)); pod.appendChild(nb);
    return nb;
  }
  /* particles from a pod: grey smoke from the engine (a sputter) or gold sparks (a seat) */
  function burst(pod, cls, count, rx, ry, life){
    for(let i = 0; i < count; i++){
      const p = mtgEl("span", cls);
      const ang = cls === "sp-puff" ? Math.PI/2+(i/(count-1)-.5)*Math.PI*1.1 : i/count*Math.PI*2;
      p.style.setProperty("--dx", Math.cos(ang) * rx * (.7 + Math.random()*.5) + "px"); p.style.setProperty("--dy", Math.sin(ang) * ry * (.7 + Math.random()*.5) + "px");
      p.style.animationDelay = (i * 30) + "ms";
      pod.appendChild(p); setTimeout(()=> p.remove(), life + i * 30);
    }
  }
  const shuffle = arr => { const a = arr.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------------- MENU ----------------
  let menuIdle = 0, menuNudges = 0;
  function armMenuIdle(){
    clearTimeout(menuIdle);
    if(menuNudges >= 2) return;
    menuIdle = setTimeout(async()=>{
      if(tok !== _mtgTok || levelRunning || !scene.querySelector('.sp-menu')) return;
      if(narrationBusy()){ armMenuIdle(); return; }
      menuNudges++;
      const cards = [...scene.querySelectorAll('.sp-card:not(.done)')];
      cards.forEach((c, k)=> setTimeout(()=> mtgPulse(c, 'call', 900), k * 220));   // the cards call first…
      await mtgWait(cards.length * 220 + 600, tok);
      if(levelRunning) return;
      await say(g.choose_vo).catch(()=>{});                                         // …then one short line
      armMenuIdle();
    }, g.inactivity_ms);
  }
  function menu(){
    levelRunning=false;root.removeAttribute('data-step');universe.dataset.theme='menu';root.dataset.playable='false';
    scene.innerHTML = "";menuNudges = 0;
    scene.appendChild(mtgEl("div", "sp-title big", g.title));
    const row = mtgEl("div", "sp-menu");
    g.levels.forEach((L, i)=>{
      const c = mtgEl("button", "sp-card c" + i + (done.has(i) ? " done" : "")); c.type = "button";
      c.style.setProperty("--i", i);
      c.disabled=root.inert||done.has(i);c.setAttribute('aria-label',L.label+(done.has(i)?', पूर्ण':', शुरू करें'));
      const art = mtgEl("div", "sp-card-art");
      const pod = mtgEl("img", "sp-card-pod"); pod.src = 'assets/Images/spaceport_pod.svg';pod.alt='';
      art.appendChild(rider(L.cast, "sp-card-animal")); art.appendChild(pod); art.appendChild(mtgEl("span", "sp-card-flame"));   // the rocket hovers on a little flame
      c.appendChild(art);
      c.appendChild(mtgEl("div", "sp-card-lbl", L.label));
      if(done.has(i)) c.appendChild(mtgEl("div", "sp-card-badge", "★"));
      c.onclick = ()=>{ if(c.disabled||narrationBusy()||levelRunning||tok!==_mtgTok)return;levelRunning=true;clearTimeout(menuIdle);sfxTap();mtgSound('sfx_space_ready',.18);runLevel(i); };
      row.appendChild(c);
    });
    scene.appendChild(row);
  }

  // ---------------- ROUND ----------------
  function createDock(L, r, world){
      let resolve,reject;
      const completed=new Promise((yes,no)=>{resolve=yes;reject=no;});
      const R = L.rounds[r];
      const scene=mtgEl('div','sp-scene');scene.dataset.dock=String(r);scene.style.left=(r*1333)+'px';scene.inert=true;
      scene.setAttribute('aria-hidden','true');world.appendChild(scene);
      const pods = mtgEl("div", "sp-pods");
      const podEls = R.seq.map((n, i)=>{
        const p = mtgEl("div", "sp-pod dd-zone"); p.dataset.i = i;
        const im = mtgEl("img", "sp-pod-img"); im.src = 'assets/Images/spaceport_pod.svg'; im.draggable = false;im.alt='';
        const engine=mtgEl('span','sp-engine');engine.setAttribute('aria-hidden','true');p.appendChild(engine);
        p.appendChild(im); pods.appendChild(p); return p;
      });
      const nums = [];
      R.prefilled.forEach(i => { nums[i] = seat(podEls[i], L.cast, R.seq[i]); podEls[i].classList.add("locked"); });
      scene.appendChild(pods);
      const ground = mtgEl("div", "sp-ground");
      const pool = shuffle(R.seq.filter((n, i) => !R.prefilled.includes(i)).concat(R.distractors));
      const slotCount = pool.length + 1;
      const gap = (1333 - 190) / slotCount;
      const slots = Array.from({length:slotCount}, (_, k) => 95 + gap * (k + .5) - 75);
      const spare = Math.floor(pool.length / 2);
      const walkers = pool.map((n, k)=>{
        const a = astronaut(L.cast, n, "walker");
        a._slot = k < spare ? k : k + 1;
        a._x = slots[a._slot]; a.dataset.home = String(a._x);
        a.style.left = (a._x + (reduced() ? 0 : 1333)) + "px";
        a.style.setProperty("--sway-delay",(-k*.7)+"s");
        ground.appendChild(a); return a;
      });
      scene.appendChild(ground);
      let finished = false, idleT = null, busyVo = true, wrongs = 0;
      let selected = null, tapLocked = false, recovering = false, dismissHint = null;
      const entryMs = 900 + (walkers.length - 1) * 180;
      // Move one astronaut at a time into a neighboring empty space so no paths cross.
      let arrival=0, pausedAt=0, pausedTotal=0, nextTrip=0;
      ground.dataset.entering="true";
      const canInteract = () => tok === _mtgTok && !finished && !busyVo && !recovering && !scene.inert &&
        !narrationBusy() && ground.dataset.entering !== "true";
      const dragging = () => !!ground.querySelector(".dragging");
      const waiting = () => walkers.filter(w => !w.classList.contains("snapped"));
      function park(w, x){
        w._x = x; w._trip = null;
        w.style.left = x + "px"; w.style.translate = "";
        w.classList.remove("travelling");
        w.querySelector("img").style.scale = "";
      }
      function startTrip(w, slot, clock){
        const to = slots[slot], dist = Math.abs(to - w._x);
        w._slot = slot; w.dataset.home = String(to);
        w._trip = {from:w._x, to, t0:clock, dur:500 + dist * 2.4, hops:Math.max(1, Math.round(dist / 150))};
        w.classList.add("travelling"); w.style.zIndex = String(7 + Math.round(Math.random() * 3));
        const img = w.querySelector("img"); if(img) img.style.scale = to < w._x ? "-1 1" : "";
      }
      function planTrip(clock){
        const available = waiting();
        if(available.some(w => w._trip)) return;
        const occupied = new Set(available.map(w => w._slot));
        const moves = available.flatMap(w => [w._slot - 1, w._slot + 1]
          .filter(slot => slot >= 0 && slot < slots.length && !occupied.has(slot))
          .map(slot => [w, slot]));
        if(!moves.length) return;
        const [walker, slot] = moves[Math.floor(Math.random() * moves.length)];
        startTrip(walker, slot, clock);
      }
      function moveAnimals(now){
        if(tok!==_mtgTok||!ground.isConnected||finished)return;
        const elapsed=now-arrival, entering=!reduced()&&elapsed<entryMs;
        const wasEntering = ground.dataset.entering === "true";
        ground.dataset.entering=String(entering);
        const paused=recovering||narrationBusy()||!!dismissHint||!!ground.querySelector(".dragging,.selected,.walker:hover,.walker:focus-visible");
        if(paused&&!pausedAt)pausedAt=now;
        if(!paused&&pausedAt){pausedTotal+=now-pausedAt;pausedAt=0;}
        const clock=now-arrival-pausedTotal;
        if(entering){
          const offset = 1333 * Math.pow(1 - elapsed / entryMs, 3);
          walkers.forEach(w => { w.style.left = (w._x + offset) + "px"; });
          nextTrip=clock+1400;
        }else if(wasEntering){
          walkers.forEach(w => { w.style.left = w._x + "px"; });
        }else if(!paused&&!reduced()){
          if(clock>=nextTrip){planTrip(clock);nextTrip=clock+1700+Math.random()*1300;}
          waiting().forEach(w=>{
            const tr=w._trip;if(!tr){w.style.left=w._x+"px";return;}
            const u=Math.min(1,(clock-tr.t0)/tr.dur),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
            w._x=tr.from+(tr.to-tr.from)*e;w.style.left=w._x+"px";
            w.style.translate="0 "+(-16*Math.abs(Math.sin(Math.PI*tr.hops*u)))+"px";
            if(u>=1)park(w,tr.to);
          });
        }
        ground.classList.toggle("motion-paused",paused);
        requestAnimationFrame(moveAnimals);
      }
      const status = mtgEl("div", "sp-status", "जानवर चुनिए, फिर खाली यान चुनिए।");
      status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite");
      scene.appendChild(status);
      function clearSelection(){
        if(selected){ selected.classList.remove("selected"); selected.setAttribute("aria-pressed", "false"); }
        selected = null;
        podEls.forEach(p => p.classList.remove("select-target"));
      }
      const needed = () => podEls.filter(p => !p.classList.contains("filled"));
      function ghost(withHand){
        if(dismissHint || finished || selected || dragging() || (!withHand && !canInteract())) return;
        const target = needed()[0]; if(!target) return;
        const n = R.seq[+target.dataset.i];
        const src = walkers.find(w => +w.dataset.n === n && !w.classList.contains("snapped"));
        if(!src) return;
        target.classList.add("cue");
        src.classList.add("hinted");
        ground.classList.add("hinting", "motion-paused");
        let timer, gh, flight;
        dismissHint = () => {
          clearTimeout(timer);
          flight?.cancel();
          gh?.remove();
          src.classList.remove("hinted");
          target.classList.remove("cue");
          ground.classList.remove("hinting");
          dismissHint = null;
        };
        if(reduced()){
          timer = setTimeout(dismissHint, 2200);
          return;
        }
        gh = astronaut(L.cast, n, "ghost");
        if(withHand){ const hand = mtgEl("img", "sp-ghost-hand"); hand.src = "assets/UI/nudge_hand_new.svg"; hand.alt = ""; gh.appendChild(hand); }
        gh.setAttribute("aria-hidden", "true");
        root.appendChild(gh);
        const sr = src.getBoundingClientRect(), tr = target.getBoundingClientRect(), rr = root.getBoundingClientRect();
        const sc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 1;
        const half = gh.offsetWidth / 2;
        const sx = (sr.left + sr.width / 2 - rr.left) / sc - half, sy = (sr.top - rr.top) / sc;
        const tx = (tr.left + tr.width / 2 - rr.left) / sc - half, ty = (tr.top - rr.top) / sc;
        // Rise clear of the ground row before moving sideways, then enter the target from below.
        const laneY = (Math.min(...waiting().map(w => w.getBoundingClientRect().top)) - rr.top) / sc - gh.offsetHeight - 14;
        const at = (o, x, y, op) => ({ offset:o, left:x + "px", top:y + "px", opacity:op });
        flight = gh.animate([at(0, sx, sy, 0), at(.16, sx, laneY, .62),
          at(.38, tx, laneY, .62), at(.48, tx, ty - 10, .62), at(.59, tx, ty - 10, .62),
          at(.68, tx, laneY, .62), at(.87, sx, laneY, .62), at(1, sx, sy, 0)],
          {duration:2800,easing:"ease-in-out",fill:"both"});
        flight.onfinish = dismissHint;
      }
      function armIdle(){
        clearTimeout(idleT);
        if(finished) return;
        idleT = setTimeout(()=>{
          if(tok !== _mtgTok || finished) return;
          ghost(false);
          armIdle();
        }, g.inactivity_ms);
      }
      async function tumble(tile, zone){
        const restoreFocus = zone.matches(":focus-visible");
        const duration = 1040, impact = .60;
        recovering = true;
        scene.inert = true;
        ground.classList.add("motion-paused");
        park(tile, slots[tile._slot]);
        tile.classList.add("falling");
        let flight;
        try{
          if(!reduced()){
            const body = tile.getBoundingClientRect(), pod = zone.getBoundingClientRect();
            const scale = body.width / tile.offsetWidth || 1;
            const x = (pod.left + pod.width / 2 - body.left - body.width / 2) / scale;
            const y = (pod.top + pod.height * .55 - body.top - body.height / 2) / scale;
            const direction = x < 0 ? 1 : -1;
            const high = -tile.offsetHeight - 40;
            const frame = (offset, dx, dy, tilt, sx, sy, easing = "ease-in-out") => ({
              offset, easing, transform:`translate(${dx}px,${dy}px) rotate(${tilt * direction}deg) scale(${sx},${sy})`,
            });
            // Travel back above the row, then fall straight into the astronaut's own space.
            flight = tile.animate([
              frame(0, x, y, 0, 1.05, 1.05),
              frame(.12, x - direction * 12, y - 22, -15, .96, 1.03),
              frame(.25, x * .85, high, 24, 1, 1),
              frame(.46, 0, high, -19, 1, 1, "cubic-bezier(.55,0,1,.45)"),
              frame(impact, 0, 0, 6, 1.10, .80, "ease-out"),
              frame(.74, 0, -33, -10, .97, 1.04, "ease-in"),
              frame(.86, 0, 0, 5, 1.06, .92),
              frame(1, 0, 0, 0, 1, 1),
            ], {duration,fill:"both"});
          }
          mtgSound("sfx_space_tumble", .55);
          await mtgWait(Math.round(duration * impact), tok);
          if(flight) burst(tile, "sp-fall-star", 5, 52, -36, 360);
          mtgPulse(tile, "fall-impact", 380);
          await mtgWait(Math.round(duration * (1 - impact)), tok);
        } finally {
          flight?.cancel();
          tile.classList.remove("falling");
          recovering = false;
          if(tok === _mtgTok && !finished){
            scene.inert = false;
            if(restoreFocus) tile.focus({preventScroll:true});
          }
        }
      }
      function gradeDrop(zone, tile){
          if(!canInteract()||!podEls.includes(zone))return;
          if(zone.classList.contains("filled") || tile.classList.contains("snapped")) return;
          dismissHint?.();
          clearSelection();
          if(tok !== _mtgTok || finished) return;
          clearTimeout(idleT);
          const i = +zone.dataset.i, n = +tile.dataset.n;
          if(R.seq[i] === n){
            tile.classList.add("snapped"); tile._trip = null;
            tile.tabIndex = -1; tile.setAttribute("aria-disabled", "true");
            zone.tabIndex = -1; zone.setAttribute("aria-disabled", "true");
            zone.setAttribute("aria-label", String(n) + ", भरा हुआ यान");
            status.textContent = "सही! " + n;
            mtgSound('sfx_space_dock',.18); setTimeout(()=> mtgSound('sfx_space_twinkle',.32), 90);
            nums[i] = seat(zone, L.cast, n);
            mtgPulse(nums[i], "glow", 1200); mtgPulse(zone, "snap", 600); burst(zone, "sp-spark", 9, 120, 90, 800);
            say(`vo_g_n_${n}`).catch(()=>{});            // the number, said once — the counting itself
            SwiftPAL.emit("space_drop_correct", { slide_id: slide.id, step: L.step, round: r + 1, n });
            if(!needed().length) complete(); else armIdle();
          } else {
            wrongs++;
            status.textContent = "फिर कोशिश कीजिए।";
            mtgPulse(zone, "sputter", 950); burst(zone, "sp-puff", 12, 70, 46, 900);
            SwiftPAL.emit("space_drop_wrong", { slide_id: slide.id, step: L.step, round: r + 1, n, pod: i });
            mtgRun(async()=>{
              await tumble(tile, zone);
              if(wrongs % g.ghost_after_wrong === 0) ghost(false);
              armIdle();
            });
          }
      }
      const keyActivate = fn => e => {
        if(e.key === "Enter" || e.key === " "){ e.preventDefault(); fn(); }
      };
      podEls.forEach((p, i) => {
        const filled = p.classList.contains("filled");
        p.setAttribute("role", "button"); p.tabIndex = filled ? -1 : 0;
        p.setAttribute("aria-disabled", String(filled));
        p.setAttribute("aria-label", filled ? String(R.seq[i]) + ", भरा हुआ यान" : "खाली यान " + (i + 1));
        const activate = () => {
          if(!canInteract() || !selected || tapLocked || dragging() || p.classList.contains("filled")) return;
          tapLocked = true; gradeDrop(p, selected);
          setTimeout(() => { tapLocked = false; }, 650);
        };
        p.onclick = activate; p.onkeydown = keyActivate(activate);
      });
      walkers.forEach(w=>{
        w.setAttribute("role", "button"); w.setAttribute("aria-pressed", "false"); w.tabIndex = 0;
        w.setAttribute("aria-label", String(w.dataset.n) + ", जानवर चुनिए");
        const select = () => {
          if(!canInteract() || dragging() || w.classList.contains("snapped")) return;
          dismissHint?.();
          const wasSelected = selected === w; clearSelection();
          if(!wasSelected){
            animalSound(L.cast);
            selected = w; w.classList.add("selected"); w.setAttribute("aria-pressed", "true");
            needed().forEach(p => p.classList.add("select-target"));
            status.textContent = w.dataset.n + " चुना। अब खाली यान चुनिए।";
            armIdle();
          }
        };
        // The engine distinguishes taps from drags for mouse and touch, including preventDefault.
        const gate=e=>{if(!canInteract()||dragging()){e.preventDefault();e.stopImmediatePropagation();}};
        w.addEventListener("mousedown",gate,true);w.addEventListener("touchstart",gate,{capture:true,passive:false});
        makeDraggable(w, gradeDrop, {onTap:select, onPick:()=>{
          dismissHint?.();clearSelection();animalSound(L.cast);armIdle();
        }});
        w.onkeydown = keyActivate(select);
      });
      async function complete(){
        finished = true;root.dataset.playable='false'; dismissHint?.(); clearTimeout(idleT);
        try{
          await mtgWait(300, tok);
          SwiftPAL.emit("space_round_done", { slide_id: slide.id, step: L.step, round: r + 1 });
          // a chime, a ripple of cheer along the row, then straight up — no closing line
          mtgSound('sfx_space_chime',.34);
          for(let i = 0; i < 5; i++){ mtgPulse(nums[i], "glow", 700); mtgPulse(podEls[i], "cheer", 650); await mtgWait(120, tok); }
          await narrationQueue;
          scene.inert=true;
          const hasNext=r<L.rounds.length-1;
          const cameraMs=reduced()?80:3800;
          podEls.forEach(p=>p.classList.add('engine-on','rumble'));
          mtgSound('sfx_space_ignite',.16);
          await mtgWait(reduced()?40:520,tok);
          for(let i=0;i<podEls.length;i++){
            const pod=podEls[i];pod.classList.remove('rumble');pod.classList.add('fly');burst(pod,"sp-puff",6,80,30,800);
            if(i===0)mtgSound('sfx_space_launch',.2);
            if(i===0&&hasNext){
              root.dataset.travelling='true';travel++;universe.style.setProperty('--travel',travel);
              world.style.transform=`translateX(${-(r+1)*1333}px)`;
              mtgSound('sfx_space_travel',.18);
            }
            await mtgWait(reduced()?40:110,tok);
          }
          walkers.filter(w => !w.classList.contains("snapped")).forEach(w => w.classList.add("leave"));
          mtgSound('sfx_space_flyby',.17);
          // Camera started with the first launch; the rockets stay in view long enough to leave
          // the ground before the next dock takes focus.
          await mtgWait(hasNext?Math.max(1100,cameraMs-600):1300,tok);
          root.dataset.travelling='false';scene.classList.remove('active');scene.setAttribute('aria-hidden','true');
          resolve();
        } catch(e){ reject(e); }
      }
      return {run:()=>{
        root.dataset.step=L.step;root.dataset.playable='false';root.dataset.set=String(r);
        scene.inert=false;scene.classList.add('active');scene.removeAttribute('aria-hidden');
        arrival=performance.now();requestAnimationFrame(moveAnimals);
        if(r>0)mtgSound('sfx_space_ready',.14);
        mtgRun(async()=>{
        await mtgWait(300, tok);
        const settle=()=>mtgWait(reduced()?0:Math.max(0,arrival+entryMs-performance.now()),tok);
        if(!introDone && R.vo){
          // once per game: who is already seated, then one demonstration with one short line
          introDone = true; busyVo = true;
          R.prefilled.forEach((i, k)=> setTimeout(()=>{ mtgPulse(podEls[i], "cheer", 700); mtgPulse(nums[i], "glow", 1200); }, 500 + k * 450));
          await say(R.vo);
          await settle();
          ghost(true); await say(g.guide_vo);
        } else await settle();
        busyVo = false;
        root.dataset.playable='true';
        armIdle();
        });
        return completed;
      }};
  }

  async function runLevel(i){
    const L = g.levels[i];
    scene.innerHTML='';
    const heading=mtgEl('div','sp-title sp-fixed-title',L.label);root.appendChild(heading);
    universe.dataset.theme='l'+L.step;                                     // this game's own sky and planet
    const world=mtgEl('div','sp-world');root.appendChild(world);
    const docks=L.rounds.map((_,r)=>createDock(L,r,world));
    try{
      for(const dock of docks)await dock.run();
    } catch(e){ if(e !== MTG_STOP) console.error(e); return; }
    world.remove();heading.remove();
    done.add(i);
    menu();
    mtgRun(async()=>{
      if(done.size < g.levels.length){ await say(L.done); armMenuIdle(); return; }
      await say(g.all_done_vo);
      await mtgWait(600, tok);
      root.remove();
      universe.remove();mtgStopFoley();mtgSpaceMusic.stop();
      $("stage").classList.remove("mtg-game"); document.body.classList.remove("mtg-game");
      completeSlide(true);
    });
  }

  setNarrating(true);
  menu();
  mtgRun(async()=>{ await mtgWait(400, tok);await say(g.title_vo);armMenuIdle(); });
}};
/* leaving the game by any other route (dev jump) must not strand the full-screen layer */
(function(){ const _m = mountSlide; window.mountSlide = mountSlide = function(i){
  _mtgTok++;
  { const nb = document.getElementById("navBtn"); if(nb) nb.classList.remove("vo-wait"); }
  document.querySelectorAll('.sp-universe').forEach(e=>e.remove());
  if(CARD.slides[i] && CARD.slides[i].type !== "SPACE_PODS"){ document.querySelectorAll(".sp-root, .sf-hint-ov").forEach(e => e.remove()); $("stage").classList.remove("mtg-game"); document.body.classList.remove("mtg-game"); mtgSpaceMusic.stop(); }
  return _m(i);
}; })();
