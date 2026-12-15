(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function el(tag,attrs,html){var e=document.createElement(tag);if(attrs)for(var k in attrs){if(k==='class')e.className=attrs[k];else e.setAttribute(k,attrs[k]);}if(html!=null)e.innerHTML=html;return e;}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function wait(ms){return new Promise(function(r){setTimeout(r,reduce?0:ms);});}
var GH='https://github.com/yang-cloud-0/';

/* ---------- theme & motion ---------- */
var root=document.documentElement, themeBtn=$('#themeBtn'), motionBtn=$('#motionBtn');
function motionOff(){return root.dataset.motion==='off';}
window.portfolioMotion={isOff:motionOff};
function syncMotionBtn(){
  if(!motionBtn)return;
  var on=!motionOff();
  motionBtn.setAttribute('aria-pressed',String(on));
  motionBtn.textContent=on?'动效':'已停';
}
if(motionBtn){
  motionBtn.addEventListener('click',function(){
    root.dataset.motion=motionOff()?'on':'off';
    try{localStorage.setItem('portfolio-motion',root.dataset.motion);}catch(e){}
    syncMotionBtn();
    window.dispatchEvent(new CustomEvent('portfolio-motion-change',{detail:{off:motionOff()}}));
  });
  syncMotionBtn();
}
var systemTheme=matchMedia('(prefers-color-scheme: dark)');
var themeOverride;
try{
  var saved=localStorage.getItem('theme');
  if(saved==='light'||saved==='dark')themeOverride=saved;
}catch(e){}
function isDark(){
  return themeOverride ? themeOverride==='dark' : systemTheme.matches;
}
function updateThemeButton(){
  root.dataset.theme=isDark()?'dark':'light';
  themeBtn.setAttribute('aria-pressed', String(isDark()));
  themeBtn.textContent=isDark()?'☾':'☀';
}
themeBtn.addEventListener('click',function(){
  themeOverride=isDark()?'light':'dark';
  try{localStorage.setItem('theme',themeOverride);}catch(e){}
  updateThemeButton();
});
systemTheme.addEventListener('change',updateThemeButton);
updateThemeButton();

/* ---------- hero project highlights ---------- */
(function(){
  var host=$('#hero-stream'), toggle=$('#stream-toggle');
  var cards=$$('.stream-card',host).map(function(card){
    var copy=$('.stream-copy',card);
    var output=el('span',{class:'stream-output','aria-hidden':'true'});
    copy.after(output);
    return {
      card:card,output:output,text:copy.textContent,
      milestones:$$('[data-scene-step]',card).map(function(node){
        return {node:node,at:Number(node.dataset.sceneStep)};
      }),
    };
  });
  var length=Math.max.apply(null,cards.map(function(item){return item.text.length;}));
  var START=8;
  var shown=START, paused=false, timer, started=false;

  function render(){
    clearTimeout(timer);
    var off=root.dataset.motion==='off';
    var finished=shown>=length;
    var playing=started&&!finished&&!paused&&!off&&!document.hidden;
    toggle.hidden=off;
    toggle.textContent=finished?'重播':paused?'继续':'暂停';
    toggle.setAttribute('aria-label',toggle.textContent+'项目亮点');
    var progress=off?1:Math.min(1,shown/length);
    cards.forEach(function(item){
      item.card.style.setProperty('--scene-progress',progress);
      item.milestones.forEach(function(milestone){
        milestone.node.classList.toggle('is-pending',progress<milestone.at);
      });
      if(off||shown>=item.text.length){
        delete item.card.dataset.typing;
        item.output.textContent='';
        return;
      }
      item.card.dataset.typing=playing?'playing':'paused';
      item.output.textContent=item.text.slice(0,shown);
    });
    if(playing)timer=setTimeout(function(){
      shown++;
      render();
    },22);
  }
  toggle.addEventListener('click',function(){
    if(shown>=length)shown=START;
    else paused=!paused;
    render();
  });
  document.addEventListener('visibilitychange',render);
  window.addEventListener('portfolio-motion-change',function(){if(!motionOff()&&shown>=length)shown=START;render();});
  // 滚动到「项目亮点」进入视口后才开始流式输出，避免用户在下方时才打完
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting&&!started){started=true;render();}
      });
    },{threshold:.35});
    io.observe(host);
  }else{
    started=true;
  }
  render();
})();

/* ---------- game preview dock ---------- */
(function(){
  var dock=$('#game-dock'), trigger=$('.game-trigger',dock), preview=$('#game-preview');
  // 滚动到游戏区时展示约 2.6 秒预览，随后自动收进右侧竖排按钮；悬停或点击仍可展开
  var intro=false;
  var hovered=false, expanded=false, hideTimer;

  function update(){
    var visible=intro||hovered||expanded;
    trigger.setAttribute('aria-expanded',String(visible));
    preview.hidden=!visible;
  }
  function close(){
    clearTimeout(hideTimer);
    intro=hovered=expanded=false;
    update();
  }
  dock.addEventListener('pointerenter',function(e){
    if(e.pointerType!=='mouse')return;
    hovered=true;
    update();
  });
  dock.addEventListener('pointerleave',function(e){
    if(e.pointerType!=='mouse')return;
    intro=hovered=false;
    update();
  });
  trigger.addEventListener('click',function(e){
    if(hovered&&e.detail>0){
      preview.click();
      return;
    }
    intro=false;
    expanded=!expanded;
    update();
  });
  dock.addEventListener('focusout',function(e){
    if(e.relatedTarget&&!dock.contains(e.relatedTarget)){
      expanded=false;
      update();
    }
  });
  document.addEventListener('pointerdown',function(e){
    if(!dock.contains(e.target))close();
  });
  dock.addEventListener('keydown',function(e){
    if(e.key==='Escape'){
      close();
      trigger.focus();
    }
  });
  preview.addEventListener('click',close);
  if(!reduce&&matchMedia('(min-width:1180px)').matches){
    var games=$('#games'), fired=false;
    function previewOnce(){
      if(fired)return;
      if(!games)return;
      var r=games.getBoundingClientRect();
      if(r.top<innerHeight*.8&&r.bottom>0){
        fired=true;
        intro=true;update();
        hideTimer=setTimeout(function(){intro=false;update();},2600);
      }
    }
    window.addEventListener('scroll',previewOnce,{passive:true});
    setTimeout(previewOnce,600);
  }
  update();
})();

/* ---------- lightbox ---------- */
var lb=$('#lb'),lbi=$('img',lb);
$$('.shots button').forEach(function(button){
  button.addEventListener('click',function(){
    var image=$('img',button);
    lbi.src=image.currentSrc||image.src;
    lbi.alt=image.alt;
    lb.showModal();
  });
});
$('.x',lb).addEventListener('click',function(){lb.close();});
lb.addEventListener('click',function(e){if(e.target===lb)lb.close();});

