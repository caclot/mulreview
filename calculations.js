const calculationChapter = [
  '计算题专练',
  '历年期末计算、编码构造和应用题 · 3 道课堂测验题',
  [
    ['calc-entropy', '信息量、熵与理论位数', '07 pp.5–9', '先区分题目求每个符号的平均熵、整段的理论平均位数，还是指定序列的信息量。', ['23sem1-3a', '23sem2-3b', '24sem1-3b', '24sem2-3b', '25sem1-3a', '18sem1-3a', '18sem1-3b', '18sem1-3c', '18sem1-3d', '19sem1-3a', '22sem2-3a']],
    ['calc-huffman', 'Huffman、固定长度码与平均码长', '07 pp.11–17', '每次合并当前最小的两项，再从根到叶读码。平均码长按出现次数加权。', ['23sem1-3b', '23sem1-3c', '24sem1-3c', '24sem2-3c', '25sem1-3b', '19sem1-3b', '20sem1-3c', '21sem1-3b', '21sem1-3c', '22sem1-3a', '22sem1-3b', '22sem1-3c', '22sem2-3b', '22sem2-3c']],
    ['calc-alternative', '其他码制 · 算术编码、摩尔斯与 Shannon–Fano', '07 pp.18–21、35–39（其他熵编码）', '算术编码逐次缩区间；摩尔斯按表查点划；Shannon–Fano 按权重递归分组。', ['25sem1-3c', '19sem1-3c', '20sem1-3b']],
    ['calc-rle', 'RLE 游程编码', '07 pp.3–4', '按原顺序数连续相同字符，写清每一组的符号与次数。', ['24sem2-3a']],
    ['calc-pcm', '音视频码率、文件大小与压缩比', '04 pp.31–33；08 pp.17–19', '先算每秒比特，再乘时长求总数据量。同一单位下用原始大小除以压缩后大小。', ['23sem1-4a', '23sem1-4b', '22sem2-4a']],
    ['calc-sampling', '采样率、奈奎斯特与混叠', '04 pp.31–34、49；05 p.14', '给采样率就除以 2 求频率上限；给信号最高频率就乘以 2 找采样率的理论边界。', ['quiz26-2a', 'quiz26-2b', 'quiz26-2c', '24sem1-2b', '19sem1-2c', '20sem1-2a', '20sem1-2d', '21sem1-2b', '22sem1-2b', '22sem2-2c']],
    ['calc-difference', '差分编码 · 数值举例题', '08 pp.21–23；10 p.47', '这道真题要求自选数据举例。写出第一个样本、后续差值和解码过程，再解释压缩来自哪里。', ['24sem1-4a']]
  ],
  13
];

const calculationQuiz = [
  {
    id: 'quiz26-2a', year: 'quiz26', num: '2a',
    en: 'A traditional telephone samples speech at 8 kHz. Explain why sounds such as /s/ and /f/ can be difficult to transmit clearly.',
    zh: '传统电话以 8 kHz 采样。为什么 /s/ 和 /f/ 等辅音可能传不清？',
    answer: 'The Nyquist frequency is 8/2 = 4 kHz. High-frequency cues above the usable speech bandwidth are removed by the anti-aliasing filter. Losing these cues can make fricatives harder to distinguish.'
  },
  {
    id: 'quiz26-2b', year: 'quiz26', num: '2b',
    en: 'What sampling frequency is needed to capture a signal containing frequencies up to 20 kHz?',
    zh: '信号的最高频率为 20 kHz。需要多高的采样率？',
    answer: 'The theoretical boundary is twice the highest frequency: 2 × 20 kHz = 40 kHz. The course condition is fₛ > 40 kHz. A rate such as 44.1 or 48 kHz leaves a transition band for practical filtering.'
  },
  {
    id: 'quiz26-2c', year: 'quiz26', num: '2c',
    en: 'Explain how to choose a sampling rate for audio digitization, considering accuracy, storage, and bandwidth.',
    zh: '数字化音频时，怎样在还原精度、存储容量和传输带宽之间选择采样率？',
    answer: 'Choose the target audio bandwidth first. Sample sufficiently fast to meet the Nyquist criterion and leave room for filtering. With bit depth and channel count fixed, bit rate grows in direct proportion to the sampling rate.'
  }
];

