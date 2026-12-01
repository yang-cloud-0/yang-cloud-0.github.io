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
      { "number": 6, "label": "按证据来源派单", "url": "https://github.com/didilili/deepsearch-agents/pull/6" },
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
        { "question": "覆盖 26/26，为什么精确命中是 25/26？", "answer": "覆盖只要求所有标注来源都被调用。精确命中要求来源集合完全相等。新版在 edge1 既调用了标注内的数据库，又多派了网络搜索。" },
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
        "text": "向上游提交证据核查技能、PDF 来源链接和 RAGFlow 会话清理。在 RAGFlow 1.0 上用真实知识库和 qwen-max 验证，正常问答与流中断后复查均无临时会话残留。"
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
    "insight": "评测按结果集判分。9 道错题有 4 道缺指标条件、1 道去重口径有误，另外 4 道结果形式不同。漏条件这一类有对应的校验改造和回放记录。",
    "tags": ["Python", "LangGraph", "FastAPI", "SSE", "MySQL", "Qdrant", "Elasticsearch", "sqlglot", "MCP"],
    "metric": {
      "context": "40 题评测 · v2",
      "value": "77.5%",
      "unit": "结果正确率"
    },
    "source": "https://github.com/yang-cloud-0/nl2sql-shop-agent",
    "development": "feat/metric-condition-check",
    "revision": "80eef38",
    "evidence": { "label": "逐题评测记录", "url": "https://github.com/yang-cloud-0/nl2sql-shop-agent/tree/c61810c7c3d093f6ca6658fbd01cf62356274fe6/eval/records" },
    "review": {
      "milestones": [
        { "sha": "1b309dc", "title": "从错题加回归检查", "result": "在已生成 SQL 上回放，拦下 4 道漏条件题，31 道正确题零误报。" },
        { "sha": "c61810c", "title": "归档 40 题实测", "result": "保存 qwen-plus 生成的 SQL、标准答案、判分与环境条件。" },
        { "sha": "80eef38", "title": "记录远端联调", "result": "归档如何连接实验室依赖以及如何复核服务与前端链路。" }
      ],
      "questions": [
        { "question": "SQL 可执行，为何结果仍然错？", "answer": "语法正确和业务口径正确是两项验收。漏掉支付状态这类过滤条件时，SQL 仍能执行，但可能把范围外的数据算进去。浏览器可并排运行模型和标准 SQL，比较结果集。" },
        { "question": "77.5% 能归因于自动纠错吗？", "answer": "两轮真实模型跑分的纠错次数均为零，当前数据无法做这个因果归因。指标条件检查另用已生成的 SQL 做离线回放。" }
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
        "text": "自建 40 题评测集，qwen-plus 实测 SQL 可执行率 100%、结果正确率 75.0% / 77.5%（两版），本轮纠错未被触发。"
      },
      {
        "label": "二次开发：",
        "text": "校验指标条件时区分过滤、单独展示和否定条件。v2 的 40 条 SQL 离线回放拦下全部 4 道漏口径题，31 道正确题零误报。40 项测试通过，1 项外部依赖集成测试跳过。真实模型对照评测待完成。"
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

Vue.createApp({
  data() {
    return { projects, filters, active: 'all' };
  },
  methods: {
    matches(project) {
      return this.active === 'all' || project.categories.includes(this.active);
    },
  },
}).mount('#project-showcase');
})();
