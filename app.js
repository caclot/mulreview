const $=selector=>document.querySelector(selector),app=$('#app');
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let page='home',lab='huffman',exam=course.exams.length-1,bankChapter=null;
function shell(s){app.innerHTML='<main>'+s+'<footer>MEDIA LAB · COMP7503 | 课程资料与'+course.exams.length+' 份历年试卷整理；互动实验供复习练习。</footer></main>'}
const siteScriptLoads=new Map();
function loadSiteScript(src){if(siteScriptLoads.has(src))return siteScriptLoads.get(src);const promise=new Promise((resolve,reject)=>{let el=document.createElement('script'),timer=setTimeout(()=>{el.remove();reject(Error('加载超时'))},18000);el.src=src;el.onload=()=>{clearTimeout(timer);resolve()};el.onerror=()=>{clearTimeout(timer);el.remove();reject(Error('无法加载 '+src))};document.head.appendChild(el)});siteScriptLoads.set(src,promise);promise.catch(()=>siteScriptLoads.delete(src));return promise}
const chapterRoutes = [
 ['多媒体与单媒体、体验式环境，以及多源数据怎样形成洞察。','9/2'],
 ['感知循环、语义鸿沟、对象与事件，以及多媒体系统的五个组件。','2/8'],
 ['从主动降噪、音频搜索到图像增强、人脸识别与 DIKW。','3/1',['anc']],
 ['传感器、采样与量化、奈奎斯特、PCM，以及人耳和麦克风。','4/3',['sampling','pcm']],
 ['扬声器、语音与音色、光度单位、相机、显示器及人眼。','5/7',['light']],
 ['内容片段、文档结构、时间关系，以及媒体的三层同步。','6/6'],
 ['信息量和熵、定长码、霍夫曼、Shannon–Fano、算术编码、RLE 和 LZ。','7/5',['huffman','arithmetic']],
 ['标量与矢量量化、感知量化、A 律／μ 律、差分编码及图像格式。','7/18',['quantisation']],
 ['色度子采样、DCT、I/P/B 帧、运动补偿与码率控制。','8/6',['motion']],
 ['串联感知与系统设计，复习迁移学习和特征降维。','9/5']
];

function home(){
 const cards=chapterRoutes.map(([description,lecture,experiments=[]],i)=>{
  const number=String(i+1).padStart(2,'0');
  const [english,chinese]=questionBank.groups[i];
  const [lectureId]=lecture.split('/');
  const labs=experiments.map(id=>
   '<a href="#lab/'+id+'">'+esc(labNames[id])+' <span aria-hidden="true">↗</span></a>'
  ).join('');
  return '<article class="overview-card"><div class="overview-card-title"><span class="overview-number">'+number+
   '</span><div><h2>'+esc(chinese)+'</h2><p lang="en">'+esc(english)+'</p></div></div>'+
   '<p class="overview-description">'+esc(description)+'</p>'+
   '<div class="overview-links"><a href="#lecture/'+lecture+'">课程稿 L'+lectureId+'</a><a href="#exam/'+number+
   '">本章题库</a><a href="#sheet/'+number+'">速查表</a>'+labs+'</div></article>';
 });
 const papers=course.exams.length;
 shell('<section class="overview"><div class="overview-head"><div><p class="eyebrow">COMP7503 · Multimedia Technologies</p>'+
  '<h1>学习总览</h1><p>按 PPT 章节查看内容，直接打开对应的讲稿、题库、速查表或实验。</p></div>'+
  '<a class="overview-papers" href="#papers">历年原卷 <strong>'+papers+' 份</strong> <span aria-hidden="true">↗</span></a></div>'+
  '<div class="overview-grid">'+cards.join('')+'</div></section>');
}

