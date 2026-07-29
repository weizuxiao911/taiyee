#!/usr/bin/env node
/**
 * 创建 skill 目录骨架
 *
 * 用法:
 *   node scripts/scaffold-skill.js <skill-name> [--path <target-dir>]
 *
 * 示例:
 *   node scripts/scaffold-skill.js writing-weekly-report
 *   node scripts/scaffold-skill.js writing-weekly-report --path ~/.agents/skills/
 *
 * 退出码:
 *   0 - 创建成功
 *   1 - 创建失败（参数错误、目录已存在等）
 */

import fs from "node:fs"
import path from "node:path"
import process from "node:process"

const NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)+$/

const SKILL_TEMPLATE = `---
name: \${name}
version: 0.1.0
description: Use when <具体触发条件、症状或任务场景>。Examples: "<例子 1>", "<例子 2>"
license: MIT
---

# \${title}

> <一句话引言>

## When to Use

<这个 skill 解决什么问题、什么时候触发>

适用：

- <场景 1>
- <场景 2>

**不适用**：

- <不适用 1>

## Input

### 必需

- \`<param>\`: <说明>

### 可选

- \`<param>\`: <说明>。默认: \`<value>\`

## Workflow

### Step 1: <步骤名>

<具体操作>

**输入**: <从哪来>
**输出**: <产出>
**判定**: <如何判断成功>

## Tools and MCP

- \`<tool>\`: <用途>

## Output

<产出格式>

## Error Handling

### 可恢复

- <错误>: <处理>

### 不可恢复

- <错误>: <抛回用户>

## Standards

- [ ] <验收标准 1>
- [ ] <验收标准 2>

## Constraints

### 安全

- <安全约束>

### 性能

- <性能约束>

### 可移植性

- 不写死绝对路径
`

function toTitle(skillName) {
  return skillName
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function parseArgs(argv) {
  const args = { name: null, path: null }

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === "--path" && i + 1 < argv.length) {
      args.path = argv[++i]
    } else if (!arg.startsWith("--")) {
      args.name = arg
    }
  }

  return args
}

function main() {
  const { name, path: targetPath } = parseArgs(process.argv)

  if (!name) {
    console.error("用法: node scripts/scaffold-skill.js <skill-name> [--path <target-dir>]")
    console.error("示例: node scripts/scaffold-skill.js writing-weekly-report")
    process.exit(1)
  }

  if (!NAME_PATTERN.test(name)) {
    console.error(`错误: skill 名称 "${name}" 格式错误`)
    console.error(`要求: kebab-case 的 <verb>-<target> 风格`)
    console.error(`示例: writing-weekly-report, validating-api-input`)
    process.exit(1)
  }

  const baseDir = targetPath || process.cwd()
  const skillDir = path.resolve(baseDir, name)

  if (fs.existsSync(skillDir)) {
    console.error(`错误: 目录已存在: ${skillDir}`)
    process.exit(1)
  }

  // 创建目录结构
  fs.mkdirSync(skillDir, { recursive: true })
  fs.mkdirSync(path.join(skillDir, "references"), { recursive: true })
  fs.mkdirSync(path.join(skillDir, "examples"), { recursive: true })

  // 写 SKILL.md（用模板填充）
  const title = toTitle(name)
  const content = SKILL_TEMPLATE
    .replace(/\$\{name\}/g, name)
    .replace(/\$\{title\}/g, title)

  fs.writeFileSync(path.join(skillDir, "SKILL.md"), content, "utf8")

  // references 和 examples 加 .gitkeep
  fs.writeFileSync(path.join(skillDir, "references", ".gitkeep"), "")
  fs.writeFileSync(path.join(skillDir, "examples", ".gitkeep"), "")

  console.log(`✓ 已创建 skill 骨架:`)
  console.log(`  ${skillDir}/`)
  console.log(`  ├─ SKILL.md (${content.split("\n").length} 行，含 frontmatter + 模板占位符)`)
  console.log(`  ├─ references/ (空)`)
  console.log(`  └─ examples/ (空)`)
  console.log(``)
  console.log(`下一步:`)
  console.log(`  1. 编辑 SKILL.md，按模板填入各章节`)
  console.log(`  2. 深内容放 references/`)
  console.log(`  3. 运行 node scripts/validate-frontmatter.js ${skillDir}/SKILL.md`)
}

main()