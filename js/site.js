{
  // shared
  const $=id=>document.getElementById(id);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-innerHeight),0,1)};

  // 13週の資金繰り（サービスと料金）
  const chart=$('chart');
  if(chart){
    const bal=[820,760,700,430,540,610,560,390,470,520,240,330,410],max=900,floor=300;
    const lo=bal.indexOf(Math.min(...bal));
    chart.innerHTML=bal.map((v,i)=>`<div class="c${i===lo?' lo':''}" style="--v:${(v/max*100).toFixed(1)}"><em>${v}</em><i></i></div>`).join('')+`<div class="floor" style="--f:${(floor/max*100).toFixed(1)}"></div>`;
    $('wk').innerHTML=bal.map((_,i)=>`<span>${i+1}週</span>`).join('');
  }

  // トップの言葉（BUSINESS・FOCUS・TRUST・PLUS に US が落ちてくる）
  const w1=$('w1');
  if(w1){
    const w2=$('w2'),cap=$('cap');
    const render=(el,t,o={})=>{el.innerHTML=[...t].map((c,i)=>`<b class="ch${(o.ac||[]).includes(i)?' ac':''}${(o.hid||[]).includes(i)?' hid':''}">${c}</b>`).join('')};
    const words=[['BUSINESS','事業に、伴走する。'],['FOCUS','本業に、集中できるように。'],['TRUST','数字を、任せられる。'],['PLUS','利益を、プラスに。']];
    let s=0;
    const show=()=>{const [wd,c]=words[s%words.length],k=wd.indexOf('US'),ix=[k,k+1];
      render(w1,wd,{ac:ix,hid:reduce?[]:ix});cap.textContent=reduce?c:'';
      if(!reduce)setTimeout(()=>{w1.querySelectorAll('.hid').forEach(x=>{x.classList.remove('hid');x.classList.add('drop')});cap.textContent=c},650)};
    w2.innerHTML='';show();
    if(!reduce)setInterval(()=>{if(scrollY<innerHeight*.3){s++;show()}},3400);
  }

  const io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}},{threshold:.18});
  document.querySelectorAll('.rv,.rv-t,.wipe').forEach(el=>io.observe(el));

  // YouTube：videos.json にチャンネルと動画があるときだけ MEDIA の欄を出す（事務所について）
  const esc2=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const vbtn=(v,big)=>`<button class="vid" type="button" data-id="${v.id}" aria-label="${v.title}を再生"><span class="ph"><img src="https://i.ytimg.com/vi/${v.id}/${big?'hqdefault':'mqdefault'}.jpg" alt="" loading="lazy"></span>${big?'<span class="tag">LATEST</span>':''}<span class="play"></span></button>`;
  const base=document.body.dataset.root||'';
  fetch(base+'videos.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>{
    if(!d||!d.channel||!d.videos||!d.videos.length)return;
    document.querySelectorAll('.yt').forEach(x=>x.hidden=false);
    const media=$('media');if(!media)return;
    const vs=d.videos.map(v=>({id:encodeURIComponent(v.id),title:esc2(v.title),meta:esc2(v.meta||'')}));
    const [a,...rest]=vs;
    $('vgrid').innerHTML=`<div>${vbtn(a,true)}<h3 class="vt">${a.title}</h3><p class="vmeta">${a.meta}</p></div><div class="vlist">${rest.slice(0,3).map(v=>`<div class="vitem">${vbtn(v)}<div><h3 class="vt">${v.title}</h3><p class="vmeta">${v.meta}</p></div></div>`).join('')}</div>`;
    $('chlink').href=d.channel;
    media.hidden=false;
    media.querySelectorAll('.rv').forEach(el=>io.observe(el));
    media.querySelectorAll('.vid').forEach(b=>b.addEventListener('click',()=>{b.insertAdjacentHTML('beforeend',`<iframe class="vframe" src="https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1&rel=0" title="${b.getAttribute('aria-label')}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`)},{once:true}));
  }).catch(()=>{});

  // スクロールで動くもの
  const hd=document.querySelector('header'),root=document.documentElement;
  const foot=document.querySelector('footer');
  const kv=$('kv'),zoom=$('zoom'),svc=$('service'),track=$('track'),steps=$('steps'),contact=$('contact');
  let ticking=false;
  const frame=()=>{
    ticking=false;
    const vh=innerHeight;
    hd.classList.toggle('solid',kv?scrollY>kv.offsetHeight-80:true);
    if(kv)kv.style.setProperty('--p',reduce?0:prog(kv).toFixed(3));
    if(zoom)zoom.style.setProperty('--z',reduce?1:prog(zoom).toFixed(3));
    if(svc&&track){
      if(innerWidth>760){
        const sp=prog(svc),dist=Math.max(0,track.scrollWidth-innerWidth+parseFloat(getComputedStyle(track).paddingLeft));
        svc.style.setProperty('--h',(sp*dist).toFixed(1));svc.style.setProperty('--sp',sp.toFixed(3));
      }else svc.style.setProperty('--h',0);
    }
    if(chart){const c=chart.getBoundingClientRect();chart.style.setProperty('--grow',reduce?1:clamp((vh-c.top)/(vh*.55),0,1).toFixed(3))}
    if(steps){const st=steps.getBoundingClientRect();steps.style.setProperty('--fp',reduce?1:clamp((vh*.85-st.top)/(vh*.6),0,1).toFixed(3))}
    const ct=contact?contact.getBoundingClientRect().top:Infinity;
    const ft=foot?foot.getBoundingClientRect().top:Infinity;
    root.style.setProperty('--show',(scrollY>vh*(kv?1.2:.35)&&ct>vh*.6&&ft>vh-40)?1:0);
  };
  const onScroll=()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}};
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',onScroll);
  frame();

  // メニュー
  const menu=$('menu'),nav=$('nav');
  const setNav=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};
  menu.addEventListener('click',()=>setNav(!nav.classList.contains('open')));
  nav.addEventListener('click',e=>{if(e.target.closest('a'))setNav(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape')setNav(false)});

  // お問い合わせ：Apps Script「HPお問い合わせ 受付」のウェブアプリ（空にするとメールソフトが開く）
  const f=$('f');
  if(f){
    const FORM_ENDPOINT='https://script.google.com/macros/s/AKfycbzujKQSkpFcrk6_31nGIdspYcm-6cNiNNlhRF3LaMG6pFIUwEnmsR1_7G0sB0r90CtP/exec';
    const sent=$('sent');
    f.addEventListener('submit',e=>{
      e.preventDefault();
      const nm=$('nm'),em=$('em');
      sent.style.display='block';
      if(!nm.value.trim()||!em.value.trim()||!em.validity.valid){sent.textContent='お名前と、正しい形のメールアドレスを入れてください。';(nm.value.trim()?em:nm).focus();return}
      if($('website').value){sent.textContent='送信しました。';return}
      const data={company:$('co').value,name:nm.value,email:em.value,tel:$('tel').value,kind:$('kind').value,message:$('msg').value,page:location.href};
      if(!FORM_ENDPOINT){location.href='mailto:info@hata.consulting?subject='+encodeURIComponent('【HP】'+data.kind)+'&body='+encodeURIComponent(`会社名・屋号：${data.company}\nお名前：${data.name}\nメール：${data.email}\n電話：${data.tel}\n\n${data.message}`);return}
      const btn=f.querySelector('.send');btn.disabled=true;sent.textContent='送信しています…';
      fetch(FORM_ENDPOINT,{method:'POST',mode:'no-cors',body:new URLSearchParams(data)})
        .then(()=>{f.reset();sent.textContent='送信しました。2営業日以内に、メールかお電話でご連絡します。'})
        .catch(()=>{sent.textContent='送信できませんでした。お手数ですが info@hata.consulting へメールでお送りください。'})
        .finally(()=>{btn.disabled=false});
    });
  }
}
