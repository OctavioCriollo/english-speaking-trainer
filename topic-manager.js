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
    && (t.kind === 'built' && /^(0|[1-9]\d*)$/.test(t.id)
      && Number(t.id) < data.length && t.title === data[Number(t.id)][0]
      || t.kind === 'custom' && /^custom-[a-z0-9-]+$/.test(t.id)
      && typeof t.question === 'string' && t.question.trim().length > 0
      && t.question.length <= 300 && Array.isArray(t.turns)
      && t.turns.length >= 1 && t.turns.length <= 40
      && t.turns.every(turn => Array.isArray(turn) && turn.length === 2
        && typeof turn[0] === 'string' && turn[0].trim().length > 0
        && turn[0].length <= 1000 && ['Octavio','Julia'].includes(turn[1])));
  function load(){
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE));
      if (Array.isArray(value) && value.length >= 1 && value.length <= 10
          && value.every(valid) && new Set(value.map(t=>t.id)).size === value.length) return value;
    } catch {}
    return defaults();
  }
  let topics = load(), editing = topics[0].id, creating = false;
  const originalSelect = new Set(defaults().map(t=>t.id));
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
    const item = topics.find(t=>t.id===editing);
    $('tmTitle').value = creating?'':(item?.kind==='custom'?item.title:item?.title||'');
    $('tmQuestion').value = creating?'':(item?.kind==='custom'?item.question:data[Number(item.id)][1]);
    $('tmTurns').value = creating?'':(item?.kind==='custom'
      ? item.turns.map(t=>t[1]+': '+t[0]).join('\n')
      : dialogues[Number(item.id)].map(t=>t[1]+': '+t[0]).join('\n'));
    const locked = !creating && item?.kind==='built';
    $('tmTitle').readOnly=locked;
    $('tmQuestion').readOnly=locked;
    $('tmTurns').readOnly=locked;
    $('tmSave').disabled=locked;
    $('tmReplace').hidden=!locked;
    $('tmDelete').disabled=creating||topics.length===1;
    $('tmEditorHint').textContent=locked
      ? 'This original lesson is protected. To change its content, choose Replace topic.'
      : 'Write a question and dialogue. Each line starts with Octavio: or Julia:.';
    showError('');
    drawList();
  }
  function drawList(){
    const list=$('tmList');
    list.replaceChildren();
    topics.forEach(t=>{
      const row=document.createElement('div');
      row.className='tm-item';
      const button=document.createElement('button');
      button.type='button';
      button.className='tm-pick';
      button.textContent=t.title;
      button.setAttribute('aria-pressed',String(!creating && t.id===editing));
      button.onclick=()=>{creating=false;editing=t.id;fill();};
      row.append(button);
      list.append(row);
    });
    $('tmCount').textContent=topics.length+' / 10 topics';
    $('tmAdd').disabled=topics.length>=10;
  }
  function readForm(){
    const title=$('tmTitle').value.trim();
    const question=$('tmQuestion').value.trim();
    const raw=$('tmTurns').value.trim();
    if(!title || !question || !raw){showError('Enter a topic title, question and dialogue.');return null;}
    if(title.length>100||question.length>300){showError('The title or question is too long.');return null;}
    const turns=[];
    for(const line of raw.split(/\r?\n/)){
      if(!line.trim())continue;
      const match=line.match(/^\s*(Octavio|Julia)\s*:\s*(.+?)\s*$/i);
      if(!match || match[2].length>1000){showError('Each dialogue line must begin with Octavio: or Julia: (maximum 1000 characters).');return null;}
      turns.push([match[2],match[1].toLowerCase()==='julia'?'Julia':'Octavio']);
    }
    if(turns.length<1||turns.length>40){showError('Enter between 1 and 40 dialogue lines.');return null;}
    const current=creating?null:topics.find(t=>t.id===editing);
    if(topics.some(t=>t.id!==current?.id && t.title.toLowerCase()===title.toLowerCase())){
      showError('Another topic already uses this title.');return null;
    }
    return {title,question,turns};
  }
  $('topicManage').onclick=()=>{closeTopicPicker();stop();creating=false;editing=select.value;fill();dialog.showModal();};
  $('tmClose').onclick=()=>dialog.close();
  $('tmDone').onclick=()=>dialog.close();
  $('tmAdd').onclick=()=>{
    if(topics.length>=10){showError('You can have up to 10 topics.');return;}
    creating=true;editing='';fill();$('tmTitle').focus();
  };
  $('tmReplace').onclick=()=>{
    const item=topics.find(t=>t.id===editing);
    if(!item||item.kind!=='built')return;
    if(!confirm('Replace this original lesson in your active list? Its original content will remain available through Restore defaults.'))return;
    creating='replace';fill();$('tmTitle').focus();
  };
  $('tmSave').onclick=()=>{
    const input=readForm();if(!input)return;
    const before=topics.slice();
    let nextId;
    if(creating){
      nextId='custom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
      const item={id:nextId,kind:'custom',...input};
      if(creating==='replace'){
        const at=topics.findIndex(t=>t.id===editing);
        if(at<0)return;
        topics.splice(at,1,item);
      }else topics.push(item);
    }else{
      const at=topics.findIndex(t=>t.id===editing);
      if(at<0||topics[at].kind!=='custom')return;
      nextId=editing;
      topics[at]={id:editing,kind:'custom',...input};
    }
    if(!persist()){topics=before;return;}
    creating=false;editing=nextId;apply(nextId);fill();
  };
  $('tmDelete').onclick=()=>{
    if(creating||topics.length<=1)return;
    const item=topics.find(t=>t.id===editing);if(!item)return;
    if(!confirm('Remove "'+item.title+'" from your topic list?'))return;
    const before=topics.slice();
    topics=topics.filter(t=>t.id!==editing);
    if(!persist()){topics=before;return;}
    editing=topics[0].id;apply(editing);fill();
  };
  $('tmRestore').onclick=()=>{
    if(!confirm('Restore all original topics? Your custom topic list and custom dialogues saved in this browser will be replaced.'))return;
    const before=topics;
    topics=defaults();
    if(!persist()){topics=before;return;}
    creating=false;editing=topics[0].id;apply(editing);fill();
  };
  dialog.addEventListener('close',()=>{$('topicManage').focus();});
  apply(topics[0].id);
})();
