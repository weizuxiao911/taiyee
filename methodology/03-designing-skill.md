# Phase 3 · 设计 skill 结构

> 动笔写 SKILL.md 之前，先把骨架画出来。

## 目的

Phase 1+2 给出了"造什么"和"用什么方法造"。Phase 3 给出"骨架长什么样"，供用户审阅。

这一步是关键决策点：**用户必须在此阶段确认骨架**，否则 Phase 4 写出来的 SKILL.md 大概率要返工。

## 关键原则

1. **先粗后细**：先把骨架画清楚，细节留到 Phase 4
2. **边界先行**：明确"不适用"和"约束"比"能做"更重要
3. **可验证**：每个流程步骤都要可独立判断成功/失败
4. **单一职责**：一个 skill 只做一件事，不要塞多个能力

## 骨架模板

Phase 3 输出一个结构化草稿，**不写正文，只写要点**：

```yaml
# === Phase 3 输出：skill 骨架草稿 ===

skill_name: <verb-target 风格，kebab-case>
# 例如: writing-weekly-report, validating-api-input, debugging-flaky-tests

description: |
  Use when <具体症状 + 场景，2-3 个例子>

not_for:
  - 不适用场景 1
  - 不适用场景 2

inputs:
  required:
    - name: git_log_range
      type: string
      default: "last 7 days"
      desc: Git log 时间范围
    - name: user_notes
      type: string
      desc: 用户手动补充的要点
  optional:
    - name: template_path
      type: path
      desc: 自定义周报模板路径

outputs:
  format: markdown
  schema:
    sections: [本周完成, 进行中, 阻塞, 下周计划]
    length: "≤ 1 页"
  quality_criteria:
    - 每个 commit 都归到对应 section
    - 阻塞项必须有"等谁/等什么"
    - 下周计划不超过 3 条

workflow:
  - step: 1
    name: 获取 Git log
    tool: bash(git log --since="X")
    output: commits 列表
  - step: 2
    name: 分类 commits
    rule: "feat/fix/refactor → 本周完成；WIP → 进行中"
    output: 三段分类
  - step: 3
    name: 合并 user_notes
    rule: "人工补充覆盖自动分类的对应 section"
  - step: 4
    name: 渲染 markdown
    template: templates/weekly.md
  - step: 5
    name: 写文件
    path: ".weekly/{YYYY-WW}.md"

tools_needed:
  - bash (git log, file write)
  - file read (template)

error_handling:
  recoverable:
    - no commits → 输出空周报 + 提示"本周无 commit"
    - git 不存在 → 提示"非 git 仓库，请用 notes-only 模式"
  fatal:
    - 用户拒绝写入 → 不写盘，输出到 stdout
    - template 文件不存在 → 抛错并列出内置 fallback

acceptance_criteria:
  - 1 页内
  - 3 段齐全（完成/进行中/下周计划）
  - 每条 commit 都被分类
  - 通过 frontmatter 校验脚本

constraints:
  security: 不读取 .git/ 之外的敏感文件
  perf: 30s 内完成
  portability: 路径参数化，跨 macOS/Linux
```

## 与用户确认

骨架草稿完成后，**必须用 `question` 工具让用户审阅**：

```
question: 这个骨架你满意吗？有要调整的地方吗？
options:
  - label: 满意，继续 (推荐)
  - label: 调整 workflow
  - label: 调整 inputs/outputs
  - label: 整体重做
```

任何调整都回到骨架相应位置修改，确认后再进入 Phase 4。

## 单一职责检查

**每个 skill 必须能一句话回答"它做什么"**：

✅ 好的："把 Git commits 聚合成结构化周报"
❌ 差的："既能写周报、又能做代码 review、还能生成 changelog"

如果一句话说不清，拆成多个 skill。

## 命名规范

skill 目录名（= frontmatter `name`）必须是 kebab-case 的 `<verb>-<target>`：

| ✅ 好 | ❌ 差 |
|---|---|
| `writing-weekly-report` | `weekly-report`（太通用） |
| `validating-api-input` | `api-validator`（名词，缺乏动作） |
| `debugging-flaky-tests` | `flaky_tests`（用下划线） |

动词必须是第三人称单数现在时（`writing` / `validating` / `debugging`），不是动名词或过去式。

## 触发条件设计

`description` 字段（也就是触发条件）是 skill 最重要的部分之一。原则：

1. **以症状开头**：`Use when 用户给出 Git commit 但想要汇总周报`
2. **给具体例子**：`Examples: "帮我写本周周报"、"总结这周的工作"`
3. **明确边界**：列出"不适用"避免被错误触发
4. **避免空泛词**：不要"处理数据"、"执行任务"等无法区分用途的描述

## 反例

❌ **不要**在 Phase 3 就开始写正文（那是 Phase 4 的事）
❌ **不要**省略"不适用"边界（Agent 可能误触发）
❌ **不要**把多个能力塞进一个 skill
❌ **不要**用动词原形（`write` 而不是 `writing`）做文件名
❌ **不要**在骨架里写绝对路径

✅ **应该**：骨架用要点形式，正文留到 Phase 4
✅ **应该**：让用户审阅骨架后再继续
✅ **应该**：明确每个 workflow 步骤的输入/输出/判定

## 与 Phase 4 的衔接

Phase 3 输出的骨架直接对应 [`templates/skill-template.md`](../templates/skill-template.md) 的章节：

- `description` → frontmatter description
- `inputs` → "Input" 章节
- `workflow` → "Workflow" 章节
- `outputs` → "Output" 章节
- `error_handling` → "Error Handling" 章节
- `acceptance_criteria` → "Standards" 章节
- `constraints` → "Constraints" 章节

Phase 4 的工作就是把骨架"翻译"成完整的正文。

## 自迭代触发

如果发现以下情况之一，立即更新本方法论：

- 用户多次要求修改骨架的同一部分
- Phase 4 写出来的 SKILL.md 与骨架偏离过大
- acceptance_criteria 经常无法验证（标准太模糊）