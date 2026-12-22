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
  let topics = load().map(t=>t.kind==='built' && typeof t.question!=='string'
    ? {...t,question:data[Number(t.id)][1]}:t);
  let draft = null, editing = null, creating = true, dirty = false;
  const clone = list => list.map(t=>({...t,turns:t.turns?.map(row=>[...row])}));
  const customFor = id => topics.find(t=>t.id===id && t.kind==='custom') || null;
  window.topicManagerGetCustom = customFor;
  function showError(message){$('tmError').textContent=message||'';}
  function persist(list){
    try { localStorage.setItem(STORAGE,JSON.stringify(list));return true; }
    catch { showError('Could not save your changes in this browser.');return false; }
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
  function sizeQuestion(){
    const field=$('tmQuestion');
    field.style.height='auto';
    const style=getComputedStyle(field);
    const lineHeight=parseFloat(style.lineHeight)||24;
    const minHeight=lineHeight*2+parseFloat(style.paddingTop)+parseFloat(style.paddingBottom)+parseFloat(style.borderTopWidth)+parseFloat(style.borderBottomWidth);
    field.style.height=Math.max(minHeight,field.scrollHeight)+'px';
  }
  $('tmQuestion').addEventListener('input',sizeQuestion);
  function clearFields(){
    creating=true;editing=null;
    $('tmTitle').value='';$('tmQuestion').value='';sizeQuestion();
    showError('');drawList();
  }
  function drawList(){
    const list=$('tmList');list.replaceChildren();
    draft.forEach(t=>{
      const row=document.createElement('div');row.className='tm-item';
      const button=document.createElement('button');button.type='button';button.className='tm-pick';
      button.textContent=t.title;button.setAttribute('aria-pressed',String(!creating&&t.id===editing));
      button.onclick=()=>{
        creating=false;editing=t.id;
        $('tmTitle').value=t.title;$('tmQuestion').value=t.question||'';sizeQuestion();
        showError('');drawList();
      };
      const remove=document.createElement('button');remove.type='button';remove.className='tm-remove';
      remove.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v7m4-7v7"/></svg>';remove.setAttribute('aria-label','Delete topic: '+t.title);
      remove.title='Remove topic';remove.disabled=draft.length<=1;
      remove.onclick=()=>{
        if(draft.length<=1){showError('At least one topic must remain.');return;}
        draft=draft.filter(item=>item.id!==t.id);dirty=true;
        if(editing===t.id)clearFields();else drawList();
      };
      row.append(button,remove);list.append(row);
    });
    $('tmAdd').disabled=draft.length>=10 && creating;
  }
  function readFields(){
    const title=$('tmTitle').value.trim(),question=$('tmQuestion').value.trim();
    if(!title||title.length>100){showError('Enter a topic title (maximum 100 characters).');return null;}
    if(!question||question.length>300){showError('Enter a question (maximum 300 characters).');return null;}
    if(draft.some(t=>t.id!==editing&&t.title.toLowerCase()===title.toLowerCase())){
      showError('Another topic already uses this title.');return null;
    }
    return {title,question};
  }
  function stage(){
    const fields=readFields();if(!fields)return false;
    if(creating){
      if(draft.length>=10){showError('You can have up to 10 topics.');return false;}
      const id='custom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
      draft.push({id,kind:'custom',...fields,turns:[]});
    }else{
      const item=draft.find(t=>t.id===editing);
      if(!item)return false;
      Object.assign(item,fields);
    }
    dirty=true;clearFields();$('tmTitle').focus();return true;
  }
  function hasInput(){return !!($('tmTitle').value.trim()||$('tmQuestion').value.trim());}
  function closeManager(){
    if((dirty||hasInput())&&!confirm('Discard unsaved topic changes?'))return;
    dialog.close();
  }
  $('topicManage').onclick=()=>{
    closeTopicPicker();stop();draft=clone(topics);dirty=false;clearFields();dialog.showModal();
  };
  $('tmClose').onclick=closeManager;
  dialog.addEventListener('cancel',e=>{if(dirty||hasInput()){e.preventDefault();closeManager();}});
  $('tmAdd').onclick=()=>{
    if(!creating && !hasInput()){clearFields();$('tmTitle').focus();return;}
    stage();
  };
  $('tmSave').onclick=()=>{
    if(hasInput()&&!stage())return;
    if(!dirty){dialog.close();return;}
    if(!persist(draft))return;
    const preferred=select.value;
    topics=clone(draft);dirty=false;
    apply(preferred);dialog.close();
  };
  dialog.addEventListener('close',()=>{$('topicManage').focus();});
  apply(topics[0].id);
})();
