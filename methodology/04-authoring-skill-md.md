# Phase 4 · 编写 SKILL.md

> 把骨架翻译成 SKILL.md，按模板填就行。

## 目的

Phase 3 给出了骨架，Phase 4 按 [`templates/skill-template.md`](../templates/skill-template.md) 把骨架翻译成完整的 SKILL.md 正文。

## 关键原则

1. **严格按模板**：不得自创章节或省略必填字段
2. **正文 ≤ 500 行**：深内容放 `references/`，按需加载
3. **不写绝对路径**：所有路径通过参数或占位符
4. **目录名 = frontmatter name**：硬规则，错一个字 skill 装不上

## 强制规范

### 文件位置

```
<skill-name>/
├── SKILL.md           # 本文件，< 500 行
├── references/        # 可选：按需加载的深内容
│   └── *.md
├── scripts/           # 可选：辅助脚本
│   └── *.js
└── examples/          # 可选：使用示例
    └── *.md
```

### Frontmatter 必填字段

```yaml
---
name: <skill-name>             # kebab-case，与目录名一致
version: 0.1.0                 # 语义化版本
description: Use when ...      # 触发条件（详见 templates/frontmatter-template.md）
---
```

### Frontmatter 选填字段

```yaml
license: MIT                   # 许可证
allowed_tools: [bash, file]    # 可使用的工具列表（运行时识别）
model_preference: sonnet       # 模型偏好（可选）
```

### 必填章节

按 [`templates/skill-template.md`](../templates/skill-template.md)：

1. 标题（与 name 对应的人类可读名）
2. 引言（一句话说明做什么）
3. When to Use（含"不适用"边界）
4. Input
5. Workflow
6. Tools and MCP
7. Output
8. Error Handling
9. Standards
10. Constraints

每个章节都是骨架里的对应字段的展开版。

### 不应出现的错误

❌ 缺触发条件描述
❌ description 以"这是一个"开头（应该 Use when ...）
❌ 没有"不适用"边界
❌ workflow 步骤过于抽象（"做这个"、"处理那个"）
❌ 没有 acceptance_criteria
❌ 写死绝对路径（如 `/Users/foo/bar`）
❌ 提到具体 Agent（如"只能 office-pma 调用"）
❌ SKILL.md 超过 500 行（深内容移 references/）

## 写作流程

按章节顺序填写，每完成一节就检查：

```yaml
section: When to Use
检查:
  - [ ] 包含 2-3 个具体例子
  - [ ] 列出不适用场景
  - [ ] 一句话能说清触发条件
```

```yaml
section: Workflow
检查:
  - [ ] 每步有明确的输入/输出/判定
  - [ ] 步骤可执行（不是"做这个"而是"调用 X 工具读 Y 文件"）
  - [ ] 步骤数 ≤ 10（多了就拆 references/）
```

```yaml
section: Error Handling
检查:
  - [ ] 区分可恢复 vs 不可恢复
  - [ ] 给出升级路径（抛回用户 / 切换方案 / 终止）
  - [ ] 不掩盖错误（不静默重试到成功）
```

```yaml
section: Constraints
检查:
  - [ ] 安全边界（输入校验、权限最小化）
  - [ ] 性能边界（耗时上限、并发上限）
  - [ ] 兼容边界（runtime、OS、Node/Bun 版本）
  - [ ] 可移植边界（不写死路径）
```

## 与 Agent / Tool 的边界

**SKILL.md 不得写的内容**：

- ❌ Agent 角色定义（"你是 XXX 助理"）— 那是 Agent 层的事
- ❌ Tool 实现代码 — 那是 tools/ 层的事
- ❌ 具体 Agent 调用本 skill 的方法
- ❌ 组织汇报关系（如"向 XXX 汇报"）

**SKILL.md 应该写的内容**：

- ✅ 何时触发（用户层视角）
- ✅ 工作流（步骤化、可验证）
- ✅ 所需工具（声明能力需求，不写实现）
- ✅ 输出标准（用户可独立判断）

## 写作完成后

1. 调用 `scripts/validate-frontmatter.js` 校验 YAML 格式
2. 自检章节完整性（必填 10 节都在）
3. 自检行数（≤ 500）
4. 给用户最终审阅

## 反例

❌ 复制骨架里的要点直接当正文（要有展开的描述、示例、判断标准）
❌ 把所有细节都塞进 SKILL.md（应该用 references/ 分层）
❌ 把 workflow 写成"智能判断"、"根据情况"等不可验证的步骤
❌ 忽略 error_handling 和 constraints 章节

## 与 Phase 5 的衔接

