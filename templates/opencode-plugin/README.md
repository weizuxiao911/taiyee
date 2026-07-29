# {{title}}

> <一句话引言>

## 安装

### 方式 1：OpenCode plugin 本地引用

在使用方 workspace 的 `.opencode/opencode.json`：

```json
{
  "plugin": ["./{{name}}"]
}
```

### 方式 2：Agent Skills 协议

```bash
npx skills add <owner>/{{name}}
```

## 使用

加载后：

- **Skill `{{name}}`** 提供 <能力描述>
- **Agent `{{name}}`** 提供 <角色描述>（定义在 `agents/`）
- **Tool** 提供 <工具描述>（定义在 `scripts/`）

## 仓库结构

```
{{name}}/
├── SKILL.md                          # Agent Skills 入口（唯一，无镜像）
├── README.md                         # 本文件
├── AGENTS.md                         # AI 协作维护规范（非产品 prompt）
├── agents/                           # 产品 agent 定义（extension.js 扫描注册）
├── scripts/                          # Tool 实现（tool() 包装 + CLI 入口）
├── LICENSE
├── CHANGELOG.md
├── package.json
└── .opencode/plugins/extension.js    # OpenCode plugin 入口
```

## License

MIT
