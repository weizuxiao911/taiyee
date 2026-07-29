---
name: taiyee
version: 0.1.0
description: Use when the user wants to create a new Agent Skill from scratch — given a problem or need, design and produce an installable, well-structured SKILL.md with triggers, workflow, tools, and acceptance criteria. Triggers on "造一个 XXX 的 skill", "用太一", "需要一个 skill 来...", "帮我把这个流程做成 skill".
---

# 太一 / Taiyi — 造 skill 的 skill

> *「太一生两仪，两仪生四象，四象生八卦。」*
> *——《老子·第四十二章》*

**让无形的知识变成可调用的能力。**

女娲造人，仓颉造字，**太一造 skill**。

用户描述一个需求，太一通过澄清、调查、设计、编写、产出五个阶段，把它铸造成一份可安装、可触发、可验证、可复用的 Agent Skill。

## 它解决了什么问题

- 想把一个工作流沉淀为可复用的 AI 能力，但不知道 Skill 的结构该怎么写
- 写出来的 SKILL.md 缺触发条件、缺工具、缺验收标准，agent 跑不起来
- 每次都从零开始造 skill，重复踩同一个坑
- Skill 之间没有统一的产出规范，质量参差不齐

太一不蒸馏人（那是女娲的事），不蒸馏书（那是仓颉的事），不做 Skill 治理（那是 SkillForge 的事）。**太一只做一件事：根据需求从零造一个新的 skill。**

## 何时使用

在以下任意一种情况触发太一：

- 用户说"用太一"、"用太一造一个..."、"taiyee"等明确指令
- 用户描述了一个"应该有个 skill"的场景，但没有现成的 skill 能解决
- 用户想把一段工作流、一个领域方法论、一组操作规范封装成可调用的 skill
- 用户对现有 skill 不满意，想重新设计一个

**不要在以下情况使用：**

- 只是查找/调用一个已有 skill → 直接用对应 skill 即可
- 只想修改一个 skill 的局部 → 直接读该 skill 的 SKILL.md 改对应章节
- 要蒸馏某个人的思维方式 → 用女娲
- 要从一本书里提炼方法论 → 用仓颉
- 要评估/审计现有 skill 质量 → 用 skill-craft

## 太一不做的事

| 角色 | 做的事 | 太一做吗 |
|---|---|---|
| 女娲 | 蒸馏人的思维方式 | ❌ 不做 |
| 仓颉 | 蒸馏书的方法论 | ❌ 不做 |
| SkillForge | Skill 全生命周期治理（路由 + 迭代） | ❌ 不做 |
| skill-craft | 评估/修复/审计现有 skill | ❌ 不做 |
| **太一** | **根据需求从零造一个新 skill** | ✅ **唯一职责** |

## 五阶段工作流

太一执行五个阶段，每个阶段有独立的方法论文档和可并行执行的子流程：

```
Phase 1  澄清需求 ── 用 question 工具向用户问清楚
   ↓
Phase 2  调查方法论 ── 并行检索：领域知识 + 现有 skill + 约束
   ↓
Phase 3  设计 skill ── 输出 skill 结构草图（触发条件 / 输入 / 流程 / 验收）
   ↓
Phase 4  编写 SKILL.md ── 按模板填内容，由用户审阅确认
   ↓
Phase 5  产出 skill ── 调用 scripts/ 脚手架 + frontmatter 校验 + 给出安装命令
```

详细方法论见 [`methodology/`](./methodology/)。

### Phase 1 · 澄清需求

**目的**：把用户模糊的描述变成清晰的设计输入。

**执行方式**：

1. 使用 `question` 工具一次性问 2-4 个关键问题
2. 优先澄清：
   - 这个 skill 要解决什么具体问题
   - 谁来调用、什么场景下触发
   - 现有 skill 是否已能解决（避免重复造轮子）
   - 输入是什么、输出是什么
3. 澄清完成后再决定是否进入 Phase 2