/* ---------- scroll progress + nav highlight ---------- */
var bar=$('#progress'),navLinks=$$('nav .links a'),nav=$('nav');
function onScroll(){
  var range=document.documentElement.scrollHeight-innerHeight;
  bar.style.width=(range>0?Math.max(0,Math.min(100,scrollY/range*100)):0)+'%';
  var cur=null, navEdge=nav.getBoundingClientRect().bottom+36;
  navLinks.forEach(function(a){if($(a.hash).getBoundingClientRect().top<=navEdge)cur=a;});
  if(range>0&&scrollY>=range-2)cur=navLinks[navLinks.length-1];
  navLinks.forEach(function(a){
    if(a===cur)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',onScroll);
onScroll();

/* ---------- demo dialog ---------- */
var dlg=$('#demo'),dTitle=$('#demoTitle'),dBody=$('#demoBody'),runId=0;
dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close();});
dlg.addEventListener('close',function(){runId++;});
document.addEventListener('click',function(e){
  var button=e.target.closest('[data-demo]');
  if(button)openDemo(button.dataset.demo,button.dataset.routeCase);
});
function openDemo(name,routeCase){
  runId++;dBody.innerHTML='';
  var d=DEMOS[name];dTitle.textContent=d.title;d.render(dBody,routeCase);
  if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
  dBody.scrollTop=0;
}
function tabs(host,list){
  var bar=el('div',{class:'tabs'}),pane=el('div',{class:'panel'});host.appendChild(bar);host.appendChild(pane);
  list.forEach(function(t,i){var b=el('button',null,esc(t[0]));b.onclick=function(){runId++;$$('button',bar).forEach(function(x){x.classList.toggle('on',x===b);});pane.innerHTML='';t[1](pane);};bar.appendChild(b);if(i===0)setTimeout(function(){b.click();});});
}
function src(files,repo){return '<div class="src">来源：'+files.map(function(f){return '<a target="_blank" rel="noopener" href="'+GH+repo+'/blob/main/'+f+'">'+esc(f.split('/').pop())+'</a>';}).join(' · ')+'</div>';}
function honest(html){return '<div class="honest">'+html+'</div>';}

var TK='backend/src/test/java/com/example/ticket/';
var DEMOS={
/* ======== DeepSearch ======== */
deepsearch:{title:'深度研搜 · 26 题派单对照回放',render:function(h,initialCase){
  h.innerHTML=honest('回放 qwen-max 的已归档派单，检索工具使用测试桩。选题可比较两版的助手、任务描述和漏派情况。')+
    '<div class="route-summary"></div><div class="route-controls"><label>选择题目 <select class="route-choice"></select></label><label class="route-filter"><input type="checkbox"> 聚焦派单差异</label><button type="button" class="mini-btn route-play">播放派单</button></div>'+
    '<div class="route-question"></div><div class="route-lanes"></div><div class="route-source"></div>';
  var opening=runId;
  fetch('demo/deepsearch-replay.json?v=2').then(function(response){
    if(!response.ok)throw new Error('无法读取评测记录');
    return response.json();
  }).then(function(data){
    if(opening!==runId)return;
    var choice=$('.route-choice',h), filter=$('.route-filter input',h), play=$('.route-play',h);
    var summary=$('.route-summary',h), lanes=$('.route-lanes',h), question=$('.route-question',h), source=$('.route-source',h);
    var cases=new Map(data.cases.map(function(c){return [c.id,c];}));
    var oldRepeats=data.cases.reduce(function(n,c){return n+c.before.repeats;},0);
    var newRepeats=data.cases.reduce(function(n,c){return n+c.after.repeats;},0);
    var coverage=data.cases.filter(function(c){return !c.after.missing.length;}).length;
    summary.innerHTML='<div><strong>'+oldRepeats+' → '+newRepeats+'</strong><span>同助手追加派单</span></div>'+
      '<div><strong>'+coverage+' / '+data.cases.length+'</strong><span>覆盖所需来源</span></div>';

    function option(value,label){
      var item=el('option',{value:value});item.textContent=label;choice.appendChild(item);
    }
    function rebuildChoices(){
      var selected=choice.value||initialCase||'db2';choice.replaceChildren();
      data.cases.filter(function(c){
        return !filter.checked || c.before.repeats!==c.after.repeats ||
          c.before.extra.join()!==c.after.extra.join() || c.before.missing.join()!==c.after.missing.join();
      }).forEach(function(c){option(c.id,c.id+' · '+c.question);});
      option('followup','续查 · 从销量到召回批次再到库存');
      if(Array.from(choice.options).some(function(o){return o.value===selected;}))choice.value=selected;
      render();
    }
    function lane(label,result){
      var part=el('section',{class:'route-lane'});
      var title=el('h4');title.textContent=label;part.appendChild(title);
      var verdict=el('p',{class:'route-verdict'});
      var text=[];
      if(result.extra.length)text.push('多派 '+result.extra.join('、'));
      if(result.missing.length)text.push('漏派 '+result.missing.join('、'));
      if(!text.length)text.push('来源匹配');
      text.push('同助手追加 '+result.repeats+' 次');verdict.textContent=text.join(' · ');part.appendChild(verdict);
      var list=el('ol');
      result.calls.forEach(function(call){
        var item=el('li',{class:'route-call'}), name=el('b'), description=el('span');
        name.textContent=call[0];description.textContent=call[1];
        item.append(name,description);list.appendChild(item);
      });
      part.appendChild(list);lanes.appendChild(part);
    }
    function render(){
      runId++;play.disabled=false;lanes.replaceChildren();
      var followup=choice.value==='followup', row=followup?data.followup:cases.get(choice.value);
      question.textContent=row.question;
      var expected=el('small');expected.textContent='所需来源 '+row.expected.join('、');question.appendChild(expected);
      if(followup){
        lane('优化前 · 未查到库存',row.before);
        lane('优化后 · 查到夹具库存',row.after);
        var result=el('p',{class:'route-outcome'});
        result.textContent='两版都派了三次。旧版引用“上一步”的药名，并假设批次号。新版传入实际药名 LAB-MED-K17 和公告批次号 BATCH-D4S-71，返回夹具库存 42 盒。';
        lanes.appendChild(result);
      }else{
        lane('对照版',row.before);lane('续查优化版',row.after);
      }
      var link=el('a',{href:followup?row.source:data.source,target:'_blank',rel:'noopener'});
      link.textContent=followup?'优化后原始记录':'查看测试条件和原始记录';source.replaceChildren(link);
      if(followup){
        var oldLink=el('a',{href:row.beforeSource,target:'_blank',rel:'noopener'});
        oldLink.textContent='优化前原始记录';source.prepend(oldLink,' · ');
      }
    }
    play.onclick=async function(){
      var playing=++runId, groups=$$('.route-lane ol',lanes).map(function(node){return Array.from(node.children);});
      play.disabled=true;groups.flat().forEach(function(item){item.classList.remove('on');item.classList.add('queued');});
      for(var i=0;i<Math.max.apply(null,groups.map(function(g){return g.length;}));i++){
        await wait(360);if(playing!==runId)return;
        groups.forEach(function(g){if(g[i]){g[i].classList.remove('queued');g[i].classList.add('on');}});
      }
      play.disabled=false;
    };
    choice.onchange=render;filter.onchange=rebuildChoices;rebuildChoices();
  }).catch(function(error){
    if(opening===runId)$('.route-summary',h).textContent=error.message;
  });
}},

/* ======== IT ticket ======== */
ticket:{title:'工单平台 · 并发与一致性实验回放',render:function(h){
  h.innerHTML=honest('<b>按 README 实测数字回放。</b>这些数字来自仓库里用 Testcontainers 起真实 MySQL / Redis / RabbitMQ 跑出的测试；网页只做动画，不连后端。状态机部分直接照搬 <code>TicketStatus.java</code> 里的转换表。');
  tabs(h,[
  ['提交幂等',function(p){
    p.innerHTML='<h4>10 个线程同时用同一个 requestId 提交</h4><p>第一道 Redis <code>SET NX EX 60</code> 只放行第一个请求，其余返回 409；第二道是数据库唯一索引 <code>(creator_id, request_id)</code>；第三道是 MQ 消费端按消息 ID 去重。</p>'+
      '<div class="row" id="th"></div><div class="row" style="margin:14px 0"><span class="dbbox" id="db">数据库：0 条</span><button class="mini-btn" id="go">▶ 并发提交</button></div>'+
      '<p style="font-size:13.5px">README 原话：多次运行中 200 和 409 的比例会变化（例如 200=1、409=9），但入库条数始终是 1。下面回放的是这组例子。</p>'+src([TK+'IdempotencyConcurrencyTest.java'],'it-ticket-agent');
    var th=$('#th',p);for(var i=1;i<=10;i++)th.appendChild(el('span',{class:'pill'},'T'+i));
    $('#go',p).onclick=async function(){
      var my=++runId,ps=$$('.pill',th),win=Math.floor(Math.random()*10);ps.forEach(function(x,i){x.className='pill';x.textContent='T'+(i+1);});$('#db',p).textContent='数据库：0 条';
      var order=ps.map(function(_,i){return i;}).sort(function(){return Math.random()-.5;});
      order.splice(order.indexOf(win),1);order.unshift(win);
      for(var k=0;k<order.length;k++){if(my!==runId)return;var x=ps[order[k]];await wait(110);
        if(k===0){x.className='pill ok pop';x.textContent='T'+(order[k]+1)+' 200';$('#db',p).textContent='数据库：1 条 ✓';}
        else{x.className='pill bad pop';x.textContent='T'+(order[k]+1)+' 409';}
        (function(x){setTimeout(function(){x.classList.remove('pop');},200);})(x);}
    };
  }],
  ['抢单',function(p){
    p.innerHTML='<h4>4 个坐席同时领取同一张新单</h4><p>外层 Redisson 锁 <code>ticket:claim:{id}</code>，等待 0 秒，拿不到直接返回；内层 MyBatis-Plus <code>@Version</code> 乐观锁，锁提前释放也只会有一个 UPDATE 成功。</p>'+
      '<div class="row" id="ag"></div><div class="row" style="margin:14px 0"><button class="mini-btn" id="go">▶ 同时点“领取”</button><span class="log" id="lg"></span></div>'+
      '<p style="font-size:13.5px">README 实测返回码 <code>[409, 409, 409, 200]</code>。</p>'+src([TK+'ClaimConcurrencyTest.java'],'it-ticket-agent');
    var names=['坐席 A','坐席 B','坐席 C','坐席 D'],codes=[409,409,409,200],ag=$('#ag',p);
    names.forEach(function(n){ag.appendChild(el('span',{class:'pill'},n));});
    $('#go',p).onclick=async function(){var my=++runId,ps=$$('.pill',ag);ps.forEach(function(x,i){x.className='pill';x.textContent=names[i];});
      $('#lg',p).textContent='tryLock(ticket:claim:1024, wait=0s) …';await wait(500);
      for(var i=0;i<4;i++){if(my!==runId)return;await wait(160);ps[i].className='pill '+(codes[i]===200?'ok':'bad')+' pop';ps[i].textContent=names[i]+' → '+codes[i]+(codes[i]===200?' 领到':' 已被他人领取');}
      $('#lg',p).textContent='UPDATE ticket SET assignee=?, version=version+1 WHERE id=? AND version=? → 1 行';
    };
  }],
  ['缓存一致性',function(p){
    p.innerHTML='<h4>三种“写库 / 删缓存”顺序，各跑 500 轮</h4><p>一个线程更新工单，另一个线程恰好在缓存被删后读到旧值并回填。实验用注入延迟稳定复现这个窗口，统计最后缓存与数据库不一致的次数。</p>'+
      '<div id="bars"></div><div class="row" style="margin:10px 0"><button class="mini-btn" id="go">▶ 重新播放</button></div>'+
      '<p style="font-size:13.5px">这是<b>刻意放大竞争窗口</b>的实验，意义在于比较三种顺序的相对差异；真实环境概率远低于此。延迟双删也做不到 100%，剩下的靠缓存过期兜底。</p>'+src([TK+'CacheConsistencyExperimentTest.java'],'it-ticket-agent');
    var data=[['先删缓存，再写库',459],['先写库，再删缓存',267],['先写库再删，500ms 后再删一次',1]],bars=$('#bars',p);
    data.forEach(function(d,i){var l=el('div',{class:'lane'});l.innerHTML='<div class="lbl">'+d[0]+'</div><div class="bar'+(i===2?' good':'')+'"><i></i><span>0 / 500</span></div>';bars.appendChild(l);});
    async function play(){var my=++runId,ls=$$('.bar',bars);ls.forEach(function(b){$('i',b).style.width='0';$('span',b).textContent='0 / 500';});await wait(80);
      ls.forEach(function(b,i){var v=data[i][1];$('i',b).style.width=Math.max(.6,v/5)+'%';var t0=performance.now();(function tick(t){if(my!==runId)return;var q=Math.min(1,(t-t0)/1100);$('span',b).textContent=Math.round(v*q)+' / 500（'+(v*q/5).toFixed(1)+'%）';if(q<1)requestAnimationFrame(tick);})(t0);});}
    $('#go',p).onclick=play;play();
  }],
  ['限流',function(p){
    p.innerHTML='<h4>1 秒内连发 20 次提交</h4><p>Redis ZSET 存请求时间戳，一个 Lua 脚本里完成“清理过期、计数、写入”，保证原子性；每个员工每分钟最多 5 张。</p>'+
      '<div class="row" id="rq"></div><div class="row" style="margin:14px 0"><button class="mini-btn" id="go">▶ 连发 20 次</button><span class="log" id="lg"></span></div>'+
      '<p style="font-size:13.5px">README 实测：前 5 次 200，后 15 次 429。</p>'+src([TK+'RateLimitTest.java'],'it-ticket-agent');
    $('#go',p).onclick=async function(){var my=++runId,rq=$('#rq',p);rq.innerHTML='';
      for(var i=1;i<=20;i++){if(my!==runId)return;await wait(50);var ok=i<=5;rq.appendChild(el('span',{class:'pill '+(ok?'ok':'bad')},'#'+i+' '+(ok?200:429)));$('#lg',p).textContent='窗口内计数 '+Math.min(i,5)+' / 5'+(ok?'':' · 拒绝');}
    };
  }],
  ['SLA 超时升级',function(p){
    p.innerHTML='<h4>TTL + 死信队列做超时升级</h4><p>每个优先级一个延迟队列（P1 30 分钟、P2 2 小时、P3 8 小时、P4 24 小时），同一队列里 TTL 不同会队头阻塞，所以按优先级拆开。下面把 P3 工单的 8 小时压缩成几秒播放。</p>'+
      '<div class="row" id="fl"></div><div class="row" style="margin:14px 0"><button class="mini-btn" id="go">▶ 播放一张 P3 工单超时</button></div>'+
      '<p style="font-size:13.5px">升级用带条件的 <code>UPDATE … WHERE sla_deadline = 消息里的截止时间</code>，重复消息或并发消费只会升级一次；已经是 P1 的不再续。</p>'+src([TK+'SlaEscalationTest.java'],'it-ticket-agent');
    var st=['创建工单 P3','投递 ticket.sla.delay.P3','TTL 8h 到期','死信 → ticket.sla.expired','检查：仍未解决','升级为 P2，次数+1，通知管理员','投递 ticket.sla.delay.P2 重新计时'],fl=$('#fl',p);
    st.forEach(function(s,i){fl.appendChild(el('span',{class:'pill'},s));if(i<st.length-1)fl.appendChild(el('span',{style:'color:var(--ink-3)'},'→'));});
    $('#go',p).onclick=async function(){var my=++runId,ps=$$('.pill',fl);ps.forEach(function(x){x.className='pill';});for(var i=0;i<ps.length;i++){if(my!==runId)return;await wait(i===2?900:420);ps[i].className='pill '+(i>=5?'bad':'ok')+' pop';}};
  }],
  ['状态机（可点）',function(p){
    var T={NEW:['ASSIGNED','CANCELLED'],ASSIGNED:['IN_PROGRESS','CANCELLED'],IN_PROGRESS:['RESOLVED'],RESOLVED:['CLOSED','REOPENED'],REOPENED:['IN_PROGRESS'],CLOSED:[],CANCELLED:[]};
    var ALL=Object.keys(T),ILLEGAL=['CLOSED','IN_PROGRESS','NEW'],cur='NEW',hist=['NEW'];
    p.innerHTML='<h4>工单状态流转</h4><p>转换表和 <code>TicketStatus.java</code> 一致。点下一步合法状态推进；也可以试一次非法跳转，后端会拒绝。</p><div class="sm" id="sm"></div><div class="next" id="nx"></div><div class="log" id="lg"></div>'+src(['backend/src/main/java/com/example/ticket/ticket/TicketStatus.java',TK+'TicketStateMachineTest.java'],'it-ticket-agent');
    function draw(msg){
      var sm=$('#sm',p);sm.innerHTML='';ALL.forEach(function(s){sm.appendChild(el('span',{class:'state'+(s===cur?' cur':'')+(T[s].length?'':' term')},s));});
      var nx=$('#nx',p);nx.innerHTML='';
      T[cur].forEach(function(s){var b=el('button',{class:'mini-btn'},'→ '+s);b.onclick=function(){cur=s;hist.push(s);draw('');};nx.appendChild(b);});
      var bad=ALL.filter(function(s){return s!==cur&&T[cur].indexOf(s)<0;})[0];
      if(bad&&T[cur].length){var bb=el('button',{class:'mini-btn bad'},'试试非法跳转 → '+bad);bb.onclick=function(){draw('✗ '+cur+' → '+bad+' 不在允许列表里，拒绝（状态保持 '+cur+'）');};nx.appendChild(bb);}
      if(!T[cur].length){var r=el('button',{class:'mini-btn'},'↺ 终态，重置');r.onclick=function(){cur='NEW';hist=['NEW'];draw('');};nx.appendChild(r);}
      $('#lg',p).textContent=msg||('路径：'+hist.join(' → '));
    }
    draw('');
  }]
  ]);
}},

/* ======== NL2SQL ======== */
nl2sql:{title:'问数 Agent · 同一套 40 题前后对照',render:function(h){
  h.innerHTML=honest('<b>对照真实模型生成的 SQL。</b>各版本使用同一套 40 题和样例库。可切换查看计数对象、结果列和查询结果。')+
    '<div class="kpis nl-runs" id="nlRuns" role="group" aria-label="选择评测轮次"></div>'+
    '<div class="nl-filter"><label for="nlFilter">筛选题目</label><select id="nlFilter" disabled><option value="shape" selected>计数与结果形状 · 4 题</option><option value="metric">指标筛选对照 · 6 题</option><option value="all">全部题目</option><option value="failed">本组错题</option><option value="checked">曾被指标检查拦截</option></select><span id="nlCount" aria-live="polite"></span></div>'+
    '<div class="nl"><div class="qlist" id="ql"><p>加载评测记录…</p></div><div id="qd"></div></div>'+
    '<h4 style="margin:18px 0 6px">自己写一条 SELECT（只在你的浏览器里执行）</h4><textarea class="code" id="free" spellcheck="false">SELECT u.region AS 大区, ROUND(SUM(o.amount),2) AS GMV, COUNT(*) AS 订单数\nFROM fact_order o JOIN dim_user u ON o.user_id = u.user_id\nWHERE o.status = \'已支付\'\nGROUP BY u.region ORDER BY GMV DESC</textarea><div class="row" style="margin:8px 0"><button class="mini-btn" id="runFree">▶ 执行</button><span class="log" id="fl">表：dim_user / dim_product / fact_order</span></div><div class="tw" id="fr"></div>';
  var my=runId;
  function loadRecord(name){
    return fetch('demo/nl2sql/'+name+'.json').then(function(r){
      if(!r.ok)throw new Error('评测文件读取失败（'+r.status+'）');
      return r.json();
    });
  }
  Promise.all([loadSql(),loadRecord('eval-v2'),loadRecord('eval-metric-ab-v1'),loadRecord('eval-metric-selection-v1'),loadRecord('eval-result-shape-v1'),loadRecord('eval-original-category-v1')]).then(function(rs){
    if(my!==runId)return;
    var db=rs[0],ev=rs[1],ab=rs[2],fixed=rs[3],shape=rs[4],latest=rs[5],ql=$('#ql',h),qd=$('#qd',h),filter=$('#nlFilter',h);
    var labels={v2:'历史 v2',off:'关闭指标检查',on:'开启指标检查',fixed:'指标筛选修复',shape:'计数与结果形状修复',category:'品类修复后复跑'};
    var groups={
      v2:new Map(ev.cases.map(function(c){return [c.id,Object.assign({executable:true},c)];})),
      fixed:new Map(fixed.cases.map(function(c){return [c.id,c];})),
      shape:new Map(shape.cases.map(function(c){return [c.id,c];})),
      category:new Map(latest.cases.map(function(c){return [c.id,c];}))
    };
    ['off','on'].forEach(function(key){groups[key]=new Map(ab[key].map(function(c){return [c.id,c];}));});
    var active='category', selected=shape.focus[0], runs=$('#nlRuns',h);
    Object.keys(labels).forEach(function(key){
      var cases=Array.from(groups[key].values());
      var count=cases.filter(function(c){return c.correct;}).length;
      var executable=cases.filter(function(c){return c.executable;}).length;
      var button=el('button',{type:'button',class:'kpi','data-run':key,'aria-pressed':String(key===active)},'<small>'+labels[key]+'</small><b>'+count+' / '+cases.length+'</b>结果正确 · '+executable+' 题可执行');
      button.onclick=function(){
        active=key;
        $$('button',runs).forEach(function(b){b.setAttribute('aria-pressed',String(b===button));});
        filterCases();
      };
      runs.appendChild(button);
    });
    function filterCases(){
      var cases=ev.cases.filter(function(c){
        if(filter.value==='shape')return shape.focus.includes(c.id);
        if(filter.value==='metric')return fixed.focus.includes(c.id);
        if(filter.value==='failed')return !groups[active].get(c.id).correct;
        if(filter.value==='checked')return ['on','fixed','shape','category'].some(function(key){return groups[key].get(c.id).metric_blocks.length>0;});
        return true;
      });
      ql.replaceChildren();ql.scrollTop=0;
      $('#nlCount',h).textContent=cases.length+' / '+ev.cases.length+' 题';
      cases.forEach(function(c){
        var current=groups[active].get(c.id);
        var b=el('button',{type:'button','aria-pressed':'false','data-case':c.id},'<span class="mk '+(current.correct?'ok':'bad')+'" aria-label="'+(current.correct?'答对':'答错')+'">'+(current.correct?'✓':'✗')+'</span><span>'+c.id+'. '+esc(c.q)+'</span>');
        b.onclick=function(){
          selected=c.id;
          $$('button',ql).forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b));});
          var comparison=Object.keys(labels).map(function(key){
            var result=groups[key].get(c.id);
            return '<span class="verdict '+(result.correct?'ok':'bad')+'">'+labels[key]+' · '+(result.correct?'答对':result.executable?'答错':'未执行')+'</span>';
          }).join('');
          showCase(db,c,current,labels[active],active==='off',comparison);
        };
        ql.appendChild(b);
      });
      var first=$('[data-case="'+selected+'"]',ql)||ql.firstElementChild;
      if(first){first.click();ql.scrollTop=Math.max(0,first.offsetTop-ql.clientHeight/2);}
      else{++runId;qd.textContent=filter.value==='failed'?'本组没有错题。':'这个筛选条件下没有题目。';}
    }
    filter.disabled=false;filter.onchange=filterCases;filterCases();
    $('#runFree',h).onclick=function(){
      var q=$('#free',h).value.trim();
      if(!/^(select|with)\b/i.test(q)){$('#fl',h).textContent='只支持 SELECT / WITH 查询';return;}
      var scratch=new db.constructor(db.export());
      var result;
      try{scratch.run('PRAGMA query_only = ON');result=runQ(scratch,q);}finally{scratch.close();}
      $('#fl',h).textContent=result.err?('✗ '+result.err):('✓ '+result.rows.length+' 行');
      $('#fr',h).innerHTML=result.err?'':table(result);
    };
    // check the free-query sample uses real column names; fall back silently if not
    if(runQ(db,$('#free',h).value).err)$('#free',h).value='SELECT * FROM fact_order LIMIT 20';
  }).catch(function(e){$('#ql',h).innerHTML='<p>加载失败：'+esc(e.message)+'</p>';});
  async function showCase(db,c,result,label,checkDisabled,comparison){
    var my=++runId,qd=$('#qd',h);
    var blocks=result.metric_blocks||[];
    var names=['召回元数据'];
    if(result.selected_metrics)names.push('入选指标：'+(result.selected_metrics.join('、')||'无'));
    names.push('生成 SQL','语法与 EXPLAIN');
    if(result.metric_blocks)names.push(blocks.length?'指标检查拦截 '+blocks.length+' 次':checkDisabled?'关闭指标检查':'指标检查无拦截');
    if(result.retries)names.push('纠错 '+result.retries+' 次');
    if(result.executable)names.push('执行');
    qd.innerHTML='<h4>'+c.id+'. '+esc(c.q)+'</h4><div class="row nl-case-verdicts" aria-label="本题各组判分">'+comparison+'</div><div class="steps">'+names.map(function(n){return '<span>'+esc(n)+'</span>';}).join('')+'</div>'+(result.clarified?'<p>评测记录中，本题触发了口径反问。</p>':'')+'<div id="nlReplay"></div>';
    var ss=$$('.steps span',qd);
    for(var i=0;i<ss.length;i++){if(my!==runId)return;ss[i].className='act';await wait(140);ss[i].className='done';}
    if(my!==runId)return;
    var a=result.executable?runQ(db,result.sql):{err:result.error||'归档记录中 SQL 未执行'},g=runQ(db,c.gold);
    var replayCorrect=!a.err&&!g.err&&sameRows(a.rows,g.rows);
    var trace=blocks.map(function(block){
      return '<details class="nl-trace"><summary>'+esc(block.reason)+'</summary><pre class="code">'+esc(block.sql)+'</pre></details>';
    }).join('');
    var first=result.first_sql&&result.first_sql!==result.sql&&!blocks.length?'<details class="nl-trace"><summary>查看纠错前 SQL</summary><pre class="code">'+esc(result.first_sql)+'</pre></details>':'';
    var observation=result.observation?'<p class="holdout-note">'+esc(result.observation)+'</p>':'';
    $('#nlReplay',qd).innerHTML=trace+first+observation+'<h5>'+label+' · 最终 SQL（'+result.seconds+' s）</h5><pre class="code">'+esc(result.sql||'无 SQL')+'</pre><h5>标准答案 SQL</h5><pre class="code">'+esc(c.gold)+'</pre>'+
      '<div class="res"><div><h5>模型 SQL 结果</h5><div class="tw">'+(a.err?'<span style="color:var(--bad)">'+esc(a.err)+'</span>':table(a,true))+'</div></div><div><h5>标准答案结果</h5><div class="tw">'+(g.err?esc(g.err):table(g,true))+'</div></div></div>'+
      '<div class="row nl-verdict"><span class="verdict '+(replayCorrect?'ok':'bad')+'">'+(a.err||g.err?'无法复算结果':replayCorrect?'浏览器复算结果一致':'浏览器复算结果不同')+'</span>'+
      '<span>归档评测 '+(result.correct?'判对':'判错')+'</span>'+(replayCorrect===result.correct?'':'<strong>复算与归档有差异</strong>')+'</div>';
  }
}},

