const labNames = {
 huffman:'霍夫曼编码', entropy:'熵与定长编码', shannon:'Shannon–Fano',
 arithmetic:'算术编码', rle:'游程编码 RLE', lz77:'字典编码 LZ77',
 sampling:'采样与混叠', pcm:'PCM 码率', quantisation:'量化误差', anc:'主动降噪',
 light:'光照换算', motion:'运动补偿'
};

const codingExamples = {
 '四符号示例':'A:32, B:16, C:8, D:8',
 '2022.12 Q3':'A1:90, A2:12, A3:45, A4:6, A5:24, A6:18, A7:15, A8:60, A9:30',
 '2023.05 Q3':'0:28, 50:16, 80:4, 100:8, 250:8'
};

function labs(){
 const nav=Object.entries(labNames).map(([id,name])=>
  '<a href="#lab/'+id+'"'+(id===lab?' aria-current="page"':'')+'>'+esc(name)+'</a>'
 ).join('');
 shell('<section class="lab-page"><h1>互动实验</h1><div class="lab-select" aria-label="选择实验">'+nav+
  '</div><div class="panel" id="experiment"></div></section>');
 const coding={huffman:()=>codeTreeLab(true),entropy:entropyLab,shannon:()=>codeTreeLab(false),
  arithmetic:arithmeticLab,rle:runLengthLab,lz77:dictionaryLab};
 if(coding[lab])coding[lab]();
 else experiment();
}

function parseLabWeights(value){
 const encoded=value.trim().split(/[,，;；\n]+/).filter(s=>s.trim());
 if(encoded.length<2||encoded.length>16)throw Error('请输入 2–16 个符号及其权重。');
 const symbols=encoded.map(pair=>{
  const m=pair.trim().match(/^([^\s:：=]{1,12})\s*[:：=]\s*(\d{1,7})$/u);
  if(!m||+m[2]<1||+m[2]>1_000_000)throw Error('用 A:32 的格式输入。权重应是 1–1,000,000 之间的整数。');
  return {symbol:m[1],weight:+m[2]};
 });
 if(new Set(symbols.map(s=>s.symbol)).size!==symbols.length)throw Error('每个符号只能出现一次。');
 return symbols;
}

function codingForm(title,description,fields,presets,action,renderResult){
 const e=$('#experiment');
 e.innerHTML='<div class="coding-lab"><h2>'+title+'</h2><p>'+description+'</p><form class="coding-form">'+
  fields+'<div class="coding-controls"><button type="submit" class="primary">'+action+'</button>'+
  Object.keys(presets).map((name,i)=>'<button type="button" data-preset="'+i+'">'+esc(name)+'</button>').join('')+
  '</div><p class="coding-error" role="alert" hidden></p></form><div class="coding-result"></div></div>';
 const form=e.querySelector('form'),error=form.querySelector('.coding-error'),result=e.querySelector('.coding-result');
 form.addEventListener('submit',event=>{
  event.preventDefault();
  error.hidden=true;
  try{renderResult(new FormData(form),result)}
  catch(problem){error.textContent=problem.message;error.hidden=false;result.replaceChildren()}
 });
 form.querySelectorAll('[data-preset]').forEach(button=>button.onclick=()=>{
  for(const [field,value] of Object.entries(Object.values(presets)[+button.dataset.preset]))
   form.elements.namedItem(field).value=value;
  form.requestSubmit();
 });
 form.requestSubmit();
}

function weightField(value){
 return '<label for="coding-weights">符号及权重（频数或同单位整数）</label>'+
  '<textarea name="weights" id="coding-weights" rows="2" maxlength="560" spellcheck="false">'+esc(value)+'</textarea>';
}

