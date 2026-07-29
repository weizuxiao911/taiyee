---
name: taiyee
version: 0.1.0
description: Use when the user wants to create an Agent capability from a requirement — Skill, OpenCode plugin, MCP server, CLI tool, or other artifact. Given a problem or need, design and produce an installable, well-structured, packaged output (default: OpenCode plugin per opencode-plugin-template). Triggers on "用太一造...", "造一个 XXX 的 skill/plugin/mcp/cli", "taiyee", "用太一".
---

# 太一 / Taiyee — 太一造物器

> *「太一生两仪，两仪生四象，四象生八卦。」*
> *——《老子·第四十二章》*

**女娲造人，仓颉造字，太一造物。**

太一是一个造物器：把任何需求铸造成一个**完整可安装、可跨 agent 运行**的产物。产物形态由需求决定——可以是 Skill、OpenCode plugin、MCP server、CLI 工具或任何有方法论可循的工件。

## 它能造什么

太一什么都能造——只要你给出需求，太一按方法论产出对应的可安装产物：

- **Skill** —— `SKILL.md` 形式，遵循 Agent Skills 协议，跨 50+ runtime
- **OpenCode plugin** —— 按 `opencode-plugin-template` 格式封装，含 `package.json`、`.opencode/plugins/extension.js`、`agents/skills/tools`、文档与测试
- **MCP server** —— Model Context Protocol 服务，提供外部能力
- **CLI tool** —— 命令行工具，独立的 bin 入口
- **其他可结构化的产物** —— 所有有方法论可循的工件都适用

**默认产物**：OpenCode plugin（满足双安装入口：OpenCode 开箱即用 + `npx skills add` 跨 agent 安装）。

## 何时使用

触发太一的场景：

- 用户说"用太一"、"taiyee"、"太一造..."、"造一个 X 的 skill/plugin/mcp/cli"
- 用户描述了一个"应该有个产物"的场景，但没现成的能解决
- 用户想把一段工作流、一个领域方法论、一组操作规范封装成可调用的产物
- 用户对现有产物不满意，想重新设计

修改现有产物的局部：可直接编辑对应文件对应章节，不必走太一五阶段。

## 产物形态

太一产出物按"形态"分类，每种形态都有专门的 `templates/<形态>/` 提供骨架：

| 形态 | 模板路径 | 安装方式 | 适合场景 |
| --- | --- | --- | --- |
| `opencode-plugin` | `templates/opencode-plugin/` | 双安装（OpenCode + `npx skills add`） | Agent/Skill/Tool/MCP 注册（默认） |
| `skill` | `templates/skill/` | Agent Skills 协议 + OpenCode plugin | 纯 Skill 产物 |
| `mcp-server` | `templates/mcp-server/` | stdio / sse transport | 外部服务连接 |
| `cli-tool` | `templates/cli-tool/` | npm bin / 系统 PATH | 脚本 / 自动化 |

默认产物形态 = `opencode-plugin`。Phase 1 用 `question` 工具确认用户想要的形态。

## 五阶段工作流

不论造什么产物，太一执行：

```
Phase 1  澄清需求 ── 用 question 工具问清产物形态、触发场景、核心问题、输入输出
   ↓
Phase 2  调查方法论 ── 并行检索：领域知识 + 同源参考 + 约束清单
   ↓
Phase 3  设计产物 ── 一页骨架（名称、形态、触发、输入、流程、验收）
   ↓
Phase 4  编写产物 ── 按 templates/<形态>/ 模板填内容，用户审阅确认
   ↓
Phase 5  产出产物 ── 调用 scripts/scaffold-artifact.js + 产物校验 + 给出安装命令
```

详细方法论见 [methodology/](./methodology/)。

### Phase 1 · 澄清需求

**目的**：把用户模糊描述变成清晰设计输入。

**执行方式**：

1. 用 `question` 工具一次问 2-5 个关键问题
2. 优先澄清：
   - 这个产物要解决什么具体问题
   - **产物形态**：opencode-plugin / skill / mcp-server / cli-tool / 其他
   - 谁来调用、什么场景下触发
   - 现有产物是否已能解决（避免重复造轮子）
   - 输入是什么、输出是什么
3. 澄清完成后再决定是否进入 Phase 2

**详细方法论**：[methodology/01-clarifying-requirements.md](./methodology/01-clarifying-requirements.md)

### Phase 2 · 调查方法论

**目的**：找到造这个产物需要的领域知识、参照案例、约束边界。

**并行执行**（[extractors/](./extractors/) 子流程）：

- **领域研究**：涉及的领域有什么公开方法论、权威信源、常见误区
- **现有产物检索**：同类产物已经存在哪些、可借鉴什么、要避开什么雷
- **约束清单**：运行环境、依赖、权限、安全、性能、跨平台兼容

**详细方法论**：[methodology/02-investigating-methodology.md](./methodology/02-investigating-methodology.md)

### Phase 3 · 设计产物结构

**目的**：在动笔之前先设计骨架。

**输出**（与用户确认）：

```
产物名称: <verb-target 风格>
产物形态: opencode-plugin | skill | mcp-server | cli-tool | ...
触发条件: Use when ...（具体症状 + 场景）
不适用: ...
输入: 必需 + 可选 + 默认值 + 前置
流程: 步骤 1 / 2 / 3 / ...
所需能力: 工具 / MCP / 其他产物
输出: 格式 + 质量标准
验收: [ ] ...
```

