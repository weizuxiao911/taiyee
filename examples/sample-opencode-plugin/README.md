# Sample OpenCode Plugin

> 太一造物器 opencode-plugin 形态的样本：最小可运行的 OpenCode plugin，含 1 个 Skill + 1 个 Tool，按双安装入口封装。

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
- **Tool `example_tool`** 提供字符串反转：`{ input: "hello" }` → `{ reversed: "olleh" }`

## 仓库结构

```
sample-opencode-plugin/
├── SKILL.md                                # Agent Skills 入口
├── README.md                               # 本文件
├── AGENTS.md
├── LICENSE
├── package.json
├── .opencode/plugins/extension.js         # OpenCode plugin 入口
├── src/
│   ├── skills/sample-opencode-plugin/SKILL.md   # OpenCode plugin 扫描的镜像
│   └── tools/
│       ├── example-tool.js                  # 示范 Tool（字符串反转）
│       └── validate-frontmatter.js
└── src/agents/.gitkeep
```

## License

MIT