const calculationNotes = {
  '23sem1-3a': {
    page: 6, sheet: '背面 08「信息论与码树」· H(X) 与 N·H',
    terms: 'frequency 频数 · entropy 熵 · bits per symbol 比特/符号',
    steps: [
      '先加总频数 N = 96+21+39+6+24+9+19+60+30 = 304。每项概率为频数除以 304。',
      '以 A₁ 为例，p₁ = 96/304。它对平均熵的贡献为 −(96/304)log₂(96/304) ≈ 0.5251 bit/符号。按同样方式算其余八项，再相加。',
      'H = −Σ pᵢlog₂pᵢ ≈ 2.7646 bit/符号。若另求这 304 个符号的理想总位数，用未舍入的 H × 304，约 840.4352 bit。'
    ]
  },
  '23sem2-3b': {
    page: 6, sheet: '背面 08「信息论与码树」· 自信息量 I、熵 H、指定序列',
    terms: 'source entropy 信源熵 · self-information 自信息量 · independent 独立',
    steps: [
      '按给定频数表求和得 N = 300。A₁ 到 A₉ 的概率依次是 0.12、0.07、0.09、0.09、0.08、0.03、0.12、0.10、0.30。',
      '把九项 −pᵢlog₂pᵢ 相加，信源熵 H = 2.9246 bit/符号。若问随机抽取 8 个符号的平均信息量，则为 8H ≈ 23.3964 bit。',
      '这条指定消息中，A₁ 两次加 A₇ 一次，概率 0.12 出现三次。A₃ 一次加 A₄ 两次，概率 0.09 也出现三次。A₅ 和 A₉ 的概率分别是 0.08 和 0.30。',
      '假设符号独立，指定序列的自信息量为 −log₂(0.12³ × 0.09³ × 0.08 × 0.30) ≈ 24.9793 bit。题目措辞较宽，建议把三个量和单位都写清楚。'
    ]
  },
  '24sem1-3b': {
    page: 6, sheet: '背面 08「信息论与码树」· Histogram / Code Length（直方图与码长）',
    terms: 'histogram 直方图 · pixel value 像素值 · resolution 分辨率',
    steps: [
      '读直方图，像素值 10、50、100、150、250 分别出现 4、8、16、28、8 次。合计 64，等于图像尺寸 8×8。',
      '将频数除以 64，得 1/16、1/8、1/4、7/16、1/8。代入 H = −Σ pᵢlog₂pᵢ，五项贡献约为 0.25、0.375、0.5、0.5218、0.375。',
      '相加得到 H ≈ 2.0218 bit/像素。理想平均总量约 129.3941 bit，和下一小题的实际 Huffman 长度分开写。'
    ]
  },
  '24sem2-3b': {
    page: 6, sheet: '背面 08「信息论与码树」· H(X)，以及 09 的 RLE question',
    terms: 'text string 字符串 · occurrence 出现次数 · entropy 熵',
    steps: [
      '数原字符串里每个字符的出现次数：D = 4，A = 12，T = 8，O = 16，总数 N = 40。',
      '除以 40，概率依次是 0.1、0.3、0.2、0.4。代入 H = −Σ pᵢlog₂pᵢ。',
      '四项贡献约为 0.3322、0.5211、0.4644、0.5288，使用未舍入的数相加得 H ≈ 1.8464 bit/字符。'
    ]
  },
  '25sem1-3a': {
    page: 6, sheet: '背面 08「信息论与码树」· 2025 五符号算例与 N·H',
    terms: 'distribution 分布 · theoretical minimum 理论下限 · payload 编码数据本体',
    steps: [
      '从图读出 @、#、$、%、& 的次数依次是 10、25、15、20、30。加起来为 100，故概率为 0.10、0.25、0.15、0.20、0.30。',
      '分别计算 −pᵢlog₂pᵢ 再相加，H ≈ 2.2282 bit/符号。',
      '若按图中的 100 个符号问总位数，理想平均下界为 100H ≈ 222.8213 bit。写清这是理论平均量，实际二进制码的位数取整数。'
    ]
  },
  '23sem1-3b': {
    page: 7, sheet: '背面 08「信息论与码树」· Huffman construction',
    terms: 'prefix code 前缀码 · weight 权重 · leaf 叶节点 · codeword 码字',
    steps: [
      '频数可以直接作为权重。先合并 6+9=15，把 15 放回，再取当前最小的 15 和 19。继续：21+24=45，30+34=64，39+45=84，60+64=124，84+96=180，124+180=304。',
      '每次合并画出父节点和两条分支，分别标 0、1。从根沿路径到 A₁…A₉ 的叶节点读码。下方码表给出一组合法结果。',
      '可用合并权重之和验算总编码位数：15+34+45+64+84+124+180+304 = 850 bit。'
    ]
  },
  '23sem1-3c': {
    page: 7, sheet: '背面 08「信息论与码树」· 实际总位数 Σ nᵢlᵢ 和平均码长',
    terms: 'fixed length 固定长度 · minimum length 最短码长 · expected 平均期望值',
    steps: [
      '有 9 个不同符号。3 位只能表示 8 种，4 位能表示 16 种，因此最短固定码长为 4。可按 A₁ 到 A₉ 分配 0000 到 1000。',
      '沿用上一小题的 Huffman 码，按各符号频数乘码长，再相加。总数为 850 bit，平均码长为 850/304 ≈ 2.7961 bit/符号。',
      '固定码的总位数为 304×4 = 1,216 bit，较例中的 Huffman 多 366 bit。解释高频符号的短码为何能降低加权平均值。'
    ]
  },
  '24sem1-3c': {
    page: 7, sheet: '背面 08「信息论与码树」· Huffman construction 与 Histogram / Code Length',
    terms: 'pixel value 像素值 · construct 构造 · prefix-free 无一码字是另一码字的前缀',
    steps: [
      '用像素的频数建树。合并 4+8=12，8+12=20，16+20=36，最后 28+36=64。两个权重为 8 的符号可以互换。',
      '给每个节点的两条分支分别标 0 和 1，从根到叶读码。检查五个像素值各有一码，且没有一个码字是另一个的前缀。',
      '按下方码表验算，4×4 + 8×4 + 16×2 + 28×1 + 8×3 = 132 bit，平均为 132/64 = 2.0625 bit/像素。'
    ]
  },
  '24sem2-3c': {
    page: 7, sheet: '背面 08「信息论与码树」· Huffman construction 与平均码长',
    terms: 'symbol 符号 · merge 合并 · tie 等权重',
    steps: [
      '由原串得到 D=4、A=12、T=8、O=16。合并 D、T 得 12，再将这个节点与 A 合成 24，最后与 O 合成 40。',
      '可以将 O 标为 0，A 标为 10，D 标为 110，T 标为 111。这组码满足前缀条件，交换同一节点两侧的 0、1 也有效。',
      '按符号加权：16×1 + 12×2 + 4×3 + 8×3 = 76 bit，平均码长为 76/40 = 1.9 bit/字符。'
    ]
  },
  '25sem1-3b': {
    page: 6, sheet: '背面 08「信息论与码树」· Huffman construction 与 2025 五符号算例',
    terms: 'average number of bits per symbol 平均每符号比特数 · weighted 加权',
    steps: [
      '用频数建树：@ 和 $ 合成 25。把这个 25 放回后有两个权重为 25 的节点。可先把 % 的 20 和 # 的 25 合成 45，再把另一 25 和 & 的 30 合成 55，最后合成 100。',
      '从根读出一组码：@=100，#=01，$=101，%=00，&=11。两个 25 的先后可互换，码表可以不同。',
      '总长度为 10×3 + 25×2 + 15×3 + 20×2 + 30×2 = 225 bit。平均码长是 225/100 = 2.25 bit/符号。'
    ]
  },
  '25sem1-3c': {
    page: 7, sheet: '背面 08「信息论与码树」· Shannon–Fano 与同题算例',
    terms: 'entropy-based coding 基于熵的编码 · recursively 递归地 · optimal 最优',
    steps: [
      '题目允许选择另一种方法。用 Shannon–Fano 时，先按权重排序：&30、#25、%20、$15、@10。按相近总重量切为 55 | 45，两组先分别加前缀 0、1。',
      '递归切分：左边 30 | 25，右边 20 | 25，再把右边的 25 拆成 15 | 10。得到 &=00、#=01、%=10、$=110、@=111。',
      '加权总长为 30×2 + 25×2 + 20×2 + 15×3 + 10×3 = 225 bit，平均为 2.25 bit/符号。',
      '本题两种方法平均码长相等。Shannon–Fano 从上往下分组。Huffman 从下往上合并，并对二进制逐符号前缀码保证最优。Shannon–Fano 的具体分组算例在速查表，PPT 相关页介绍了其他熵编码。'
    ]
  },
  '24sem2-3a': {
    page: 6, sheet: '背面 09「无损与预测」· RLE / RLE question',
    terms: 'run length 游程长度 · consecutive 连续的 · encode 编码',
    steps: [
      '从左往右扫，每遇到一个不同字母就结束上一段。原串依次有 4 个 D、12 个 A、8 个 T、16 个 O。',
      '用（字符，次数）的约定写成 (D,4), (A,12), (T,8), (O,16)。次数相加得 40，解码时逐段展开可以恢复原串。',
      '这里交游程序列即可。若另问压缩后的位数，还需要给出字符和次数各用多少位。'
    ]
  },
  '23sem1-4a': {
    page: 8, ppt: '04 pp.31–33（数字化与量化）', sheet: '正面 04「采样与音频计算」· PCM bit rate / PCM exam',
    terms: 'stereo 双声道 · sample rate 采样率 · bit depth 位深 · bit rate 码率',
    steps: [
      '44.1 kHz = 44,100 样本/秒/声道。每个样本占 16 bit，所以单声道每秒为 44,100×16 = 705,600 bit。',
      'stereo 有左右两个声道。R = fₛ × n × C = 44,100×16×2 = 1,411,200 bit/s = 1.4112 Mbit/s。',
      '公式来自每秒的样本数、每个样本的位数和声道数。题目此处求每秒的码率。'
    ]
  },
  '23sem1-4b': {
    page: 9, ppt: '04 pp.31–33（原始大小）；08 pp.17–19（A-law）',
    sheet: '正面 04「采样与音频计算」· PCM exam；背面 10「量化与聚类」· Non-uniform / companding',
    terms: 'compression ratio 压缩比 · byte 字节 · companding 压扩 · quantization 量化',
    steps: [
      '沿用 Q4(a) 的 1,411,200 bit/s，时长 5 min = 300 s。原始数据共 1,411,200×300 = 423,360,000 bit。',
      '8 bit = 1 byte。原始大小为 52,920,000 byte = 52.92 MB（1 MB = 10⁶ byte）。',
      '压缩比 = 原始大小 ÷ 压缩后大小 = 52.92/2.4 = 22.05:1。',
      'A-law 用非均匀量化，小幅度分得较细，大幅度分得较粗。题给 22.05:1 是整体大小比，还可能受到采样率、声道数等参数影响。'
    ]
  },
  'quiz26-2a': {
    source: '2026 课堂测验 Q2(a) · 10 月 29 日 Lecture 06 讲评 00:04:03–00:05:59（据字幕转述）',
    ppt: '04 pp.33–34；05 p.14', sheet: '正面 04「采样与音频计算」· Nyquist frequency / Aliasing',
    terms: 'sample rate 采样率 · fricative 摩擦音 · aliasing 混叠',
    steps: [
      '题给每秒采样 8,000 次。奈奎斯特频率 fₙ = fₛ/2 = 8/2 = 4 kHz。这是理论边界，实际保留频带通常还要留滤波余量。',
      '抗混叠低通滤波会在采样前滤掉过高的频率。/s/、/f/ 的辨音线索有一部分在较高频段，丢掉这些线索后更难区分。'
    ]
  },
  'quiz26-2b': {
    source: '2026 课堂测验 Q2(b) · 10 月 29 日 Lecture 06 讲评 00:06:11–00:06:49（据字幕转述）',
    ppt: '04 pp.33–34', sheet: '正面 04「采样与音频计算」· fₛ > 2B',
    terms: 'highest frequency 最高频率 · sampling frequency 采样率 · transition band 滤波过渡带',
    steps: [
      'B = 20 kHz，按课件关系 fₛ > 2B。代入 2 × 20 kHz = 40 kHz。',
      '40 kHz 是理论边界，按课件的严格条件写 fₛ > 40 kHz。实际可选 44.1 kHz 或 48 kHz，在目标频带上方留出滤波余量。'
    ]
  },
  'quiz26-2c': {
    source: '2026 课堂测验 Q2(c) · 10 月 29 日 Lecture 06 讲评 00:06:49–00:10:37（据字幕转述）',
    ppt: '04 pp.31–34、49', sheet: '正面 04「采样与音频计算」· Nyquist frequency / PCM bit rate',
    terms: 'digitization 数字化 · accuracy 精度 · trade-off 取舍 · storage 存储 · bandwidth 带宽',
    steps: [
      '先确定要保留的最高频率 B，再选择满足 fₛ > 2B 且给抗混叠滤波留有余量的采样率。',
      '固定声道数 C 和位深 n 时，未压缩 PCM 码率 R = fₛ × n × C，时长 t 的数据量为 R × t / 8 字节。如果采样率从 48 kHz 提高到 96 kHz，其他条件相同，原始数据量和码率都翻倍。',
      '先保证目标频带的还原质量，再在存储和传输预算内选采样率。位深决定幅值刻度，采样率决定时间轴上的取样密度。'
    ]
  },
  '24sem1-2b': {
    page: 4, ppt: '04 pp.31–34、49', sheet: '正面 04「采样与音频计算」· fₛ > 2B / ADC chain；05b「听觉与再现」· Hearing',
    terms: 'auditory perceptual limitation 听觉感知局限 · bit depth 位深 · dynamic range 动态范围 · anti-aliasing 抗混叠',
    steps: [
      '这道期末应用题问人耳限制怎样影响数字化。采样率这部分可以用数值说明：若目标频带上限 B = 20 kHz，则 fₛ > 40 kHz。按 PPT 第 49 页采用 22 kHz 上限，则 fₛ > 44 kHz。',
      '实际需要在采样前用抗混叠低通滤波限制输入频带。44.1 kHz 的奈奎斯特频率为 22.05 kHz，48 kHz 则为 24 kHz。',
      '完整答题时再补振幅这一条：按有用动态范围选合适的录音增益，避免削波，并使用足够位深，让量化误差保持在可接受水平。'
    ]
  },
  '24sem1-4a': {
    page: 8, sheet: '背面 09「无损与预测」· Differential / DPCM',
    terms: 'differential coding 差分编码 · adjacent 相邻的 · residual 残差',
    steps: [
      '这道题允许自选一串相邻值。取 100、102、101、105，先存第一个值 100，再算相邻差：102−100=+2，101−102=−1，105−101=+4。',
      '写出编码数据 100、+2、−1、+4，并从 100 逐个加回差值，恢复 102、101、105。',
      '相邻样本若常接近，差值就多集中在 0 附近。之后用较短码表示常见小差值，可以减少实际位数。'
    ]
  }
};
