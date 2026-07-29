# {{title}}

## 安装

```bash
npm install
```

## 启动

```bash
npx {{name}}
```

## 在 OpenCode 中使用

```json
{
  "mcp": {
    "{{name}}": {
      "type": "local",
      "command": ["npx", "-y", "{{name}}"],
      "enabled": true
    }
  }
}
```

## License

MIT
