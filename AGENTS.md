# AGENTS.md · taiyee

> 本文件是 AI 协作维护规范。AI 在 `taiyee/` 目录做维护工作时必读。
> 产品 agent 定义在 `agents/taiyee.md`（由 OpenCode plugin 注册）；本文件不是产品 prompt，不要把产品 prompt 写进本文件。

## 目录职责

- `SKILL.md`: Agent Skills 协议入口（双安装入口共享此唯一文件，无镜像）
- `agents/*.md`: 产品 agent 定义（frontmatter: name/mode/color/description + prompt 正文），由 extension.js 扫描注册
- `scripts/*.js`: OpenCode custom tools（`tool()` 包装 + CLI 入口双形态）
- `methodology/`: 五阶段方法论（澄清→调查→设计→编写→产出）
- `extractors/`: Phase 2 调查子流程
- `templates/<形态>/`: 产物模板；`opencode-plugin` 与太一自身同构（single-source：根 SKILL.md + agents/ + scripts/）
- `examples/`: 产物样例；`sample-opencode-plugin` 与 opencode-plugin 模板同构
- `tests/`: 测试（frontmatter 用例 + 模板漂移检测）
- `.opencode/plugins/extension.js`: OpenCode plugin 入口（registerAgents + registerSkill + loadTools）

## 修改规则

- 产品 prompt → 改 `agents/taiyee.md`；维护规则 → 改本文件。两者不混写。
- `scripts/validate-frontmatter.js`、`scripts/inspect-skill.js` 变更 → 同步 `templates/opencode-plugin/scripts/` 与 `examples/sample-opencode-plugin/scripts/` 的同名文件，跑 `npm run test:drift` 确认零漂移。
- `templates/opencode-plugin` 结构变更 → 同步重构 `examples/sample-opencode-plugin`。
- `.opencode/plugins/extension.js` 变更 → 同步 `templates/opencode-plugin/.opencode/plugins/extension.js`（仅保留 `{{name}}` 占位差异）与 example 对应文件。
- 依赖增删 → 更新 package.json + package-lock.json + 跑通测试。
- 产物形态增删 → 更新 `templates/`、`scripts/scaffold-artifact.js` 的 SUPPORTED_TYPES、README。

## 测试

- `npm test` — frontmatter 校验用例
- `npm run test:drift` — 太一与模板、example 之间共享文件的漂移检测
- `npm run validate` — examples/ 的 frontmatter 校验（太一自身根 SKILL.md 是工厂入口，不适用产物的 `<verb>-<target>` 命名约定，不在校验范围）

## 自迭代

发现问题按"记录现象 → 分析根因 → 选择层级（Agent/Skill/Tool/MCP）→ 补失败测试 → 修复 → 更新文档与版本"循环推进。
