(() => {
  const root=document.querySelector('#club-life');
  const show=root.querySelector('.life-show');
  const bubble=root.querySelector('.life-bubble');
  const title=root.querySelector('h3');
  const detail=root.querySelector('.life-detail p');
  const buttons=[...root.querySelectorAll('.life-options button')];
  const scenes=[
    [bubble.textContent,title.textContent,detail.textContent],
    ['My prototype runs on chai and one very tired engineer.','Fix a campus problem','Form a team of three. Sketch a way to shorten the canteen queue, build a mock-up and test it with five classmates.'],
    ['My first startup sold missing pens. Supply was endless.','Ask a founder the awkward questions','Invite a local founder or an alumnus. Ask how they found their first customer, what flopped and what a student could help with.'],
    ['It worked on my laptop. So I brought my laptop.','Show your work in two minutes','Show a rough project to other students. Ask for one useful suggestion and invite someone from another department to join you.']
  ];
  let current=0;
  function choose(index){
    current=index;
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    show.dataset.scene=index;
    [bubble.textContent,title.textContent,detail.textContent]=scenes[index];
    show.classList.remove('playing');
    void show.offsetWidth;
    show.classList.add('playing');
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>choose(i)));
  root.querySelector('.life-stage').addEventListener('click',()=>choose((current+1+Math.floor(Math.random()*(scenes.length-1)))%scenes.length));
})();