/* ======== NL2SQL holdout ======== */
nl2sqlHoldout:{title:'问数 Agent · 原 20 题品类修复对照',render:function(h){
  h.innerHTML=honest('<b>同一套 20 题，比较品类修复前后的两次真实模型运行。</b> qwen-plus 按会话连续答题。浏览器按约定列顺序复算归档 SQL。')+
    '<div class="kpis nl-runs" id="holdoutVersions" role="group" aria-label="选择评测版本"></div><div class="kpis" id="holdoutStats"></div><div class="nl-filter"><label for="holdoutFilter">场景</label><select id="holdoutFilter" disabled><option value="session-b" selected>品类继承 · #312–#314</option><option value="all">全部题目</option><option value="mixed_count">混合计数</option><option value="month_window">跨月统计</option><option value="dialogue">多轮会话</option></select><label><input id="holdoutWrong" type="checkbox" disabled> 只看错题</label><span id="holdoutCount" aria-live="polite"></span></div>'+
    '<div class="nl"><div class="qlist" id="holdoutList"><p>加载评测记录…</p></div><div id="holdoutCase"></div></div>';
  var my=runId;
  var names={mixed_count:'混合计数',month_window:'跨月统计',dialogue:'多轮会话'};
  function record(version){return fetch('demo/nl2sql/eval-holdout-20-'+version+'.json').then(function(response){
    if(!response.ok)throw new Error('评测文件读取失败（'+response.status+'）');
    return response.json();
  });}
  Promise.all([loadSql(),record('v1'),record('v2')]).then(function(results){
    if(my!==runId)return;
    var db=results[0],before=results[1].cases,after=results[2].cases,cases=after;
    var stats=$('#holdoutStats',h),list=$('#holdoutList',h),versions=$('#holdoutVersions',h),selectedId=313;
    var scene=$('#holdoutFilter',h),wrong=$('#holdoutWrong',h),detail=$('#holdoutCase',h);
    [['修复前',before],['修复后',after]].forEach(function(entry){
      var button=el('button',{type:'button',class:'kpi','aria-pressed':String(entry[1]===cases)},'<small>'+entry[0]+'</small><b>'+entry[1].filter(function(c){return c.correct;}).length+' / '+entry[1].length+'</b>题正确');
      button.onclick=function(){
        cases=entry[1];
        $$('button',versions).forEach(function(other){other.setAttribute('aria-pressed',String(button===other));});
        updateStats();filter();
      };
      versions.appendChild(button);
    });
    function updateStats(){
      stats.replaceChildren();
      Object.keys(names).forEach(function(key){
        var group=cases.filter(function(c){return c.category===key;});
        stats.appendChild(el('div',{class:'kpi'},'<b>'+group.filter(function(c){return c.correct;}).length+' / '+group.length+'</b>'+names[key]));
      });
    }
    function show(c){
      var query=c.executable?runQ(db,c.sql):{err:c.error||'未执行'};
      var gold=runQ(db,c.gold);
      var correct=!query.err&&!gold.err&&sameRows(query.rows,gold.rows,true);
      var history=cases.filter(function(turn){return c.session&&turn.session===c.session&&turn.turn<c.turn;});
      detail.innerHTML='<h4>#'+c.id+' '+esc(c.question)+'</h4>'+
        (history.length?'<details class="nl-trace"><summary>会话 '+esc(c.session)+' · 前 '+history.length+' 轮</summary><ol>'+history.map(function(turn){return '<li>'+esc(turn.question)+'</li>';}).join('')+'</ol></details>':'')+
        (c.executed_question&&c.executed_question!==c.question?'<p class="holdout-note"><b>模型改写</b> '+esc(c.executed_question)+'</p>':'')+
        (c.product_scope&&c.product_scope.category?'<p class="holdout-note"><b>识别出的商品范围</b> '+esc(c.product_scope.brand)+' · '+esc(c.product_scope.category)+'</p>':'')+
        (c.cause?'<p class="holdout-note"><b>错因</b> '+esc(c.cause)+'</p>':'')+
        (c.observation?'<p class="holdout-note"><b>观察</b> '+esc(c.observation)+'</p>':'')+
        (c.clarification_answer?'<p class="holdout-note"><b>反问应答</b> '+esc(c.clarification_answer)+'</p>':'')+
        '<div class="holdout-results"><div class="res"><div><h5>模型结果</h5><div class="tw">'+(query.err?esc(query.err):table(query))+'</div></div><div><h5>预期结果</h5><div class="tw">'+(gold.err?esc(gold.err):table(gold))+'</div></div></div>'+
        '<div class="row nl-verdict"><span class="verdict '+(correct?'ok':'bad')+'">'+(query.err||gold.err?'未能复算':correct?'浏览器复算一致':'浏览器复算不同')+'</span><span>归档'+(c.correct?'判对':'判错')+'</span>'+(correct===c.correct?'':'<strong>复算与归档有差异</strong>')+'</div></div>'+
        '<details class="nl-trace holdout-sql"><summary>查看模型 SQL 与标准 SQL</summary><div class="nl-result-label">模型 SQL</div><pre class="code">'+esc(c.sql||'未生成 SQL')+'</pre><div class="nl-result-label">标准 SQL</div><pre class="code">'+esc(c.gold)+'</pre></details>';
    }
    function filter(){
      var selected=cases.filter(function(c){
        var matches=scene.value==='session-b'?c.session==='B':scene.value==='all'||scene.value===c.category;
        return matches&&(!wrong.checked||!c.correct);
      });
      list.replaceChildren();list.scrollTop=0;
      $('#holdoutCount',h).textContent=selected.length+' / '+cases.length+' 题';
      selected.forEach(function(c){
        var button=el('button',{type:'button','data-case':c.id,'aria-pressed':'false'},'<span class="mk '+(c.correct?'ok':'bad')+'">'+(c.correct?'✓':'✗')+'</span><span>#'+c.id+' '+esc(c.question)+(c.session?'<small class="holdout-turn">会话 '+esc(c.session)+' · 第 '+c.turn+' 轮</small>':'')+'</span>');
        button.onclick=function(){
          selectedId=c.id;
          $$('button',list).forEach(function(b){b.classList.toggle('on',b===button);b.setAttribute('aria-pressed',String(b===button));});
          show(c);
        };
        list.appendChild(button);
      });
      var first=$('[data-case="'+selectedId+'"]',list)||list.firstElementChild;
      if(first){first.click();list.scrollTop=Math.max(0,first.offsetTop-list.clientHeight/2);}
      else detail.textContent='这个筛选条件下没有题目。';
    }
    scene.disabled=wrong.disabled=false;
    scene.onchange=wrong.onchange=filter;
    updateStats();filter();
  }).catch(function(error){
    if(my===runId)$('#holdoutList',h).innerHTML='<p>加载失败：'+esc(error.message)+'</p>';
  });
}},

