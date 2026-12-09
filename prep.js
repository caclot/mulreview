/* Revision workspace for an evolving, two-sided A4 reference sheet. */
const publishedSheetVersion='Arial 4.5 pt · A4 三栏双面彩印版';
const prepDefault={md:defaultSheetMarkdown,version:publishedSheetVersion,revision:15,mapping:{},notes:{},history:[],records:[],target:30,minutes:120,planOrder:[],drafts:{}};
let prepState;
try{prepState={...prepDefault,...JSON.parse(localStorage.getItem('mediaLabPrepV1')||'{}')}}catch(e){prepState=structuredClone(prepDefault)}
let sheetVariant='plain',customAnnotated='';
const localSheetPdf=document.documentElement.dataset.localTranscripts==='true';
try{sheetVariant=localStorage.getItem('mediaLabSheetVariant')==='annotated'?'annotated':'plain';customAnnotated=localStorage.getItem('mediaLabAnnotatedSheet')||''}catch(e){}
let prepView='plan',sheetSearch='',sheetSelected='',sheetEdit=false,prepSession=null,prepTimer=null,prepGroup='all',prepCount=5,prepRound='locate';
const savePrep=()=>{try{localStorage.setItem('mediaLabPrepV1',JSON.stringify(prepState));return true}catch(e){alert('浏览器存储空间不足，请先下载备份。');return false}};

function isPreviousPublishedSheet(md){
 const previousFingerprints={44367:0x79840a60,83489:0x363695,84256:0xc30b2457,82592:0xa18d2c5d,82671:0xff20d130,83726:0x1252f350,83346:0x5780b250,82827:0x068c726a,82058:0xb2f0b883,82604:0x31b7860f};
 const expected=previousFingerprints[md?.length];
 if(typeof md!=='string'||expected===undefined)return false;
 let hash=2166136261;
 for(let i=0;i<md.length;i++)hash=Math.imul(hash^md.charCodeAt(i),16777619);
 return (hash>>>0)===expected;
}