function parsePaperMarkdown(year){
 const md=window.paperMarkdown[year]||'', out=[]; let major=0, q=null;
 function flush(){if(q){const raw=q.lines.join('\n'),chunks=raw.split(/^\*\*中文：\*\*\s*/m),zhAndExtra=(chunks[1]||'').split(/^\*\*题目条件（整理）：\*\*\s*/m);q.en=chunks[0].trim();q.zh=zhAndExtra[0].trim();q.extra=(zhAndExtra[1]||'').trim();delete q.lines;out.push(q);q=null;}}
 for(const line of md.split(/\r?\n/)){let a=line.match(/^##\s+Question\s+(\d+)/),b=line.match(/^###\s*\(([a-z])\)\s*[—–-]\s*(\d+)\s*分/);if(a){flush();major=+a[1]}else if(b){flush();q={num:major+b[1],id:year+'-'+major+b[1],marks:+b[2],lines:[]}}else if(q)q.lines.push(line)}flush();return out;
}
function examDistribution(){
 const all=questionBank.questions.filter(q=>q.year);
 const total=all.reduce((sum,q)=>sum+q.marks,0);
 const topicScores=new Map();
 for(const q of all){
  const stats=topicScores.get(q.topic)||{n:0,marks:0,papers:new Set()};
  stats.n++;stats.marks+=q.marks;stats.papers.add(q.year);
  topicScores.set(q.topic,stats);
 }
 const chapters=questionBank.groups.map((group,i)=>{
  const keys=new Set(group[2].map(t=>t[0]));
  const items=all.filter(q=>keys.has(q.topic));
  return {label:String(i+1).padStart(2,'0')+' '+group[1],n:items.length,marks:items.reduce((sum,q)=>sum+q.marks,0),papers:new Set(items.map(q=>q.year)).size};
 });
 const top=[...topicScores].sort((a,b)=>b[1].marks-a[1].marks||a[0].localeCompare(b[0])).slice(0,6);
 const shown=chapters.map(ch=>[ch.label,ch.n,ch.marks,ch.papers]);
 const detail=top.map(([key,v])=>[topicInfo(key)[1].split(' / ')[0],v.n,v.marks,v.papers]);
 const table=(name,rows)=>'<div class="answer-result-table"><div class="answer-table-title">'+name+'</div><table><thead><tr><th scope="col">考点</th><th scope="col">小题</th><th scope="col">累计分</th><th scope="col">出现卷数</th></tr></thead><tbody>'+rows.map(([name,n,marks,papers])=>'<tr><th scope="row">'+esc(name)+'</th><td>'+n+'</td><td>'+marks+'</td><td>'+papers+'</td></tr>').join('')+'</tbody></table></div>';
 return '<details class="panel exam-distribution"><summary>知识点分布 · '+course.exams.length+' 份卷 / '+all.length+' 道小题</summary><p class="source-note">按每道小题的主要考点计一次，共 '+total+' 分。综合题归入最贴近的章节。</p>'+table('按 PPT 章节',shown)+'<br>'+table('累计分数最高的知识点',detail)+'</details>';
}
function originalExams(){
 document.body.dataset.questionLanguage=questionLanguage;const e=course.exams[exam], qs=parsePaperMarkdown(e.title);
 shell('<div class="paper-header"><span class="eyebrow">PAST PAPER · COMP7503</span><h1>历年原卷 · '+e.date.replaceAll('-','.')+'</h1><p class="muted">Multimedia Technologies · 双语整理版</p><div class="toolbar paper-years">'+course.exams.map((x,i)=>'<button class="'+(i===exam?'active':'')+'" onclick="exam='+i+';page===\'papers\'?originalExams():exams()">'+x.date.replaceAll('-','.')+'</button>').join('')+'</div>'+languageSwitch()+'<div class="paper-facts"><span><b>120</b> 分钟</span><span><b>100</b> 分</span><span><b>4</b> 道大题</span><span>'+esc(e.rules)+'</span></div><p class="source-note">按原卷顺序整理；中文翻译与重复的题目条件为复习补充。</p></div>'+examDistribution()+'<div class="paper-layout"><aside class="paper-nav panel"><h3>试卷目录</h3>'+[1,2,3,4].map(i=>'<a href="#paper-q'+i+'" onclick="event.preventDefault();document.getElementById(\'paper-q'+i+'\').scrollIntoView({behavior:\'smooth\'})">Question '+i+' <span>25 分</span></a>').join('')+'</aside><article class="paper-content">'+[1,2,3,4].map(i=>'<section class="panel paper-section" id="paper-q'+i+'"><h2>Question '+i+' <span>25 分</span></h2>'+qs.filter(q=>q.num[0]===String(i)).map(q=>'<div class="paper-subquestion"><h3><span>('+q.num[1]+')</span><small>'+q.marks+' 分</small></h3><p class="paper-english question-en">'+esc(q.en)+'</p><p class="paper-chinese question-zh">'+esc(q.zh)+'</p>'+(q.extra?'<div class="paper-data sheet-markdown">'+mdView(q.extra)+'</div>':'')+paperSolution(q)+'<details class="paper-write"><summary>展开作答区</summary><textarea rows="5" placeholder="输入英文答案" oninput="localStorage.setItem(\'paper-sub-'+q.id+'\',this.value)">'+esc(localStorage.getItem('paper-sub-'+q.id)||'')+'</textarea></details></div>').join('')+'</section>').join('')+'<section class="panel"><h2>整卷答题笔记</h2><textarea id="examNotes" rows="5" placeholder="整理答题思路、错题与复习重点" oninput="localStorage.setItem(\'paper-\'+course.exams[exam].title,this.value)">'+esc(localStorage.getItem('paper-'+e.title)||'')+'</textarea><small class="muted">自动保存到当前浏览器。</small></section></article></div>')
}
function paperSolution(q){
 const solved=questionBank.questions.find(item=>item.id===q.id);if(!solved)return '';
 const t=topicInfo(solved.topic),group=questionBank.groups.find(g=>g[2].some(x=>x[0]===solved.topic));
 return '<div class="paper-solution"><div class="paper-topic-line"><span>对应知识点</span><button class="paper-topic-tag" onclick="openPaperTopic(\''+solved.topic+'\')">'+esc(t[1])+'</button></div><details class="paper-answer"><summary>查看答案与解析</summary><div class="paper-answer-body"><div class="paper-answer-topic"><strong>考点</strong> · '+esc(group[0])+' / '+esc(t[1])+'<br><small>PPT '+esc(t[2])+'（PDF 页码）</small></div>'+structuredAnswer(solved)+'<small class="muted">复习参考答案，非官方评分标准。</small></div></details></div>';
}
function openPaperTopic(t){bankMode='topics';bankTopic=t;bankQuestion='';bankFilter='all';bankQuery='';go('exam')}
function paperData(extra){
 const m=extra.match(/^(Frequencies|Symbol counts|8×8 image histogram):\s*(.+)$/);
 if(m){let pairs=m[2].split(',').map(x=>x.trim().replace(/\.$/,'').split(/[:=]/));if(pairs.every(p=>p.length===2))return '<div class="paper-data"><strong>'+esc(m[1])+'</strong><table><thead><tr><th>Symbol / Pixel</th>'+pairs.map(p=>'<th>'+esc(p[0])+'</th>').join('')+'</tr></thead><tbody><tr><th>Count</th>'+pairs.map(p=>'<td>'+esc(p[1])+'</td>').join('')+'</tr></tbody></table></div>'}
 const f=extra.match(/^A1…A9 counts:\s*(.+)$/);if(f)return '<div class="paper-data"><strong>Frequency table</strong><table><tr><th>Symbol</th>'+f[1].split(',').map((_,i)=>'<th>A'+(i+1)+'</th>').join('')+'</tr><tr><th>Count</th>'+f[1].split(',').map(x=>'<td>'+esc(x.trim().replace(/\.$/,''))+'</td>').join('')+'</tr></table></div>';
 return '<div class="paper-data"><strong>Given / 题目条件</strong><pre>'+esc(extra)+'</pre></div>'
}
function drawWave(cv,f,fs,samples=true,other=false){if(!cv)return;cv.width=cv.clientWidth*2;cv.height=cv.clientHeight*2;let g=cv.getContext('2d'),w=cv.width,h=cv.height;g.clearRect(0,0,w,h);g.strokeStyle='#9aafc3';g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();g.strokeStyle='#008c88';g.lineWidth=3;g.beginPath();for(let x=0;x<w;x++){let y=h/2-h*.35*Math.sin(2*Math.PI*f*x/w);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();if(other){g.strokeStyle='#b52f45';g.beginPath();for(let x=0;x<w;x++){let y=h/2+h*.35*Math.sin(2*Math.PI*f*x/w);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}if(samples){g.fillStyle='#b52f45';for(let i=0;i<=fs;i++){g.beginPath();g.arc(i*w/fs,h/2-h*.35*Math.sin(2*Math.PI*f*i/fs),5,0,7);g.fill()}}}
function experiment(){let e=$('#experiment'),range=(id,title,min,max,val)=>'<label>'+title+' <output id="'+id+'v">'+val+'</output><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" value="'+val+'"></label>',v=id=>+$('#'+id).value,bind=fn=>{e.querySelectorAll('input,select').forEach(x=>x.oninput=()=>{if($('#'+x.id+'v'))$('#'+x.id+'v').textContent=x.value;fn()});fn()};
if(lab==='sampling'){e.innerHTML='<h2>Sampling & Aliasing</h2><div class="labgrid"><div>'+range('f','Signal frequency (Hz)',1,24,5)+range('fs','Sampling rate (Hz)',4,48,8)+'<div id="res" class="result"></div><p>Nyquist: fₛ > 2B. 红点表示采样值，混叠后的频率可低于原频率。</p></div><canvas id="wave"></canvas></div>';bind(()=>{let f=v('f'),s=v('fs'),alias=Math.abs(f-Math.round(f/s)*s);$('#res').textContent='Nyquist '+s/2+' Hz · apparent '+alias+' Hz '+(s>2*f?'✓':'⚠');drawWave($('#wave'),f,s)})}
else if(lab==='pcm'){e.innerHTML='<h2>PCM bitrate calculator</h2>'+range('fs','Sample rate (kHz)',8,96,48)+range('bits','Bit depth',4,32,16)+range('ch','Channels',1,8,2)+range('sec','Duration (s)',1,300,60)+'<div id="res" class="result"></div><p>R = fₛ × n × C; Size = R × duration / 8.</p>';bind(()=>{let r=v('fs')*v('bits')*v('ch');$('#res').textContent=r+' kbit/s · '+(r*v('sec')/8000).toFixed(3)+' MB'})}
else if(lab==='quantisation'){e.innerHTML='<h2>Quantisation</h2>'+range('bits','Bit depth',1,8,3)+'<canvas id="wave"></canvas><div id="res" class="result"></div><p>Levels = 2ⁿ; Δ = range / levels. 量化阶梯越粗，失真越明显。</p>';bind(()=>{let cv=$('#wave');drawWave(cv,2,24,false);let g=cv.getContext('2d'),w=cv.width,h=cv.height,L=2**v('bits');g.strokeStyle='#b52f45';g.lineWidth=3;g.beginPath();for(let x=0;x<w;x++){let a=.5+.35*Math.sin(4*Math.PI*x/w),y=h*(1-(Math.min(L-1,Math.floor(a*L))+.5)/L);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();$('#res').textContent=L+' levels · Δ = '+(1/L).toFixed(4)+' (normalised)'})}
else if(lab==='anc'){e.innerHTML='<h2>Active Noise Cancellation</h2>'+range('phase','Phase offset (degrees)',0,360,180)+'<canvas id="wave"></canvas><div id="res" class="result"></div><p>同振幅波相位差 180° 时理想地抵消。真实降噪受空间位置、延迟与频率限制。</p>';bind(()=>{let cv=$('#wave');drawWave(cv,4,24,false);let g=cv.getContext('2d'),w=cv.width,h=cv.height,ph=v('phase')*Math.PI/180;g.strokeStyle='#b52f45';g.beginPath();for(let x=0;x<w;x++){let y=h/2-h*.35*Math.sin(8*Math.PI*x/w+ph);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.strokeStyle='#164d97';g.lineWidth=4;g.beginPath();for(let x=0;x<w;x++){let y=h/2-h*.17*(Math.sin(8*Math.PI*x/w)+Math.sin(8*Math.PI*x/w+ph));x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();$('#res').textContent='Residual amplitude / single wave = '+(2*Math.abs(Math.cos(ph/2))).toFixed(3)})}
else if(lab==='light'){e.innerHTML='<h2>Illuminance (lux)</h2>'+range('lm','Luminous flux (lm)',100,3000,1000)+range('area','Area (m²)',1,20,5)+'<div id="res" class="result"></div><p>假设均匀照射且全部光通量照到表面，E = Φ/A。Candela 是方向光强，lumen 是光通量。</p>';bind(()=>$('#res').textContent=(v('lm')/v('area')).toFixed(1)+' lx')}
else {e.innerHTML='<h2>Motion estimation and residual</h2>'+range('shift','Predicted horizontal shift (pixels)',0,12,0)+'<canvas id="motion"></canvas><div id="res" class="result"></div><p>真实移动量为 7 像素。调整预测位置，找最小 MSE；实际编码还要考虑运动向量位率。</p>';bind(()=>{let cv=$('#motion');cv.width=cv.clientWidth*2;cv.height=cv.clientHeight*2;let g=cv.getContext('2d'),w=cv.width,h=cv.height,step=w/28;g.fillStyle='#008c88';g.fillRect(7*step,40,9*step,120);g.strokeStyle='#b52f45';g.lineWidth=6;g.strokeRect(v('shift')*step,40,9*step,120);let mse=2*Math.min(9,Math.abs(7-v('shift')))/28*255**2;$('#res').textContent='MSE = '+mse.toFixed(1)+' · '+(v('shift')===7?'最佳匹配 ✓':'继续移动预测块')})}}
const sitePages={home,lecture:()=>lecturePage(),lab:()=>labs(),exam:()=>exams(),papers:originalExams,sheet:()=>standaloneSheet()};
const previousPages={learn:'home',quiz:'exam',prep:'papers'};
let activeRoute=null;

function go(destination){
 const hash='#'+destination;
 if(location.hash!==hash) history.pushState(null,'',hash);
 route(true);
 scrollTo(0,0);
}

function route(force=false){
 const hash=location.hash.slice(1);
 if(hash===activeRoute&&force!==true)return;
 const prior=activeRoute;
 activeRoute=hash;
 const [tab,selection,part]=hash.split('/');
 page=Object.hasOwn(sitePages,tab)?tab:previousPages[tab]||'home';

 if(page==='lecture'&&/^[2-9]$/.test(selection||'')){
  lecturePrefs.lecture=selection;
  lecturePrefs.section=/^\d+$/.test(part||'')?part:(lecturePrefs.last?.[selection]||'1');
  lectureQuery='';lectureWhole=false;lectureSave();
 }
 if(page==='exam'){
  const nextChapter=/^(0[1-9]|10)$/.test(selection||'')?Number(selection)-1:null;
  if(nextChapter!==null){
   bankMode='topics';bankTopic='';bankQuestion='';bankFilter='all';bankQuery='';
   openedGroups.add(B.groups[nextChapter][0]);
  }else if(tab==='quiz'||(prior!==hash&&prior?.startsWith('exam/')&&!bankTopic)){
   bankMode='topics';bankTopic='';bankQuestion='';bankFilter='all';bankQuery='';
  }
  bankChapter=nextChapter;
 }
 if(page==='lab'&&Object.hasOwn(labNames,selection||''))lab=selection;
 if(page==='sheet'&&/^(0[1-9]|10)$/.test(selection||'')){
  const entry=splitSheet(activeSheetMarkdown()).find(p=>p.title.startsWith(selection+' '));
  if(entry){sheetSelected=entry.title;sheetSearch='';sheetEdit=false}
 }
 if(typeof prepTimer!=='undefined')clearInterval(prepTimer);
 document.querySelectorAll('nav button').forEach(b=>{
  const active=b.dataset.page===page;
  b.classList.toggle('active',active);
  if(active)b.setAttribute('aria-current','page');
  else b.removeAttribute('aria-current');
 });
 sitePages[page]();
}

document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
 if(b.dataset.page==='exam'){
  bankMode='topics';bankTopic='';bankQuestion='';bankFilter='all';bankQuery='';
 }
 go(b.dataset.page);
});
window.addEventListener('hashchange',route);
