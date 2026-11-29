(function(){
'use strict';

const projects = [
  {
    "id": "nl2sql",
    "title": "电商经营数据问数 Agent（NL2SQL）",
    "category": "ai",
    "categories": ["ai", "py"],
    "label": "核心项目 · AI Agent",
    "description": "用自然语言问电商经营数据（如“华南大区 10 月的 GMV 是多少”），Agent 先召回元数据再生成 SQL、执行，并通过 SSE 推送每一步进度。",
    "insight": "AI 负责生成 SQL，我负责判断对错：自建 40 道评测题按结果集严格判分，9 道错题逐题归类（4 题漏指标条件、1 题去重口径错、4 题结果形式不同），据此决定下一步改哪里；纠错回边没被触发，就如实写明。",
    "tags": ["Python", "LangGraph", "FastAPI", "SSE", "MySQL", "Qdrant", "Elasticsearch", "sqlglot", "MCP"],
    "metric": {
      "context": "40 题评测 · v2",
      "value": "77.5%",
      "unit": "结果正确率"
    },
    "source": "https://github.com/yang-cloud-0/nl2sql-shop-agent",
    "commits": 22,
    "revision": "fd0704e",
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
      }
    ]
  },
  {
    "id": "mewcode",
    "title": "MewCode · 手写类 Claude Code 终端编码 Agent",
    "category": "ai",
    "categories": ["ai", "py"],
    "label": "核心项目 · 编码 Agent",
    "description": "不用 Agent 框架，手写实现最小可用的终端编码 Agent：给一句任务，它自己读文件、写文件、搜代码、跑命令，一步步完成。学习型项目 v0.1。",
    "insight": "天天用 Claude Code，就想弄清它内部怎么转：亲手实现“模型请求工具 → 执行 → 结果回到上下文”的循环，再给它加上步数上限、死循环检测和工作区边界。上下文压缩和评测集还没做，README 里如实列出。",
    "tags": ["Python 标准库", "Function Calling", "ReAct", "pytest"],
    "metric": {
      "context": "离线测试",
      "value": "19",
      "unit": "个 pytest 用例"
    },
    "source": "https://github.com/yang-cloud-0/mewcode",
    "commits": 9,
    "revision": "33e00e5",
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
        "text": "文件工具限制在工作区内，危险命令黑名单，非只读命令需人工确认；仓库含 19 个 pytest 用例。"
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
    "commits": 9,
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
  },
  {
    "id": "ticket",
    "title": "企业 IT 服务工单平台（含 AI 分派）",
    "category": "java",
    "categories": ["java", "ai"],
    "label": "Java 后端",
    "description": "员工提交 IT 工单，大模型判断分类、优先级并推荐处理坐席，坐席在网页工作台实时看到新单并领取；超过 SLA 的工单自动升级。",
    "insight": "大模型只给分派建议，一致性由代码兜底：请求 ID 幂等、Redisson 锁加乐观锁、死信队列做 SLA 升级，32 个测试用例全部通过。",
    "tags": ["Java 17", "Spring Boot 3.4", "Spring Security + JWT", "MyBatis-Plus", "MySQL", "Redis / Redisson", "RabbitMQ", "Spring AI", "Vue 3", "Testcontainers"],
    "metric": {
      "context": "实测通过",
      "value": "32",
      "unit": "个用例全绿 / 14 个测试类"
    },
    "source": "https://github.com/yang-cloud-0/it-ticket-agent",
    "commits": 17,
    "revision": "e570151",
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
    return { projects: [...projects].sort((a, b) => b.commits - a.commits), filters, active: 'all' };
  },
  methods: {
    matches(project) {
      return this.active === 'all' || project.categories.includes(this.active);
    },
  },
}).mount('#project-showcase');
})();