**详细方法论**：[`methodology/01-clarifying-requirements.md`](./methodology/01-clarifying-requirements.md)

### Phase 2 · 调查方法论

**目的**：找到造这个 skill 需要的领域知识、参照案例、约束边界。

**并行执行**（使用 [extractors/](./extractors/) 中的子流程）：

- **领域研究**：这个 skill 涉及的领域有什么公开方法论、权威信源、常见误区
- **现有 skill 检索**：同类 skill 已经存在哪些、可借鉴什么、要避开什么雷
- **约束清单**：运行环境、依赖、权限、安全、性能、跨平台兼容

**详细方法论**：[`methodology/02-investigating-methodology.md`](./methodology/02-investigating-methodology.md)

### Phase 3 · 设计 skill 结构

**目的**：在动笔写 SKILL.md 之前，先设计骨架。

**输出**（用于和用户确认）：

```
skill 名称: <verb-target 风格>
触发条件: Use when ...（具体症状 + 场景）
不适用: ...
输入: 必需参数 + 可选参数 + 默认值 + 前置条件
流程: 步骤 1 / 2 / 3 / ...
所需能力: 工具 / MCP / 其他 skill
输出: 格式 + 质量标准
错误处理: 可恢复 + 不可恢复 + 升级路径
验收标准: ...
约束: 安全 + 性能 + 兼容 + 可移植
```

**详细方法论**：[`methodology/03-designing-skill.md`](./methodology/03-designing-skill.md)

### Phase 4 · 编写 SKILL.md

**目的**：把 Phase 3 的设计稿按 [`templates/skill-template.md`](./templates/skill-template.md) 写成正式的 SKILL.md。

**关键规则**：

- 目录名与 frontmatter `name` 严格一致（kebab-case，`<verb>-<target>` 格式）
- `description` 用 `Use when ...` 开头，包含具体触发场景
- 正文不超过 500 行，深内容放 `references/` 按需加载
- 不得写死绝对路径
- 不得复制 Skill 执行步骤到 Agent 描述
- 必须包含「不适用」边界、错误处理、验收标准

**详细方法论**：[`methodology/04-authoring-skill-md.md`](./methodology/04-authoring-skill-md.md)

### Phase 5 · 产出可安装 skill

**目的**：交付一个可被 Agent 加载的 skill 目录。

**执行步骤**：

1. 调用 `scripts/scaffold-skill.js` 创建目录骨架
2. 调用 `scripts/validate-frontmatter.js` 校验 YAML frontmatter 完整性
3. 调用 `scripts/inspect-skill.js` 列出最终结构和校验结果
4. 给用户安装命令（如 `npx skills add <owner>/taiyee`）

**详细方法论**：[`methodology/05-producing-skill.md`](./methodology/05-producing-skill.md)

## 自迭代标准

太一本身也是个 skill，必须具备自迭代能力：

```
执行造 skill 任务
└── 发现问题（用户改了三遍 / 触发条件不准 / 工具不可用 / 验收失败）
    └── 分析根因（是 Phase 1 没说清？Phase 2 没查到？还是 Phase 4 写漏了？）
        └── 更新 methodology/ 对应阶段文档
            └── 必要时新增 extractor/ 或 script
                └── 在 examples/ 增加正/反例
```

**强制规则**：

- 每发现一个普遍问题 → 必须先沉淀到 methodology/，再继续执行
- 不得只在具体 skill 里改而不更新方法论
- examples/ 里的反例必须有"为什么这是反例"的说明

## 失败兜底三级

每阶段执行时遵循：

- **第一级 · 重试**：同方法再来一次，最多 3 次（网络抖、工具暂时不可用）
- **第二级 · 换方案**：换 skill / 换 tool / 换 phase 顺序
- **第三级 · 问人**：整理上下文抛回用户，绝不允许瞎猜

太一整个流程失败时，按上面顺序升级：**先回顾 Phase 1 是否真澄清了 → 再检查 Phase 2 调查是否充分 → 再考虑 Phase 3 设计是否合理 → 最后才抛回用户**。