/* ======== MewCode ======== */
mewcode:{title:'MewCode · Agent 主循环回放',render:function(h){
  h.innerHTML=honest('<b>工具执行是真实运行的：</b>用仓库里的 <code>Agent</code> 和 <code>ToolBox</code> 在临时工作区跑出下面三段记录；模型回复用脚本固定（与仓库 <code>tests/test_agent.py</code> 的做法相同），所以不需要 API Key，也保证每次一样。Windows 上把 <code>python3</code> 换成了 <code>python</code>。');
  var my=runId,box=el('div');h.appendChild(box);
  fetch('demo/mewcode/transcripts.json').then(function(r){return r.json();}).then(function(T){
    if(my!==runId)return;
    var label={demo:'正常完成：写文件并运行',recover:'工具出错后自行恢复',loop:'重复调用检测，防死循环'};
    tabs(box,Object.keys(label).map(function(k){return [label[k],function(p){
      p.innerHTML='<div class="term" id="tm"></div><div class="row" style="margin-top:8px"><button class="mini-btn" id="rp">↺ 重放</button></div>'+src(['mewcode/agent.py','tests/test_agent.py'],'mewcode');
      $('#rp',p).onclick=function(){play(T[k],$('#tm',p));};play(T[k],$('#tm',p));
    }];}));
  });
  async function play(t,tm){
    var my=++runId;tm.innerHTML='';
    function add(cls,txt){var s=el('div',{class:cls});if(txt!=null)s.textContent=txt;tm.appendChild(s);return s;}
    async function type(cls,txt,speed){var s=add(cls);for(var i=0;i<txt.length;i+=2){if(my!==runId)return;s.textContent=txt.slice(0,i+2);tm.scrollTop=tm.scrollHeight;await wait(speed||10);}}
    await type('u','$ mewcode "'+t.task+'"',18);
    var step=0;
    for(var i=1;i<t.messages.length;i++){if(my!==runId)return;var m=t.messages[i];await wait(320);
      if(m.role==='assistant'){
        if(m.tool_calls){step++;m.tool_calls.forEach(function(c){add('dim','— step '+step+' —');add('a','🛠 '+c.function.name+' '+c.function.arguments);});}
        else if(m.content){add('dim','— step '+(++step)+' —');await type('a','🤖 '+m.content,14);}
      }else if(m.role==='tool'){
        var ok=true;try{ok=JSON.parse(m.content).ok!==false;}catch(e){}
        await type(ok?'t':'e','↳ '+m.content,4);
      }
      tm.scrollTop=tm.scrollHeight;
    }
    await wait(300);if(my!==runId)return;
    add(t.stopped_reason==='done'?'s':'e','■ stopped_reason='+t.stopped_reason+' · steps='+t.steps+(t.stopped_reason==='repeated_calls'?'（同一调用连续 3 次，主动停下）':''));
    tm.scrollTop=tm.scrollHeight;
  }
}},

