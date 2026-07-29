# AGENTS.md · {{title}}

> 本文件是 AI 协作维护规范。AI 在 `{{name}}/` 目录做维护工作时必读。
> 产品 agent 定义在 `agents/`（由 OpenCode plugin 注册）；本文件不是产品 prompt，不要把产品 prompt 写进本文件。

## 目录职责

- `SKILL.md`: Agent Skills 协议入口（双安装入口共享此唯一文件，无镜像）
- `agents/*.md`: 产品 agent 定义（frontmatter: name/mode/color/description + prompt 正文），由 extension.js 扫描注册
- `scripts/*.js`: OpenCode custom tools（`tool()` 包装 + CLI 入口双形态）
- `.opencode/plugins/extension.js`: Plugin 入口（registerAgents + registerSkill + loadTools）

## 修改规则

- 产品 prompt → 改 `agents/`；维护规则 → 改本文件。两者不混写。
- 依赖增删 → 更新 package.json + 跑通测试。
- 公共契约（SKILL.md / agent frontmatter / tool 参数）变更 → 更新 README 与 CHANGELOG。

## 自迭代

发现问题按"记录现象 → 分析根因 → 选择层级（Agent/Skill/Tool/MCP）→ 补失败测试 → 修复 → 更新文档与版本"循环推进。
