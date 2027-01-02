(() => {
  const byId=id=>document.getElementById(id);
  const ticket=document.querySelector('.pass-ticket');
  const passes=[
    ['Skill swap','Teach a classmate one trick in ten minutes. Then trade places and learn something new.','#a4d5c8',0,'I’d like to find a classmate for a skill swap. I can teach…'],
    ['Startup sprint','Spend a week with a startup team. Test a prototype and show the founders where you got stuck.','#ffca71',2,'I’d like to help a startup test a prototype. My interests are…'],
    ['Find a crew','Pitch a project in one sentence and meet students from other departments who want to build it.','#f8a18a',0,'I’m looking for teammates for a project. The idea is…'],
    ['Club starter','Bring a Kilai Club to your college. Gather a small team and plan your first meetup.','#bfc3f4',1,'I’d like to start a Kilai Club. Our first meetup could be…']
  ];
  let index=0, previousPrompt='', drag=null, progress=0, direction=1, frame=0, queue=[];
  const dots=document.querySelectorAll('.pass-dots i');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const stack=ticket.parentNode;
  const head=document.querySelector('.life-stage .fox-head').cloneNode(true);
  ticket.querySelector('.pass-head-anchor').append(head);
  ticket.dataset.pass='0';
  const rotor=document.createElement('div');
  rotor.className='pass-rotor';
  stack.append(rotor);
  const back=ticket.cloneNode(true);
  back.classList.add('pass-back');
  back.setAttribute('aria-hidden','true');
  back.inert=true;
  back.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  rotor.append(ticket,back);
  const wrap=n=>(n+passes.length)%passes.length;
  function render(side,n){
    const [name,text,color]=passes[n];
    side.dataset.pass=n;
    side.querySelector('.pass-heading').textContent=name;
    side.querySelector('.pass-copy').textContent=text;
    side.querySelector('.pass-head span:last-child').textContent='0'+(n+1)+' / 04';
    side.style.setProperty('--pass-color',color);
  }
  function pose(amount){
    progress=amount;
    // Run the same choreography backwards when returning a pass to the top.
    const t=direction===1?amount:1-amount;
    const departing=direction===1?ticket:back;
    const rising=direction===1?back:ticket;
    const clamp=x=>Math.min(1,Math.max(0,x));
    const smooth=x=>x*x*(3-2*x);
    const peel=smooth(clamp(t/.62));
    const rise=clamp((t-.24)/.76);
    const lift=1-Math.pow(1-rise,2)*(1-2.1*rise);
    const slip=smooth(clamp((t-.38)/.24));
    const arc=Math.sin(Math.PI*peel*.62);
    departing.style.zIndex='2';
    departing.style.opacity=1-slip;
    departing.style.transform='translate3d('+(-17*peel)+'%,'+(-21*peel)+'%,0) rotate('+(-11*peel)+'deg) scale('+(1+.042*arc-.17*peel*peel)+')';
    rising.style.zIndex='1';
    rising.style.opacity=1;
    rising.style.transform='translate3d('+(3*(1-lift))+'%,'+(8*(1-lift))+'%,0) rotate('+(4*(1-lift))+'deg) scale('+(.82+.18*lift)+')';
    rising.style.opacity=smooth(clamp(t/.22));
    departing.style.setProperty('--shade',.26*peel);
    rising.style.setProperty('--shade',.18*(1-rise));
  }
  function prepare(d){
    direction=d;
    ticket.classList.remove('react');
    render(back,wrap(index+d));
    rotor.classList.add('turning');
    pose(0);
  }
  function settle(commit){
    const first=progress, goal=commit?1:0;
    const duration=reduced.matches?0:Math.max(160,720*Math.abs(goal-first));
    const start=performance.now();
    function draw(now){
      const t=duration?Math.min(1,(now-start)/duration):1;
      const ease=first===0?t*t*(3-2*t):1-(1-t)**2;
      pose(first+(goal-first)*ease);
      if(t<1){frame=requestAnimationFrame(draw);return}
      frame=0;
      if(commit){
        index=wrap(index+direction);
        render(ticket,index);
        dots.forEach((dot,i)=>dot.classList.toggle('chosen',i===index));
      }
      rotor.classList.remove('turning');
      progress=0;
      for(const card of [ticket,back]){
        card.style.transform='';
        card.style.opacity='';
        card.style.zIndex='';
        card.style.removeProperty('--shade');
      }
      if(queue.length){flip(queue.shift());return}
      if(commit&&!reduced.matches){
        void ticket.offsetWidth;
        ticket.classList.add('react');
      }
    }
    draw(start);
  }
  function flip(d){
    if(drag)return;
    if(frame){
      if(queue.length && queue.at(-1)===-d)queue.pop();
      else if(!queue.length && direction===-d){
        cancelAnimationFrame(frame);
        settle(false);
      }else if(queue.length<4)queue.push(d);
      return;
    }
    prepare(d);
    settle(true);
  }
  byId('pass-next').onclick=()=>flip(1);
  byId('pass-prev').onclick=()=>flip(-1);
  stack.addEventListener('pointerdown',e=>{
    if(frame||!e.isPrimary||e.button!==0||!e.target.closest('.pass-main'))return;
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,width:stack.clientWidth};
    stack.setPointerCapture(e.pointerId);
  });
  stack.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=drag.x-e.clientX;
    if(!drag.active && (Math.abs(dx)<6||Math.abs(dx)<Math.abs(drag.y-e.clientY)))return;
    const d=dx>=0?1:-1;
    if(!drag.active||direction!==d)prepare(d);
    drag.active=true;
    if(!reduced.matches)pose(Math.min(.94,Math.abs(dx)/drag.width*1.35));
  });
  function release(e){
    if(!drag||e.pointerId!==drag.id)return;
    const state=drag;
    drag=null;
    const dx=state.x-e.clientX;
    const commit=e.type==='pointerup'&&Math.abs(dx)>38&&Math.abs(dx)>Math.abs(state.y-e.clientY);
    if(commit&&(!state.active||direction!==Math.sign(dx)))prepare(Math.sign(dx));
    if(commit||state.active)settle(commit);
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>stack.addEventListener(type,release));

  byId('pass-use').addEventListener('click',()=>{
    const field=byId('note-input');
    const prompt=passes[index][4];
    byId('purpose').selectedIndex=passes[index][3];
    if(!field.value.trim()||field.value===previousPrompt)field.value=prompt;
    else if(!field.value.includes(prompt)&&field.value.length+prompt.length+1<=field.maxLength)field.value+='\n'+prompt;
    previousPrompt=prompt;
    field.dispatchEvent(new Event('input'));
  });
})();
