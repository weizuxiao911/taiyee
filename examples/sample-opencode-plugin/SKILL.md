---
name: sample-opencode-plugin
version: 0.0.1
description: Use when demonstrating the opencode-plugin artifact template — a minimal viable OpenCode plugin that exposes one Skill and one Tool, installable both as `.opencode/plugins/extension.js` and via `npx skills add`. Examples: "示范一个 opencode plugin 怎么造", "用太一造一个样本 plugin".
license: MIT
---

# Sample Opencode Plugin

> 太一造物器的 opencode-plugin 形态样本：最小可运行的 OpenCode plugin，含一个 Skill + 一个 Tool，按双安装入口封装。

## When to Use

适用：

- 想看一个完整 opencode-plugin 长什么样
- 想用太一造出一个 OpenCode plugin 形态的产物
- 想验证双安装入口（OpenCode 本地 + `npx skills add`）

**不适用**：

- 复杂业务逻辑（这只是骨架示例）

## Input

### 必需

- 无（示例 skill 不需要输入）

## Workflow

### Step 1: 在 OpenCode 中加载

`.opencode/opencode.json` 加本地路径：

```json
{ "plugin": ["./examples/sample-opencode-plugin"] }
```

重启 OpenCode 后 hello-world Skill + exampleTool 自动可用。

### Step 2: 用 Agent Skills 协议安装

```bash
npx skills add <owner>/sample-opencode-plugin
```

## Tools and MCP

- `reverse_string`: 反转字符串的演示 Tool

## Output

字符串反转结果。

## Error Handling

### 可恢复

- 空字符串：原样返回

### 不可恢复

- 输入类型错误：抛回调用方

## Standards

- [x] SKILL.md 含完整 frontmatter 与触发条件
- [x] 暴露 1 个 Skill + 1 个 Tool
- [x] 双安装入口均可加载

## Constraints

### 安全

- 纯字符串操作，无外部 I/O

### 性能

- 单字符串反转 < 1ms

### 可移植性

- 不写死绝对路径

## License

MIT
