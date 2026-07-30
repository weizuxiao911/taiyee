# Frontmatter 模板

> SKILL.md 文件顶部的 YAML 元数据块。本文档定义所有可识别的字段、必填项、格式约束。

## 完整模板

```markdown
---
name: <skill-name>                    # 必填，kebab-case
version: 0.1.0                        # 必填，语义化版本
description: Use when ...             # 必填，以 Use when 开头
license: MIT                          # 选填，推荐 MIT
allowed_tools: [bash, file, webfetch] # 选填，可用工具列表
model_preference: sonnet              # 选填，模型偏好
---
```

## 字段详细说明

### `name`（必填）

- **格式**：kebab-case（`<verb>-<target>` 风格）
- **约束**：
  - 必须与所在目录名严格一致
  - 动词第三人称单数现在时（`writing`、`validating`、`debugging`）
  - 不允许下划线、空格、大写字母
  - 不允许纯名词（如 `weekly-report`）

**示例**：

```yaml
# ✅ 好
name: writing-weekly-report
name: validating-api-input
name: debugging-flaky-tests

# ❌ 差
name: WeeklyReport           # 驼峰
name: weekly_report          # 下划线
name: weekly-report          # 纯名词
name: write-weekly-report    # 动词原形
```

### `version`（必填）

- **格式**：语义化版本 `MAJOR.MINOR.PATCH`
- **初版**：建议 `0.1.0`
- **升级规则**：
  - `PATCH`: 实现修复、文档修正
  - `MINOR`: 新增兼容能力、新章节
  - `MAJOR`: 删除能力、重命名、改变输入输出契约

### `description`（必填）

- **开头**：必须以 `Use when` 开头
- **长度**：建议 1-3 句话，**≤ 300 字符**（validate 会 WARN）
- **必须包含**：
  - 具体触发场景或症状
  - 2-3 个用户语言例子（用 `Examples:` 或引号包裹）
  - 避免空泛词（"处理数据"、"执行任务"等）

**核心原则**：`description` 是 **skill 触发器**，不是产品介绍页。
Runtime 判断"要不要激活这个 skill"看的是用户的原话，不是"我们支持 10 templates × 20 slide types × 10 canvas presets"这种能力清单。

**优先级（从高到低）**：

1. `Use when ...` 触发条件
2. 2-3 个用户会真的说的例子（原话）
3. 单一职责的一句话概括
4. 关键场景边界
5. （若还有空间）关键能力标签

**示例**：

```yaml
# ✅ 好
description: Use when user wants to summarize Git commits from the past week into a structured markdown weekly report. Examples: "帮我写周报", "总结这周的工作", "本周完成了什么"

# ✅ 好（多路由型 skill）
description: Use when the user wants to create / beautify / enhance a native .pptx. Three routes — Generate (topic/doc/URL → new deck), Beautify (existing .pptx → swap template, keep wording), Enhance (existing .pptx + transitions, no redraw). Examples: "帮我做融资 BP PPT", "从这 PDF 生成 PPT", "换成 dark 风格", "每页加淡入切换".

# ❌ 差（能力清单堆砌 · 超 400 字）
description: Use when the user wants to create / beautify / enhance a native .pptx. Router across three routes ... Built on pptxgenjs + adm-zip; 10 design templates, 20 slide types (stat / quote / timeline / process / icon-card / figure etc), 10 canvas presets (16:9 / 4:3 / 9:16 / xhs / wechat / A4 …), native slide transitions, and document ingest (PDF / DOCX / HTML / Markdown / URL). Examples: ...

# ❌ 差
description: 写周报的工具
description: 这是一个用于周报生成的 skill
description: Use when needed
```

**反模式（沉淀自 taiyee-pptx-skill 实践）**：

- ❌ 把所有 features 都塞进 description（"10 × 22 × 10 …"）
- ❌ 用形容词代替动词（"a powerful …"）
- ❌ description 里出现 `Use when` 之外的元数据（作者、版权、URL）

### `license`（选填）

推荐填 `MIT`。不填默认视为私有。

### `allowed_tools`（选填）

声明 skill 可能用到的工具。Agent runtime 可据此做权限预检。

```yaml
allowed_tools: [bash, file, webfetch]
allowed_tools: [bash, mcp:github]
```

常见值：

- `bash` — 执行 shell 命令
- `file` — 文件读写
- `webfetch` — 网络请求
- `websearch` — 联网搜索
- `mcp:<server-name>` — 特定 MCP 服务
- `question` — 向用户提问

### `model_preference`（选填）

推荐使用的模型：

```yaml
model_preference: sonnet     # Claude Sonnet
model_preference: opus       # Claude Opus（更复杂任务）
model_preference: haiku      # Claude Haiku（更快、更便宜）
```

仅在 skill 对模型能力有特殊要求时填。

## 解析器约束

由于不同 Agent runtime 的 YAML 解析器实现差异较大，frontmatter 应避免：

- ❌ 多行字符串（用 `>` 或 `|` 折叠的）
- ❌ 嵌套对象
- ❌ 数组中的复杂结构
- ❌ 注释（YAML 注释 `#`）

**安全做法**：所有字段都是单行标量字符串或简单数组。

```yaml
# ✅ 安全
name: writing-weekly-report
version: 0.1.0
description: Use when ...
license: MIT

# ❌ 危险
name: writing-weekly-report
version:
  major: 0
  minor: 1
  patch: 0
description: >
  Use when ...
  这是多行
```

## 校验清单

`scripts/validate-frontmatter.js` 会检查：

- [ ] frontmatter 存在且格式正确（`---\n...\n---`）
- [ ] `name` 字段存在且格式正确
- [ ] `version` 字段存在且符合 semver
- [ ] `description` 字段存在、以 `Use when` 开头
- [ ] `name` 与目录名一致
- [ ] 没有使用不安全的 YAML 特性

校验失败时，skill 不会被 runtime 加载。

## 反例

❌ 用 `version: 1.0`（缺 patch）
❌ `name` 用空格或下划线
❌ `description` 不以 `Use when` 开头
❌ `name` 与目录名不一致
❌ 多行 description（部分 runtime 解析失败）

## 完整示例

参考 [`examples/writing-daily-report/SKILL.md`](../examples/writing-daily-report/SKILL.md) 的 frontmatter。