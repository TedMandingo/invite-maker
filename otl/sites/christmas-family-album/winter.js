(() => {
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const snow = document.getElementById('snowfall');
  const pen = snow.getContext('2d');
  let width = 0, height = 0, frame = 0, previous = 0;
  let flakes = [], sparks = [];
  const random = (low,high) => low + Math.random() * (high-low);
  function makeFlake() {
    return {x:random(0,width),y:random(0,height),r:random(.8,2.3),speed:random(13,38),phase:random(0,Math.PI*2)};
  }
  function resize() {
    width = innerWidth;
    height = innerHeight;
    const scale = Math.min(devicePixelRatio || 1,2);
    snow.width = Math.round(width*scale);
    snow.height = Math.round(height*scale);
    pen.setTransform(scale,0,0,scale,0,0);
    flakes = Array.from({length:Math.min(90,Math.round(width/10))},makeFlake);
  }
  function glint(x,y,r,opacity) {
    pen.strokeStyle = 'rgba(255,248,217,' + opacity + ')';
    pen.lineWidth = .85;
    pen.beginPath();
    pen.moveTo(x-r,y);pen.lineTo(x+r,y);
    pen.moveTo(x,y-r*1.3);pen.lineTo(x,y+r*1.3);
    pen.stroke();
  }
  function animate(now) {
    const dt = Math.min((now-previous)/1000,.05);
    previous = now;
    pen.clearRect(0,0,width,height);
    for (const f of flakes) {
      f.y += f.speed*dt;
      f.x += (4 + Math.sin(now*.0007+f.phase)*11)*dt;
      if (f.y>height+4) { f.y=-4; f.x=random(0,width); }
      if (f.x>width+4) f.x=-4;
      const shimmer = (1 + Math.sin(now*.0022+f.phase))/2;
      pen.fillStyle = 'rgba(255,255,251,' + (.28+.62*shimmer) + ')';
      pen.beginPath();pen.arc(f.x,f.y,f.r,0,Math.PI*2);pen.fill();
      if (shimmer>.93 && f.r>1.3) glint(f.x,f.y,2*f.r,shimmer*.85);
    }
    sparks = sparks.filter(p=>p.life>0);
    for (const p of sparks) {
      p.life-=dt;
      p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=105*dt;
      glint(p.x,p.y,p.size*Math.min(1,p.life*2),Math.max(0,p.life));
    }
    frame = requestAnimationFrame(animate);
  }
  function run() {
    cancelAnimationFrame(frame);
    pen.clearRect(0,0,width,height);
    previous = performance.now();
    if (!quiet.matches && !document.hidden) frame=requestAnimationFrame(animate);
  }
  window.addEventListener('snow-puff',({detail})=>{
    if (quiet.matches) return;
    for(let i=0;i<detail.n;i++) sparks.push({x:detail.x,y:detail.y,life:random(.45,1),dx:random(-110,110),dy:random(-125,-20),size:random(1.2,4)});
    if (sparks.length>130) sparks.splice(0,sparks.length-130);
  });
  resize();run();
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',run);
  quiet.addEventListener('change',run);

  const ice = new Image();
  const layers = [];
  function paint(layer, ctx) {
    ctx.clearRect(0,0,layer.width,layer.height);
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='rgba(225,235,241,.55)';
    ctx.fillRect(0,0,320,400);
    if (ice.complete && ice.naturalWidth) {
      ctx.globalAlpha=.84;
      ctx.drawImage(ice,0,0,320,400);
      ctx.globalAlpha=1;
    }
    ctx.globalCompositeOperation='destination-out';
    const windowInIce=ctx.createRadialGradient(155,172,12,155,172,186);
    windowInIce.addColorStop(0,'rgba(0,0,0,.55)');
    windowInIce.addColorStop(1,'transparent');
    ctx.fillStyle=windowInIce;
    ctx.fillRect(0,0,320,400);
  }
  for(const layer of document.querySelectorAll('.frost')) {
    const stamp=layer.closest('.stamp-button');
    const ctx=layer.getContext('2d');
    const brushed=new Set();
    layers.push({layer,ctx,untouched:()=>!brushed.size});
    let active=null, first, last, moved, blockClick=false;
    function point(event) {
      const r=layer.getBoundingClientRect();
      return {x:(event.clientX-r.left)*320/r.width,y:(event.clientY-r.top)*400/r.height};
    }
    function erase(p) {
      const radius=36;
      const gradient=ctx.createRadialGradient(p.x,p.y,radius*.53,p.x,p.y,radius);
      gradient.addColorStop(0,'black');gradient.addColorStop(1,'transparent');
      ctx.fillStyle=gradient;
      ctx.fillRect(p.x-radius,p.y-radius,2*radius,2*radius);
      for(let y=Math.max(0,Math.floor((p.y-radius)/16));y<Math.min(25,(p.y+radius)/16);y++){
        for(let x=Math.max(0,Math.floor((p.x-radius)/16));x<Math.min(20,(p.x+radius)/16);x++){
          if(Math.hypot(x*16+8-p.x,y*16+8-p.y)<radius*.83)brushed.add(y*20+x);
        }
      }
    }
    layer.addEventListener('pointerdown',event=>{
      if(!event.isPrimary || event.button!==0 || stamp.classList.contains('collected')) return;
      active=event.pointerId;first=last=point(event);moved=false;blockClick=false;
      layer.setPointerCapture(active);
      erase(last);
    });
    layer.addEventListener('pointermove',event=>{
      if(active!==event.pointerId) return;
      const p=point(event);
      const n=Math.max(1,Math.ceil(Math.hypot(p.x-last.x,p.y-last.y)/9));
      if(Math.hypot(p.x-first.x,p.y-first.y)>5)moved=true;
      for(let i=1;i<=n;i++)erase({x:last.x+(p.x-last.x)*i/n,y:last.y+(p.y-last.y)*i/n});
      last=p;
      if(moved)window.dispatchEvent(new CustomEvent('snow-puff',{detail:{x:event.clientX,y:event.clientY,n:2}}));
    });
    layer.addEventListener('pointerup',event=>{
      if(active!==event.pointerId)return;
      active=null;
      blockClick=moved;
      if(moved && brushed.size>=54)stamp.dispatchEvent(new Event('stamp-rubbed'));
    });
    layer.addEventListener('pointercancel',()=>{active=null;blockClick=false});
    stamp.addEventListener('click',event=>{
      if(blockClick && event.detail!==0){event.stopImmediatePropagation();blockClick=false;}
    },true);
    paint(layer,ctx);
  }
  ice.onload=()=>layers.forEach(({layer,ctx,untouched})=>{if(untouched())paint(layer,ctx)});
  ice.src='assets/frost.webp';
})();
