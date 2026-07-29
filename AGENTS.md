# AGENTS.md · 太一 / Taiyi

> 本文件是项目级 AI 协作规范。AI 在 `/Users/weizuxiao/Documents/开源项目/taiyee/` 目录工作时必须先读本文件。

## 项目定位

太一是一个**元-skill 包**（不是 OpenCode plugin，也不是 monorepo）。它的核心是 `SKILL.md` 本身 + 配套方法论/提取器/模板/校验脚本。

**重要**：本项目**没有 Agent 概念**，不写 `agents/` 目录，不引入 `mode: primary/subagent` 模式。所有功能都通过 `SKILL.md` 描述，由 Agent runtime 在用户调用时自动加载。

## 文件职责分工

| 文件 | 面向 | 职责 |
|---|---|---|
| `SKILL.md` | Agent runtime + 用户 | 太一的行为定义（触发条件、工作流、自迭代、产出标准） |
| `README.md` | 人类用户 | 项目介绍、安装、使用、生态 |
| `AGENTS.md` | AI 协作 | 本文件，定义项目治理与维护规则 |
| `methodology/*.md` | Agent runtime（按需加载） | 五阶段方法论 |
| `extractors/*.md` | Agent runtime（按需加载） | Phase 2 并行调查子流程 |
| `templates/*.md` | Agent runtime（按需加载） | SKILL.md 与 frontmatter 模板 |
| `scripts/*.js` | 用户 / Agent 用 bash 调用 | 校验 / 脚手架 / 检视工具 |
| `examples/*/SKILL.md` | 人类 + Agent runtime | 太一产出的示例 skill |

**禁止互相复制整篇内容**。README 不复制 SKILL.md，AGENTS.md 不复制 README。

## 修改规则

### 修改 SKILL.md（最敏感）

- 触发条件（`description`）变更 → MAJOR 版本
- 工作流阶段变更 → MAJOR 版本
- 新增章节/产出物 → MINOR 版本
- 修正错误或措辞 → PATCH 版本

每次修改必须：
1. 更新 `version` 字段
2. 在 `CHANGELOG.md` 添加条目
3. 验证 `examples/` 仍能通过 `npm run validate`

### 修改 methodology/

- 这是太一方法论的沉淀，新增/删除/调整任一阶段文档都必须：
  1. 同时检查 `SKILL.md` 的对应描述是否同步
  2. 检查 `extractors/` 中是否有引用此文档
  3. 更新 `CHANGELOG.md`
- 不得复制 `SKILL.md` 的工作流描述到 methodology（避免双份维护）

### 修改 extractors/

- 新增 extractor 时：
  1. 必须在 `methodology/02-investigating-methodology.md` 中说明何时调用
  2. 必须有清晰的输入（来自 Phase 1 哪个字段）和输出（给 Phase 3 用）
- 删除 extractor 时：
  1. 检查 `methodology/02-investigating-methodology.md` 是否有引用
  2. 在 `CHANGELOG.md` 标注

### 修改 templates/

- 模板字段变更时，必须更新 `templates/frontmatter-template.md` 中"字段详细说明"对应条目
- 必填字段变更时，必须更新 `scripts/validate-frontmatter.js` 的 `REQUIRED_FIELDS` 常量
- 章节顺序变更时，必须更新 `templates/skill-template.md` 与 `methodology/04-authoring-skill-md.md`

### 修改 scripts/

- 任何脚本逻辑变更必须：
  1. 测试已有 `examples/` 通过
  2. 更新 `package.json` 中 `scripts` 字段（如新增/重命名命令）
  3. 在 `CHANGELOG.md` 标注
- 必须保持 ESM（`"type": "module"`），使用 Node 18+ 内置 API

### 修改 examples/

- 新增示例时，必须能通过 `npm run validate`
- 删除示例时，先在 `CHANGELOG.md` 标注动机（已迁移/被废弃/合并到其他示例）

## 自迭代纪律

