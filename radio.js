(() => {
  const radio = document.querySelector('#kilai-radio');
  const buttons = [...radio.querySelectorAll('.presets button')];
  const note = document.querySelector('#intro-note');
  const status = document.querySelector('#radio-status');
  const email = document.querySelector('#open-intro');
  const dial = document.querySelector('#radio-slider');
  const meter=radio.querySelector('.radio-grille');
  for(let j=0;j<30;j++){
    const bar=document.createElement('i');
    bar.style.setProperty('--level',(.24+.74*Math.abs(Math.sin(j*.72)*Math.cos(j*.13))).toFixed(2));
    bar.style.setProperty('--delay',(-j*.083)+'s');
    meter.append(bar);
  }
  const ideas = [
    [note.defaultValue,'We are looking for a co-founder with logistics experience. Can we meet someone interested in testing a delivery pilot together?'],
    ['We’re pricing our first business subscription. Could a mentor review our two pricing options?', 'We’re preparing to hire our first engineer. Could a founder share how they evaluated their first candidates?'],
    ['I’m looking for a technical teammate to prototype an inventory app. Could you introduce a developer interested in a two-week trial?', 'We need a designer to review our signup flow before launch. Can you introduce someone with experience in mobile onboarding?'],
    ['We’re testing a stock tracker. Could we talk with a shop owner who orders from multiple suppliers?', 'We want to run a pilot with a small logistics team. Can you introduce an operations lead willing to review a demo?']
  ];
  const slots = ideas.map(()=>0);
  const drafts = ideas.map(pair=>pair.slice());
  let current=0;
  function sync(){
    const text=note.value.trim();
    const subject='Kilai introduction request: '+buttons[current].textContent;
    email.href='mailto:admin@kilai.tech?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);
    note.setCustomValidity(text?'':'Write a short introduction request first.');
    drafts[current][slots[current]]=note.value;
  }
  function tune(i){
    current=i;
    dial.value=i;
    dial.setAttribute('aria-valuetext',buttons[i].textContent);
    const channel='0'+(i+1);
    radio.style.setProperty('--station',i);
    document.querySelector('#channel').textContent='CH '+channel;
    buttons.forEach((button,index)=>button.setAttribute('aria-pressed',index===i));
    note.value=drafts[i][slots[i]];
    note.scrollTop=0;
    sync();
    status.textContent=buttons[i].textContent+' · Draft '+(slots[i]+1)+' of 2. Send it in your email app.';
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches && note.animate){
      for (const bar of meter.children) {
        bar.animate([{transform:'scaleY(.15)'},{transform:'scaleY(1)'},{transform:'scaleY(.22)'},{transform:'scaleY(var(--level))'}],{duration:620,delay:12*bar.offsetLeft/3%240,easing:'ease-in-out'});
      }
      radio.animate([{transform:'translateY(0)'},{transform:'translateY(-4px) rotate(.45deg)'},{transform:'none'}],{duration:390,easing:'ease-out'});
      note.animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:260});
    }
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>tune(i)));
  dial.addEventListener('input',()=>tune(Number(dial.value)));
  document.querySelector('#spin-radio').addEventListener('click',()=>{
    tune((current+1)%buttons.length);
    radio.scrollIntoView({block:'nearest'});
  });
  radio.querySelector('.radio-knob').addEventListener('click',()=>tune((current+1)%buttons.length));
  document.querySelector('#new-idea').addEventListener('click',()=>{
    slots[current]=1-slots[current];
    tune(current);
  });
  note.addEventListener('input',sync);
  email.addEventListener('click',event=>{
    sync();
    if(!note.reportValidity()){event.preventDefault();return}
    status.textContent='No email app? Copy your message to admin@kilai.tech.';
  });
  sync();
})();