确认后进入 Phase 4。

### Phase 4 · 编写产物

**目的**：按 Phase 3 骨架填实际内容。

**步骤**：

1. 选 `templates/<形态>/` 模板
2. 复制到产物输出位置，按 Phase 3 设计填内容
3. 同时生成安装脚本、文档与测试
4. 用户审阅、调整、最终确认

### Phase 5 · 产出产物

**目的**：产物落地并可安装。

**步骤**：

1. 调用 `node scripts/scaffold-artifact.js <name> --type <形态> --path <target-dir>` 生成最终目录
2. 调用 `node scripts/validate-frontmatter.js <产物目录>` 跑校验
3. 给出安装命令：
   - Skill / OpenCode plugin：`npx skills add <owner>/<产物仓库>`（如已推到 GitHub）
   - OpenCode plugin：在调用方 `.opencode/opencode.json` 的 `plugin` 字段加本地路径
4. 提示用户试运行 + 调优

详细方法论：[methodology/05-producing-skill.md](./methodology/05-producing-skill.md)

## 主 agent

通过 `agents/taiyee.md` 注册为 primary agent，作为太一造物器的统一入口。

## 安装

太一本体的产物形态 = OpenCode plugin，支持两种安装入口：

### 1. Agent Skills 协议（跨 50+ runtime）

```bash
npx skills add weizuxiao911/taiyee
```

### 2. OpenCode plugin 本地引用

在使用方 workspace 的 `.opencode/opencode.json`：

```json
{
  "plugin": ["../taiyee"]
}
```

> 太一的 `SKILL.md` 同时存在于项目根与 `skills/taiyee/SKILL.md`。前者是 Agent Skills 协议入口，后者是 OpenCode plugin 动态扫描入口；两份内容必须一致（修改时同步）。

## 使用

装好后直接对 agent 说：

```
用太一造一个「写周报」的 skill
用太一帮我把"用户访谈→竞品分析→需求文档"做成 OpenCode plugin
用太一搭一个读取 ~/.gitconfig 的 MCP server
用太一做一个把 markdown 转 html 的 CLI 工具
```

太一执行五阶段流水线：澄清 → 调查 → 设计 → 编写 → 产出。

## 仓库结构

```
taiyee/
├── SKILL.md                          # 太一本体（Agent Skills 入口）
├── README.md                         # 人类文档
├── AGENTS.md                         # AI 维护规范
├── LICENSE                           # MIT
├── CHANGELOG.md
├── package.json
│
├── methodology/                      # 五阶段方法论
│   ├── 01-clarifying-requirements.md
│   ├── 02-investigating-methodology.md
│   ├── 03-designing-skill.md
│   ├── 04-authoring-skill-md.md
│   └── 05-producing-skill.md
│
├── extractors/                       # Phase 2 调查子流程
│   ├── domain-research.md
│   ├── existing-skill-survey.md
│   └── constraint-checklist.md
│
├── templates/                        # 产物模板（按形态分类）
│   ├── opencode-plugin/             # 默认产物模板（按 opencode-plugin-template）
│   ├── skill/                       # 纯 Skill 产物模板
│   ├── mcp-server/                  # MCP server 模板
│   ├── cli-tool/                    # CLI tool 模板
│   ├── skill-template.md            # Skill frontmatter + 章节模板
│   └── frontmatter-template.md      # frontmatter 字段说明
│
├── src/                             # 非功能区（安装/运行时/测试）
│   ├── skills/
│   │   └── taiyee/SKILL.md         # SKILL.md 镜像（OpenCode plugin 扫描）
│   └── tools/                      # Tool wrappers + npm bin
│       ├── validate-frontmatter.js
│       ├── scaffold-artifact.js    # 按 --type 生成产物骨架
│       └── inspect-skill.js
│
├── examples/                        # 真实产物样例（按产物形态）
│   └── writing-daily-report/        # Skill 形态样例
│
├── tests/                           # 按真实产物测试
│
└── .opencode/plugins/extension.js   # OpenCode plugin 入口
```

## 验证太一本身

```bash
npm run validate                # 校验 examples/ + skills/ 下所有 SKILL.md frontmatter
npm run inspect                 # 列出 examples/ 下所有 skill 结构
npm run scaffold -- --type opencode-plugin demo-name --path /tmp  # 试生成完整 plugin 骨架
```

## 致谢

- [女娲.skill](https://github.com/alchaincyf/nuwa-skill) — 元-skill 范式与 frontmatter 规范
- [仓颉.skill](https://github.com/kangarooking/cangjie-skill) — 五阶段流水线 + extractors + methodology 结构
- [Agent Skills 协议](https://agentskills.io) — 跨 runtime 互操作标准
- [opencode-plugin-template](https://github.com/weizuxiao911/opencode-plugin-template) — 产物默认封装格式

---

**女娲** 蒸馏了人怎么想。  
**仓颉** 蒸馏了书里的方法论。  
**太一** 把任何需求铸造成可安装、可跨 agent 运行的产物。

*太一生两仪，两仪生四象，四象生八卦 —— 一切产物，从一个清晰的需求开始。*

## License

MIT License
