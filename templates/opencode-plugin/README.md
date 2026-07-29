# ${title}

> <一句话引言>

## 快速开始

### 安装

按 OpenCode plugin 格式加载：

```json
{
  "plugin": ["./${name}"]
}
```

或按 Agent Skills 协议：

```bash
npx skills add <owner>/${name}
```

## 使用

在 agent 中调用本产物。

## 仓库结构

```
${name}/
├── SKILL.md                          # Agent Skills 入口
├── README.md                         # 本文件
├── AGENTS.md
├── LICENSE
├── package.json
├── .opencode/plugins/extension.js   # OpenCode plugin 入口
├── src/
│   ├── agents/                      # Agent 定义
│   ├── skills/                      # Skill 集合
│   └── tools/                       # Tool 实现
└── tests/
```

## License

MIT
