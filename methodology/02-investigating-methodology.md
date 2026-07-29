# Phase 2 · 调查方法论

> 不要凭经验造 skill。先调查，再设计。

## 目的

Phase 1 给出了"要造什么"，Phase 2 要回答"这个 skill 怎么造才好"。

调查的三件事：

1. **领域知识**：这个 skill 涉及的领域有什么公开方法论、权威信源、常见误区
2. **现有参照**：同类 skill 已经存在哪些，可借鉴什么，要避开什么雷
3. **约束清单**：运行环境、依赖、权限、安全、性能、跨平台兼容

## 三件事并行

**这三个调查互相独立，可以并行执行**。每个用一个 extractor，详见 [`extractors/`](../extractors/)。

```
Phase 2 入口（已通过 Phase 1 拿到 trigger_examples / problem / constraints）
   │
   ├─ Extractor A: domain-research.md
   │   输入: problem
   │   输出: 领域方法论文档（链接 + 摘要 + 是否适用本场景）
   │
   ├─ Extractor B: existing-skill-survey.md
   │   输入: trigger_examples
   │   输出: 同类 skill 清单 + 可借鉴点 + 要避开的雷
   │
   └─ Extractor C: constraint-checklist.md
       输入: constraints
       输出: 必须满足的约束清单（runtime/permission/security/perf/portability）
```

三个 extractor 各自独立输出，最后 Phase 3 汇总。

## 调查深度判断

不是所有 skill 都需要深度调查。按场景分级：

| skill 类型 | 调查深度 |
|---|---|
| 个人小工具（如"格式化 JSON"） | 轻度：只看现有 skill 是否已实现 |
| 领域方法论 skill（如"做用户访谈"） | 中度：领域知识 + 现有 skill 都要查 |
| 安全/权限相关 skill（如"删 GitHub Issue"） | 重度：必须查安全公告、权限边界、最佳实践 |
| 影响生产的 skill（如"自动部署"） | 重度 + 多次复审 |

## Extractor A · 领域研究

详见 [`extractors/domain-research.md`](../extractors/domain-research.md)。

关键产出：

- 3-5 篇权威方法论或文档链接
- 1-3 个常见误区（避免新 skill 踩同样的坑）
- 是否有公开术语词典（决定是否需要在 skill 里写术语表）

## Extractor B · 现有 skill 检索

详见 [`extractors/existing-skill-survey.md`](../extractors/existing-skill-survey.md)。

**强制**：必须先查本地 `~/.agents/skills/` 目录，再查 GitHub（关键词：`topic:agent-skill`、`topic:anthropic-skills`、`topic:skills.sh`）。

关键产出：

- 已存在的同类 skill 清单（即使不用也要知道）
- 可借鉴的 workflow 步骤
- 已知雷区（issue/PR 中的失败案例）
- 与太一的边界（如不要重复造女娲/仓颉做过的）

## Extractor C · 约束清单

详见 [`extractors/constraint-checklist.md`](../extractors/constraint-checklist.md)。

关键产出：

```yaml
runtime_compatibility:
  - Claude Code ✓
  - Codex ✓
  - OpenClaw ✓
  - OpenCode ✓
permissions:
  - file: read
  - file: write (受限路径)
  - network: optional
security:
  - 不写死密钥
  - 输入需 schema 校验
performance:
  - 30s 内完成
portability:
  - 路径通过参数传入
  - 不假设具体 OS
```

## 失败兜底

- **网络不可用**：跳过联网调查，但必须本地查 `~/.agents/skills/`
- **检索无结果**：在产出里写明"无现成 skill 可参考" + 主动降低 skill 复杂度
- **约束冲突**：把冲突列出来抛回用户决策，不要自作主张

## 与 Phase 3 的衔接

Phase 2 输出三份独立文档。Phase 3 设计 skill 时：

- 用 `domain-research.md` 的方法论填充 `Workflow` 步骤
- 用 `existing-skill-survey.md` 决定 skill 的差异化点（为什么用户要选这个而不是已有的）
- 用 `constraint-checklist.md` 填充 `Constraints` 章节

## 自迭代触发

如果发现以下情况之一，立即更新本方法论：

- 调查总是漏掉关键约束（如运行时兼容性）
- 现有 skill 检索总是查不到（关键词不对）
- 同一领域反复需要相同的领域知识 → 应该沉淀为 references/ 文档