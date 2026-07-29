# AGENTS.md · 太一 / Taiyee

> 本文件是项目级 AI 协作规范。AI 在 `/Users/weizuxiao/Documents/开源项目/taiyee/` 目录工作时必须先读本文件。

## 项目定位

太一是一个**造物器**（meta-artifact-factory）：把任何需求铸造成一个**完整可安装、可跨 agent 运行**的产物。

**产物形态由需求决定**——可以是 Skill、OpenCode plugin、MCP server、CLI 工具或任何有方法论可循的工件。默认产物按 [opencode-plugin-template](https://github.com/weizuxiao911/opencode-plugin-template) 封装。

**核心能力在 `SKILL.md` 本身**，配套方法论/提取器/模板/工具等都是支撑内容。

### 多种安装方式都支持

太一本体的功能由 `SKILL.md` 定义；如何把它交给 Agent runtime，由安装方式决定：

- **Agent Skills 协议**：`npx skills add weizuxiao911/taiyee`，跨 50+ runtime 一键安装（首选方式）
- **OpenCode plugin 格式**：本地路径或 release 形式加载，按 `package.json.main` 指向 `.opencode/plugins/extension.js`（与 `opencode-plugin-template` 同构）

> SKILL.md 双份维护：项目根 `SKILL.md`（Agent Skills 入口）+ `skills/taiyee/SKILL.md`（OpenCode plugin 动态扫描入口）。两份内容必须**严格同步**。

## 文件职责分工

| 文件 | 面向 | 职责 |
| --- | --- | --- |
| `SKILL.md` | Agent runtime + 用户 | 太一的行为定义（触发条件、工作流、产物形态、自迭代） |
| `skills/taiyee/SKILL.md` | OpenCode plugin 扫描 | 与根 SKILL.md 镜像同步 |
| `README.md` | 人类用户 | 项目介绍、安装、使用、生态 |
| `AGENTS.md` | AI 协作 | 本文件，定义项目治理与维护规则 |
| `methodology/*.md` | Agent runtime（按需加载） | 五阶段方法论（澄清 / 调查 / 设计 / 编写 / 产出） |
| `extractors/*.md` | Agent runtime（按需加载） | Phase 2 调查子流程 |
| `templates/<形态>/` | 太一自身 + Agent runtime | 产物模板（按形态分类） |
| `scripts/*.js` | 用户 / Agent 用 bash 调用 | Tool wrappers（同时是 OpenCode plugin 的 Tool 实现），默认从 OpenCode plugin 动态扫描 |
| `agents/*.md` | OpenCode runtime + Agent | mode: primary 注册为主 agent；其他文件按 frontmatter.mode 注册 | Tool wrappers（同时是 OpenCode plugin 的 Tool 实现） |
| `.opencode/plugins/extension.js` | OpenCode plugin 入口 | 扫描 scripts/、注册 Tools、暴露 skills.paths |
| `examples/<产物名>/SKILL.md` | 人类 + Agent runtime | 太一产出的真实样例 |
| `tests/` | 自动化测试 | frontmatter 校验脚本的边界用例 |

**禁止互相复制整篇内容**。README 不复制 SKILL.md，AGENTS.md 不复制 README。

## 修改规则

### 修改 SKILL.md（最敏感）

- 触发条件（`description`）变更 → MAJOR 版本
- 产物形态选项变更 → MAJOR 版本
- 工作流阶段变更 → MAJOR 版本
- 新增章节/产出物 → MINOR 版本
- 修正错误或措辞 → PATCH 版本

每次修改必须：

1. **同步更新根 SKILL.md 与 `skills/taiyee/SKILL.md`**——两份内容必须完全一致
2. 更新 `version` 字段
3. 在 `CHANGELOG.md` 添加条目
4. 验证 `examples/` 仍能通过 `npm run validate`

### 修改 methodology/

- 新增/删除/调整任一阶段文档都必须：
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

模板现在是按产物形态分类（`templates/opencode-plugin/`、`templates/skill/`、`templates/mcp-server/`、`templates/cli-tool/`）。

- 模板字段变更时，必须更新 `templates/frontmatter-template.md` 中"字段详细说明"对应条目
- 必填字段变更时，必须更新 `scripts/validate-frontmatter.js` 的 `REQUIRED_FIELDS` 常量
- 章节顺序变更时，必须更新 `templates/skill-template.md` 与 `methodology/04-authoring-skill-md.md`
- 新增产物形态时，在 `scripts/scaffold-artifact.js` 的 `SUPPORTED_TYPES` 加对应分支；模板目录对齐

### 修改 scripts/

- 任何脚本逻辑变更必须：
  1. 测试已有 `examples/` 通过
  2. 更新 `package.json` 中 `scripts` 字段（如新增/重命名命令）
  3. 在 `CHANGELOG.md` 标注
- 必须保持 ESM（`"type": "module"`），使用 Node 18+ 内置 API
- Tool wrapper 必须以 `*Tool` 后缀导出，且能被 `.opencode/plugins/extension.js` 动态扫描

### 修改 examples/

- 新增示例时，必须能通过 `npm run validate`
- 删除示例时，先在 `CHANGELOG.md` 标注动机（已迁移/被废弃/合并到其他示例）
- 示例应覆盖多种产物形态（不止 Skill）

## 自迭代纪律

太一本身是个造物器，必须具备自迭代能力。任何修改都要经过：

```
实践执行（用户用太一造物）
└── 发现问题（触发不准、工具失败、产物形态错位）
    └── 分析根因（哪个 phase 出问题）
        └── 选择正确层级
            ├── 行为或产品问题 → SKILL.md
            ├── 方法论问题 → methodology/*.md
            ├── 调查子流程问题 → extractors/*.md
            ├── 产物模板问题 → templates/<形态>/
            ├── 工具问题 → scripts/*.js
            └── OpenCode plugin 注册问题 → .opencode/plugins/extension.js
```

**强制规则**：

- 不更新方法论而只在示例里改 → 视为临时绕过，必须补方法论更新
- 发现一类问题多次出现 → 必须新增 extractor 或更新 methodology
- examples/ 里必须有正例和反例（反例写明"为什么这是反例"）

## 失败兜底三级

- **第一级 · 重试**：同方法再来一次（最多 3 次）
- **第二级 · 换方案**：换 phase 顺序、换 extractor、换模板
- **第三级 · 问人**：抛回用户，绝不允许 AI 瞎猜

`scripts/*.js` 内部必须实现此三级（特别是 `validate-frontmatter.js` 不静默吞错）。

## 不可做的事情

- ❌ 在 SKILL.md 里写绝对路径
- ❌ 在 SKILL.md 里提到具体 Agent runtime 的私有协议
- ❌ 把 methodology/ 文档复制到 SKILL.md（双份维护会过期）
- ❌ 让根 SKILL.md 与 `skills/taiyee/SKILL.md` 内容不同步
- ❌ 把 tools 改成 `.ts`（兼容性原因，统一用 `.js`）
- ❌ 在 `scripts/*.js` 顶层副作用执行（不写 CLI banner、不写示例输出）

## SKILL.md 双份同步

本仓库的 `SKILL.md` 在两处存在：

1. **项目根**：`./SKILL.md` — Agent Skills 协议入口（`npx skills add weizuxiao911/taiyee` 会读取此文件）
2. **`skills/taiyee/SKILL.md`** — OpenCode plugin 扫描入口（`extension.js` 通过 `config.skills.paths` 注册此路径）

修改 SKILL.md 后，**必须**：

```bash
cp SKILL.md skills/taiyee/SKILL.md
```

`npm run validate` 会同时检查两份。如果漂移，验证会报 `name "taiyee" 与目录名 "taiyee" 不一致` 之类的警告（取决于 runner 配置）。

## Git 与发布

- 修改完成必须跑 `npm run validate` 与 `npm test` 通过
- 发版流程（在用户授权后）：
  1. 更新 `package.json` 的 `version`
  2. 更新 SKILL.md frontmatter 的 `version`（两份同步）
  3. 在 `CHANGELOG.md` 加条目
  4. `git tag v<version>`
  5. 推送 tag（用户授权后）

## 测试

`tests/` 目录用于：

- Phase 触发场景的测试输入（自然语言）
- frontmatter 校验脚本的边界用例
- 太一方法论的回归测试（重复跑同一个需求，看是否产出稳定）
- 真实产物样例的 frontmatter 校验（CI 跑 `npm run validate`）

当前已有：

- `test-frontmatter-cases.json` — 校验器边界用例
- `test-prompts.json` — Phase 1 触发场景测试
- `test-methodology.json` — Phase 方法论回归用例

可继续增加：

- 多个产物形态（mcp-server / cli-tool）的产物封装测试
- `scaffold-artifact.js` 输出目录结构 diff 测试

## 维护节奏

- **每周**：检查 issue / PR，更新 CHANGELOG
- **每月**：回顾 examples/ 是否仍能通过 validate；同步根 SKILL.md 与镜像
- **每季度**：与女娲/仓颉/达尔文生态对齐，看是否有重复造轮子
- **每次大改**：更新 SKILL.md 的 version（MAJOR 或 MINOR）+ 同步镜像

## 反馈入口

- GitHub Issues: <待仓库公开后填写>
- 改进建议：直接 PR methodology/ 或 templates/

## 本文件优先级

- 本文件优先于 AI 默认行为
- 与 SKILL.md 冲突时（极少见），以 SKILL.md 为准（它是产品定义）
- 与 README.md 冲突时（应该不会），以 README.md 为准（它是给人看的）

## Author

魏祖潇 <https://github.com/weizuxiao911>