/* ======== termchat ======== */
termchat:{title:'termchat · 两种流式协议 → 统一事件',render:function(h){
  h.innerHTML=honest('<b>左边是原始 SSE 字节流，右边是仓库里真实 Provider 解析出来的事件。</b>用仓库自带的 <code>tests/fake_sse_server.py</code> 回放这两段流录下来的，不需要网络和密钥。界面只认右边这 3 种事件（TextDelta / Done / Error），所以换协议不用改界面。');
  var my=runId,box=el('div');h.appendChild(box);
  fetch('demo/termchat/streams.json').then(function(r){return r.json();}).then(function(S){
    if(my!==runId)return;
    tabs(box,[['OpenAI 兼容协议',function(p){view(p,S.openai,'openai');}],['Anthropic 协议',function(p){view(p,S.anthropic,'anthropic');}]]);
  });
  function view(p,s,kind){
    p.innerHTML='<div class="tc"><div><h5>原始 SSE（'+(kind==='openai'?'chat/completions':'messages')+'）</h5><div class="term" id="raw"></div></div><div><h5>统一事件（界面只看这里）</h5><div class="ev" id="ev"></div><div class="term" id="out" style="min-height:0;margin-top:8px"></div></div></div><div class="row" style="margin-top:8px"><button class="mini-btn" id="rp">↺ 重放</button></div>'+src(['termchat/providers/'+kind+'.py','tests/fake_sse_server.py'],'llm-terminal-chat');
    $('#rp',p).onclick=function(){go(p,s,kind);};go(p,s,kind);
  }
  async function go(p,s,kind){
    var my=++runId,raw=$('#raw',p),ev=$('#ev',p),out=$('#out',p),blocks=s.raw.split('\n\n').filter(Boolean),evs=s.events.slice(),ei=0;
    raw.innerHTML='';ev.innerHTML='';out.textContent='> ';
    for(var b=0;b<blocks.length;b++){
      var line=el('div');raw.appendChild(line);var txt=blocks[b];
      for(var i=0;i<txt.length;i+=4){if(my!==runId)return;line.textContent=txt.slice(0,i+4);raw.scrollTop=raw.scrollHeight;await wait(6);}
      raw.appendChild(el('div',{class:'dim'},' '));
      var dropped=/reasoning_content|thinking_delta/.test(txt),isText=kind==='openai'?/"content": "[^"]/.test(txt):/text_delta/.test(txt),isEnd=b===blocks.length-1;
      if(dropped)ev.appendChild(el('div',{class:'drop'},'丢弃：'+(kind==='openai'?'reasoning_content':'thinking_delta')+'（思考过程不进界面）'));
      else if(isText&&evs[ei]&&evs[ei].type==='TextDelta'){var e=evs[ei++];ev.appendChild(el('div',null,'TextDelta("'+esc(e.text)+'")'));out.textContent+=e.text;}
      else if(isEnd&&evs[ei]){var d=evs[ei++];ev.appendChild(el('div',{class:'done'},'Done(stop_reason="'+d.stop_reason+'", usage='+(d.usage?JSON.stringify(d.usage):'None')+')'));}
      await wait(220);
    }
  }
}}
};

