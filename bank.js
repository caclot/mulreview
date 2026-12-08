let questionLanguage=localStorage.getItem('mediaLabQuestionLanguage')||'bilingual';
if(!['bilingual','english','chinese'].includes(questionLanguage))questionLanguage='bilingual';
function languageSwitch(){return '<div class="language-switch" role="group" aria-label="题目显示语言"><span>显示语言</span>'+[['bilingual','中英双语'],['english','English'],['chinese','中文']].map(([v,l])=>'<button class="'+(questionLanguage===v?'active':'')+'" aria-pressed="'+(questionLanguage===v)+'" onclick="setQuestionLanguage(\''+v+'\')">'+l+'</button>').join('')+'</div>'}
function setQuestionLanguage(v){questionLanguage=v;localStorage.setItem('mediaLabQuestionLanguage',v);applyQuestionLanguage()}
function applyQuestionLanguage(){document.body.dataset.questionLanguage=questionLanguage;document.querySelectorAll('.language-switch').forEach(el=>{el.outerHTML=languageSwitch()})}
const B={...questionBank,groups:[...questionBank.groups,calculationChapter]}, years={...Object.fromEntries(course.exams.map(e=>[e.title,e.date.slice(0,7).replace('-','.')])),quiz26:'2026 课堂测验'};
const bankState=JSON.parse(localStorage.getItem('mediaLabBank')||'{"drafts":{},"done":{}}');let bankTopic='',bankQuestion='',bankFilter='all',bankQuery='',bankMode='topics',openedGroups=new Set(B.groups.map(g=>g[0]));
const bankSave=()=>localStorage.setItem('mediaLabBank',JSON.stringify(bankState));
const topics=B.groups.flatMap(g=>g[2]), topicInfo=t=>topics.find(x=>x[0]===t), forTopic=t=>{const ids=topicInfo(t)?.[4];return ids?ids.map(id=>[...B.questions,...calculationQuiz].find(q=>q.id===id)).filter(Boolean):B.questions.filter(q=>q.topic===t)}, counts=qs=>({all:qs.length,real:qs.filter(q=>q.year&&q.year!=='quiz26').length,quiz:qs.filter(q=>q.year==='quiz26').length,mock:qs.filter(q=>!q.year).length,done:qs.filter(q=>bankState.done[q.id]).length});
const typeLabel=q=>q.year==='quiz26'?'课堂测验':q.year?'真题':'原创变式';
function bankLink(s){return esc(s)}
function countUI(qs){const n=counts(qs);return '<span class="bank-count"><strong>'+n.all+'</strong> 题 <span>真题 '+n.real+(n.quiz?' · 测验 '+n.quiz:'')+' · 变式 '+n.mock+'</span></span>'}
function exams(){document.body.dataset.questionLanguage=questionLanguage;if(bankMode==='original'){originalExams();$('#app main').insertAdjacentHTML('afterbegin','<div class="toolbar"><button onclick="bankMode=\'topics\';bankTopic=\'\';exams()">返回知识点目录</button></div>');return}
if(bankQuestion){questionDetail();return}if(bankTopic){topicList();return}directory()}
function directory(){
 const entries=B.groups.map((group,i)=>({group,i})).filter(({i})=>bankChapter===null||i===bankChapter);
 const title=bankChapter===null?'按 PPT 章节专练':B.groups[bankChapter][1]+' · 题库';
 const intro=bankChapter===null?'按 PPT 01–10 复习。第 13 章汇总历年原卷的计算与编码题。':
  'PPT '+String(bankChapter+1).padStart(2,'0')+' · 按知识点查看真题和变式。';
 const displayed=bankChapter===null?B.questions:entries.flatMap(({group})=>group[2].flatMap(t=>forTopic(t[0])));
 const n=counts(displayed);
 const start='<div class="bank-head"><div><div class="eyebrow">EXAM PRACTICE BANK</div><h1>'+esc(title)+
  '</h1><p>'+esc(intro)+'</p></div><button onclick="go(\'papers\')">查看整套原卷</button></div>';
 const stats='<div class="statgrid"><div class="card"><span class="number">'+n.all+'</span><div>总题数</div></div>'+
  '<div class="card"><span class="number">'+n.real+'</span><div>历年真题</div></div>'+
  '<div class="card"><span class="number">'+n.mock+'</span><div>原创变式</div></div>'+
  '<div class="card"><span class="number">'+n.done+'/'+n.all+'</span><div>已完成专练</div>'+
  '<div class="progress"><span style="width:'+(n.all?100*n.done/n.all:0)+'%"></span></div></div></div>';
 const filters='<div class="toolbar">'+(bankChapter===null?'':'<button onclick="go(\'exam\')">‹ 全部章节</button>')+
  '<input class="search" type="search" id="bankSearch" placeholder="搜索知识点 / Huffman / 光照" aria-label="搜索知识点" oninput="filterDirectory(this.value)"></div>';
 const sections=entries.map(({group:g,i})=>{
  const qs=g[2].flatMap(t=>forTopic(t[0])),expanded=openedGroups.has(g[0]);
  const index=g[3]??(i+1);
  return '<section class="bank-group" data-group="'+i+'"><button class="bank-group-head" onclick="toggleBankGroup('+i+')">'+
   '<span class="section-index">'+String(index).padStart(2,'0')+'</span><span class="bank-group-name">'+esc(g[0])+
   '<small>'+esc(g[1])+'</small></span>'+countUI(qs)+'<span class="chevron">'+(expanded?'−':'+')+'</span></button>'+
   '<div class="bank-topics" '+(expanded?'':'hidden')+'>'+g[2].map(t=>{
    const q=forTopic(t[0]),c=counts(q);
    return '<button class="bank-topic" data-key="'+t[0]+'" onclick="openTopic(\''+t[0]+'\')"><span><strong>'+esc(t[1])+
     '</strong><small>PPT '+esc(t[2])+' · 已完成 '+c.done+'/'+c.all+'</small></span>'+countUI(q)+
     '<span class="chevron">›</span></button>';
   }).join('')+'</div></section>';
 });
 shell(start+stats+filters+'<div id="bankGroups">'+sections.join('')+'</div>');
 $('#app main').classList.add('bank-directory');
}
function toggleBankGroup(i){const name=B.groups[i][0];openedGroups.has(name)?openedGroups.delete(name):openedGroups.add(name);let section=document.querySelector('[data-group="'+i+'"]');section.querySelector('.bank-topics').hidden=!openedGroups.has(name);section.querySelector('.bank-group-head .chevron').textContent=openedGroups.has(name)?'−':'+'}
function filterDirectory(text){const needle=text.trim().toLowerCase();document.querySelectorAll('.bank-group').forEach(g=>{let found=false;g.querySelectorAll('.bank-topic').forEach(b=>{let t=topicInfo(b.dataset.key),qs=forTopic(t[0]);let match=(g.querySelector('.bank-group-name').textContent+' '+t.slice(0,4).join(' ')+qs.map(q=>q.en+' '+q.zh).join(' ')).toLowerCase().includes(needle);b.hidden=!match;found||=match});g.hidden=!found;if(needle&&found)g.querySelector('.bank-topics').hidden=false})}
function openTopic(t){bankTopic=t;bankQuestion='';bankFilter='all';bankQuery='';topicList();window.scrollTo(0,0)}
function filtered(){return forTopic(bankTopic).filter(q=>(bankFilter==='all'||bankFilter==='real'&&q.year||bankFilter==='mock'&&!q.year||bankFilter==='todo'&&!bankState.done[q.id])&&(!bankQuery||(q.en+' '+q.zh).toLowerCase().includes(bankQuery.toLowerCase())))}
function topicList(){let t=topicInfo(bankTopic),qs=forTopic(bankTopic),n=counts(qs),idx=B.groups.findIndex(g=>g[2].some(x=>x[0]===bankTopic)),g=B.groups[idx];shell('<div class="toolbar"><button onclick="bankTopic=\'\';directory();scrollTo(0,0)">‹ 知识点目录</button></div><div class="bank-head"><div><div class="eyebrow">'+(g[3]?'第 '+g[3]+' 章':'PPT '+String(idx+1).padStart(2,'0'))+' · '+esc(g[0])+'</div><h1>'+t[1]+'</h1><p class="source-note">学习位置：PPT '+esc(t[2])+'（PDF 页码）</p>'+(t[3]?'<p>'+esc(t[3])+'</p>':'')+'<p>'+n.all+' 道题 · '+n.real+' 真题'+(n.quiz?' · '+n.quiz+' 课堂测验':'')+' · '+n.mock+' 原创变式 · 已完成 '+n.done+'</p></div><button class="primary" '+(n.all?'':'disabled')+' onclick="startBank()">开始专练</button></div>'+languageSwitch()+'<div class="toolbar bank-filter">'+[['all','全部'],['real',n.quiz?'真题及测验':'历年真题'],['mock','原创变式'],['todo','未完成']].map(([v,l])=>'<button class="'+(bankFilter===v?'active':'')+'" onclick="bankFilter=\''+v+'\';topicList()">'+l+'</button>').join('')+'<input placeholder="搜索题目" value="'+esc(bankQuery).replaceAll('"','&quot;')+'" aria-label="搜索题目" oninput="bankQuery=this.value;showQuestionList()"></div><div id="questionList"></div>');showQuestionList()}
function questionGiven(q) {
 if (!q.extra) return '';
 const english = esc(q.extra);
 const chinese = esc(q.extraZh || q.extra);
 const data = english === chinese ? '<pre>' + english + '</pre>' :
  '<pre class="question-en">' + english + '</pre><pre class="question-zh">' + chinese + '</pre>';
 return '<div class="problem-data"><div class="eyebrow">GIVEN / 题目条件</div>' + data + '</div>';
}
function showQuestionList(){let qs=filtered();$('#questionList').innerHTML=qs.length?qs.map((q,i)=>'<button class="bank-question" onclick="openQuestion(\''+q.id+'\')"><span class="q-number">'+String(i+1).padStart(2,'0')+'</span><span class="q-copy"><span class="q-type '+(!q.year?'mock':'')+'">'+typeLabel(q)+'</span> <span class="muted">'+(calculationNotes[q.id]&&topicInfo(bankTopic)?.[4]?years[q.year]+' · Q'+q.num[0]+'('+q.num[1]+')':'')+(q.marks==null?'':(topicInfo(bankTopic)?.[4]?' · ':'')+q.marks+' 分')+'</span><strong class="question-en">'+esc(q.en)+'</strong><small class="question-zh">'+esc(q.zh)+'</small></span><span class="q-status">'+(bankState.done[q.id]?'✓ 已完成':'未完成')+'</span><span class="chevron">›</span></button>').join(''):'<div class="panel">'+(forTopic(bankTopic).length?'没有符合条件的题目。':'此 PPT 知识点目前暂无已整理题目。<p>可查看对应章节的速查表。</p><button onclick="go(\'sheet/'+String(B.groups.findIndex(g=>g[2].some(t=>t[0]===bankTopic))+1).padStart(2,'0')+'\')">打开本章速查表</button>')+'</div>'}
function startBank(){let q=filtered()[0];if(q)openQuestion(q.id)}
function openQuestion(id){bankQuestion=id;questionDetail();window.scrollTo(0,0)}
function questionDetail(){let q=[...B.questions,...calculationQuiz].find(x=>x.id===bankQuestion),t=topicInfo(bankTopic)||topicInfo(q.topic),qs=filtered(),note=t[4]?calculationNotes[q.id]:null;if(!qs.some(x=>x.id===q.id))qs=forTopic(t[0]);let i=qs.findIndex(x=>x.id===q.id);
shell('<div class="toolbar"><button onclick="bankQuestion=\'\';topicList();scrollTo(0,0)">‹ 返回 '+t[1]+'</button><span class="pill">'+(i+1)+' / '+qs.length+' 题</span></div><div class="panel practice"><div class="question-meta"><span class="q-type '+(!q.year?'mock':'')+'">'+typeLabel(q)+'</span>'+(q.marks==null?'':'<span>'+q.marks+' 分'+(!q.year?'（建议）':'')+'</span>')+'<span>'+t[1]+'</span></div><div class="question-language">'+languageSwitch()+'</div><h1 class="question-en">'+esc(q.en)+'</h1><h1 class="question-zh question-zh-only">'+esc(q.zh)+'</h1><p class="translation question-zh question-zh-dual">'+esc(q.zh)+'</p>'+questionGiven(q)+'<div class="source-note">'+(note?.source?'来源：'+esc(note.source):q.year?'来源：'+years[q.year]+' · Q'+q.num.charAt(0)+'('+q.num.charAt(1)+')':'来源：原创模拟题（非历年真题）')+(note?.page?' · 原卷第 '+note.page+' 页'+(q.id==='24sem1-4a'?' · 自选数据举例':''):'')+'<br>学习位置：PPT '+esc(note?.ppt||t[2])+'（PDF 页码）'+(note?'<br>考场速查表（A4 双面版）：'+esc(note.sheet)+'<br>题干词汇：'+esc(note.terms):'')+'</div><label for="bankDraft">Your answer / 英文作答区</label><textarea id="bankDraft" rows="7" placeholder="先尝试独立作答，再查看答案与解析。" oninput="bankState.drafts[\''+q.id+'\']=this.value;bankSave()">'+esc(bankState.drafts[q.id]||'')+'</textarea><details class="bank-answer"><summary>查看参考答案与解析</summary><div class="solution">'+(note?calculationSteps(note):'')+(q.year==='quiz26'?'<section class="question-en"><h3>英文参考答案</h3>'+enAnswer(q)+'</section>':structuredAnswer(q))+'<small class="muted">参考答案为课程复习整理，非官方评分标准。</small></div></details><div class="toolbar"><button class="'+(bankState.done[q.id]?'':'primary')+'" id="bankDone" onclick="completeBank(\''+q.id+'\')">'+(bankState.done[q.id]?'✓ 已完成（点击撤销）':'标记已完成')+'</button><button '+(i<=0?'disabled':'')+' onclick="openQuestion(\''+(qs[i-1]?.id||q.id)+'\')">上一题</button><button '+(i>=qs.length-1?'disabled':'')+' onclick="openQuestion(\''+(qs[i+1]?.id||q.id)+'\')">下一题</button></div></div>')}
function calculationSteps(note) {
  return '<section class="question-zh"><h3>逐步解题</h3><ol class="answer-steps">'+note.steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol></section>';
}
function completeBank(id){if(bankState.done[id])delete bankState.done[id];else bankState.done[id]=true;bankSave();$('#bankDone').textContent=bankState.done[id]?'✓ 已完成（点击撤销）':'标记已完成';$('#bankDone').classList.toggle('primary',!bankState.done[id])}
