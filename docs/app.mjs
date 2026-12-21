import {makePrompt, parseCards, researchLinks, formatTime, TOOLS} from './core.mjs';
const $ = id => document.getElementById(id);
const pages = {
 tutor:['Study assistant','Create a structured study prompt, or get help from an optional AI model.'],
 cards:['Flashcards','Review one question at a time and practice active recall.'],
 research:['Research finder','Discover papers without inventing citations.'],
 focus:['Focus timer','Make time for focused work and short breaks.'],
 directory:['Free tools','Explore useful tools for learning, coding and research.']
};
document.querySelectorAll('.nav').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.nav').forEach(b=>{b.classList.toggle('active',b===btn);if(b===btn)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  document.querySelectorAll('.page').forEach(p=>p.hidden=p.id!==btn.dataset.page);
  [$('title').textContent,$('subtitle').textContent]=pages[btn.dataset.page];
}));
let toastTimer;
function notify(message) {$('toast').textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',4000)}
let aiReady=false, busy=false;
const local = ['127.0.0.1','localhost'].includes(location.hostname);
async function checkAI(){
  if(local) try {
    const response=await fetch('/api/status',{signal:AbortSignal.timeout(3000)});
    if(response.ok) aiReady=(await response.json()).aiReady===true;
  } catch {}
  $('connection').textContent=aiReady?'Local AI connected':'Offline tools ready';
  $('ai-info').textContent=aiReady?'AI sends the generated prompt to OpenRouter. Do not include personal information.':'AI calls require the local Node server and your own OpenRouter key. Copy prompts to use any assistant instead.';
  syncAsk();
}
function syncAsk(){$('ask').disabled=busy||!aiReady||!$('prompt').value}
checkAI();
$('prompt-form').addEventListener('submit',e=>{
  e.preventDefault();
  try{$('prompt').value=makePrompt($('mode').value,$('topic').value,$('notes').value);$('copy').disabled=false;syncAsk();notify('Study prompt created.')}catch(e){notify(e.message)}
});
$('copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText($('prompt').value);notify('Copied to clipboard.')}catch{$('prompt').focus();$('prompt').select();notify('Copy the selected text manually.')}
});
$('ask').addEventListener('click',async()=>{
  if(busy||!aiReady||!$('prompt').value)return;
  const prompt=$('prompt').value;
  if(!confirm('Send this study prompt to OpenRouter and its selected AI provider? Do not include private personal data.'))return;
  busy=true;syncAsk();$('answer').textContent='Waiting for the model…';
  try{
    const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt}),signal:AbortSignal.timeout(65000)});
    const data=await r.json();
    if(!r.ok)throw new Error(data.error||'AI request failed.');
    $('answer').textContent=data.answer;
  }catch(e){$('answer').textContent='Could not get an AI response. '+e.message}
  finally{busy=false;syncAsk()}
});
let cards=[],index=0,flipped=false;
const key='studykit.deck.v1';
try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved)&&saved.length<=100&&saved.every(c=>typeof c.question==='string'&&typeof c.answer==='string')){cards=saved;$('card-input').value=cards.map(c=>c.question+' / '+c.answer).join('\n')}}catch{}
function renderCard(){
  $('card-count').textContent=cards.length?(index+1)+' / '+cards.length:'0 cards';
  $('card-face').textContent=cards.length?cards[index][flipped?'answer':'question']:'Create a deck to begin.';
  $('flip-hint').textContent=flipped?'Click to see question':'Click to reveal answer';
  $('flip').disabled=!cards.length;$('prev').disabled=index===0||!cards.length;$('next').disabled=index>=cards.length-1;
}
function storeDeck(){try{localStorage.setItem(key,JSON.stringify(cards));return true}catch{return false}}
$('save-cards').addEventListener('click',()=>{
  try{cards=parseCards($('card-input').value);index=0;flipped=false;$('card-status').textContent=storeDeck()?'Deck saved on this device.':'Deck ready; browser storage is unavailable.';renderCard()}catch(e){$('card-status').textContent=e.message}
});
$('sample').addEventListener('click',()=>{$('card-input').value='What is active recall? / Retrieving information from memory.\nWhat is spaced repetition? / Reviewing with intervals between sessions.\nWhat is a null hypothesis? / A baseline claim tested against data.'});
$('flip').addEventListener('click',()=>{flipped=!flipped;renderCard()});
$('prev').addEventListener('click',()=>{if(index>0){index--;flipped=false;renderCard()}});
$('next').addEventListener('click',()=>{if(index<cards.length-1){index++;flipped=false;renderCard()}});
$('clear-cards').addEventListener('click',()=>{cards=[];index=0;flipped=false;$('card-input').value='';$('card-status').textContent=storeDeck()?'Deck cleared.':'Deck cleared for this session; browser storage unavailable.';renderCard()});
renderCard();
function resourceCard(item){
  const article=document.createElement('article');article.className='panel';
  const a=document.createElement('a');a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=item.name+' ↗';
  const p=document.createElement('p');p.textContent=item.detail;article.append(a,p);return article;
}
$('research-form').addEventListener('submit',e=>{e.preventDefault();try{$('research-results').replaceChildren(...researchLinks($('research-query').value).map(resourceCard))}catch(e){notify(e.message)}});
function renderTools() {const type=$('tool-filter').value;$('tool-list').replaceChildren(...TOOLS.filter(t=>type==='All'||t.type===type).map(resourceCard))}
$('tool-filter').addEventListener('change',renderTools);renderTools();
let duration=1500,remaining=duration,deadline=null,tick=null;
function timerRender(){$('timer').textContent=formatTime(remaining)}
function stopTick(){clearInterval(tick);tick=null;deadline=null;$('start-timer').textContent='Start'}
function update(){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));timerRender();if(remaining===0){stopTick();$('timer-status').textContent='Session complete!';notify('Focus session complete.')}}
document.querySelectorAll('[data-min]').forEach(b=>b.addEventListener('click',()=>{stopTick();duration=Number(b.dataset.min)*60;remaining=duration;document.querySelectorAll('[data-min]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));$('timer-status').textContent='Ready';timerRender()}));
$('start-timer').addEventListener('click',()=>{if(tick!==null){update();stopTick();$('timer-status').textContent=remaining?'Paused':'Session complete!';return}if(!remaining)remaining=duration;deadline=Date.now()+remaining*1000;tick=setInterval(update,250);$('start-timer').textContent='Pause';$('timer-status').textContent='Session running';timerRender()});
$('reset-timer').addEventListener('click',()=>{stopTick();remaining=duration;timerRender();$('timer-status').textContent='Ready'});