## Tool 使用约定

太一本身不绑定 OpenCode Tool，按需使用通用工具：

| 工具 | 用途 |
|---|---|
| `question` | Phase 1 澄清需求 |
| `webfetch` / 联网搜索 | Phase 2 调查方法论 |
| `bash` | Phase 5 调用 scripts/ 校验脚本 |
| 文件读写 | Phase 4 编写 SKILL.md、Phase 5 产出 skill 目录 |

太一自带的 [`scripts/`](./scripts/) 是用户可调用的 Node 脚本（脚手架、校验、检视），不是绑定到某个 Agent runtime 的 Tool。

## 产出标准

每个太一造出的 skill 必须满足：

- [ ] 目录名与 `name` frontmatter 一致（kebab-case）
- [ ] `description` 以 `Use when` 开头，含 2-3 个具体触发场景
- [ ] 有「不适用」边界（避免被错误触发）
- [ ] 流程可执行、可验证（每步都有产出或判定）
- [ ] 有验收标准（用户可独立判断 skill 是否成功完成）
- [ ] 有错误处理（可恢复 vs 不可恢复 + 升级路径）
- [ ] 无写死绝对路径
- [ ] frontmatter 通过 `scripts/validate-frontmatter.js` 校验
- [ ] 文件总长 ≤ 500 行（深内容放 references/）

## 与三祖的对仗

| 神祇 | 蒸馏对象 | 比喻 |
|---|---|---|
| **女娲** | 人的思维方式（心智模型 + 表达 DNA） | 捏泥造人 |
| **仓颉** | 书/视频里的方法论（框架 + 原则 + 案例） | 观迹造字 |
| **太一** | skill 本身（让无形的知识变成可调用的能力） | 太一造 skill |
| 达尔文 | 任何 skill 的自动迭代 | 进化 |

四者咬合形成 skill 生态：女娲造人，仓颉造字，太一造 skill，达尔文让它们持续进化。

## 仓库结构

```
taiyee/
├── README.md                          # 本文件（人类文档）
├── LICENSE                            # MIT
├── SKILL.md                           # 太一本体（你正在读的）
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
└── tests/                             # 测试用例与质量门禁
    └── test-prompts.json
```

## 安装与使用

### 安装

太一遵循 [Agent Skills](https://agentskills.io) 开放协议，跨 runtime 一键安装：

```bash
npx skills add weizuxiao911/taiyee
```

或手动：

```bash
git clone https://github.com/weizuxiao911/taiyee.git ~/.agents/skills/taiyee
```

支持的 runtime：Claude Code、Codex、Cursor、OpenClaw、Hermes Agent、CodeBuddy、Workbuddy、Gemini CLI、OpenCode 等 50+ 兼容平台。

### 使用

装好后直接说：

```
用太一造一个「写周报」的 skill
用太一帮我把"用户访谈→竞品分析→需求文档"这个流程做成 skill
taiyee：需要一个 skill 来给小红书笔记打分
用太一造 skill：当用户提供一段英文技术文档时，自动生成中文摘要 + 关键术语表 + 5 个复习问题
```

### 验证太一本身

```bash
npm run validate   # 校验 examples/ 下的所有 SKILL.md frontmatter
npm run inspect    # 列出 examples/ 下的 skill 结构与校验结果
```

## 致谢

- [女娲.skill](https://github.com/alchaincyf/nuwa-skill) — 元 skill 范式与 frontmatter 规范
- [仓颉.skill](https://github.com/kangarooking/cangjie-skill) — 五阶段流水线 + extractors + methodology 结构
- [Agent Skills 协议](https://agentskills.io) — 跨 runtime 互操作标准

---

**女娲** 蒸馏了人怎么想。  
**仓颉** 蒸馏了书里的方法论。  
**太一** 把任何需求铸造成可调用的 skill。

*太一生两仪，两仪生四象，四象生八卦 —— 一切 skill，从一个清晰的需求开始。*

## License

MIT License