# Changelog

All notable changes to 太一 (Taiyee) will be documented in this file.

## 0.4.0 - 2026-07-29

### Changed

- **SKILL.md 移到 `skills/taiyee/`**：项目根不再有 `SKILL.md`。`extension.js` 改为扫描 `skills/` 子目录，把每个子目录（`skills/<name>/`）注册为 skill path。OpenCode plugin 与 `npx skills add` 共享单一 `skills/taiyee/SKILL.md`，不再有镜像。
- **SKILL.md description 简化**：去掉了导致 npx skills YAML parser 误判"嵌套 mapping"的引号 + em-dash + 顿号组合。

### Verified

- `npx skills add weizuxiao911/taiyee` 实测：识别 `skills/taiyee/SKILL.md` 为 `taiyee` skill，安装到 `.agents/skills/taiyee/`（含 symlink 给 Claude Code）。
- OpenCode plugin 本地引用：通过 `.opencode/plugins/extension.js` 注册 `skills/taiyee/` 为 skill path。

## 0.3.0 - 2026-07-29

### Changed

- **AGENTS.md 重写**：从项目维护规则文件转为 taiyee agent 角色定义（OpenCode runtime primary agent）。
- AGENTS.md 现在带 OpenCode frontmatter（description / mode: primary / color: info / name: taiyee），由 `.opencode/plugins/extension.js` 在加载时注册。
- AGENTS.md 内容与 README.md 对齐：使用相同 tagline、slogan、产品类型清单、默认 OpenCode plugin 偏好、双安装入口。
- 删除 `agents/` 包装目录与冗余的 `agents/taiyee.md`。
- 删除之前 AGENTS.md 中维护性章节（修改规则、失败兜底、不可做的事情、版本节奏、Git 与发布等）。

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
- 新增工具 `scripts/scaffold-artifact.js`：按 `--type` 选产物形态 + 渲染模板变量
- Phase 1 增加必填"产物形态"判定问题
- 真实产物样例：`examples/sample-opencode-plugin/`（默认 opencode-plugin 形态样本）
- SKILL.md 双份同步：项目根 + `skills/taiyee/SKILL.md`（OpenCode plugin 动态扫描入口）— **已在 0.3.0 移除**

### Changed

- `scripts/scaffold-skill.js` → `scaffold-artifact.js`（按 --type 生成）
- `scripts/validate-frontmatter.js` 的描述过长警告 bug 修复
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