/* ---------- sql.js helpers ---------- */
var sqlP=null;
function loadSql(){
  if(sqlP)return sqlP;
  sqlP=new Promise(function(res,rej){var s=document.createElement('script');s.src='demo/vendor/sql-wasm.js';s.onload=res;s.onerror=function(){rej(new Error('sql.js 加载失败'));};document.head.appendChild(s);})
  .then(function(){return Promise.all([initSqlJs({locateFile:function(f){return 'demo/vendor/'+f;}}),fetch('demo/nl2sql/shop.sqlite').then(function(r){return r.arrayBuffer();})]);})
  .then(function(r){return new r[0].Database(new Uint8Array(r[1]));});
  sqlP.catch(function(){sqlP=null;});
  return sqlP;
}
function runQ(db,q,params){try{var r=db.exec(q,params);if(!r.length)return {cols:[],rows:[]};return {cols:r[0].columns,rows:r[0].values};}catch(e){return {err:e.message};}}
function sameRows(left,right,orderedColumns){
  function normalize(value){
    var text=String(value===null?'None':value).trim();
    if(!/^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:e[+-]?[0-9]+)?$/i.test(text))return text;
    var number=Number(text), digits=Math.abs(number)<1?4:2;
    if(!Number.isFinite(number))return text;
    // Exact halfway values use Python's round-to-even, as in the archived grader.
    if(Math.abs(number)*Math.pow(2,digits+1)%2===1){
      var scale=Math.pow(10,digits), lower=Math.floor(Math.abs(number)*scale);
      return Math.sign(number)*(lower+lower%2)/scale;
    }
    return Number(number.toFixed(digits));
  }
  function canonical(rows){
    return rows.map(function(row){
      var values=row.map(function(v){return JSON.stringify(normalize(v));});
      return JSON.stringify(orderedColumns?values:values.sort());
    }).sort();
  }
  return left.length===right.length&&JSON.stringify(canonical(left))===JSON.stringify(canonical(right));
}
function table(r,precise){
  if(!r.cols.length)return '<span style="color:var(--ink-3)">（空结果）</span>';
  var rows=r.rows.slice(0,50),more=r.rows.length>50?'<div class="src">共 '+r.rows.length+' 行，只显示前 50 行</div>':'';
  return '<table class="t"><tr>'+r.cols.map(function(c){return '<th>'+esc(c)+'</th>';}).join('')+'</tr>'+rows.map(function(row){return '<tr>'+row.map(function(v){return '<td>'+esc(typeof v==='number'&&!Number.isInteger(v)?(precise?v:Math.round(v*100)/100):v)+'</td>';}).join('')+'</tr>';}).join('')+'</table>'+more;
}

