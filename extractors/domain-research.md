# Extractor A · 领域研究

> Phase 2 的并行子流程之一。负责搞清楚"这个 skill 涉及的领域有什么公开方法论、权威信源、常见误区"。

## 何时使用

Phase 2 开始时与 Extractor B、C 并行执行。

输入：`problem`（来自 Phase 1）
输出：领域知识结构化文档

## 执行步骤

### Step 1：识别领域

根据 `problem` 描述，识别涉及的领域。例如：

| problem | 涉及领域 |
|---|---|
| "把 Git commits 聚合成周报" | DevOps 协作 / 文档写作 |
| "校验 API 输入参数" | API 设计 / 输入校验 |
| "调试 flaky test" | 测试工程 / CI 稳定性 |

把领域写下来，准备用于检索。

### Step 2：检索权威方法论

**优先级**：

1. 官方文档（语言、框架、平台的官方指南）
2. 行业标准（RFC、IEEE、ISO、领域白皮书）
3. 知名专家的著作或博客
4. GitHub 仓库的 README / Wiki / Discussions

**避免**：

- ❌ 个人随笔（除非作者在该领域有公认贡献）
- ❌ 已弃用的工具文档
- ❌ 营销内容（产品页面通常不深入）

**输出格式**：

```yaml
domain: <领域名>
sources:
  - title: <来源标题>
    url: <链接>
    type: [official | standard | expert | repo]
    summary: <一句话总结>
    relevance: [high | medium | low]
    why_relevant: <为什么这个来源对本 skill 重要>
common_pitfalls:
  - <领域常见误区 1>
  - <领域常见误区 2>
recommended_terminology:
  - term: <术语>
    definition: <定义>
  - term: <术语>
    definition: <定义>
```

### Step 3：识别误区

从以下角度挖掘误区：

- 官方文档里的 "Common Mistakes" / "Anti-patterns"
- Stack Overflow 高赞问题的反面案例
- GitHub issue 中的反复出现的失败模式
- 该领域专家公开反对的实践

每条误区写明"为什么是错的"和"正确做法是什么"。

### Step 4：术语词典（可选）

如果领域有较多专业术语，且 skill 用户可能是非专家，建议在产出里加术语表。这会决定最终 SKILL.md 是否需要 "Glossary" 章节。

## 输出物结构

```markdown
# 领域研究产出 · <problem 一句话>

## 领域识别
<一句话>

## 权威方法论（3-5 条）
- ...

## 常见误区（3-5 条）
- ...

## 术语词典（可选）
- ...

## 对 Phase 3 的建议
基于领域知识，建议 skill 的核心 workflow 应包含哪些步骤、避免哪些做法。
```

## 反例

❌ 只搜不读（搜一堆链接不分析）
❌ 把所有方法论都塞进 SKILL.md（应该筛选最相关的）
❌ 忽略误区（这是新人最常踩的坑）
❌ 用过时资料（领域在演化，引用 5 年前的最佳实践要谨慎）

## 失败兜底

- **搜不到权威方法论**：写明"该领域尚无统一最佳实践"，降低 SKILL.md 中"Standards"章节的承诺
- **方法论相互冲突**：列出冲突点，交给用户决策
- **术语过多**：建议用户拆分 skill（一个 skill 只覆盖领域子集）

## 自迭代触发

如果发现以下情况之一，立即更新本文档：

- 同一领域反复需要相同方法论 → 沉淀到 `references/`
- 检索结果频繁过时（链接失效）→ 添加来源筛选规则
- 误区清单总是不完整 → 增加 Step 3 的挖掘角度