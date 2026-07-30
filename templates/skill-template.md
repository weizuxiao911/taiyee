# SKILL.md 模板

> 太一造物时，按本模板逐节填入即可。所有标记 `<...>` 的字段都必须填写。

```markdown
---
name: <skill-name>
version: <0.1.0>
description: Use when <具体触发条件、症状或任务场景>。Examples: "<例子 1>", "<例子 2>"
license: MIT
---

# <Skill 标题（人类可读）>

> <一句话引言，说明做什么>

## When to Use

<这个 skill 解决什么问题、什么时候触发。给 2-3 个具体的使用例。>

适用：

- <场景 1>
- <场景 2>
- <场景 3>

**不适用**：

- <不适用 1>
- <不适用 2>

## Input

<所需输入，含必需与可选，默认值，前置条件>

### 必需

- `<param_name>`: <说明>。例: `<示例值>`

### 可选

- `<param_name>`: <说明>。默认: `<默认值>`

### 前置条件

- <条件 1，如"需要 Git 环境">
- <条件 2，如"需要 MCP server: xxx 已配置">

## Workflow

### Step 1: <步骤名>

<具体操作，含输入/输出/判定>

**输入**: <从哪来>
**输出**: <产出或状态>
**判定**: <如何判断这一步成功>

### Step 2: <步骤名>

...

### Step 3: <步骤名>

...

## Tools and MCP

- `<tool-name>`: <用途>。输入: <x>。输出: <y>。
- `<mcp-server>`: <用途>。需要配置: <配置键>。

## Output

<产出格式、质量标准>

### 格式

<markdown / json / file path / ...>

### 结构

- <字段 1>: <说明>
- <字段 2>: <说明>

### 质量标准

- <标准 1>
- <标准 2>

## Error Handling

### 可恢复错误

- <错误 1>: <如何处理>
- <错误 2>: <如何处理>

### 不可恢复错误

- <错误 1>: <如何抛回用户>
- <错误 2>: <升级路径>

## Standards

<验收标准，用户可独立判断 skill 是否成功完成>

- [ ] <标准 1>
- [ ] <标准 2>
- [ ] <标准 3>

## Constraints

### 安全

- <安全约束 1>
- <安全约束 2>

### 性能

- <耗时上限>
- <并发上限>

### 兼容性

- <支持的 runtime>
- <支持的 OS>

### 可移植性

- 不写死绝对路径
- 路径通过参数或 context 字段解析
```

## 填写说明

### frontmatter 字段

| 字段 | 必填 | 说明 |
|---|---|---|
| `name` | ✅ | kebab-case，`<verb>-<target>`，与目录名一致 |
| `version` | ✅ | 语义化版本，初版 `0.1.0` |
| `description` | ✅ | 以 `Use when` 开头，含 2-3 个具体例子 |
| `license` | ⬜ | 推荐 `MIT` |

### 正文章节（按顺序）

1. **When to Use** — 触发条件 + 不适用边界（必填）
2. **Input** — 必需/可选/前置（必填）
3. **Workflow** — 步骤化、可验证（必填）
4. **Tools and MCP** — 所需能力（必填）
5. **Output** — 格式 + 标准（必填）
6. **Error Handling** — 可恢复 vs 不可恢复（必填）
7. **Standards** — 验收标准（必填）
8. **Constraints** — 安全/性能/兼容/可移植（必填）

### 章节顺序不可调换

Agent runtime 通常按章节顺序加载，调换顺序会破坏约定。

### 行数限制

| 部分 | 上限 |
|---|---|
| frontmatter | ≤ 20 行 |
| 整个 SKILL.md | ≤ 500 行 |
| 单个章节 | ≤ 100 行 |

超出限制的内容必须拆到 `references/`。

## 反例

❌ 章节顺序调换（如 "Output" 放 "Workflow" 前面）
❌ 缺必填章节（如没写 "Standards"）
❌ frontmatter `name` 与目录名不一致
❌ 章节里写绝对路径
❌ 提到具体 Agent（如"只能 XXX Agent 调用"）

## 二进制产物 skill · 四件套契约骨架（可选）

若你造的 skill 产出物是 **用户看不懂源文** 的二进制格式（`.pptx / .pdf / .xlsx / .mp4 / .zip / .apk` 等），
`Workflow` + `Tools and MCP` + `Output` 章节应遵循以下 4 类 tool 契约（详细方法论见
[methodology/03-designing-skill.md 二进制产物 skill 的四件套契约](../methodology/03-designing-skill.md)）：

```markdown
## Workflow

### Step N · Build（生成产物本体）
调用 `<build_tool>({ config, output })` 从结构化配置生成 `.pptx / .pdf / ...`

### Step N+1 · Preview（agent 与用户都能直接看的中间态）
调用 `<preview_tool>({ config, output })` 生成 HTML / SVG / PNG / JSON dump
**用途**：agent 在 build 前后自查字体大小/排布/颜色是否合理，不依赖用户回来说"太丑了"

### Step N+2 · Review（结构化诊断）
调用 `<review_tool>({ file })` 得到 `{ findings: [{severity, page, type, message, suggestion}], summary: { healthScore } }`
**判定**：health ≥ 90 交付；70-89 问用户；< 70 必须按 suggestion 改重跑

### Step N+3 · Memory（记忆与自我进化）
- 进入 skill 时先读 `references/lessons-learned.md`（skill 级通则）
- 若存在 `<project>/.taiyee-<name>/memory.md`（项目级偏好）也一并读
- 生成结束后按 `references/self-critique.md` 判断是否追写新 lesson

## Tools and MCP

| 工具 | 契约类型 | 用途 |
|---|---|---|
| `<build_tool>` | build | 生成产物本体 |
| `<preview_tool>` | preview | 中间态可视化 |
| `<review_tool>` | review | 结构化诊断，返回 findings + healthScore |
| —— | memory | 三份文件：references/self-critique.md（行为脚本）+ references/lessons-learned.md（通则）+ <project>/.taiyee-<name>/memory.md（项目级） |
```

**必备文件**（Phase 5 产出时创建）：
- `references/self-critique.md` — agent 生成后必读的自查流程
- `references/lessons-learned.md` — skill 级跨项目通则（初始预填几条已知教训）

**反模式**（详见 methodology/04 附录）：
- ❌ 只有 build，没有 preview/review：agent 瞎猜有没有问题
- ❌ 只有 npm test：CI 底线，agent 看不到 findings
- ❌ memory 空文件却没有 self-critique.md 引导：agent 不知何时读/写

## 完整示例

参考 [`examples/writing-daily-report/SKILL.md`](../examples/writing-daily-report/SKILL.md)。