/* ---------- compare two real SQLite queries on the homepage ---------- */
(function(){
  var lab=$('#query-lab');
  if(!lab)return;
  var options=$$('[data-category]',lab),active=options[0],sequence=0;
  var steps=$$('.lab-steps li',lab),results=$$('.lab-result',lab),status=$('.lab-status',lab),rerun=$('.lab-run',lab);
  var sql="SELECT COUNT(DISTINCT o.user_id) AS 去重用户数,\n       COUNT(o.order_id) AS 订单数\nFROM fact_order o\nJOIN dim_product p ON p.product_id = o.product_id\nWHERE o.status = '已支付' AND p.brand = :brand\n  AND o.order_date >= '2026-07-01'\n  AND o.order_date < '2026-09-01'";
  var scopedSql=sql+'\n  AND p.category = :category';

  function progress(step){
    steps.forEach(function(el,index){
      el.dataset.state=index<step?'done':index===step?'active':'pending';
      if(index===step)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
    });
  }
  function paint(panel,numbers,total){
    $$('[data-count]',panel).forEach(function(output,index){output.textContent=String(numbers[index]);});
    panel.style.setProperty('--order-share',(total?numbers[1]/total*100:0)+'%');
  }
  async function execute(animate){
    var id=++sequence,brand=active.dataset.brand,category=active.dataset.category;
    options.forEach(function(button){button.setAttribute('aria-pressed',String(button===active));});
    $('.lab-params',lab).textContent='绑定参数 '+brand+' · '+category+'。仅按品牌时去掉最后一行。';
    $('.lab-code pre',lab).textContent=scopedSql;
    lab.dataset.state='running';progress(0);
    results.forEach(function(panel){paint(panel,['—','—'],0);});
    status.textContent='正在准备查询…';
    try{
      var db=await loadSql();
      if(animate)await wait(130);
      if(id!==sequence)return;
      progress(1);
      var broad=runQ(db,sql,{':brand':brand});
      var focused=runQ(db,scopedSql,{':brand':brand,':category':category});
      if(broad.err||focused.err)throw new Error(broad.err||focused.err);
      var totals=broad.rows[0],filtered=focused.rows[0];
      if(animate)await wait(200);
      if(id!==sequence)return;
      progress(2);
      paint(results[0],totals,totals[1]);
      paint(results[1],filtered,totals[1]);
      lab.dataset.state='ready';
      status.textContent=totals[1]===filtered[1]?'当前样例下，两种范围的结果相同。':
        '只按品牌会多计 '+(totals[0]-filtered[0])+' 位用户、'+(totals[1]-filtered[1])+' 笔订单。';
      progress(3);
    }catch(error){
      if(id!==sequence)return;
      lab.dataset.state='error';progress(-1);
      status.textContent='查询加载失败，可选择重新运行。';
    }
  }
  options.forEach(function(button){
    button.disabled=false;
    button.addEventListener('click',function(){active=button;execute(true);});
  });
  rerun.disabled=false;
  rerun.addEventListener('click',function(){execute(true);});
  execute(false);
})();
})();

