(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement, stage = document.querySelector('.dawn');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width:760px)');
  const lines = [
    '把模糊的问题，变成可验证的答案。',
    '知道哪些决定，不能交给模型。',
    '沿着调用记录，找到出错的那一步。',
    '用同一组问题，检验改动的得失。',
    '让下一个人，也能复现这次故障。'
  ];
  let index = 0, timer, paused = motion.matches, visible = true;
  let frameId = 0, last = 0, clock = 0;
  function play(animate = true) {
    clearTimeout(timer);
    const running = !paused && visible && !document.hidden;
    stage.classList.toggle('paused', !running);
    if (!running) { cancelAnimationFrame(frameId); frameId = last = 0; }
    else if (!frameId) frameId = requestAnimationFrame(frame);
    $('ideaMotion').textContent = paused ? '▶' : 'Ⅱ';
    $('ideaMotion').setAttribute('aria-label', paused ? '继续首屏动效' : '暂停首屏动效');
    $('ideaCount').textContent = '0'+(index+1)+' / 05';
    const line = lines[index];
    $('ideaLink').setAttribute('aria-label', line + ' 查看对应案例');
    let n = running && animate ? 1 : line.length;
    function tick() {
      $('idea').textContent = line.slice(0,n);
      $('ideaLink').classList.toggle('typing', n < line.length);
      if (!running) return;
      if (n < line.length) { n++; timer = setTimeout(tick,84); }
      else timer = setTimeout(() => step(1),4800);
    }
    tick();
  }
  function step(delta) { index = (index+delta+lines.length)%lines.length; play(); }
  $('nextIdea').onclick = () => step(1);
  $('previousIdea').onclick = () => step(-1);
  $('ideaMotion').onclick = () => { paused=!paused; play(false); };
  $('ideaLink').onclick = () => document.querySelector('#edge-flow [data-step="'+index+'"]').click();
  motion.addEventListener('change', () => { paused=motion.matches; play(); });
  document.addEventListener('visibilitychange', () => play(false));
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting !== visible) { visible = entry.isIntersecting; play(false); }
  }).observe(stage);
  play();

  const words = ['Java','幂等','Spring Boot','RAG','工具调用','Agent','MySQL','工程判断','SSE','上下文','Redis','评测','LangGraph','Vue 3','并发','检索','SQL','事务','可观测性','AOP','定位偏差','回归测试','Trace','Python'];
  function rain() {
    const layer = $('keywords');
    layer.replaceChildren();
    const cols = small.matches ? 5 : 7;
    for(let i=0;i<cols*3;i++) {
      const node=document.createElement('span'), col=i%cols;
      node.textContent=words[(i*7)%words.length];
      const offset=((Math.floor(i/cols)+((col*19)%11)/11)/3);
      const duration=(small.matches?5:8)+(col*3)%5;
      node.style.left=(small.matches ? 3+col*18 : (innerWidth<=1030?57:48)+col*(innerWidth<=1030?5.7:7.2))+'%';
      node.style.setProperty('--pos', offset*98+'%');
      node.style.opacity= String(.33 + (i%4)*.095);
      node.style.animationDuration=duration+'s';
      node.style.animationDelay=-duration*offset+'s';
      layer.append(node);
    }
  }
  rain();
  // 预绘山脊，逐帧移动各层。页面不可见时暂停时钟。
  const canvas=$('landscape'), c=canvas.getContext('2d');
  const layers = [];
  function frame(now) {
    if (!last || now-last >= 1000/30-1) {
      if(last) clock += Math.min(now-last,90)/1000;
      last=now;
      paint();
    }
    frameId=requestAnimationFrame(frame);
  }
  function rebuild(){layers.length=0;paint()}
  function paint() {
    const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
    if(!w||!h)return;
    if (canvas.width!==Math.round(w*d) || canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
    const night=root.dataset.theme==='dark', mobile=small.matches;
    const cx=w*(mobile?.68:.765),cy=h*((mobile?.425:.385)-.052*Math.sin(clock*.49)),r=h*(mobile?.19:.157);
    function gradient(g,a,b){g.addColorStop(0,a);g.addColorStop(1,b);return g}
    const halo=gradient(c.createRadialGradient(cx,cy,r*.76,cx,cy,r*2.9),night?'#eead6b55':'#ffcc8177','#ffda8000');
    c.fillStyle=halo;c.fillRect(0,0,w,h);
    function circle(rad){c.beginPath();c.arc(cx,cy,rad,0,Math.PI*2)}
    for(const factor of [1.16,1.47,2.13]){
      c.lineWidth=.75; c.strokeStyle=night?'#eec38455':'#bd72444a';circle(r*(factor+.067*Math.sin(clock*1.1+factor*4)));c.stroke();
    }
    circle(r);c.fillStyle=gradient(c.createLinearGradient(cx,cy-r,cx,cy+r),night?'#fff4ca':'#ff8054',night?'#f5ac67':'#ffcd84');c.fill();
    c.save();c.clip();c.lineWidth=.75;c.strokeStyle='#fff7e488';
    for(let i=0;i<17;i++){c.beginPath();c.moveTo(cx-r,cy+i*r/17);c.lineTo(cx+r,cy+i*r/17);c.stroke()}
    c.restore();
    // 沿日光漂浮的金色微粒。
    for(let j=0;j<42;j++) {
      const px = cx+r*(3.45*Math.sin(8.3*j)+.22*Math.sin(clock*.72+j));
      const py = h*(.82-((j*.317+clock*.048)%1)*.78);
      c.fillStyle=night?'#ffe5a5':'#da8430';
      c.globalAlpha=.32+.27*Math.sin(j*2+clock*2);
      c.beginPath(); c.arc(px,py,(j%3)*.55+1,0,Math.PI*2);c.fill();
    }
    c.globalAlpha=1;
    const start=mobile?0:Math.max(w*.34,cx-h*.94),width=w-start;
    const colors=night?['#426260','#2a5254','#1c4043','#0c3035','#082428']:['#bed6c7','#8db8a9','#538f82','#28695f','#10463f'];
    for(let layer=0;layer<5;layer++){
      const n=layer,lines=mobile?22:37;
      if (!layers[n]) {
        const layerCanvas=document.createElement('canvas');
        layerCanvas.width=Math.ceil((width+136)*d);
        layerCanvas.height=Math.ceil((h*.85+36)*d);
        const brush=layerCanvas.getContext('2d');
        brush.setTransform(d,0,0,d,(66-start)*d,-h*.15*d);
        const edge = (t,k) => {
          const x=t+.085*k;
          const fold=.068*Math.sin(x*8+n*1.75)+.039*Math.cos(x*15-n)+.015*Math.sin(x*28+2*n)+.006*Math.sin(x*53);
          return h*(.45+n*.093+fold*(1-k*.27)+.18*(1-t)+k*.23);
        };
        for(let i=0;i<=lines;i++){
          brush.beginPath();
          for(let x=-64;x<=width+68;x+=3){
            const y=edge(x/width,i/lines);
            if(x===-64)brush.moveTo(start+x,y);else brush.lineTo(start+x,y);
          }
          if(!i){
            brush.lineTo(w+68,h+30);brush.lineTo(start-64,h+30);brush.closePath();brush.fillStyle=colors[n];brush.fill();
          }else{
            brush.strokeStyle=i%6===0?'#f8e7ae8c':'#c6efdb61';brush.lineWidth=i%6===0?.95:.57;brush.stroke();
          }
        }
        layers[n]=layerCanvas;
      }
      const dx=(mobile?14:28)*(1+n*.16)*Math.sin(clock*(.45+.055*n)+n*1.5);
      const dy=(mobile?4:8)*Math.sin(clock*.85+n*2.4);
      c.drawImage(layers[n],start-66+dx,h*.15+dy,layers[n].width/d,layers[n].height/d);
    }
    if(!mobile){
      c.globalCompositeOperation='destination-in';
      c.fillStyle=gradient(c.createLinearGradient(start,0,start+width*.38,0),'#0000','#000');
      c.fillRect(0,0,w,h); c.globalCompositeOperation='source-over';
    }
    c.fillStyle=night?'#eddab1':'#244941';
    for(const [x,y,s] of [[-1.66,-.48,.28],[-1.22,-.68,.2],[-2.02,-.14,.17],[-1.43,-.16,.13]]){
      const drift=Math.sin(clock*.49);
      c.save();c.translate(cx+(x+.85*drift)*r,cy+(y+.16*Math.sin(clock*1.6+x*4))*r);
      c.scale(s*r,s*r);c.rotate(-.18+.17*drift);
      const flap=.3*Math.sin(clock*5+x*7);
      c.beginPath();c.moveTo(-.72,-.25+flap);c.quadraticCurveTo(-.25,-.25+flap*.6,0,0);
      c.quadraticCurveTo(.24,-.31+flap*.6,.66,-.33+flap);c.quadraticCurveTo(.13,-.16+flap*.4,0,.14);c.quadraticCurveTo(-.3,-.16+flap*.4,-.72,-.25+flap);c.fill();c.restore();
    }
  }
  new ResizeObserver(rebuild).observe(canvas);
  new MutationObserver(rebuild).observe(root,{attributes:true,attributeFilter:['data-theme']});
  window.addEventListener('resize',rain);
  paint();
})();