if(isPreviousPublishedSheet(prepState.md)){
 archiveSheet(prepState.md,prepState.version);
 prepState.md=defaultSheetMarkdown;
 prepState.version=publishedSheetVersion;
 prepState.revision=Math.max(prepDefault.revision,prepState.revision+1);
 try{localStorage.setItem('mediaLabPrepV1',JSON.stringify(prepState))}catch(e){}
}
const sectionNumbers=Object.fromEntries(B.groups.flatMap((g,i)=>g[2].map(t=>[t[0],String(i+1).padStart(2,'0')])));
const sideFor=n=>Number(n)<=5?'A':Number(n)===6?'A/B':'B', colFor=n=>'按 PPT 编号';
const realQs=B.questions.filter(q=>q.year), paperYears=[...new Set(realQs.map(q=>q.year))];
function splitSheet(md){let parts=[],section=null;for(let line of md.split(/\r?\n/)){if(/^##\s+/.test(line)){section={title:line.replace(/^##\s+/,''),text:''};parts.push(section)}else if(section)section.text+=line+'\n'}return parts.length?parts:[{title:'完整速查表',text:md}]}
function sheetSectionFor(t){const n=sectionNumbers[t],parts=splitSheet(prepState.md),title=prepState.mapping[t]?.section;if(title){return parts.find(p=>p.title===title)||null}return parts.find(p=>p.title.startsWith(n+' '))||null}
function locationFor(t){let m=prepState.mapping[t];if(m?.location!==undefined)return m.location;let n=sectionNumbers[t];return 'SIDE '+sideFor(n)+' · PPT '+n}
function topicStats(t){let qs=realQs.filter(q=>q.topic===t), marks=qs.reduce((a,q)=>a+q.marks,0);return {count:qs.length,marks,years:new Set(qs.map(q=>q.year)).size,avg:marks/paperYears.length}}
function currentRecords(t){return prepState.records.filter(r=>r.topic===t&&r.revision===prepState.revision)}
function priority(t){let x=topicStats(t),r=currentRecords(t),latest=r.at(-1);return x.marks+10*x.years+(latest?(latest.score===undefined?0:15*(1-latest.score/latest.marks))+(latest.locate>prepState.target?12:0):35)}
function rankedTopics(){let ts=topics.slice().sort((a,b)=>priority(b[0])-priority(a[0]));let custom=prepState.planOrder.filter(id=>ts.some(t=>t[0]===id));return [...custom.map(id=>ts.find(t=>t[0]===id)),...ts.filter(t=>!custom.includes(t[0]))]}
function htmlInline(s){return esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/\`([^\`]+)\`/g,'<code>$1</code>').replace(/\^\(([^)]+)\)/g,'<sup>$1</sup>').replace(/_\(([^)]+)\)/g,'<sub>$1</sub>').replace(/<strong>(【[^】]+】)<\/strong>/g,'<strong class="sheet-locator">$1</strong>').replace(/&lt;mark&gt;(.*?)&lt;\/mark&gt;/g,'<mark class="sheet-formula">$1</mark>').replace(/&lt;diagram&gt;(.*?)&lt;\/diagram&gt;/g,(_,body)=>'<span class="sheet-diagram">'+body.replaceAll('&lt;br&gt;','<br>')+'</span>').replace(/〔([^〕]+)〕/g,'<span class="sheet-gloss">（$1）</span>')}
function mdView(s){let o=[],lines=s.split(/\r?\n/);for(let i=0;i<lines.length;i++){let l=lines[i].trim();if(!l)continue;if(l.startsWith('|')&&/^\|\s*:?[-]+/.test(lines[i+1]||'')){let cells=x=>x.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(x=>htmlInline(x.trim().replaceAll('\\|','|')));let head=cells(l);i+=2;let rows=[];while(i<lines.length&&lines[i].trim().startsWith('|')){rows.push(cells(lines[i]));i++}i--;o.push('<div class="sheet-table-wrap"><table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');continue}
if(/^#{1,5}\s/.test(l)){let n=l.match(/^#+/)[0].length;o.push('<h'+Math.max(2,n)+'>'+htmlInline(l.replace(/^#+\s*/,''))+'</h'+Math.max(2,n)+'>')}
else if(l.startsWith('>'))o.push('<blockquote>'+htmlInline(l.replace(/^>\s*/,''))+'</blockquote>');
else if(/^[-*]\s/.test(l))o.push('<div class="sheet-bullet">• '+htmlInline(l.slice(2))+'</div>');else o.push('<p>'+htmlInline(l)+'</p>')}return o.join('')}
function standaloneSheet(){prepView='sheet';sheetPage()}
function activeSheetMarkdown(){return sheetVariant==='annotated'?(customAnnotated||window.annotatedSheetMarkdown||defaultSheetMarkdown):prepState.md}
function switchSheetVariant(variant){
 if(variant===sheetVariant)return;
 try{localStorage.setItem('mediaLabSheetVariant',variant)}catch(e){}
 sheetVariant=variant;sheetEdit=false;sheetPage()
}
function stripGlosses(s){return s.replace(/〔[^〕]*〕/g,'')}
async function importAnnotatedSheet(file){if(!file)return;let md=await file.text();if(!md.trim()||!md.includes('〔'))return alert('请选择带〔中文注释〕的 Markdown 文件。');if(md.length>750000)return alert('文件过大。');let base=stripGlosses(md);if(base!==prepState.md&&base!==defaultSheetMarkdown){if(!confirm('注释版与当前原版不完全对应。仍作为独立注释版导入？'))return;}customAnnotated=md;try{localStorage.setItem('mediaLabAnnotatedSheet',md)}catch(e){alert('无法保存到浏览器，本次可继续阅读。')}sheetEdit=false;sheetPage()}
function resetAnnotatedSheet(){if(!customAnnotated)return;if(!confirm('将本机导入的注释版恢复为网站发布版？原版不受影响。'))return;customAnnotated='';try{localStorage.removeItem('mediaLabAnnotatedSheet')}catch(e){}sheetPage()}
function sheetPage(){
 const annotated=sheetVariant==='annotated',active=activeSheetMarkdown(),parts=splitSheet(active);
 if(sheetSelected!=='__all__'&&!parts.some(p=>p.title===sheetSelected))sheetSelected=parts[0].title;
 const versionButton=(id,label,description)=>'<button aria-pressed="'+(sheetVariant===id)+'" class="'+(sheetVariant===id?'active':'')+'" onclick="switchSheetVariant(\''+id+'\')"><b>'+label+'</b><small>'+description+'</small></button>';
 const switcher='<div class="sheet-variant-switch" role="group" aria-label="速查表版本">'+
  versionButton('plain','三栏双面版','与最新版彩印 PDF 对应 · 可编辑')+
  versionButton('annotated','中文注释版','同一正文 · 中文术语提示')+'</div>';
 const printControl=localSheetPdf?'<a href="cheatsheet.pdf" target="_blank" rel="noopener">打开 A4 彩印 PDF</a>':'';
 const plainControls=(prepState.md!==defaultSheetMarkdown?
  '<button class="primary" onclick="loadPublishedSheet()">载入最新版原版</button>':'')+
  '<button onclick="sheetEdit=!sheetEdit;sheetPage()" class="'+(sheetEdit?'active':'')+'">'+(sheetEdit?'返回阅读':'编辑 Markdown')+'</button>'+
  '<label class="sheet-upload">导入新版原版 MD<input type="file" accept=".md,.markdown,text/plain,text/markdown" onchange="importSheet(this.files[0])"></label>';
 const annotatedControls='<label class="sheet-upload">导入中文注释版 MD<input type="file" accept=".md,.markdown,text/plain,text/markdown" onchange="importAnnotatedSheet(this.files[0])"></label>'+
  (customAnnotated?'<button onclick="resetAnnotatedSheet()">恢复网站注释版</button>':'');
 const note=annotated?(customAnnotated?'正在阅读本机导入的中文注释版。':'与最新彩印版正文对应。'):
  prepState.md===defaultSheetMarkdown?'浅蓝标概念，浅绿标公式，红字是中文索引。':'正在阅读本机编辑或导入的版本。';
 const editor='<div class="panel"><label>版本名称<input id="sheetVersion" value="'+esc(prepState.version).replaceAll('"','&quot;')+'"></label><div class="labgrid"><div><label for="sheetEditor">Markdown 内容（保留或修改 ## 二级标题）</label><textarea spellcheck="false" id="sheetEditor" rows="24" oninput="previewSheetEdit()">'+esc(prepState.md)+'</textarea></div><div><label>实时预览</label><div class="sheet-preview sheet-markdown" id="sheetPreview">'+mdView(prepState.md)+'</div></div></div><p class="muted">每次保存生成一个新版本；可在编辑器复制文本并在本地持续修改。</p><button class="primary" onclick="commitSheetEdit()">保存新版本</button></div>';
 const reader='<div class="sheet-reading"><aside class="panel sheet-nav"><label for="sheetSearch">全文检索</label><input id="sheetSearch" type="search" placeholder="Huffman / 共振峰 / 关键词" value="'+esc(sheetSearch).replaceAll('"','&quot;')+'" oninput="sheetSearch=this.value;filterSheetNav()"><div id="sheetNav"></div><button onclick="sheetSelected=\'__all__\';renderSheetContent()">查看全文</button></aside><article class="panel sheet-markdown '+(annotated?'sheet-annotated':'')+'" id="sheetBody"></article></div>';
 shell('<div class="prep-head"><div><div class="eyebrow">COMP7503 · CHEATSHEET</div><h1>速查表</h1></div><span class="pill">v'+prepState.revision+'</span></div>'+switcher+'<div class="panel sheet-toolbar"><div><h2>'+esc(annotated?'中文术语注释版':prepState.version)+'</h2>'+(note?'<p class="muted">'+esc(note)+'</p>':'')+'</div><div class="toolbar">'+(annotated?annotatedControls:plainControls)+printControl+'</div></div>'+(sheetEdit?editor:reader)+'<div class="panel prep-source"><h3>资料与版本</h3><p>浏览器中的导入、编辑和学习记录保存在本机。</p><div class="toolbar"><button onclick="showProgressTransfer()">跨电脑同步学习进度</button></div></div>');
 if(!sheetEdit){filterSheetNav();renderSheetContent()}
}
function filterSheetNav(){let parts=splitSheet(activeSheetMarkdown()),needle=sheetSearch.toLowerCase().trim(),xs=parts.filter(p=>(p.title+p.text).toLowerCase().includes(needle));$('#sheetNav').innerHTML=xs.map(p=>'<button data-index="'+parts.indexOf(p)+'" class="'+(sheetSelected===p.title?'active':'')+'" onclick="selectSheetSection('+parts.indexOf(p)+')">'+esc(p.title)+'</button>').join('')||'<p>没有匹配的章节</p>';if(needle){let found=xs.find(p=>p.title.toLowerCase().includes(needle))||xs.find(p=>p.title===sheetSelected)||xs[0];if(found){sheetSelected=found.title;renderSheetContent()}}}
function selectSheetSection(i){sheetSelected=splitSheet(activeSheetMarkdown())[i].title;renderSheetContent();filterSheetNav()}
function renderSheetContent(){let parts=splitSheet(activeSheetMarkdown());let xs=sheetSelected==='__all__'?parts:parts.filter(p=>p.title===sheetSelected);$('#sheetBody').innerHTML=xs.map(p=>'<h2>'+esc(p.title)+'</h2>'+mdView(p.text)).join('');document.querySelectorAll('#sheetNav button').forEach(b=>b.classList.toggle('active',parts[+b.dataset.index]?.title===sheetSelected))}
function previewSheetEdit(){let el=$('#sheetPreview');if(el)el.innerHTML=mdView($('#sheetEditor').value)}
function archiveSheet(md,version){
 prepState.history.push({revision:prepState.revision,version,md,mapping:structuredClone(prepState.mapping),date:new Date().toISOString()});
}
function loadPublishedSheet(){
 if(confirm('载入最新 A4 三栏双面版？当前版本会保存在浏览器的历史记录中。'))newSheet(defaultSheetMarkdown,publishedSheetVersion);
}
function newSheet(md,name){
 if(!md.trim()){alert('Markdown 为空。');return}
 if(md.length>750000){alert('文件太大，请使用文本版 Markdown。');return}
 if(md===prepState.md&&name===prepState.version){sheetEdit=false;sheetPage();return}
 archiveSheet(prepState.md,prepState.version);
 prepState.md=md;prepState.version=name||'自定义速查表';prepState.revision++;savePrep();
 sheetEdit=false;sheetSearch='';sheetSelected='';prepSession=null;sheetPage()
}
function commitSheetEdit(){newSheet($('#sheetEditor').value,$('#sheetVersion').value.trim())}
async function importSheet(file){if(!file)return;let md=await file.text();if(!md.trim())return alert('文件为空。');newSheet(md,file.name.replace(/\.(md|markdown)$/i,''))}
function showProgressTransfer(){let old=$('#progressTransfer');if(old){old.remove();return}let storage={};for(let i=0;i<localStorage.length;i++){let k=localStorage.key(i);if(k.startsWith('mediaLab')||k.startsWith('paper-')){if(k!=='mediaLabPrepV1'&&k!=='mediaLabAnnotatedSheet'&&k!=='mediaLabSheetVariant')storage[k]=localStorage.getItem(k)}};let progress={...prepState};delete progress.md;delete progress.history;storage.mediaLabPrepProgress=JSON.stringify(progress);let payload=JSON.stringify({format:'media-lab-progress-v1',storage},null,2);document.querySelector('.prep-source').insertAdjacentHTML('beforeend','<div id="progressTransfer"><p>复制下方的个人学习记录，在另一台电脑的相同位置粘贴并导入。记录不包含课程原始资料或速查表全文。</p><textarea id="progressText" rows="6" style="width:100%">'+esc(payload)+'</textarea><div class="toolbar"><button onclick="document.getElementById(\'progressText\').select();document.execCommand(\'copy\');this.textContent=\'已复制\'">复制个人记录</button><button onclick="importProgressText()">导入粘贴的记录</button></div></div>')}
function importProgressText(){try{let x=JSON.parse($('#progressText').value);if(x.format!=='media-lab-progress-v1'||!x.storage)throw Error('记录格式不正确');if(!confirm('用粘贴的记录更新当前浏览器的个人学习进度？'))return;for(let [k,v] of Object.entries(x.storage))if(typeof v==='string'&&(k.startsWith('mediaLab')||k.startsWith('paper-'))&&k!=='mediaLabPrepV1'&&k!=='mediaLabPrepProgress'&&k!=='mediaLabAnnotatedSheet'&&k!=='mediaLabSheetVariant')localStorage.setItem(k,v);let p=JSON.parse(x.storage.mediaLabPrepProgress||'{}');for(let k of ['records','mapping','notes','target','minutes','planOrder','drafts'])if(p[k]!==undefined)prepState[k]=p[k];savePrep();location.reload()}catch(e){alert('无法导入：'+e.message)}}
route();
