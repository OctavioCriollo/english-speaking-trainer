/* Topic manager: independent of existing cards, grammar, and audio.
   Built-in lessons are never edited in place. Browser-local preferences only. */
(() => {
  'use strict';
  const STORAGE = 'englishSpeakingTopicsV2';
  const select = document.getElementById('topic');
  const dialog = document.getElementById('topicManager');
  const $ = id => document.getElementById(id);
  if (!select || !dialog || !Array.isArray(data) || !Array.isArray(dialogues)) return;

  const defaults = () => data.map((d,i) => ({id:String(i),kind:'built',title:d[0],question:d[1]}));
  const valid = t => t && typeof t.id === 'string' && typeof t.title === 'string'
    && t.title.trim().length > 0 && t.title.length <= 100
    && (t.kind === 'built' && /^(0|[1-9]\d*)$/.test(t.id)
      && Number(t.id) < data.length && (t.question === undefined || typeof t.question === 'string' && t.question.length <= 300)
      || t.kind === 'custom' && /^custom-[a-z0-9-]+$/.test(t.id)
      && typeof t.question === 'string' && t.question.length <= 300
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
  let topics = load().map(t=>t.kind==='built' && typeof t.question!=='string'?{...t,question:data[Number(t.id)][1]}:t), editing = topics[0].id, creating = false;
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
    $('tmQuestion').value=creating?'':(item?.question ?? (item?.kind==='built'?data[Number(item.id)][1]:''));
    $('tmTitle').readOnly=false;
    $('tmSave').hidden=false;
    $('tmEditorHint').textContent=creating?'Enter a title and question, then press Save.':'Select a topic to edit its title and question.';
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
  function readFields(){
    const title=$('tmTitle').value.trim();
    const question=$('tmQuestion').value.trim();
    if(!title||title.length>100){showError('Enter a topic name (maximum 100 characters).');return null;}
    if(!question||question.length>300){showError('Enter a question (maximum 300 characters).');return null;}
    const current=creating?null:topics.find(t=>t.id===editing);
    if(topics.some(t=>t.id!==current?.id&&t.title.toLowerCase()===title.toLowerCase())){
      showError('Another topic already uses this name.');return null;
    }
    return {title,question};
  }
  $('topicManage').onclick=()=>{closeTopicPicker();stop();creating=false;editing=select.value;fill();dialog.showModal();};
  $('tmClose').onclick=()=>dialog.close();
  $('tmAdd').onclick=()=>{
    if(topics.length>=10){showError('You can have up to 10 topics.');return;}
    creating=true;editing='';fill();showError('New topic: enter its title and question, then press Save.');$('tmTitle').focus();
  };
  $('tmSave').onclick=()=>{
    const fields=readFields();if(!fields)return;
    const before=topics.slice();let nextId;
    if(creating){
      nextId='custom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
      topics.push({id:nextId,kind:'custom',...fields,turns:[]});
    }else{
      const item=topics.find(t=>t.id===editing);
      if(!item)return;
      nextId=editing;Object.assign(item,fields);
    }
    if(!persist()){topics=before;return;}
    creating=false;editing=nextId;apply(nextId);fill();showError('Saved successfully.');
  };
  dialog.addEventListener('close',()=>{$('topicManage').focus();});
  apply(topics[0].id);
})();
