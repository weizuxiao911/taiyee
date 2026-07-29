# Changelog

All notable changes to 太一 (Taiyee) will be documented in this file.

## 0.4.0 - 2026-07-29

### Changed

- **SKILL.md 移到 `skills/taiyee/` 再回根**：先尝试 `skills/<name>/` 子目录结构（与 Agent Skills 协议的子目录约定对齐），再发现根 `SKILL.md` 也被工具接受，最终回到单根文件设计。
- **SKILL.md description 改用 YAML block scalar (`description: |`)**：避开 npx skills 工具的 YAML parser 对"嵌套 mapping"的误判——原单行 description 里的 em-dash + 双引号 + 顿号会让 parser 把后续内容误判为嵌套 mapping。
- **`extension.js` 导出 `Extension` 替代 `ExtensionPlugin`**：清理命名，默认导出同步。
- **移除 `scripts/` → `src/tools/` 演变期间的中间文件 `src/tools/scaffold-skill.js`**：被 `scripts/scaffold-artifact.js --type` 完全替代。
- **删除 `agents/` 包装目录与冗余的 `agents/taiyee.md`**：单一 agent 设计，根 `AGENTS.md` 即唯一。
- **CHANGELOG 与 `package.json` 版本号对齐**：`package.json` 与根 `SKILL.md` frontmatter 的 `version` 同步升到 `0.4.0`。

### Verified

- `npx skills add weizuxiao911/taiyee` 实测：通过——安装到 `<project>/.agents/skills/taiyee/`（universal 形式）或 `~/.agents/skills/taiyee/`（global `-g`，symlink 给 Claude Code）。
- OpenCode plugin 本地引用：`.opencode/plugins/extension.js` 自动注册 `taiyee` agent (mode: primary) + `pluginRoot` 为 skill path + 3 个 Tools（`inspect_skill` / `scaffold_artifact` / `validate_frontmatter`）。
- `npm test` 17/17 通过，`npm run validate` 3/3 SKILL.md 通过。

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
