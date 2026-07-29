# AGENTS.md · Sample Opencode Plugin

> 本文件是 AI 协作维护规范。AI 在 `sample-opencode-plugin/` 目录做维护工作时必读。
> 产品 agent 定义在 `agents/`（由 OpenCode plugin 注册）；本文件不是产品 prompt，不要把产品 prompt 写进本文件。

## 目录职责

- `SKILL.md`: Agent Skills 协议入口（双安装入口共享此唯一文件，无镜像）
- `agents/*.md`: 产品 agent 定义（frontmatter + prompt 正文），由 extension.js 扫描注册
- `scripts/*.js`: OpenCode custom tools（`tool()` 包装 + CLI 入口双形态）
- `.opencode/plugins/extension.js`: Plugin 入口（registerAgents + registerSkill + loadTools）

## 修改规则

- 本仓库是太一 opencode-plugin 模板的样例实例；结构变更先在 `templates/opencode-plugin/` 改，再同步本仓库，跑 `npm run test:drift` 确认。
- `scripts/validate-frontmatter.js`、`scripts/inspect-skill.js` 是太一 `scripts/` 同名文件的字节级副本，不得单独修改。
- 依赖增删 → 更新 package.json + 跑通测试。

## 自迭代

发现问题按"记录现象 → 分析根因 → 选择层级（Agent/Skill/Tool/MCP）→ 补失败测试 → 修复 → 更新文档与版本"循环推进。
