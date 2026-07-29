# Changelog

All notable changes to 太一 (Taiyee) will be documented in this file.

## 0.0.1 - 2026-07-29

### Initial Release

太一造物器（taiyee）首次发布。元-skill 包，把任何需求铸造成可安装、可跨 agent 运行的产物。

**核心结构**（单根文件设计）：
- 根 `SKILL.md` — Agent Skills 协议入口，frontmatter 含 `description: |` YAML block scalar（避开嵌套 mapping 解析错误），OpenCode runtime 与 `npx skills add` 共用
- 根 `AGENTS.md` — OpenCode runtime primary agent 定义（`mode: primary`，含 name / color）
- `.opencode/plugins/extension.js` — 注册入口：自动扫描根 AGENTS.md + 根 SKILL.md + `scripts/*.js`（Tool）

**双安装入口**（双验证通过）：
- `npx skills add weizuxiao911/taiyee` — 跨 50+ runtime（含 OpenCode、Codex、Claude Code、Gemini CLI 等）
- 在使用方 `.opencode/opencode.json` 加 `{ "plugin": ["../taiyee"] }` — OpenCode 本地引用

**产物形态**（按需选，默认 OpenCode plugin）：
- `Skill` — SKILL.md 形式
- `OpenCode plugin` — 默认产物模板（`.opencode/plugins/extension.js` + `package.json` + `agents/skills/tools`）
- `MCP server` — Model Context Protocol 服务（stdio transport）
- `CLI tool` — 命令行工具（带 npm bin 入口）

**5 阶段流水线方法论**：
- Phase 1 澄清需求（产物形态 + 触发场景 + 核心问题 + 输入输出）
- Phase 2 调查方法论（领域知识 / 同源参考 / 约束清单）
- Phase 3 设计产物（一页骨架）
- Phase 4 编写产物（按 `templates/<形态>/` 模板填内容）
- Phase 5 产出产物（调用 `scaffold-artifact` + `validate-frontmatter` + 给出安装命令）

**仓库布局**：
```
taiyee/
├── SKILL.md                # 太一本体（Agent Skills 入口）
├── AGENTS.md               # 太一 OpenCode runtime primary agent
├── README.md
├── LICENSE                 # MIT
├── CHANGELOG.md
├── package.json
├── methodology/            # 5 阶段方法论文档
├── extractors/             # Phase 2 调查子流程
├── templates/              # 产物模板（按形态分类）
├── scripts/                # Tool wrappers（同时是 npm bin CLI 入口）
│   ├── scaffold-artifact.js
│   ├── validate-frontmatter.js
│   └── inspect-skill.js
├── examples/               # 真实产物样例
├── tests/                  # 边界用例
└── .opencode/plugins/
    └── extension.js
```

**Tool（OpenCode runtime 注册）**：
- `scaffold_artifact` — 按产物形态从 `templates/` 生成产物骨架
- `validate_frontmatter` — 校验 SKILL.md frontmatter
- `inspect_skill` — 列出 skill 结构与基本校验

**作者**：魏祖潇 <https://github.com/weizuxiao911>