(() => {
  const sheet=document.querySelector('.brief-sheet');
  const copy=document.querySelector('#brief-copy');
  const buttons=[...document.querySelectorAll('.brief-picker button')];
  const cases=[
    [...copy.children].map(el=>el.textContent),
    ['Meet a technical builder','Agree on one small test before committing to a long-term partnership. Explain the part you can own and the part you need help with.','I run dispatch for a delivery business. Could you introduce me to a developer interested in building a paid two-week route planning prototype? I’ll handle customer testing.'],
    ['Meet a potential buyer','Choose a business that faces the problem frequently. Define one measurable outcome and how long the pilot would take.','We built a scheduling tool for clinics. Could you introduce us to a practice manager open to a four-week pilot to see if it reduces missed appointments?'],
    ['Meet a product designer','Share the specific step where users stop. Ask for a focused review and a small experiment you can run next week.','People start setting up our bookkeeping app but drop off when importing data. Can you introduce a designer for a paid review of the import flow?']
  ];
  const path=document.querySelector('#signal-path'), dot=document.querySelector('#signal-dot');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  function pulse(){
    cancelAnimationFrame(frame);
    const start=performance.now(), length=path.getTotalLength();
    function move(now){
      const t=reduced.matches?1:Math.min(1,(now-start)/1250);
      const point=path.getPointAtLength(length*(.12+.76*t));
      dot.setAttribute('cx',point.x);
      dot.setAttribute('cy',point.y);
      if(t<1)frame=requestAnimationFrame(move);
    }
    move(start);
  }
  function select(i){
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    [...copy.children].forEach((el,j)=>el.textContent=cases[i][j]);
    document.querySelector('#brief-mail').href='mailto:admin@kilai.tech?subject='+encodeURIComponent('Kilai • '+cases[i][0])+'&body='+encodeURIComponent(cases[i][2]);
    if(!reduced.matches && copy.animate)copy.animate([{opacity:.2,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:350});
    pulse();
  }
  buttons.forEach((b,i)=>b.onclick=()=>select(i));
  select(0);
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        const el=entry.target;
        if(el===sheet)pulse();
        if(!reduced.matches && el.animate)el.animate([{transform:'translateY(22px)',opacity:.35},{transform:'none',opacity:1}],{duration:550,delay:Number(el.dataset.order||0)*65,easing:'ease-out',fill:'backwards'});
        observer.unobserve(el);
      }
    },{threshold:.12});
    document.querySelectorAll('.connect-grid article,.steps-grid li,.tree-widget,.brief-sheet,.founder-faq details').forEach((el,i)=>{
      el.dataset.order=i%3;
      observer.observe(el);
    });
  }
})();
