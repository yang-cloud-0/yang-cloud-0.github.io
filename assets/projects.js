(function(){
'use strict';

const projects = [
  {
    "id": "deepsearch",
    "title": "深度研搜 · 多智能体报告",
    "category": "ai",
    "categories": ["ai", "py"],
    "label": "课程项目二次开发",
    "description": "基于 didilili 的深度研搜项目二次开发。主 Agent 调度网络、数据库和知识库助手，把证据整理为报告。",
    "insight": "给数据库加只读约束，按证据选择来源。复用已查到的信息，续查时带上前序返回的实际参数。",
    "tags": ["Python", "LangGraph", "Deep Agents", "sqlglot"],
    "metric": {
      "context": "qwen-max · 26 题派单对照",
      "value": "7 → 4",
      "unit": "次同助手追加派单"
    },
    "source": "https://github.com/yang-cloud-0/deepsearch-agents",
    "development": "feat/guardrails-eval",
    "commitHistory": "https://github.com/yang-cloud-0/deepsearch-agents/compare/main...feat/guardrails-eval",
    "contributions": [
      { "number": 6, "label": "按证据来源派单", "proof": "独立来源对照 · 25/26 → 26/26", "url": "https://github.com/didilili/deepsearch-agents/pull/6" },
      { "number": 7, "label": "取消任务时保留后台清理", "proof": "FastAPI ASGI · 3 项回归通过", "url": "https://github.com/didilili/deepsearch-agents/pull/7" },
      { "number": 10, "label": "分页发现 RAGFlow 助手，补回第 31 个知识库入口", "url": "https://github.com/didilili/deepsearch-agents/pull/10" },
      { "number": 9, "label": "读取 Word 附件中的表格，保留段落顺序", "url": "https://github.com/didilili/deepsearch-agents/pull/9" },
      { "number": 8, "label": "导出 PDF 时保留空列，避免数值错位", "url": "https://github.com/didilili/deepsearch-agents/pull/8" },
      { "number": 3, "label": "研究报告证据核查技能", "url": "https://github.com/didilili/deepsearch-agents/pull/3" },
      { "number": 4, "label": "PDF 导出保留来源链接", "url": "https://github.com/didilili/deepsearch-agents/pull/4" },
      { "number": 5, "label": "RAGFlow 临时会话清理", "url": "https://github.com/didilili/deepsearch-agents/pull/5" }
    ],
    "revision": "841bbc7",
    "evidence": { "label": "派单与续查实测", "url": "https://github.com/yang-cloud-0/deepsearch-agents/blob/841bbc7e0ff619b7c40895cf1f37bbe715bdf330/evals/records/2026-11-30-subagent-followup/README.md" },
    "review": {
      "milestones": [
        { "sha": "20e6c71", "title": "建立路由基线", "result": "20 题实测，有一道药品题多派了网络搜索。" },
        { "sha": "97faba3", "title": "收紧来源选择", "result": "加入 6 道易混题，精确命中从 25/26 变为 26/26。" },
        { "sha": "841bbc7", "title": "核对冗余与必要续查", "result": "追加派单 7 → 4，两版都覆盖 26/26。用夹具另验需要带上批次号的续查。" }
      ],
      "questions": [
        { "question": "覆盖 26/26，为什么精确命中是 25/26？", "answer": "覆盖只要求所有标注来源都被调用。精确命中要求来源集合完全相等。对照版在 edge6 多派通用助手，新版在 edge1 多派网络搜索，两版各有一题多派。" },
        { "question": "同一个助手调用两次一定是重复工作吗？", "answer": "要看第二次是否有新的必要条件。例如先从公告取得召回批次号，再按该批次回查库存，后一次数据库调用有用途。回放中可以看到传入的具体批次号。" },
        { "question": "为什么续查改动没单独提交上游？", "answer": "在 fork 上覆盖符合预期。单独套到上游主分支后，8 题有 1 题漏派数据库，因此先留在 fork。待评审的 PR #6 提交的是来源优先级规则。" }
      ]
    },
    "details": [
      {
        "label": "",
        "text": "在 fork 的来源优先级规则上做 26 题对照。追加派单从 7 次降到 4 次，两版都覆盖 26/26。跨来源续查两次均按公告批次查到了库存。"
      },
      {
        "label": "路由评测：",
        "text": "上一轮来源路由对照中，精确命中从 25/26 提升到 26/26。多派从 1 题降到 0，两版均无漏派。"
      },
      {
        "label": "开源贡献：",
        "text": "在 RAGFlow 1.0 上用真实知识库和 qwen-max 验证会话清理。另向上游提交取消接口修复，用 ASGI 回归测试验证 HTTP 超时和重复取消都允许后台清理继续。"
      }
    ]
  },
  {
    "id": "nl2sql",
    "title": "电商经营数据问数 Agent（NL2SQL）",
    "category": "ai",
    "categories": ["ai", "py"],
    "label": "核心项目 · AI Agent",
    "description": "参照开源课程的 shopkeeper-agent 设计重写。Agent 先召回元数据，再生成、校验和执行 SQL，通过 SSE 推送每步进度。",
    "insight": "#24 的 SQL 能执行，但把 43 笔订单算成了用户数。按 user_id 去重后得到 34 位用户。校验器会拦下常见的直接数订单写法，交给模型纠错。",
    "tags": ["Python", "LangGraph", "FastAPI", "SSE", "MySQL", "Qdrant", "Elasticsearch", "sqlglot", "MCP"],
    "metric": {
      "context": "原 40 题 · 12 月 2 日复跑",
      "value": "97.5%",
      "unit": "结果正确率"
    },
    "comparison": [
      { "label": "上一轮", "correct": 40 },
      { "label": "本轮", "correct": 39 }
    ],
    "source": "https://github.com/yang-cloud-0/nl2sql-shop-agent",
    "development": "feat/metric-condition-check",
    "revision": "dceb045",
    "evidence": { "label": "原 40 题最新记录", "url": "https://github.com/yang-cloud-0/nl2sql-shop-agent/blob/dceb045c1b031b83b772143bc18626b349fb66da/eval/records/2026-12-02-product-scope/after-original-40.json" },
    "holdout": {
      "score": "18/20 → 20/20",
      "summary": "#312–#314 均保留手机品类，新增跨品类回归 6/6。原 40 题本轮 39/40，#13 因退款率输出单位不同判错。",
      "url": "https://github.com/yang-cloud-0/nl2sql-shop-agent/tree/dceb045c1b031b83b772143bc18626b349fb66da/eval/records/2026-12-02-product-scope"
    },
    "review": {
      "milestones": [
        { "sha": "1b309dc", "title": "从错题加回归检查", "result": "在已生成 SQL 上回放，拦下 4 道漏条件题，31 道正确题零误报。" },
        { "sha": "c61810c", "title": "归档 40 题实测", "result": "保存 qwen-plus 生成的 SQL、标准答案、判分与环境条件。" },
        { "sha": "aac0398", "title": "诊断指标筛选", "result": "同题开关检查均只答对 31 题。追踪发现漏条件题在进入校验前就丢了订单量指标。" },
        { "sha": "5673675", "title": "修复指标筛选", "result": "保留显式订单量、遵守用户给出的状态范围，让纯商品查询跳过订单指标。原 40 题从 31 提升到 36 题正确。" },
        { "sha": "2b14b40", "title": "按买家去重，核对结果格式", "result": "修复剩余四题。原题 40/40，独立回归 6/6。" },
        { "sha": "88c3b01", "title": "独立 20 题评测", "result": "固定题集和判分后实测 18/20，两道错题漏了商品品类。" },
        { "sha": "dceb045", "title": "追踪和修复品类丢失", "result": "旧版未召回手机值，筛选时又裁掉品类字段。修复后 20 题全部答对。" }
      ],
      "questions": [
        { "question": "追问保留了‘手机’，为什么 SQL 仍漏筛？", "answer": "旧版只召回品牌和一个商品名，品类字段合并时没有示例值，随后被剪掉。修复先从索引确认对应品类，保留列与取值，最后校验品牌和品类是否同时生效。" },
        { "question": "#24 如何区分用户数和订单数？", "answer": "华为 Mate 70 有 43 笔已支付订单，但买过它的只有 34 位独立用户。明确问购买用户时用 user_id 去重，再用同商品的订单数回归题确认订单计数仍返回 43。" },
        { "question": "另外三题为什么 SQL 能执行还判错？", "answer": "#19 需要按性别分行，#30 只返回城市，#40 的月份需要包含年份。保留原来的结果集判分规则，通过逐题回放能看到多列、少维度和格式差异。" },
        { "question": "为什么先改指标筛选？", "answer": "校验器只检查入选指标。只开校验时，#4、#25、#29、#34 都没收到「订单量」。修复后从元数据保留显式订单量及其依赖字段，四题的首条 SQL 都带已支付条件。" },
        { "question": "#23 两次都判对，怎么证明口径修好了？", "answer": "原样例的 60 位下单用户都有已支付订单，两条 SQL 都返回 60。额外插入一位只有取消订单的用户后，旧 SQL 仍返回 60，新 SQL 和标准答案都是 61。实验在内存副本中执行。" },
        { "question": "#28 为什么从未执行变成答对？", "answer": "它只需要查商品表和标价。新版识别这是目录查询，入选指标为空，SQL 只从 dim_product 返回四个商品名称。涉及商品 GMV 或销量的问题继续走指标筛选。" }
      ]
    },
    "details": [
      {
        "label": "先检索后生成：",
        "text": "字段和指标口径向量化存 Qdrant，维度取值放 ES，只把召回并裁剪后的表结构写进提示词。"
      },
      {
        "label": "安全：",
        "text": "sqlglot 校验 + EXPLAIN 预检，失败经纠错回边重试；只读账号执行 DELETE 被数据库拒绝（集成测试验证）。"
      },
      {
        "label": "交互：",
        "text": "支持多轮追问；同一说法对应多个指标口径时反问用户；另封装为 MCP Server。"
      },
      {
        "label": "评测：",
        "text": "计数修复曾将原题从 36/40 提升到 40/40。品类修复后的新一轮是 39/40，标准 SQL 与判分规则保留。"
      },
      {
        "label": "二次开发：",
        "text": "从元数据保留显式指标。SQL 通过 EXPLAIN 后，继续检查指标过滤与买家计数。分组维度、排名返回列和月份格式也写入生成提示。"
      }
    ]
  },
  {
    "id": "ticket",
    "title": "企业 IT 服务工单平台（含 AI 分派）",
    "category": "java",
    "categories": ["java", "ai"],
    "label": "Java 后端",
    "description": "员工提交 IT 工单，大模型判断分类、优先级并推荐处理坐席，坐席在网页工作台实时看到新单并领取；超过 SLA 的工单自动升级。",
    "insight": "大模型给出分派建议。请求 ID、数据库约束和状态校验负责保证写入与流转的一致性。",
    "tags": ["Java 17", "Spring Boot 3.4", "Spring Security + JWT", "MyBatis-Plus", "MySQL", "Redis / Redisson", "RabbitMQ", "Spring AI", "Vue 3", "Testcontainers"],
    "metric": {
      "context": "仓库历史测试",
      "value": "32",
      "unit": "个用例全绿 / 14 个测试类"
    },
    "source": "https://github.com/yang-cloud-0/it-ticket-agent",
    "revision": "3980c98",
    "evidence": { "label": "并发与缓存实验", "url": "https://github.com/yang-cloud-0/it-ticket-agent/blob/3980c9801bd9bbbd3967d85098ed4df5a28aa112/docs/test-evidence.md" },
    "review": {
      "milestones": [
        { "sha": "c4f2db2", "title": "隔离限流测试状态", "result": "用例开始前清理共享 Redis 计数，避免运行顺序影响结果。" },
        { "sha": "3980c98", "title": "归档并发与缓存条件", "result": "记录同请求并发、同工单抢单的断言与缓存实验复跑命令。" }
      ],
      "questions": [
        { "question": "Redis 去重后，为什么数据库还要唯一索引？", "answer": "Redis 窗口减少重复处理，数据库唯一约束保护最终写入。用同一用户和 requestId 并发提交，验收看入库是否始终只有一条。" },
        { "question": "延迟双删一次不一致意味着什么？", "answer": "这是注入延时、刻意放大竞争窗口的 500 轮实验观测。可比较该实验里的三种策略，业务环境的概率需要用实际流量测量。" }
      ]
    },
    "details": [
      {
        "label": "幂等：",
        "text": "requestId 去重，10 个线程同时提交同一请求，数据库只入库 1 条。"
      },
      {
        "label": "抢单：",
        "text": "Redisson 分布式锁加 version 乐观锁，4 个坐席同时领同一张单只有 1 人成功。"
      },
      {
        "label": "缓存一致性：",
        "text": "三种写库/删缓存顺序各跑 500 轮，延迟双删不一致 1 次（刻意放大竞争窗口的实验）。"
      },
      {
        "label": "异步与超时：",
        "text": "事务提交后再发 MQ；TTL 死信队列做 SLA 超时升级；SSE + Redis Pub/Sub 跨实例推送。"
      },
      {
        "label": "测试：",
        "text": "Testcontainers 起真实 MySQL / Redis / RabbitMQ，14 个测试类、32 个用例全部通过（另 1 个对比实验类默认排除）（JDK 17 + Docker 实测）。"
      }
    ]
  },
  {
    "id": "mewcode",
    "title": "MewCode · 终端编码 Agent",
    "category": "ai",
    "categories": ["ai", "py"],
    "label": "核心项目 · 编码 Agent",
    "description": "用 Python 实现终端编码 Agent 的工具循环。v0.2 开发分支加入上下文压缩、只读子 Agent 和 10 道可自动判分的编码任务。",
    "insight": "压缩旧工具输出时保留工具调用和结果的配对。子 Agent 的工具从注册入口限制为读文件和搜索。评测用未修改文件和参考解分别检查判分逻辑。",
    "tags": ["Python 标准库", "Function Calling", "ReAct", "pytest"],
    "metric": {
      "context": "v0.2 开发分支",
      "value": "10",
      "unit": "道自动判分任务"
    },
    "source": "https://github.com/yang-cloud-0/mewcode",
    "development": "feat/eval-compress-anthropic",
    "revision": "05eaa67",
    "evidence": { "label": "题集和判分", "url": "https://github.com/yang-cloud-0/mewcode/blob/05eaa67433c860239969c1a051348c77bdd9268a/README.md#任务评测集v02" },
    "review": {
      "milestones": [
        { "sha": "85966d6", "title": "限定子 Agent 工具", "result": "注册入口仅提供只读工具，补充离线验收。" },
        { "sha": "05eaa67", "title": "保存评测失败批次", "result": "把环境或模型请求失败留作诊断，有效的真实模型跑分仍待验证。" }
      ],
      "questions": [
        { "question": "怎么确认编码任务真的完成了？", "answer": "用外部判分脚本检查文件和测试结果。题集对每题验证未改代码会失败、参考解会通过。演示回放用固定模型回复触发真实的本地工具循环。" },
        { "question": "压缩上下文时哪些消息要一起保留？", "answer": "工具请求和对应结果要成对处理。回放可观察收到工具调用、执行工具、把结果交回模型的顺序。" }
      ]
    },
    "details": [
      {
        "label": "",
        "text": "ReAct 式主循环；流式响应中把按 index 分组的 tool_calls 碎片拼回完整调用。"
      },
      {
        "label": "",
        "text": "工具出错回传结构化错误让模型自行重试；最大步数和重复调用检测防止死循环。"
      },
      {
        "label": "",
        "text": "38 项离线测试通过。演示使用当前 Python 解释器并核对退出码与输出。真实模型评测待完成。"
      }
    ]
  },
  {
    "id": "termchat",
    "title": "termchat · 多协议 LLM 终端对话助手",
    "category": "py",
    "categories": ["ai", "py"],
    "label": "编码 Agent 配套 · 协议层",
    "description": "在终端里和大模型对话。用 typing.Protocol 定义统一的 Provider 接口，把 OpenAI 与 Anthropic 两种完全不同的流式协议翻译成 3 种统一事件，界面只认这 3 种。",
    "insight": "把两家模型厂商的协议差异收在一层接口里，换模型不用改界面代码。",
    "tags": ["Python", "httpx 流式", "SSE 解析", "Textual", "pytest"],
    "metric": {
      "context": "双协议流式解析",
      "value": "3",
      "unit": "类统一事件"
    },
    "source": "https://github.com/yang-cloud-0/llm-terminal-chat",
    "revision": "da26a44",
    "details": [
      {
        "label": "",
        "text": "接入 OpenAI 兼容协议（自定义 base_url）和 Anthropic 协议，分别丢弃 reasoning_content / thinking 增量。"
      },
      {
        "label": "",
        "text": "鉴权、限流、模型不存在、网络四类错误分类提示，出错不中断会话；/use 切换模型时保留历史。"
      },
      {
        "label": "",
        "text": "19 个测试用例，不需要网络和密钥。范围说明：这是对话助手，没有实现工具调用循环。"
      }
    ]
  }
];

const filters = [
  { id: 'all', label: '全部' },
  { id: 'java', label: 'Java 后端' },
  { id: 'ai', label: 'AI Agent' },
  { id: 'py', label: 'Python' },
];

const routeExamples = [
  { id: 'db2', label: '合并同类查询', takeaway: '三次数据库派单合成一次，首次一并说明需要的返回字段。' },
  { id: 'mix4', label: '保留多来源', takeaway: '内部研报、公开资料和库存都在题目要求里，两版均派给三类助手。' },
  { id: 'mix3', label: '仍有重复', takeaway: '新版把相同任务描述再次发给知识库助手。这次实测仍有重复派单。' },
  { id: 'edge1', label: '仍有多派', takeaway: '两版都查了数据库。新版额外派了网络搜索，这题的标注仅要求数据库。' },
  { id: 'followup', label: '按批次续查', takeaway: '两版都派了三次。优化版把实际药名和公告批次号交给后续助手，拿到了夹具库存 42 盒。' },
];

const assistantTypes = {
  '数据库查询助手': 'db',
  '网络搜索助手': 'web',
  'RAGFlow助手': 'kb',
};

Vue.createApp({
  data() {
    return {
      projects, filters, active: 'all', routeExamples,
      archive: null, routeError: false, routeId: routeExamples[0].id, playback: 0,
    };
  },
  computed: {
    routeExample() {
      return routeExamples.find(example => example.id === this.routeId);
    },
    routeCase() {
      if (!this.archive) return null;
      return this.routeId === 'followup' ? this.archive.followup : this.archive.cases.find(row => row.id === this.routeId);
    },
    routeRuns() {
      if (!this.routeCase) return [];
      return ['before', 'after'].map((phase, side) => {
        const run = this.routeCase[phase];
        const seen = new Set();
        const calls = run.calls.map(([assistant, description], index) => {
          const repeat = seen.has(assistant);
          seen.add(assistant);
          const necessary = this.routeId === 'followup' && side === 1 && repeat;
          const extra = run.extra.includes(assistant);
          const flag = extra ? '多派' : necessary ? '按批次续查' : repeat ? '追加调用' : '';
          return { assistant, description, type: assistantTypes[assistant] || 'other', flag, tone: extra ? 'extra' : necessary ? 'needed' : repeat ? 'repeat' : '', index };
        });
        return { phase, label: side === 0 ? '优化前' : '优化后', calls, missing: run.missing };
      });
    },
    routeStats() {
      if (!this.archive) return [];
      const { cases } = this.archive;
      const perRun = ['before', 'after'].map(phase => ({
        repeats: cases.reduce((total, row) => total + row[phase].repeats, 0),
        coverage: cases.filter(row => !row[phase].missing.length).length,
        exact: cases.filter(row => !row[phase].missing.length && !row[phase].extra.length).length,
      }));
      return [
        { label: '同助手追加', value: perRun.map(run => run.repeats).join(' → ') + ' 次' },
      { label: '覆盖标注来源', value: this.compareRouteScore(perRun, 'coverage', cases.length) },
      { label: '精确命中', value: this.compareRouteScore(perRun, 'exact', cases.length) },
      ];
    },
  },
  mounted() {
    this.loadRoutes();
  },
  methods: {
    matches(project) {
      return this.active === 'all' || project.categories.includes(this.active);
    },
    compareRouteScore(runs, key, total) {
      const [before, after] = runs.map(run => run[key] + '/' + total);
      return before === after ? before + '（两版）' : before + ' → ' + after;
    },
    async loadRoutes() {
      this.routeError = false;
      try {
        const response = await fetch('demo/deepsearch-replay.json?v=2');
        if (!response.ok) throw new Error('Route archive unavailable');
        this.archive = await response.json();
      } catch {
        this.routeError = true;
      }
    },
    replayRoute() {
      this.playback++;
    },
    selectRoute(id) {
      this.routeId = id;
      this.replayRoute();
    },
  },
}).mount('#project-showcase');
})();
