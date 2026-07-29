#!/usr/bin/env node
import { tool } from "@opencode-ai/plugin"
import fs from "node:fs"
import path from "node:path"
import process from "node:process"
import { fileURLToPath, pathToFileURL } from "node:url"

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
  return skillName.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
}

function runScaffold({ name, targetPath }) {
  if (!name) throw new Error("缺少必填参数: name")
  if (!NAME_PATTERN.test(name)) {
    throw new Error(`skill 名称 "${name}" 格式错误，要求 kebab-case 的 <verb>-<target> 风格`)
  }
  const baseDir = targetPath || process.cwd()
  const skillDir = path.resolve(baseDir, name)
  if (fs.existsSync(skillDir)) throw new Error(`目录已存在: ${skillDir}`)

  fs.mkdirSync(skillDir, { recursive: true })
  fs.mkdirSync(path.join(skillDir, "references"), { recursive: true })
  fs.mkdirSync(path.join(skillDir, "examples"), { recursive: true })

  const title = toTitle(name)
  const content = SKILL_TEMPLATE
    .replace(/\$\{name\}/g, name)
    .replace(/\$\{title\}/g, title)

  fs.writeFileSync(path.join(skillDir, "SKILL.md"), content, "utf8")
  fs.writeFileSync(path.join(skillDir, "references", ".gitkeep"), "")
  fs.writeFileSync(path.join(skillDir, "examples", ".gitkeep"), "")

  return { skillDir, lines: content.split("\n").length }
}

export const scaffoldSkillTool = tool({
  description: "创建 skill 目录骨架（SKILL.md 模板 + references/ + examples/）。用于太一 Phase 5 产出阶段。",
  args: {
    name: tool.schema.string().describe("skill 名，kebab-case 的 <verb>-<target> 风格，如 writing-weekly-report"),
    targetPath: tool.schema.string().describe("目标父目录路径，默认 process.cwd()").optional(),
  },
  async execute(args) {
    const result = runScaffold({ name: args.name, targetPath: args.targetPath })
    return {
      title: `Skill scaffold created: ${args.name}`,
      output: `✓ 已创建 ${result.skillDir}/\n  ├─ SKILL.md (${result.lines} 行模板)\n  ├─ references/ (空)\n  └─ examples/ (空)\n\n下一步：编辑 SKILL.md 填入各章节；验证可用 node src/tools/validate-frontmatter.js ${result.skillDir}/SKILL.md`,
      metadata: { skillDir: result.skillDir, lines: result.lines },
    }
  },
})

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const argv = process.argv.slice(2)
  let name = null
  let targetPath = null
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === "--path" && i + 1 < argv.length) targetPath = argv[++i]
    else if (!a.startsWith("--")) name = a
  }
  if (!name) {
    console.error("用法: node src/tools/scaffold-skill.js <skill-name> [--path <target-dir>]")
    process.exit(1)
  }
  let result
  try {
    result = runScaffold({ name, targetPath })
  } catch (err) {
    console.error(`错误: ${err.message || err}`)
    process.exit(1)
  }
  console.log(`✓ 已创建 skill 骨架:`)
  console.log(`  ${result.skillDir}/`)
  console.log(`  ├─ SKILL.md (${result.lines} 行，含 frontmatter + 模板占位符)`)
  console.log(`  ├─ references/ (空)`)
  console.log(`  └─ examples/ (空)`)
  console.log(``)
  console.log(`下一步:`)
  console.log(`  1. 编辑 SKILL.md，按模板填入各章节`)
  console.log(`  2. 深内容放 references/`)
  console.log(`  3. 运行 node src/tools/validate-frontmatter.js ${result.skillDir}/SKILL.md`)
}
