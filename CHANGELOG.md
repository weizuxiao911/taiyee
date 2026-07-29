# Changelog

All notable changes to 太一 (Taiyee) will be documented in this file.

## 0.2.0 - 2026-07-29

### Breaking Changes

- **重新定位**："造 skill 的 skill" → **"太一造物器"**（造一切有方法论可循的产物）
- 移除"太一不做什么"边界表与"与三祖对仗"对照表
- 移除"蒸馏人/蒸馏书/Skill 治理/审计"边界限制
- Agent Skills 协议与 OpenCode plugin 两种安装方式正式并存，两者都是入口方式

### Added

- **产物形态扩展**：opencode-plugin（默认） / skill / mcp-server / cli-tool
- 产物模板目录：
  - `templates/opencode-plugin/` — 默认 OpenCode plugin 完整骨架
  - `templates/skill/` — 纯 Skill 产物
  - `templates/mcp-server/` — MCP server (stdio transport)
  - `templates/cli-tool/` — CLI tool（带 bin 入口）
- 新增工具 `src/tools/scaffold-artifact.js`：按 `--type` 选产物形态 + 渲染模板变量
- Phase 1 增加必填"产物形态"判定问题
- 真实产物样例：`examples/sample-opencode-plugin/`（默认 opencode-plugin 形态样本）
- SKILL.md 双份同步：项目根 + `src/skills/taiyee/SKILL.md`（OpenCode plugin 动态扫描入口）

### Changed

- `src/tools/scaffold-skill.js` → `scaffold-artifact.js`（按 --type 生成）
- `src/tools/validate-frontmatter.js` 的描述过长警告 bug 修复
- `package.json.scripts` 重写：`validate` / `inspect` / `scaffold` / `test`
- README.md 重写：突出"造物器"定位 + 多种安装方式 + 多种产物形态
- AGENTS.md 重写：增加 SKILL.md 双份同步规则、产物形态选型

### Fixed

- `validate-frontmatter.js` 中 `description 过长` 警告永远不触发（条件检查错误）

## 0.1.0 - 初始版本

- 五阶段流水线（澄清 → 调查 → 设计 → 编写 → 产出）落地
- 太一本体的 Agent Skills 协议安装入口
- Node 校验/脚手架/检视脚本
- 真实产物样例：`examples/writing-daily-report/`
- frontmatter 校验器 + 边界测试用例
- 初版定位"造 skill 的 skill"
