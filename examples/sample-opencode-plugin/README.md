# Sample OpenCode Plugin

> 太一造物器 opencode-plugin 形态的样本：最小可运行的 OpenCode plugin，含 1 个 Skill + 1 个 Agent + 3 个 Tool，按双安装入口封装。

## 安装

### 方式 1：OpenCode plugin 本地引用

在使用方 workspace 的 `.opencode/opencode.json`：

```json
{
  "plugin": ["./sample-opencode-plugin"]
}
```

### 方式 2：Agent Skills 协议

```bash
npx skills add <owner>/sample-opencode-plugin
```

## 使用

加载后：

- **Skill `sample-opencode-plugin`** 提供示范 SKILL.md
- **Agent `sample-opencode-plugin`** 提供演示问答 agent（定义在 `agents/`）
- **Tool `reverse_string`** 提供字符串反转：`{ input: "hello" }` → `{ reversed: "olleh" }`
- **Tool `validate_frontmatter` / `inspect_skill`** 提供 SKILL.md 校验与结构检查

## 仓库结构

```
sample-opencode-plugin/
├── SKILL.md                             # Agent Skills 入口（唯一，无镜像）
├── README.md                            # 本文件
├── AGENTS.md                            # AI 协作维护规范（非产品 prompt）
├── agents/
│   └── sample-opencode-plugin.md        # 产品 agent 定义
├── scripts/
│   ├── example-tool.js                  # 示范 Tool（字符串反转）
│   ├── validate-frontmatter.js          # SKILL.md 校验（太一 scripts/ 字节级副本）
│   └── inspect-skill.js                 # Skill 结构检查（太一 scripts/ 字节级副本）
├── LICENSE
├── CHANGELOG.md
├── package.json
└── .opencode/plugins/extension.js       # OpenCode plugin 入口
```

## License

MIT