/* 邮件联系：内嵌浏览器/无邮件客户端时 mailto 点了没反应，改为复制邮箱并给提示 */
(function(){
  var links=document.querySelectorAll('a[href^="mailto:"]');
  if(!links.length)return;
  var tip=document.createElement('div');
  tip.className='mail-tip';
  tip.setAttribute('role','status');
  document.body.appendChild(tip);
  var timer=null;
  function show(text){
    tip.textContent=text;
    tip.classList.add('show');
    clearTimeout(timer);
    timer=setTimeout(function(){tip.classList.remove('show');},3000);
  }
  function legacyCopy(text){
    var t=document.createElement('textarea');
    t.value=text;
    t.style.position='fixed';
    t.style.left='-9999px';
    t.style.top='0';
    document.body.appendChild(t);
    t.select();
    var ok=false;
    try{ok=document.execCommand('copy');}catch(e){ok=false;}
    document.body.removeChild(t);
    return ok;
  }
  function copy(text){
    function done(ok){
      show(ok?('邮箱已复制：'+text+'（可直接粘贴到邮件客户端）'):('我的邮箱：'+text));
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){done(true);},function(){done(legacyCopy(text));});
    }else{
      done(legacyCopy(text));
    }
  }
  links.forEach(function(a){
    a.addEventListener('click',function(){
      var addr=(a.getAttribute('href')||'').replace(/^mailto:/i,'').split('?')[0];
      copy(addr);
    });
  });
})();