太一本身是个 skill，必须具备自迭代能力。任何修改都要经过：

```
实践执行（用户用太一造 skill）
└── 发现问题（触发不准、工具失败、输出不符）
    └── 分析根因（哪个 phase 出问题）
        └── 更新对应文件
            ├── SKILL.md（行为）
            ├── methodology/*.md（方法）
            ├── extractors/*.md（子流程）
            ├── templates/*.md（产出规范）
            └── scripts/*.js（工具）
```

**强制规则**：
- 不更新方法论而只在示例里改 → 视为临时绕过，必须补方法论更新
- 发现一类问题多次出现 → 必须新增 extractor 或更新 methodology
- examples/ 里必须有正例和反例（反例写明"为什么这是反例"）

## 失败兜底三级

- **第一级 · 重试**：同方法再来一次（最多 3 次）
- **第二级 · 换方案**：换 phase 顺序、换 extractor、换模板
- **第三级 · 问人**：抛回用户，绝不允许 AI 瞎猜

scripts/ 内部必须实现此三级（特别是 validate-frontmatter 不要静默吞错）。

## 与三祖的边界

太一与以下项目存在明确边界，AI 在处理需求时必须先判定：

| 项目 | 太一能做吗 |
|---|---|
| 蒸馏某个人的思维方式（女娲的事） | ❌ 引导用户用女娲 |
| 蒸馏一本书的方法论（仓颉的事） | ❌ 引导用户用仓颉 |
| 评估/审计现有 skill（skill-craft 的事） | ❌ 引导用户用对应工具 |
| 用户说"用太一造一个 X 的 skill" | ✅ 太一执行五阶段 |

**判定方式**：用户是否明确说了"用太一 / taiyee / 造 skill"？没有 → 不主动触发太一。

## 不可做的事情

- ❌ 把 SKILL.md 改成 plugin 形式（加 `agents/`、`tools/`、OpenCode 入口）
- ❌ 在 SKILL.md 里写绝对路径
- ❌ 在 SKILL.md 里提到具体 Agent runtime 的私有协议
- ❌ 把 methodology/ 文档复制到 SKILL.md（双份维护会过期）
- ❌ 把 scripts/ 改成 `.ts`（兼容性原因，统一用 `.js`，参考 office-plugins 实战）
- ❌ 在 scripts/ 顶层副作用执行（不写 CLI banner、不写示例输出）

## Git 与发布

- 项目根 `git init` 后由用户维护
- 修改完成必须跑 `npm run validate` 通过
- 发版流程（在用户授权后）：
  1. 更新 `package.json` 的 `version`
  2. 更新 `SKILL.md` frontmatter 的 `version`
  3. 在 `CHANGELOG.md` 加条目
  4. `git tag v<version>`
  5. 推送 tag（用户授权后）

## 测试

`tests/` 目录用于：
- Phase 触发场景的测试用例（用自然语言描述）
- frontmatter 校验脚本的边界用例
- 太一方法论的回归测试（重复跑同一个需求，看是否产出稳定）

当前 tests/ 暂未填充。后续可加：
- `test-prompts.json`: Phase 1 触发条件的测试输入
- `test-cases.json`: 每个 methodology 阶段的回归用例

## 维护节奏

- **每周**：检查 issue / PR，更新 CHANGELOG
- **每月**：回顾 examples/ 是否仍能通过 validate
- **每季度**：与女娲/仓颉生态对齐，看是否有重复造轮子
- **每次大改**：更新 SKILL.md 的 version（MAJOR 或 MINOR）

## 反馈入口

- GitHub Issues: <待仓库公开后填写>
- 改进建议：直接 PR methodology/ 或 templates/

## 本文件优先级

- 本文件优先于 AI 默认行为
- 与 `SKILL.md` 冲突时（极少见），以 `SKILL.md` 为准（它是产品定义）
- 与 `README.md` 冲突时（应该是不会），以 `README.md` 为准（它是给人看的）