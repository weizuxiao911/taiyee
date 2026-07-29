# 太一 / Taiyi

> **造 skill 的 skill。** 让无形的知识变成可调用的能力。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Method: Five-Phase](https://img.shields.io/badge/Method-5--Phase-blue.svg)](./methodology/)
[![Platform: Agent Skills](https://img.shields.io/badge/Platform-Agent%20Skills-green.svg)](https://agentskills.io)

女娲造人，仓颉造字，**太一造 skill**。

太一是一个元-skill 包：当你描述一个需求时，太一会通过**澄清 → 调查 → 设计 → 编写 → 产出**五个阶段，把它铸造成一份可安装、可触发、可验证、可复用的 Agent Skill。

## 它解决什么问题

- 想把一个工作流沉淀为 AI 能力，但不知道 SKILL.md 的结构该怎么写
- 写出来的 skill 缺触发条件、缺工具、缺验收标准，agent 跑不起来
- 每次都从零造 skill，重复踩同一个坑
- skill 之间没有统一的产出规范，质量参差不齐

## 太一不做什么

太一不抢别人的地盘：

| 角色 | 做的事 | 太一做吗 |
|---|---|---|
| 女娲 | 蒸馏人的思维方式 | ❌ |
| 仓颉 | 蒸馏书/视频里的方法论 | ❌ |
| SkillForge | Skill 全生命周期治理 | ❌ |
| skill-craft | 评估/审计现有 skill | ❌ |
| **太一** | **根据需求从零造一个新 skill** | ✅ |

## 安装

太一遵循 [Agent Skills](https://agentskills.io) 开放协议，跨 runtime 一键安装：

```bash
npx skills add weizuxiao911/taiyee
```

支持的 runtime：Claude Code、Codex、Cursor、OpenClaw、Hermes Agent、CodeBuddy、Workbuddy、Gemini CLI、OpenCode 等 50+ 兼容平台。

## 使用

装好后直接对 agent 说：

```
用太一造一个「写周报」的 skill
用太一帮我把"用户访谈 → 竞品分析 → 需求文档"做成 skill
taiyee：需要一个 skill 来给小红书笔记打分
用太一造 skill：当用户提供一段英文技术文档时，自动生成中文摘要 + 关键术语表 + 5 个复习问题
```

太一执行五阶段流水线：

```
Phase 1 · 澄清需求 ─→ 用 question 工具问清触发场景、核心问题、输入输出
Phase 2 · 调查方法论 ─→ 并行检索：领域知识 / 现有 skill / 约束清单
Phase 3 · 设计骨架 ─→ 输出一页 YAML 草稿，用户审阅确认
Phase 4 · 编写 SKILL.md ─→ 按模板填内容
Phase 5 · 产出 skill ─→ 脚手架 + frontmatter 校验 + 给出安装命令
```

详细方法论见 [`methodology/`](./methodology/)。

## 仓库结构

```
taiyee/
├── README.md                          # 本文件（人类文档）
├── LICENSE                            # MIT
├── SKILL.md                           # 太一本体（元 skill 定义）
├── AGENTS.md                          # AI 维护规范（项目级）
├── CHANGELOG.md                       # 变更记录
├── package.json
│
├── methodology/                       # 五阶段方法论文档
│   ├── 01-clarifying-requirements.md
│   ├── 02-investigating-methodology.md
│   ├── 03-designing-skill.md
│   ├── 04-authoring-skill-md.md
│   └── 05-producing-skill.md
│
├── extractors/                        # Phase 2 并行调查子流程
│   ├── domain-research.md
│   ├── existing-skill-survey.md
│   └── constraint-checklist.md
│
├── templates/                         # SKILL.md 与 frontmatter 模板
│   ├── skill-template.md
│   └── frontmatter-template.md
│
├── scripts/                           # Node 校验/脚手架脚本
│   ├── validate-frontmatter.js
│   ├── scaffold-skill.js
│   └── inspect-skill.js
│
├── examples/                          # 太一造出的示例 skill
│   └── writing-daily-report/
│       └── SKILL.md
│
└── tests/                             # 测试用例
```

## 验证太一本身

```bash
npm run validate   # 校验 examples/ 下的所有 SKILL.md frontmatter
npm run inspect    # 列出 examples/ 下的 skill 结构与校验结果
```

或者直接调用：

```bash
node scripts/validate-frontmatter.js examples/writing-daily-report/SKILL.md
node scripts/inspect-skill.js examples/
node scripts/scaffold-skill.js writing-weekly-report --path ~/.agents/skills/
```

## 与三祖的对仗

| 神祇 | 蒸馏对象 | 比喻 |
|---|---|---|
| **女娲** | 人的思维方式 | 捏泥造人 |
| **仓颉** | 书/视频的方法论 | 观迹造字 |
| **太一** | skill 本身 | 太一造 skill |
| 达尔文 | 任何 skill 的自动迭代 | 进化 |

四者咬合形成 skill 生态：女娲造人，仓颉造字，太一造 skill，达尔文让它们持续进化。

## 致谢

- [女娲.skill](https://github.com/alchaincyf/nuwa-skill) — 元-skill 范式与 frontmatter 规范
- [仓颉.skill](https://github.com/kangarooking/cangjie-skill) — 五阶段流水线 + extractors + methodology 结构
- [Agent Skills 协议](https://agentskills.io) — 跨 runtime 互操作标准

## License

MIT — 见 [LICENSE](./LICENSE)