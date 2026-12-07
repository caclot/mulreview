// Shared, structured answer presentation for papers and focused practice.
const answerTerms=['experiential environment','semantic gap','multimedia computing','perceptual cycle','schema','exploration','environment','metadata','DIKW','sensor','sampling','quantization','quantisation','dynamic range','hysteresis','offset','Nyquist','aliasing','frequency masking','temporal masking','formants','cochlea','diaphragm','CCD','CMOS','ADC','Candela','Lumen','Lux','Nit','entropy','self-information','Huffman','Shannon–Fano','arithmetic coding','LZ77','LZ78','DEFLATE','codebook','vector quantization','perceptual quantization','motion estimation','motion compensation','prediction','residual','DCT','JPEG','PNG','YCbCr','CBR','VBR','bitrate','bit rate','lossless','lossy','A-law','μ-law','MSE','H.264','H.265','I-frame','P-frame','B-frame','GOP'];
const answerTermPattern=new RegExp('\\b('+[...answerTerms].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\b','gi');
function answerEmphasis(t){return esc(t).replace(answerTermPattern,'<strong>$1</strong>')}
function splitAnswerText(t,lang){
 let s=String(t||'').trim();if(!s)return [];
 if(lang==='zh')return s.split(/(?<=[。！？；])\s*|\n+/).map(x=>x.trim()).filter(Boolean);
 // Do not split decimals or familiar abbreviations.
 s=s.replace(/\b(e\.g\.|i\.e\.|etc\.|vs\.)/gi,x=>x.replaceAll('.','\uE000'));
 return s.split(/(?<=[.!?;])\s+|\n+/).map(x=>x.replaceAll('\uE000','.').trim()).filter(Boolean);
}
function givenCounts(q){let t=(q.extra||'').trim(),m=t.match(/^(?:Frequencies|Symbol counts|8×8 image histogram|Counts):\s*(.+)$/);if(m){let rows=m[1].split(',').map(v=>v.trim().replace(/\.$/,'').split(/[:=]/));if(rows.every(r=>r.length===2&&Number.isFinite(+r[1])))return Object.fromEntries(rows.map(r=>[r[0].trim(),+r[1]]))}
 let indexed=t.match(/^A1…A9 counts:\s*(.+)$/);if(indexed)return Object.fromEntries(indexed[1].split(',').map((v,i)=>['A'+(i+1),+v.trim().replace(/\.$/,'')]));
 if(/^[A-Z]{6,}$/.test(t)){let counts={};for(let char of t)counts[char]=(counts[char]||0)+1;return counts}return null}
function codeTable(pairs,title='Prefix code / 码表',counts=null){let verified=counts&&pairs.every(([a,b])=>counts[a]!==undefined&&/^[01]+$/.test(b)),total=verified?pairs.reduce((a,[symbol])=>a+counts[symbol],0):0;return '<div class="answer-result-table"><div class="answer-table-title">'+title+'</div><table><thead><tr><th>Symbol</th>'+(verified?'<th>Count</th>':'')+'<th>Codeword</th>'+(verified?'<th>Length</th><th>Bits</th>':'')+'</tr></thead><tbody>'+pairs.map(([a,b])=>'<tr><td>'+esc(a)+'</td>'+(verified?'<td>'+counts[a]+'</td>':'')+'<td><code>'+esc(b)+'</code></td>'+(verified?'<td>'+b.length+'</td><td>'+counts[a]*b.length+'</td>':'')+'</tr>').join('')+(verified?'<tr class="answer-total"><th>Total</th><th>'+total+'</th><th colspan="2"></th><th>'+pairs.reduce((a,[symbol,code])=>a+counts[symbol]*code.length,0)+'</th></tr>':'')+'</tbody></table></div>'}
function entropyTable(counts){let rows=Object.entries(counts),total=rows.reduce((v,[,c])=>v+c,0);return '<div class="answer-result-table"><div class="answer-table-title">概率与熵计算中间表</div><table><thead><tr><th>Symbol</th><th>Count</th><th>pᵢ</th><th>−pᵢ log₂pᵢ</th></tr></thead><tbody>'+rows.map(([k,c])=>{let p=c/total;return '<tr><td>'+esc(k)+'</td><td>'+c+'</td><td>'+p.toFixed(4)+'</td><td>'+(-p*Math.log2(p)).toFixed(4)+'</td></tr>'}).join('')+'</tbody></table></div>'}
function answerLine(text){let clean=text.trim(),math=/\d/.test(clean)&&/[=≈×÷]/.test(clean)&&!clean.includes('→');
 if(clean.includes('→')&&clean.split('→').length>=3&&clean.length<300){let nodes=clean.replace(/\.$/,'').split(/\s*→\s*/);return '<div class="answer-flow">'+nodes.map((n,i)=>'<span>'+answerEmphasis(n)+'</span>'+(i<nodes.length-1?'<b aria-hidden="true">→</b>':'')).join('')+'</div>'}
 if(math){return '<div class="answer-formula">'+answerEmphasis(clean)+'</div>'}
 let colon=clean.match(/^([\w\-– /()]{2,28}):\s*(.+)$/);return colon?'<div><strong class="answer-point-label">'+esc(colon[1])+':</strong> '+answerEmphasis(colon[2])+'</div>':'<div>'+answerEmphasis(clean)+'</div>'
}
function enAnswer(q){
 let a=q.answer,blocks=[];
 const hc=a.match(/One valid prefix code:\s*([^.]*)\./i);
 if(hc){let pairs=hc[1].split(',').map(v=>v.trim().split(/\s*→\s*/));let before=a.slice(0,hc.index).trim(),after=a.slice(hc.index+hc[0].length).trim();for(let v of splitAnswerText(before,'en'))blocks.push(answerLine(v));if(pairs.every(v=>v.length===2))blocks.push(codeTable(pairs,'Prefix code / 码表',givenCounts(q)));else blocks.push(answerLine(hc[0]));for(let v of splitAnswerText(after,'en'))blocks.push(answerLine(v))}
 else {let sf=a.match(/Shannon–Fano example:\s*([^.]*)\./i);if(sf){let pairs=sf[1].split(',').map(v=>v.trim().split('='));if(pairs.every(v=>v.length===2))blocks.push(codeTable(pairs,'Shannon–Fano code / 码表',givenCounts(q)));else blocks.push(answerLine(sf[0]));for(let v of splitAnswerText(a.slice(sf.index+sf[0].length),'en'))blocks.push(answerLine(v))}
 else for(let v of splitAnswerText(a,'en'))blocks.push(answerLine(v))}
 return '<ol class="answer-steps">'+blocks.map(v=>'<li>'+v+'</li>').join('')+'</ol>'
}
function zhAnswer(q){
 let text=q.explain||'',blocks=[];
 const counts=givenCounts(q);
 if(q.topic==='entropy'&&counts){const vals=Object.values(counts),N=vals.reduce((a,c)=>a+c,0),H=-vals.reduce((a,c)=>a+(c/N)*Math.log2(c/N),0);blocks.push('<div><strong>先计算频数总和与每个符号的概率</strong><div class="answer-formula">N = '+N+'；pᵢ = nᵢ / N</div>'+entropyTable(counts)+'</div>');blocks.push('<div><strong>将每项熵贡献相加</strong><div class="answer-formula">H = −Σ pᵢ log₂pᵢ = '+H.toFixed(4)+' bits/symbol</div><small>若问理论平均总位数，再乘消息长度 N。</small></div>');let match=text.match(/^概率：(.+?)。/);if(match)text=text.slice(match[0].length)}

 const merge=text.match(/^每次合并当前最小两项：(.+?)。/);
 if(merge){let steps=merge[1].split('；').filter(Boolean);blocks.push('<div><strong>每次合并当前最小的两个权重</strong><ol class="answer-merge">'+steps.map(v=>'<li><code>'+esc(v)+'</code></li>').join('')+'</ol></div>');text=text.slice(merge[0].length);const code=q.answer.match(/One valid prefix code:\s*([^.]*)\./i);if(counts&&code){let pairs=code[1].split(',').map(v=>v.trim().split(/\s*→\s*/));if(pairs.every(([a,b])=>counts[a]!==undefined&&b)){let n=pairs.reduce((a,[symbol])=>a+counts[symbol],0),sum=pairs.reduce((a,[symbol,c])=>a+counts[symbol]*c.length,0);blocks.push('<div><strong>计算加权平均码长</strong><div class="answer-formula">L = Σ(pᵢ × lᵢ) = ('+pairs.map(([k,c])=>counts[k]+'×'+c.length).join(' + ')+') / '+n+' = '+(sum/n).toFixed(4)+' bits/symbol</div><small>总编码长度 = '+sum+' bits（不计码表开销）。</small></div>')}}}
 const probability=text.match(/^概率：(.+?)。/);
 if(probability){let pairs=probability[1].split(',').map(v=>v.trim().split(/:\s*/));if(pairs.every(v=>v.length===2)){blocks.push('<div class="answer-result-table"><div class="answer-table-title">第 1 步 · 概率分布</div><table><thead><tr><th>符号</th><th>概率 pᵢ</th></tr></thead><tbody>'+pairs.map(([a,b])=>'<tr><td>'+esc(a)+'</td><td><code>'+esc(b)+'</code></td></tr>').join('')+'</tbody></table></div>');text=text.slice(probability[0].length)}}
 for(let v of splitAnswerText(text,'zh'))blocks.push(answerLine(v));
 return '<ol class="answer-steps answer-cn-steps">'+blocks.map(v=>'<li>'+v+'</li>').join('')+'</ol>'
}
function sourceCoverage(q){
 const r=q.coverage;if(!r)return '';
 const kinds={'直接':['直接覆盖','PPT 与速查表包含主要作答知识点。'],'解释':['原理与例子','可用速查表框架作答；需按题意组织实例／图示。'],'方法':['计算／编码方法','速查表给公式或算法；原题数值/码字须现场计算。'],'相关':['PPT 仅相关','PPT 没有完整答案；速查表含已整理的补充内容。']};
 const a=kinds[r.kind]||[r.kind,''];
 return '<section class="coverage-card coverage-'+(r.kind==='相关'?'partial':r.kind==='方法'?'method':'direct')+'"><header><strong>逐题核对 · '+esc(a[0])+'</strong><small>'+esc(a[1])+'</small></header><div class="coverage-row"><b>PPT 位置</b><span>'+esc(r.ppt)+'</span></div><div class="coverage-row"><b>Cheatsheet</b><span>'+esc(r.sheet)+'</span></div><div class="coverage-row"><b>如何使用</b><span>'+esc(r.note)+'</span></div></section>';
}
function structuredAnswer(q){return sourceCoverage(q)+'<div class="answer-structured"><div class="answer-column question-en"><div class="answer-heading"><span class="answer-heading-icon">EN</span><div><h4>英文参考答案</h4><small>MODEL ANSWER · 考场可用表达</small></div></div>'+enAnswer(q)+'</div><div class="answer-column question-zh"><div class="answer-heading"><span class="answer-heading-icon zh-icon">中</span><div><h4>解题思路与解析</h4><small>EXPLANATION · 理解过程与易错点</small></div></div>'+zhAnswer(q)+'</div></div>'}
