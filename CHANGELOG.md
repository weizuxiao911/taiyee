# Changelog

All notable changes to 太一 (Taiyi) will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-07-29

### Added

- 初始版本发布
- 太一本体 SKILL.md：定义五阶段流水线（澄清 → 调查 → 设计 → 编写 → 产出）
- 五阶段方法论文档（`methodology/01-05`）
- 三个并行调查子流程（`extractors/domain-research`、`extractors/existing-skill-survey`、`extractors/constraint-checklist`）
- SKILL.md 与 frontmatter 模板（`templates/skill-template.md`、`templates/frontmatter-template.md`）
- 三个 Node 校验脚本（`scripts/validate-frontmatter.js`、`scripts/scaffold-skill.js`、`scripts/inspect-skill.js`）
- 示例 SKILL：`examples/writing-daily-report/`（写日报 skill）
- 项目级 AGENTS.md（AI 维护规范）
- 顶层 README.md（面向人）
- .gitignore、LICENSE（MIT）、package.json

### Position

- 对标女娲（造人）、仓颉（造字），定位"造 skill 的 skill"
- 明确边界：不蒸馏人、不蒸馏书、不治理 skill、不审计 skill
- 与 office-plugins/dev-studio/content-* 系列同构对仗（采用 `taiyee-` 前缀命名约定）

[0.1.0]: #0.1.0---2026-07-29