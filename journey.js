(() => {
  const steps = Array.from(document.querySelectorAll('.route-list input'));
  const key='kilai.club.steps.1';
  const list=steps[0].closest('ol');
  const markers=steps.map(box=>box.nextElementSibling);
  const lines=[
    'Pick one idea. My list has 47 and they’re all about snacks.',
    'Find your crew. My group chat is just me and my mum.',
    'Book a room before the dance club takes it. Again.',
    'Email Kilai. Please attach your idea, not last night’s memes.',
    'Meetup time! I brought six samosas. Five. Four…',
    'You started a club! I’m promoting myself to Chief Snack Officer.'
  ];
  const finish=document.createElement('li');
  finish.className='route-finish';
  finish.innerHTML='<span class="stop-number" aria-hidden="true">★</span><strong>Club launched!</strong>';
  list.append(finish);
  markers.push(finish.firstChild);
  const fox=document.createElement('span');
  fox.className='route-fox';
  fox.setAttribute('aria-hidden','true');
  fox.innerHTML='<svg viewBox="119 36 242 196" fill="none" stroke="#29190f" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"></svg>';
  const head=document.querySelector('.life-stage .fox-head').cloneNode(true);
  head.querySelectorAll('.prop').forEach(p=>p.remove());
  fox.firstChild.append(head);
  const joke=document.createElement('span');
  joke.className='route-joke';
  const announcement=document.createElement('span');
  announcement.setAttribute('role','status');
  announcement.className='route-sr';
  list.after(announcement);
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  let hop;
  function moveFox(animate){
    const next=steps.findIndex(box=>!box.checked);
    const index=next<0?steps.length:next;
    const from=fox.getBoundingClientRect();
    if(hop)hop.cancel();
    finish.hidden=next!==-1;
    markers.forEach((marker,i)=>{
      marker.closest('li').classList.toggle('fox-here',i===index);
      if(i<steps.length)marker.closest('li').classList.toggle('route-done',steps[i].checked);
    });
    const target=markers[index];
    target.append(fox);
    joke.textContent=lines[index];
    target.nextElementSibling.append(joke);
    announcement.textContent=(next<0?'Club launched! ':'Next step, '+steps[next].getAttribute('aria-label')+'. ')+lines[index];
    if(!animate || !motion.matches || !fox.animate)return;
    const to=fox.getBoundingClientRect();
    const dy=from.top-to.top;
    const dx=from.left-to.left;
    hop=fox.animate([
      {transform:'translate('+dx+'px,'+dy+'px)'},
      {transform:'translate('+(dx/2-9)+'px,'+(dy*.6-27)+'px) rotate(-18deg) scale(1.15)',offset:.36},
      {transform:'translate(3px,3px) rotate(9deg) scale(1.08,.87)',offset:.77},
      {transform:'translate(0,0)'}
    ],{duration:570,easing:'ease-in-out'});
    joke.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{delay:320,duration:210,fill:'backwards'});
    if(next<0){
      for(let i=0;i<24;i++){
        const piece=document.createElement('i');
        piece.className='route-confetti';
        piece.style.background=['#ffbb53','#a2cec2','#fff2d2','#ff7145'][i%4];
        finish.append(piece);
        const x=Math.random()*finish.clientWidth*.85;
        const y=-60-Math.random()*105;
        piece.animate([{transform:'translate(0,0)'},{transform:'translate('+x*.55+'px,'+y+'px) rotate(225deg)',offset:.45},{transform:'translate('+x+'px,40px) rotate(630deg)',opacity:0}],{duration:950+Math.random()*450}).onfinish=()=>piece.remove();
      }
    }
  }
  let stored=true;
  try {
    const saved=JSON.parse(localStorage.getItem(key)||'[]');
    steps.forEach(step=>step.checked=saved.includes(step.value));
  } catch {stored=false}
  function update(save){
    const done=steps.filter(box=>box.checked).map(box=>box.value);
    if(save) try{localStorage.setItem(key,JSON.stringify(done));stored=true}catch{stored=false}
    document.querySelector('#club-journey progress').value=done.length;
    document.querySelector('#journey-count').textContent=done.length+' of 5 complete · '+(stored?'Saved on this device':'Saved for this visit only');
    moveFox(save);
  }
  steps.forEach(step=>step.addEventListener('change',()=>update(true)));
  update(false);
  const form=document.querySelector('#student-contact');
  const purpose=form.querySelector('select');
  const registration=form.querySelector('#registration');
  const receipt=form.querySelector('#receipt');
  const receiptFrame=form.querySelector('iframe[name="kilai-receipt"]');
  let submitted=false;
  let receiptTimer;
  let minimumSendingTimer;
  let googleConfirmed=false;
  let sendStartedAt=0;
  function showConfirmation(){
    if(!submitted||!googleConfirmed||Date.now()-sendStartedAt<8000)return;
    clearTimeout(receiptTimer);
    clearTimeout(minimumSendingTimer);
    receipt.hidden=false;
    receipt.querySelector('#receipt-title').textContent='Registration complete!';
    receipt.querySelector('#receipt-copy').textContent='Google has saved your details. The KILAI team can follow up about your interests and next steps.';
    receipt.querySelector('button').hidden=false;
    receipt.querySelector('#receipt-title').focus();
  }
  const params=new URLSearchParams(location.search);
  if(params.get('join')==='club'){
    purpose.value='KILAI Club programs';
    const program=params.get('program');
    if(program)registration.querySelector('textarea').value='Program: '+program.slice(0,80);
  }
  function restore(){
    registration.hidden=false;
    receipt.hidden=true;
  }
  document.querySelectorAll('a[href="#campus-lead"]').forEach(a=>a.addEventListener('click',()=>{
    if(submitted)return;
    restore();
    if(/campus lead/i.test(a.textContent))purpose.value='Campus lead application';
  }));
  receiptFrame.addEventListener('load',()=>{
    if(!submitted)return;
    googleConfirmed=true;
    showConfirmation();
  });
  registration.addEventListener('submit',event=>{
    if(registration.hidden){event.preventDefault();return}
    for(const field of registration.querySelectorAll('input,textarea')){
      field.value=field.value.trim();
    }
    if(!registration.reportValidity()){event.preventDefault();return}
    registration.hidden=true;
    receipt.hidden=false;
    receipt.querySelector('#receipt-title').textContent='Sending your registration…';
    receipt.querySelector('#receipt-copy').textContent='We’re saving your details to Kilai’s private registration sheet.';
    receipt.querySelector('button').hidden=true;
    submitted=true;
    googleConfirmed=false;
    sendStartedAt=Date.now();
    minimumSendingTimer=setTimeout(showConfirmation,8000);
    receiptTimer=setTimeout(()=>{
      if(!submitted)return;
      receipt.querySelector('#receipt-title').textContent='Still connecting to Google…';
      receipt.querySelector('#receipt-copy').textContent='Google has not confirmed the save yet. Please wait. We will only show completion after it confirms.';
    },15000);
  });
  receipt.querySelector('button').addEventListener('click',()=>{
    clearTimeout(receiptTimer);
    clearTimeout(minimumSendingTimer);
    submitted=false;
    googleConfirmed=false;
    restore();
    receipt.querySelector('button').hidden=false;
    receipt.querySelector('#receipt-title').textContent='Registration complete!';
    receipt.querySelector('#receipt-copy').textContent='Google has saved your details. The KILAI team can follow up about your interests and next steps.';
    registration.querySelector('input').focus();
  });
})();
