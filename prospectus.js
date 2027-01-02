document.querySelectorAll('.programs details').forEach(item=>{
  const name=item.querySelector('summary').textContent.slice(2).trim();
  const link=document.createElement('a');
  link.textContent='Register interest in this program ↗';
  link.href='students.html?join=club&program='+encodeURIComponent(name)+'#campus-lead';
  item.append(link);
});
