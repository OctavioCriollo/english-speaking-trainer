/* Topic manager: independent of existing cards, grammar, and audio.
   Built-in lessons are never edited in place. Browser-local preferences only. */
(() => {
  'use strict';
  const STORAGE = 'englishSpeakingTopicsV2';
  const select = document.getElementById('topic');
  const dialog = document.getElementById('topicManager');
  const $ = id => document.getElementById(id);
  if (!select || !dialog || !Array.isArray(data) || !Array.isArray(dialogues)) return;

  const defaults = () => data.map((d,i) => ({id:String(i),kind:'built',title:d[0]}));
  const valid = t => t && typeof t.id === 'string' && typeof t.title === 'string'
    && t.title.trim().length > 0 && t.title.length <= 100
    && (t.kind === 'built' && /^(0|[1-9]\\d*)$/.test(t.id)
      && Number(t.id) < data.length && t.title === data[Number(t.id)][0]
      || t.kind === 'custom' && /^custom-[a-z0-9-]+$/.test(t.id)
      && Array.isArray(t.turns)
      && t.turns.length <= 40
      && t.turns.every(turn => Array.isArray(turn) && turn.length === 2
        && typeof turn[0] === 'string' && turn[0].length <= 1000
        && ['Octavio','Julia'].includes(turn[1])));
  function load(){
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE));
      if (Array.isArray(value) && value.length >= 1 && value.length <= 10
          && value.every(valid) && new Set(value.map(t=>t.id)).size === value.length) return value;
    } catch {}
    return defaults();
  }
  let topics = load(), editing = topics[0].id, creating = false;
  const customFor = id => topics.find(t=>t.id===id && t.kind==='custom') || null;
  window.topicManagerGetCustom = customFor;

  function persist(){
    try { localStorage.setItem(STORAGE,JSON.stringify(topics)); }
    catch { showError('Could not save your changes in this browser.'); return false; }
    return true;
  }
  function apply(preferred){
    const old = preferred || select.value;
    select.replaceChildren();
    topics.forEach((t,i)=>{
      const num = t.kind==='built' ? (Number(t.id)<2 ? '1'+(t.id==='0'?'A':'B') : t.id) : String(i+1);
      select.add(new Option(num+' · '+t.title,t.id));
    });
    select.value=topics.some(t=>t.id===old)?old:topics[0].id;
    select.dispatchEvent(new Event('change'));
  }
  function showError(message){$('tmError').textContent=message||'';}
  function fill(){
    const item=topics.find(t=>t.id===editing);
    $('tmTitle').value=creating?'':(item?.title||'');
    $('tmTitle').readOnly=!creating && item?.kind==='built';
    $('tmSave').hidden=!creating && item?.kind==='built';
    $('tmEditorHint').textContent=!creating && item?.kind==='built'
      ? 'Original topic. Remove it using ×, or restore it later.'
      : 'Only the topic name is managed here. Dialogue content is configured separately.';
    showError('');
    drawList();
  }
  function removeTopic(id){
    if(topics.length<=1){showError('At least one topic must remain.');return;}
    const item=topics.find(t=>t.id===id);
    if(!item||!confirm('Remove "'+item.title+'" from your topic list?'))return;
    const before=topics.slice();
    topics=topics.filter(t=>t.id!==id);
    if(!persist()){topics=before;return;}
    creating=false;
    editing=topics.some(t=>t.id===editing)?editing:topics[0].id;
    apply(editing);fill();
  }
  function drawList(){
    const list=$('tmList');list.replaceChildren();
    topics.forEach(t=>{
      const row=document.createElement('div');row.className='tm-item';
      const button=document.createElement('button');button.type='button';button.className='tm-pick';
      button.textContent=t.title;button.setAttribute('aria-pressed',String(!creating&&t.id===editing));
      button.onclick=()=>{creating=false;editing=t.id;fill();};
      const remove=document.createElement('button');remove.type='button';remove.className='tm-remove';
      remove.textContent='×';remove.setAttribute('aria-label','Remove '+t.title);
      remove.title='Remove topic';remove.disabled=topics.length<=1;
      remove.onclick=()=>removeTopic(t.id);
      row.append(button,remove);list.append(row);
    });
    $('tmCount').textContent=topics.length+' / 10 topics';
    $('tmAdd').disabled=topics.length>=10;
  }
  function readTitle(){
    const title=$('tmTitle').value.trim();
    if(!title||title.length>100){showError('Enter a topic name (maximum 100 characters).');return null;}
    const current=creating?null:topics.find(t=>t.id===editing);
    if(topics.some(t=>t.id!==current?.id&&t.title.toLowerCase()===title.toLowerCase())){
      showError('Another topic already uses this name.');return null;
    }
    return title;
  }
  $('topicManage').onclick=()=>{closeTopicPicker();stop();creating=false;editing=select.value;fill();dialog.showModal();};
  $('tmClose').onclick=()=>dialog.close();
  $('tmDone').onclick=()=>dialog.close();
  $('tmAdd').onclick=()=>{
    if(topics.length>=10){showError('You can have up to 10 topics.');return;}
    creating=true;editing='';fill();$('tmTitle').focus();
  };
  $('tmSave').onclick=()=>{
    const title=readTitle();if(!title)return;
    const before=topics.slice();let nextId;
    if(creating){
      nextId='custom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
      topics.push({id:nextId,kind:'custom',title,question:'',turns:[]});
    }else{
      const item=topics.find(t=>t.id===editing);
      if(!item||item.kind!=='custom')return;
      nextId=editing;item.title=title;
    }
    if(!persist()){topics=before;return;}
    creating=false;editing=nextId;apply(nextId);fill();
  };
  $('tmRestore').onclick=()=>{
    if(!confirm('Restore all original topics? Your current custom topic list will be replaced.'))return;
    const before=topics;
    topics=defaults();
    if(!persist()){topics=before;return;}
    creating=false;editing=topics[0].id;apply(editing);fill();
  };
  dialog.addEventListener('close',()=>{$('topicManage').focus();});
  apply(topics[0].id);
})();
