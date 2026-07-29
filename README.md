# 太一 / Taiyee

> **太一造物。** 把任何需求铸造成可安装、可跨 agent 运行的产物。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Method: Five-Phase](https://img.shields.io/badge/Method-5--Phase-blue.svg)](./methodology/)
[![Platform: Agent Skills](https://img.shields.io/badge/Platform-Agent%20Skills-green.svg)](https://agentskills.io)
[![Package: OpenCode Plugin](https://img.shields.io/badge/Package-OpenCode%20Plugin-blue.svg)](./.opencode/)

女娲造人，仓颉造字，**太一造物**。

太一是一个造物器：当你给出需求，太一执行**澄清 → 调查 → 设计 → 编写 → 产出**五个阶段，把它铸造成一个**完整可安装、可跨 agent 运行**的产物。产物形态由需求决定——Skill、OpenCode plugin、MCP server、CLI 工具或任何有方法论可循的工件。默认产物按 [opencode-plugin-template](https://github.com/weizuxiao911/opencode-plugin-template) 封装。

## 它能造什么

太一什么都能造——只要你给出需求，太一按方法论产出对应的可安装产物：

- **Skill** —— `SKILL.md` 形式，遵循 [Agent Skills](https://agentskills.io) 协议，跨 50+ runtime
- **OpenCode plugin** —— 按 `opencode-plugin-template` 完整封装，含 `package.json`、`.opencode/plugins/extension.js`、`agents/skills/tools`、文档与测试
- **MCP server** —— Model Context Protocol 服务，提供外部能力
- **CLI tool** —— 命令行工具，独立的 `bin` 入口
- **其他可结构化的产物** —— 所有有方法论可循的工件都适用

**默认产物形态**：OpenCode plugin（满足双安装入口：OpenCode 开箱即用 + `npx skills add` 跨 agent 安装）。

## 主 agent

通过 `agents/taiyee.md` 注册为 primary agent，作为太一造物器的统一入口。

## 安装

太一本体的产物形态 = OpenCode plugin，支持两种入口：

### 方式 1：Agent Skills 协议（跨 50+ runtime）

```bash
npx skills add weizuxiao911/taiyee
```

### 方式 2：OpenCode plugin 本地引用

在使用方 workspace 的 `.opencode/opencode.json`：

```json
{
  "plugin": ["../taiyee"]
}
```

> 太一的 `SKILL.md` 同时存在于项目根与 `skills/taiyee/SKILL.md`。前者是 Agent Skills 协议入口，后者是 OpenCode plugin 动态扫描入口；两份内容必须手动保持一致（修改后同步复制）。

## 使用

装好后直接对 agent 说：

```
用太一造一个「写日报」的 skill
用太一帮我把"用户访谈→竞品分析→需求文档"做成 OpenCode plugin
用太一搭一个读取 ~/.gitconfig 的 MCP server
用太一做一个把 markdown 转 html 的 CLI 工具
```

太一执行五阶段流水线：

```
Phase 1 · 澄清需求 ─→ 用 question 工具问清产物形态、触发场景、核心问题、输入输出
Phase 2 · 调查方法论 ─→ 并行检索：领域知识 / 同源参考 / 约束清单
Phase 3 · 设计产物 ─→ 一页骨架（名称、形态、触发、输入、流程、验收）
Phase 4 · 编写产物 ─→ 按 templates/<形态>/ 模板填内容
Phase 5 · 产出产物 ─→ 调用 scaffold-artifact + 产物校验 + 给出安装命令
```

详细方法论见 [`methodology/`](./methodology/)。

## 仓库结构

```
taiyee/
├── README.md                            # 本文件（人类文档）
├── LICENSE                              # MIT
├── SKILL.md                             # 太一本体（Agent Skills 入口）
├── skills/taiyee/SKILL.md          # SKILL.md 镜像（OpenCode plugin 扫描入口）
├── AGENTS.md                            # AI 维护规范
├── CHANGELOG.md                         # 变更记录
├── package.json
│
├── methodology/                         # 五阶段方法论文档
│
├── extractors/                          # Phase 2 调查子流程
│
├── templates/                           # 产物模板（按形态分类）
│   ├── opencode-plugin/                # 默认产物模板（按 opencode-plugin-template）
│   ├── skill/                          # 纯 Skill 产物模板
│   ├── mcp-server/                     # MCP server 模板
│   ├── cli-tool/                       # CLI tool 模板
│   ├── skill-template.md               # Skill 章节模板
│   └── frontmatter-template.md        # frontmatter 字段说明
│
├── src/                                 # 非功能区（安装/运行时）
│   ├── skills/taiyee/SKILL.md          # 太一 SKILL.md 镜像
│   └── tools/                          # Tool wrappers（同时是 npm bin 入口）
│       ├── validate-frontmatter.js
│       ├── scaffold-artifact.js        # --type 选产物形态
│       └── inspect-skill.js
│
├── examples/                            # 真实产物样例
│   ├── writing-daily-report/SKILL.md   # 纯 Skill 形态样例
│   └── sample-opencode-plugin/         # OpenCode plugin 形态样例
│
├── tests/                               # 按真实产物测试
│
└── .opencode/plugins/extension.js      # OpenCode plugin 入口
```

## 验证太一本身

```bash
npm run validate              # 校验 examples/ + skills/ 下所有 SKILL.md frontmatter
npm run inspect               # 列出 examples/ 下所有 skill 结构
npm run scaffold -- --type opencode-plugin demo-name --path /tmp   # 试生成完整 plugin 骨架
npm run scaffold -- --type skill demo-name --path /tmp             # 试生成纯 skill 骨架
npm test                      # 跑单元测试
```

## 造一个新产物

```bash
# Phase 1-4：用 question 工具对话 / 直接看 templates/<形态>/
# Phase 5：在新产物目录跑：
npx scripts/scaffold-artifact.js <verb-target> --type <opencode-plugin|skill|mcp-server|cli-tool> --path <target-dir>
```

模板覆盖：

- `templates/opencode-plugin/` — 完整 OpenCode plugin（默认）
- `templates/skill/` — 纯 Skill 产物
- `templates/mcp-server/` — MCP server（stdio transport）
- `templates/cli-tool/` — 命令行工具

## 致谢

- [女娲.skill](https://github.com/alchaincyf/nuwa-skill) — 元-skill 范式与 frontmatter 规范
- [仓颉.skill](https://github.com/kangarooking/cangjie-skill) — 五阶段流水线 + extractors + methodology 结构
- [Agent Skills 协议](https://agentskills.io) — 跨 runtime 互操作标准
- [opencode-plugin-template](https://github.com/weizuxiao911/opencode-plugin-template) — 产物默认封装格式

## License

MIT — 见 [LICENSE](./LICENSE)
