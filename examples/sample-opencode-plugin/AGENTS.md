# AGENTS.md · Sample Opencode Plugin

> 本文件是 AI 协作规范。AI 在 `sample-opencode-plugin/` 目录工作时必读。

## 目录职责

- `SKILL.md`: Agent Skills 入口（也作 `src/skills/<name>/SKILL.md` 镜像）
- `src/agents/`: Agent 定义（*.md）
- `src/skills/<name>/SKILL.md`: OpenCode plugin 扫描的 Skill
- `src/tools/*.js`: OpenCode custom tools（`tool()` 包装，`.js`）
- `.opencode/plugins/extension.js`: Plugin 入口

## 修改规则

- 公共契约变更 → 同步 SKILL.md 与 src/skills/<name>/SKILL.md
- 依赖增删 → 更新 package.json + 跑通测试
- Agent/Tool/MCP 增删 → 更新 README 与 root 索引

## 自迭代

发现问题按"记录现象 → 分析根因 → 选择层级（Agent/Skill/Tool/MCP）→ 补失败测试 → 修复 → 更新文档与版本"循环推进。
