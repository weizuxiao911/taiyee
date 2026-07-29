# Changelog

## 0.2.0 - 架构对齐：single-source

- 删除 `src/` 层与 `skills/<name>/SKILL.md` 镜像，与太一自身架构对齐
- 产品 agent 定义迁至 `agents/sample-opencode-plugin.md`，`AGENTS.md` 回归纯维护规范
- `extension.js` 改为模板精确渲染版（registerAgents + registerSkill + loadTools）
- `scripts/validate-frontmatter.js`、`scripts/inspect-skill.js` 替换为太一 `scripts/` 字节级真实现副本（原相对路径 wrapper 在仓库外必坏）

## 0.1.0 - 初始版本

- 由 [太一](https://github.com/weizuxiao911/taiyee) 造物器生成
