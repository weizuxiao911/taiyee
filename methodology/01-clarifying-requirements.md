# Phase 1 · 澄清需求

> 把用户模糊的描述变成清晰的设计输入。这一步偷懒，后面所有阶段都会出问题。

## 目的

用户通常给出的是症状（"我想让 AI 帮我做 X"）而不是需求（"X 的输入是 Y、输出是 Z、失败时如何处理"）。Phase 1 的工作是把症状拆解成可执行的需求规格。

## 关键原则

1. **不假设**：用户没说的，不要替他补全
2. **不堆问题**：一次 2-4 个关键问题，不要把用户问烦
3. **先排重**：现有 skill 是否已能解决？
4. **要例子**：让用户提供一个具体用例，比抽象描述可靠 10 倍

## 必问清单

按优先级排，前 3 个是必问：

1. **产物形态**（必问）
   - 想造什么形态的产物？
   - `opencode-plugin`（默认）/ `skill` / `mcp-server` / `cli-tool` / 其他
   - 不同形态走不同的 `templates/` 模板与封装方式
   - 用户没明确时，默认推荐 `opencode-plugin`（满足双安装入口）

2. **触发场景**（必问）
   - 这个产物什么时候被触发？
   - 用户会说什么样的话？
   - 有没有具体的使用例子？

3. **核心问题**（必问）
   - 这个产物要解决的具体问题是什么？
   - 如果做完了，用户能独立判断"成功"吗？标准是什么？

4. **现有覆盖**（强烈建议问）
   - 已经存在的产物（本地 + GitHub）里，有没有能解决这个问题的？
   - 如果有，为什么不够用？要重新造？

5. **输入输出**（复杂产物必问）
   - 输入是什么？必需 + 可选 + 默认值？
   - 输出是什么？格式 + 质量标准？

6. **约束**（涉及外部依赖时问）
   - 运行环境？依赖？权限？性能要求？

## 使用 `question` 工具

用 `question` 工具一次性问 2-4 个问题，每个问题必须：

- 有 2-4 个可落地的选项
- 推荐项标 (推荐)
- 每项带简短说明

**示例（澄清"写周报的 skill"）：**

```js
question({
  questions: [
    {
      header: "周报受众",
      question: "周报写给谁看？",
      options: [
        { label: "直属上级", description: "关注进度、阻塞、风险，1 页内" },
        { label: "跨团队", description: "需要更多上下文和决策项，2-3 页" },
        { label: "自己存档", description: "强调本周思考与下周计划，结构随意" }
      ]
    },
    {
      header: "数据来源",
      question: "周报的数据从哪来？",
      options: [
        { label: "Git commits", description: "自动汇总本周提交，标注功能/修复/重构" },
        { label: "手动补充", description: "用户口述或粘贴要点" },
        { label: "混合", description: "Git 自动 + 人工补" }
      ]
    }
  ]
})
```

## 输出物

Phase 1 完成后，必须得到以下结构化信息（用于 Phase 2/3）：

```yaml
artifact_type:           # 产物形态（必填）
  "opencode-plugin"      # 之一
trigger_examples:        # 用户可能说的话（3-5 个）
  - "帮我写本周周报"
  - "总结一下这周的工作"
problem:                 # 一句话核心问题
  "把本周零散的 Git commits + 人工补充，汇总成结构化周报"
success_criteria:        # 用户独立判断的标准
  - "1 页内"
  - "含进度/阻塞/下周计划三段"
existing_skill_check:    # 已查过哪些产物？借鉴点 / 差异点
  - "checked: nuwa-skill / cangjie-skill / skill-craft → 同源参考，重点借鉴 xxx"
inputs:                  # 必需 + 可选 + 默认
  required: [git_log_range, user_notes]
  optional: [template_path]
  defaults: { range: "last 7 days" }
outputs:                 # 格式 + 质量
  format: markdown
  structure: [本周完成, 进行中, 阻塞, 下周计划]
constraints:
  environment: [git, write access to docs/]
  perf: "30s 内完成"
```

## 反例

❌ **不要**直接根据用户一句话就开始写 SKILL.md
❌ **不要**问"你想要什么样的 skill"（太抽象，用户也不知道怎么答）
❌ **不要**问超过 4 个问题（用户会跳过）
❌ **不要**在用户没回应时默认一些答案

✅ **应该**：用具体场景反问（"如果用户说 XXX，你的 skill 该怎么响应？"）
✅ **应该**：给推荐项但留拒绝路径
✅ **应该**：澄清完毕后主动复述一次需求让用户确认

## 与 Phase 2 的衔接

Phase 1 输出物直接作为 Phase 2 的输入。重点传递给 Phase 2：

- `artifact_type`：决定 Phase 4 用哪个 `templates/<形态>/`
- `trigger_examples`：检索现有产物时的关键词
- `problem` 与 `success_criteria`：决定检索深度
- `constraints`：影响 extractors/ 中 constraint-checklist 的范围

## 自迭代触发

如果发现以下情况之一，立即更新本方法论：

- 用户多次问同样的澄清问题
- 用户跳过澄清直接给答案（说明问题太抽象）
- Phase 2/3 反复回退到 Phase 1 重新澄清（说明 Phase 1 没抓住关键）