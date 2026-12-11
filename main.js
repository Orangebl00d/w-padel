'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const brandName = 'W Padel';
const picks = Array.from({length:6}, (_,round) =>
  Array.from({length:6}, (_,team) => round*6+(round%2 ? 6-team : team+1))
);
function trackTeam(n) {
  $$('.board button').forEach((el,i) => el.setAttribute('aria-pressed',i===n));
  $$('.board td').forEach((el,i) => el.classList.toggle('active',i%6===n));
  const numbers = picks.map(row=>row[n]);
  $('#picks').textContent = 'Team '+(n+1)+' picks '+numbers.slice(0,5).join(', ')+' and '+numbers[5]+'.';
}
for(let n=0;n<6;n++){
  const th=document.createElement('th');
  th.scope='col';
  const btn=document.createElement('button');
  btn.setAttribute('aria-label','Team '+(n+1));
  btn.textContent=String(n+1);
  btn.addEventListener('click',()=>trackTeam(n));
  th.append(btn);
  $('.board thead tr').append(th);
}
picks.forEach((round,i)=>{
  const tr=$('.board tbody').insertRow();
  const th=document.createElement('th');
  th.scope='row';
  th.textContent='R'+(i+1);
  tr.append(th);
  round.forEach(num=>tr.insertCell().textContent=num);
});
trackTeam(0);

function openNav(isOpen) {
  $('#menu').setAttribute('aria-expanded',isOpen);
  $('#links').classList.toggle('open',isOpen);
}
$('#menu').addEventListener('click',()=>openNav(!$('#links').classList.contains('open')));
document.addEventListener('click',ev=>{if(!ev.target.closest('#menu'))openNav(false)});
document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape' && $('#links').classList.contains('open')){openNav(false);$('#menu').focus()}
});

const modal=$('#join'),form=$('#signup'),review=$('#review');
function edit(){
  form.hidden=false;
  review.hidden=true;
  $('#status').textContent='';
  $('#draft').setAttribute('href','mailto:brookswiley@gmail.com');
  $('#review pre').textContent='';
  $('#player').focus();
}
$$('[data-join]').forEach(btn=>btn.addEventListener('click',()=>{
  form.elements.role.value=btn.dataset.join;
  modal.showModal();
  edit();
}));
$('.close').addEventListener('click',()=>modal.close());
modal.addEventListener('click',e=>{
  const r=modal.getBoundingClientRect();
  if(e.target===modal && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
});
modal.addEventListener('close',()=>{form.reset();$('#review pre').textContent='';$('#draft').setAttribute('href','mailto:brookswiley@gmail.com')});
$('#edit').addEventListener('click',edit);
form.addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(form), role=data.get('role');
  const subject=brandName+' | '+({player:'Draft list',sub:'Sub list',captain:'Captain volunteer'})[role];
  const body=['Hi Brooks,','',role==='sub'?'Please add me to the Austin sub list.':'Please put me on the Austin draft list.','',
    'Name: '+data.get('player').trim(),'Home club: '+data.get('club').trim(),
    'Playtomic level: '+data.get('level').trim(),'Would captain: '+(role==='captain'?'Yes':'No'),
    'Sub only: '+(role==='sub'?'Yes':'No')].join('\n');
  $('#review pre').textContent=body;
  $('#draft').href='mailto:brookswiley@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  form.hidden=true;
  review.hidden=false;
  $('#draft').focus();
});
$('#copy').addEventListener('click',async()=>{
  try{
    await navigator.clipboard.writeText($('#review pre').textContent);
    $('#status').textContent='Copied. Paste into an email to Brooks.';
  }catch{
    const r=document.createRange();
    r.selectNodeContents($('#review pre'));
    const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);
    $('#status').textContent='Email text selected. Use Copy to copy it.';
  }
});
function calendarData(){
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//W Padel Austin//Season 01//EN','CALSCALE:GREGORIAN'];
  const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  $$('.calendar time').filter(t=>t.dateTime.length===10).forEach((t,i)=>{
    const date=t.dateTime.replace(/-/g,'');
    const end=new Date(Date.parse(t.dateTime)+86400000).toISOString().slice(0,10).replace(/-/g,'');
    lines.push('BEGIN:VEVENT','UID:austin-draft-league-'+date+'@w-padel.local','DTSTAMP:'+stamp,
      'DTSTART;VALUE=DATE:'+date,'DTEND;VALUE=DATE:'+end,
      'SUMMARY:'+brandName+' | '+(i?'Round '+i:'Draft night'),
      'LOCATION:'+(i?'Austin TX':'Padel Society\\, Austin TX'),
      'DESCRIPTION:'+(i?'Host club and time to be confirmed.':'Draft time to be confirmed.'),
      'TRANSP:TRANSPARENT','STATUS:TENTATIVE','END:VEVENT');
  });
  return [...lines,'END:VCALENDAR',''].join('\r\n');
}
$$('[data-calendar]').forEach(button=>button.addEventListener('click',()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([calendarData()],{type:'text/calendar;charset=utf-8'}));
  link.download=brandName.toLowerCase().replaceAll(' ','-')+'-austin-2027.ics';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),15000);
}));

// Local scoring demonstration. Results never leave the browser.
const winners = [null,null,null];
function updateScore() {
  const us = winners.filter(x=>x==='us').length;
  const them = winners.filter(x=>x==='them').length;
  $('#score').value = us+' : '+them;
  const remaining = winners.indexOf(null);
  let message = 'Pick the winner of each line to see the score.';
  if (us >= 2 || them >= 2) {
    message = us >= 2 ? 'Your team wins the match.' : 'Rivals win the match.';
    if (remaining !== -1) message += ' Line '+(remaining+1)+' still counts for season tiebreakers.';
  } else if (us + them) {
    message = us === them ? 'Line '+(remaining+1)+' decides the team match.' : 'Win two lines to win the team match.';
  }
  $('#why').textContent = message;
  $$('.court button').forEach(b=>b.setAttribute('aria-pressed', winners[Number(b.dataset.match)-1]===b.dataset.side));
}
$$('.court button').forEach(b=>b.addEventListener('click',()=>{
  const i = Number(b.dataset.match)-1;
  winners[i] = winners[i]===b.dataset.side ? null : b.dataset.side;
  updateScore();
}));
$('#reset').addEventListener('click',()=>{winners.fill(null);updateScore()});