const weightExamples=Object.fromEntries(Object.entries(codingExamples).map(([name,weights])=>[name,{weights}]));
const sumWeights=items=>items.reduce((sum,n)=>sum+n.weight,0);
const fixedBits=number=>Math.ceil(Math.log2(number));
const bitsText=value=>value.toFixed(4).replace(/0+$/,'').replace(/\.$/,'');
const nodeName=node=>node.symbol??node.label;

function summaryMetrics(items){
 return '<dl class="coding-metrics">'+items.map(([label,value])=>
  '<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>'
 ).join('')+'</dl>';
}
function codingTable(header,rows){
 return '<div class="coding-table" tabindex="0"><table><thead><tr>'+header.map(cell=>'<th scope="col">'+esc(cell)+'</th>').join('')+
  '</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((cell,i)=>i===0?
   '<th scope="row">'+esc(cell)+'</th>':'<td>'+esc(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}

function entropyLab(){
 codingForm('熵与定长编码','从频数得到概率，再分别计算符号信息量、平均熵和定长码所需位数。',
  weightField(codingExamples['四符号示例']),weightExamples,'计算',(input,out)=>{
   const symbols=parseLabWeights(input.get('weights')),n=sumWeights(symbols),width=fixedBits(symbols.length);
   const metrics=symbols.map((s,i)=>{
    const p=s.weight/n,h=Math.log2(1/p);
    return {label:s.symbol,p,h,share:p*h,weight:s.weight,binary:i.toString(2).padStart(width,'0')};
   });
   const h=metrics.reduce((sum,x)=>sum+x.share,0);
   out.innerHTML=summaryMetrics([['熵 H(X)',bitsText(h)+' bit/符号'],['定长码',width+' bit/符号'],['定长总位数',n*width+' bit']])+
    '<p class="coding-note">PPT 记号：h(x)=log₂(1/p(x))，H(X)=Σᵢ P(xᵢ)h(xᵢ)。按频数看这批符号的理论平均量约为 '+bitsText(n*h)+' bit。</p>'+
    codingTable(['符号','频数','概率 p(x)','信息量 h(x)','熵贡献 p(x)h(x)','一种定长码'],
     metrics.map(x=>[x.label,x.weight,bitsText(x.p),bitsText(x.h),bitsText(x.share),x.binary]));
  });
}

function buildHuffman(symbols){
 const order=(a,b)=>a.weight-b.weight||a.id-b.id;
 let next=symbols.length;
 const pool=symbols.map((s,id)=>({...s,id})).sort(order);
 const frames=[{forest:[...pool]}];
 while(pool.length>1){
  const left=pool.shift(),right=pool.shift();
  const merged={left,right,id:next++,weight:left.weight+right.weight,label:'节点 '+(next-symbols.length)};
  pool.push(merged);pool.sort(order);
  frames.push({forest:[...pool],merged});
 }
 return {frames,tree:pool[0]};
}

function buildShannonFano(symbols){
 const sorted=symbols.map((s,id)=>({...s,id})).sort((a,b)=>b.weight-a.weight||a.id-b.id);
 const makeNode=(items,label)=>items.length===1?items[0]:{items,label,weight:sumWeights(items)};
 const tree=makeNode(sorted,'全体符号');
 const steps=[{forest:[tree]}];
 function divide(node){
  if(!node.items)return;
  const items=node.items;
  let middle=1,best=Infinity,left=0;
  for(let i=1;i<items.length;i++){
   left+=items[i-1].weight;
   const delta=Math.abs(node.weight-2*left);
   if(delta<best){best=delta;middle=i}
  }
  node.left=makeNode(items.slice(0,middle),node.label+' · 0');
  node.right=makeNode(items.slice(middle),node.label+' · 1');
  steps.push({forest:[structuredClone(tree)],split:[node.left.weight,node.right.weight]});
  divide(node.left);divide(node.right);
 }
 steps[0].forest=[structuredClone(tree)];
 divide(tree);
 return {frames:steps,tree};
}

function drawCodingForest(roots,active){
 // Branch lines and labels are rendered in CSS so the tree works in a static HTML build.
 let cursor=0,depth=0;
 const nodes=[],branches=[];
 function place(node,level){
  depth=Math.max(depth,level);
  const y=24+level*68;
  let x;
  if(node.left){
   const l=place(node.left,level+1),r=place(node.right,level+1);
   x=(l.x+r.x)/2;
   for(const [i,child] of [l,r].entries()){
    const dx=child.x-x,dy=child.y-y-32;
    const length=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI;
    branches.push('<i class="code-edge" style="left:'+x+'px;top:'+(y+16)+'px;width:'+length+'px;transform:rotate('+angle+
     'deg)"></i><b class="code-bit" style="left:'+(x+dx*.57)+'px;top:'+(y+27+dy*.52)+'px">'+i+'</b>');
   }
  }else{x=45+cursor*96;cursor++}
  let label=node.symbol??(node.items?node.items.map(n=>n.symbol).join(' '):'');
  nodes.push('<span class="code-node'+(node===active?' is-merged':'')+(node.symbol?' is-leaf':'')+
   '" style="left:'+x+'px;top:'+y+'px"'+(label?' title="'+esc(label).replaceAll('"','&quot;')+'"':'')+'>'+
   (label?'<small>'+esc(label)+'</small>':'')+'<b>'+node.weight+'</b></span>');
  return {x,y};
 }
 roots.forEach(root=>place(root,0));
 return '<div class="code-tree-scroll" tabindex="0" aria-label="编码树，可横向滚动"><div class="code-tree" style="width:'+
  Math.max(96,cursor*96)+'px;height:'+(61+depth*68)+'px">'+branches.join('')+nodes.join('')+'</div></div>';
}

function encodingRows(root,symbols){
 const codes=new Map(),n=sumWeights(symbols);
 function visit(node,word){
  if(node.symbol!==undefined){codes.set(node.symbol,word);return}
  visit(node.left,word+'0');visit(node.right,word+'1');
 }
 visit(root,'');
 return symbols.map(s=>{
  const code=codes.get(s.symbol);
  return {...s,code,bits:s.weight*code.length,p:s.weight/n};
 });
}

function stepper(out,last,draw){
 out.innerHTML='<div class="coding-stepper"><button type="button" data-step="reset">从头</button>'+
  '<button type="button" data-step="previous">上一步</button><button class="primary" type="button" data-step="next">下一步</button>'+
  '<button type="button" data-step="finish">看结果</button><output aria-live="polite"></output></div><div class="coding-stage"></div>';
 let i=0;
 const stage=out.querySelector('.coding-stage'),prev=out.querySelector('[data-step="previous"]'),next=out.querySelector('[data-step="next"]');
 function show(){
  prev.disabled=i===0;next.disabled=i===last;
  out.querySelector('output').textContent='第 '+i+' / '+last+' 步';
  draw(stage,i);
 }
 for(const button of out.querySelectorAll('[data-step]'))button.onclick=()=>{
  i={reset:0,previous:Math.max(0,i-1),next:Math.min(last,i+1),finish:last}[button.dataset.step];
  show();
 };
 show();
}

function codeTreeLab(isHuffman){
 codingForm(isHuffman?'霍夫曼编码':'Shannon–Fano 编码',
  isHuffman?'从频数开始，每步合并两个最轻的节点。左右边分别标 0 和 1，从根到叶读出码字。':
   '按概率降序排列，再反复把当前组划成总权重尽可能接近的两段。',
  weightField(codingExamples['四符号示例']),weightExamples,'重新构树',(input,out)=>{
   const symbols=parseLabWeights(input.get('weights'));
   const {frames,tree}=isHuffman?buildHuffman(symbols):buildShannonFano(symbols);
   const rows=encodingRows(tree,symbols),n=sumWeights(rows),actual=rows.reduce((sum,s)=>sum+s.bits,0);
   const h=rows.reduce((sum,s)=>sum+s.p*Math.log2(1/s.p),0),fixed=fixedBits(rows.length);
   const last=frames.length-1;
   stepper(out,last,(stage,i)=>{
    const {forest,merged,split}=frames[i];
    let status=isHuffman?'待合并节点按权重从小到大排列。':'符号按权重从大到小排列。';
    if(merged)status='合并 '+nodeName(merged.left)+'（'+merged.left.weight+'）和 '+nodeName(merged.right)+'（'+merged.right.weight+
     '），新节点权重 '+merged.weight+'。';
    if(split)status='分成权重 '+split[0]+' 和 '+split[1]+' 的两组，分别标 0 和 1。';
    if(i===last)status+=' 树已完成。';
    const listed=isHuffman&&i<last?'<p class="coding-note">下一步选 '+esc(nodeName(forest[0]))+'（'+forest[0].weight+
     '）和 '+esc(nodeName(forest[1]))+'（'+forest[1].weight+'）。等权重的节点按进入队列的顺序选取。</p>':'';
    stage.innerHTML='<p class="coding-step-caption">'+esc(status)+'</p>'+drawCodingForest(forest,merged)+listed;
    if(i!==last)return;
    stage.insertAdjacentHTML('beforeend',summaryMetrics([['熵 H(X)',bitsText(h)+' bit/符号'],['本码的平均码长',bitsText(actual/n)+' bit/符号'],
     ['最短定长码',fixed+' bit/符号'],['编码位数（不计码表）',actual+' / '+(fixed*n)+' bit']])+
     codingTable(['符号','频数','概率','前缀码','码长','频数 × 码长'],rows.map(s=>[s.symbol,s.weight,bitsText(s.p),s.code,s.code.length,s.bits]))+
     '<div class="coding-message"><label for="coding-message">试编码一条消息（用空格分隔符号）</label><input id="coding-message" maxlength="180">'+
     '<p class="coding-note" aria-live="polite"></p></div>');
    const message=stage.querySelector('input'),feedback=stage.querySelector('.coding-message p'),codes=new Map(rows.map(s=>[s.symbol,s.code]));
    message.value=rows.slice(0,3).map(s=>s.symbol).join(' ');
    function encode(){
     const tokens=message.value.trim().split(/\s+/).filter(Boolean),unknown=tokens.find(t=>!codes.has(t));
     feedback.textContent=unknown?'码表中没有符号 '+unknown:tokens.length?
      '分组码字 '+tokens.map(t=>codes.get(t)).join(' · ')+' ｜实际位流 '+tokens.map(t=>codes.get(t)).join(''):'输入消息后可查看位流。';
    }
    message.addEventListener('input',encode);encode();
   });
  });
}

function arithmeticIntervals(symbols,tokens){
 const total=BigInt(sumWeights(symbols)),ranges=new Map();
 let cumulative=0n;
 for(const {symbol,weight} of symbols){
  const high=cumulative+BigInt(weight);
  ranges.set(symbol,[cumulative,high]);
  cumulative=high;
 }
 const history=[{low:0n,high:1n,denom:1n}];
 for(const symbol of tokens){
  const range=ranges.get(symbol);
  if(!range)throw Error('概率表中没有符号 '+symbol+'。');
  const previous=history.at(-1),width=previous.high-previous.low,base=previous.low*total;
  history.push({symbol,low:base+width*range[0],high:base+width*range[1],denom:previous.denom*total});
 }
 return {history,ranges,total};
}

function fracText(n,d){
 if(n===0n||n===d)return String(n/d);
 const scale=10n**18n,scaled=n*scale/d;
 if(n*scale%d!==0n&&scaled<10n)return String(n)+'/'+String(d);
 return (String(scaled/scale)+'.'+String(scaled%scale).padStart(18,'0')).replace(/0+$/,'').replace(/\.$/,'');
}

function arithmeticLab(){
 const original={weights:'a:63, b:11, c:10, d:10, e:6',message:'b a a d a'};
 const example={weights:'A:4, B:2, C:2',message:'A C B'};
 codingForm('算术编码','把整条消息变成一个区间。概率子区间按输入顺序排列，每一步都用上一轮的左端点和区间宽度。',
  weightField(original.weights)+'<label for="arithmetic-text">消息（用空格分隔符号）</label>'+
  '<input id="arithmetic-text" name="message" maxlength="200" value="'+original.message+'">',
  {'2019.12 Q3':original,'三符号示例':example},'计算区间',(input,out)=>{
   const symbols=parseLabWeights(input.get('weights')),tokens=input.get('message').trim().split(/\s+/).filter(Boolean);
   if(tokens.length<1||tokens.length>18)throw Error('请输入 1–18 个符号，用空格分隔。');
   const {history,ranges,total}=arithmeticIntervals(symbols,tokens);
   const show=({low,high,denom})=>{
    const a=fracText(low,denom),b=fracText(high,denom);
    return '['+(a===b?String(low)+'/'+denom:a)+', '+(a===b?String(high)+'/'+denom:b)+')';
   };
   stepper(out,tokens.length,(stage,i)=>{
    const current=history[i],final=i===tokens.length;
    stage.innerHTML='<div class="arithmetic-strip" aria-label="概率子区间">'+symbols.map(s=>
     '<div style="flex-grow:'+s.weight+'" class="'+(s.symbol===current.symbol?'selected':'')+'">'+
     '<span>'+esc(s.symbol)+'</span><small>'+bitsText(s.weight/Number(total))+'</small></div>'
    ).join('')+'</div>'+summaryMetrics([[final?'最终区间':'当前区间',show(current)]])+(i?
     '<p class="coding-step-caption">读入 '+esc(current.symbol)+'，从 '+esc(show(history[i-1]))+' 缩到 '+esc(show(current))+'。</p>':
     '<p class="coding-step-caption">以 [0, 1) 开始。选「下一步」读入第一个符号。</p>')+
     codingTable(['步骤','符号','编码区间'],history.slice(0,i+1).map((frame,j)=>[j,frame.symbol??'开始',show(frame)]))+
     (final?'<p class="coding-note">本题给定消息长度。实际解码还要约定长度或停止符，端点显示至多 18 位小数。</p>':'');
    stage.querySelector('.arithmetic-strip').title=symbols.map(s=>{
     const [a,b]=ranges.get(s.symbol);return s.symbol+': ['+fracText(a,total)+', '+fracText(b,total)+')';
    }).join(' ｜ ');
   });
  });
}

function parseLabSequence(value,max){
 const text=Array.from(value);
 if(!text.length||text.length>max)throw Error('请输入 1–'+max+' 个字符。');
 return text;
}

function runLengthLab(){
 codingForm('游程编码 RLE','把连续相同的符号改写为「次数、符号」。比较长游程和交替出现时的位数变化。',
  '<label for="rle-text">输入字符串</label><input id="rle-text" name="message" maxlength="160" value="AAAAAABBBBCCAAA">',
  {'长游程':{message:'AAAAAABBBBCCAAA'},'交替符号':{message:'ABABABABABABAB'},'全相同':{message:'AAAAAAAAAAAAAAAA'}},
  '编码',(input,out)=>{
   const text=parseLabSequence(input.get('message'),80),runs=[];
   for(const char of text){
    const prev=runs.at(-1);
    if(prev?.symbol===char)prev.count++;
    else runs.push({symbol:char,count:1});
   }
   const symbolBits=Math.max(1,fixedBits(new Set(text).size)),countBits=fixedBits(Math.max(...runs.map(r=>r.count))+1);
   const raw=text.length*symbolBits,packed=runs.length*(symbolBits+countBits);
   out.innerHTML='<div class="rle-runs" aria-label="连续相同符号的分组">'+runs.map(({symbol,count})=>
    '<div><code>'+esc(symbol.repeat(count))+'</code><small>'+esc(symbol)+' × '+count+'</small></div>'
   ).join('')+'</div>'+summaryMetrics([['原始',raw+' bit'],['游程数量',String(runs.length)],['RLE 编码',packed+' bit']])+
    codingTable(['游程','次数','符号','记法'],runs.map((r,i)=>[i+1,r.count,r.symbol,'('+r.count+', '+r.symbol+')']))+
    '<p class="coding-note">示例使用 '+symbolBits+' 位存符号、'+countBits+' 位存次数（次数直接存为无符号整数），不计码表和文件头。</p>';
  });
}

function buildLz77(text,windowSize,lookahead){
 const tokens=[];
 let at=0;
 while(at<text.length){
  let bestLength=0,distance=0;
  const limit=Math.min(lookahead,text.length-at);
  for(let back=1;back<=Math.min(at,windowSize);back++){
   let length=0;
   while(length<limit&&text[at+length]===text[at-back+length])length++;
   if(length>bestLength){bestLength=length;distance=back}
  }
  const literal=text[at+bestLength]??null;
  tokens.push({at,distance,length:bestLength,literal});
  at+=bestLength+(literal===null?0:1);
 }
 return tokens;
}

function dictionaryLab(){
 codingForm('字典编码 LZ77','在已经编码的字符串里找最长匹配，用「回退距离、匹配长度、下一字符」三元组表示。',
  '<label for="lz-text">输入字符串</label><input id="lz-text" name="message" maxlength="160" value="ABABABCABABABC">'+
  '<div class="coding-input-row"><label for="lz-window">搜索窗口 <input type="number" id="lz-window" name="window" min="1" max="32" value="8" required></label>'+
  '<label for="lz-limit">最长匹配 <input type="number" id="lz-limit" name="limit" min="1" max="24" value="8" required></label></div>',
  {'重复片段':{message:'ABABABCABABABC',window:8,limit:8},'可重叠的匹配':{message:'AAAAAAAAAA',window:4,limit:8},
   '无重复':{message:'ABCDEFG',window:8,limit:8}},'开始编码',(input,out)=>{
   const text=parseLabSequence(input.get('message'),80),windowSize=+input.get('window'),limit=+input.get('limit');
   const tokens=buildLz77(text,windowSize,limit);
   stepper(out,tokens.length,(stage,i)=>{
    const frame=tokens[i-1],j=frame?.at??0,used=frame?frame.length+(frame.literal===null?0:1):0;
    const strip=text.map((ch,k)=>{
     let kind='';
     if(frame&&frame.length&&k>=j-frame.distance&&k<j)kind=k<j-frame.distance+frame.length?' reference':'';
     if(k>=Math.max(0,j-windowSize)&&k<j)kind+=' window';
     if(k>=j&&k<j+used)kind+=' match';
     return '<span class="lz-char'+kind+'">'+esc(ch)+'</span>';
    }).join('');
    stage.innerHTML='<div class="lz-strip" aria-label="搜索窗口及当前输入">'+strip+'</div>'+
     '<p class="coding-step-caption">'+(i?frame.length?'回退 '+frame.distance+' 位，复制 '+frame.length+' 个字符。':
      '窗口里没有可用匹配，直接输出新字符。':'从左到右处理。浅蓝是搜索窗口，浅绿是本步消耗的输入。')+'</p>'+
     codingTable(['步骤','开始位置','距离','长度','下一字符'],tokens.slice(0,i).map((t,k)=>[k+1,t.at+1,t.distance,t.length,t.literal??'结束']))+
     (i===tokens.length?'<p class="coding-note">距离大于零时，解码器会从已输出内容向前回退并逐个复制。匹配可以与刚复制出的部分重叠。</p>':'');
   });
  });
}