Phase 4 完成后产出 SKILL.md（草稿）。Phase 5 调用 scripts/ 完成：

- 创建目录结构
- 写 references/、scripts/ 等支撑文件
- 运行 frontmatter 校验
- 给出安装命令

## 自迭代触发

如果发现以下情况之一，立即更新本方法论：

- SKILL.md 总是超过 500 行（references/ 没拆好）
- 用户多次要求改同样的章节（说明模板缺关键字段）
- 校验脚本频繁报错（说明规则不清晰）

---

## 附录 · 5 条工程实践（沉淀自 taiyee-pptx-skill 真实弯路）

> 这些是"推荐实践"而非强制约束。若你造的 skill 涉及以下场景，先读这里再动笔。

### A. description 300 字以内 · 例子 > 能力清单

`description` 不是产品介绍页，而是 **skill 触发器**。原则：

- **≤ 300 字符**（validate-frontmatter 会警告）
- 开头 `Use when`
- **优先写 2-3 个真实例子**，例子里包含用户会说的原句
- 尽量少列"能力清单"（10 templates × 22 slide types × 10 canvas — 触发器不看列表）

反模式（本轮踩过的）：
> "10 templates × 20 slide types × 10 canvas presets, plus pptx intake and OOXML post-processing …"
（超 300 字，全是能力清单，触发器要判断的还是用户原话）

### B. 字段命名单一来源

**规则**：一个 slide/组件的字段名在 SKILL.md 契约里只有**一套**（如 `title` / `description`）。renderer 内部若为兼容旧命名想同时支持第二套（如 `heading` / `body`），必须写在**单一 alias 表**中，不能散落各 renderer 里判断 `it.title || it.heading`。

真实教训：本轮 icon-grid renderer 读 `heading/body`、SKILL.md 契约写 `title/description`，agent 按契约写字段，结果**icon 有 icon 但文字完全丢失**。用户直接看到一片空白，我们花了一整轮才定位。

模板：
```js
// 单一来源
const FIELD_ALIASES = {
  title: ['title', 'heading'],
  description: ['description', 'body'],
};
function pick(obj, canonical) {
  for (const k of FIELD_ALIASES[canonical]) if (obj[k] != null) return obj[k];
}
```

### C. 无磁步（no magic number）· 布局走共享 helper

**规则**：renderer/生成器里的位置、宽高、间距不应直接写数字常量，走**共享构图 helper**：

- 硬编码 `y: 2.0, h: 3.4` 会让"该居中的页"没居中，"该顶排的页"顶不齐
- 应该抽 `composeCentered({blocks, top, bottom})` / `composeTopAligned(...)` 之类，让"设计意图"作为参数
- 修一次 helper，所有相关 renderer 同时受益

真实教训：本轮 quote renderer 硬编码 `y=2, h=3.4, attribution y=5.9`，导致主体在中央而下方 1.4 inch 大片空白。用户说"这是什么鬼？"。抽出 `composeCentered` 一次改到 4 个 renderer。

### D. logger 默认 NOOP · TUI 静默

**规则**：所有 tool 函数的 `logger` 参数默认必须是 NOOP（`{ info: () => {}, warn: () => {}, error: () => {} }`），**只在 CLI 分支显式注入 `console`**。

理由：OpenCode / Claude Code / Codex 等 TUI runtime 里，任何 `console.log` / `process.stderr.write` 会直接串到 UI 上，破坏排版。用户会看到诡异的碎片文字（"Output alread…kup saved to /Users/weizux…"）。

真实教训：本轮 build_pptx 默认 `logger = console`，opencode tool 上层不传 logger 就直灌 TUI；`ensure-deps.mjs` 里 `spawnSync(..., { stdio: 'inherit' })` 把 npm install 输出全灌 stderr。

修法模板：
```js
const NOOP_LOGGER = { info: () => {}, warn: () => {}, error: () => {} };
export async function doThing({ logger = NOOP_LOGGER }) { ... }
// CLI 入口才注入 console
if (isMainModule) doThing({ ..., logger: console });
```

`extension.js` 里的加载失败错误也应该 `DEBUG_XXX=1` opt-in 才输出，否则静默。

### E. 版本号不主动 bump

**规则**：

- SKILL.md `version` 与 `package.json` `version` **默认保持 0.0.1**
- 每次能力增量记 `CHANGELOG.md` 的 `## Unreleased` 段
- 只在用户**明确说"发布 vX.Y.Z"** 时才 bump 到那个版本，同时创建 tag / release

真实教训：本轮我把 SKILL.md 无端 bump 到 `0.2.0`、package.json 到 `0.0.2`，用户直接骂"不要乱升版本号"。原因是没跟"发布"绑定。