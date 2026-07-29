#!/usr/bin/env node
import { tool } from "@opencode-ai/plugin"
import fs from "node:fs"
import path from "node:path"
import process from "node:process"
import { fileURLToPath, pathToFileURL } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const TAIYEE_ROOT = path.resolve(__dirname, "../..")
const PLUGIN_ROOT = path.resolve(__dirname, "../../..")
const TEMPLATES_DIR = path.join(TAIYEE_ROOT, "templates")

const SUPPORTED_TYPES = ["opencode-plugin", "skill", "mcp-server", "cli-tool"]
const NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)+$/

function toTitle(skillName) {
  return skillName
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ")
}

function render(tpl, vars) {
  return tpl.replace(/\$\{(\w+)\}/g, (_, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : "",
  )
}

function parseArgs(argv) {
  const args = { name: null, type: "opencode-plugin", targetPath: null }
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i]
    if (a === "--type" && i + 1 < argv.length) args.type = argv[++i]
    else if (a === "--path" && i + 1 < argv.length) args.targetPath = argv[++i]
    else if (!a.startsWith("--")) args.name = a
  }
  return args
}

function copyTemplate(srcDir, destDir, vars) {
  fs.mkdirSync(destDir, { recursive: true })
  const entries = fs.readdirSync(srcDir, { withFileTypes: true })
  for (const entry of entries) {
    const s = path.join(srcDir, entry.name)
    const destName = render(entry.name, vars)
    const d = path.join(destDir, destName)
    if (entry.isDirectory()) {
      copyTemplate(s, d, vars)
    } else {
      const content = fs.readFileSync(s, "utf8")
      fs.writeFileSync(d, render(content, vars), "utf8")
    }
  }
}

function gitkeepIfEmpty(dir) {
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, ".gitkeep"), "")
}

function runScaffold({ name, type, targetPath }) {
  if (!name) throw new Error("缺少必填参数: name")
  if (!NAME_PATTERN.test(name)) {
    throw new Error(`产物名 "${name}" 格式错误，要求 kebab-case 的 <verb-target> 风格`)
  }
  if (!SUPPORTED_TYPES.includes(type)) {
    throw new Error(`不支持的产物形态: ${type}（支持: ${SUPPORTED_TYPES.join(", ")})`)
  }
  const baseDir = targetPath || process.cwd()
  const dest = path.resolve(baseDir, name)
  if (fs.existsSync(dest)) throw new Error(`目录已存在: ${dest}`)

  const vars = {
    name,
    title: toTitle(name),
    type,
    year: new Date().getFullYear(),
  }

  // 类型 → 模板目录
  const srcTemplateDir = path.join(TEMPLATES_DIR, type)
  if (!fs.existsSync(srcTemplateDir)) {
    throw new Error(`模板不存在: ${srcTemplateDir}`)
  }

  // 复制模板文件
  copyTemplate(srcTemplateDir, dest, vars)

  // opencode-plugin 形态：额外补 .gitkeep 占位，让用户能直接 add 空目录
  if (type === "opencode-plugin") {
    gitkeepIfEmpty(path.join(dest, "src", "agents"))
  }

  return {
    dest,
    type,
    files: listFiles(dest).length,
  }
}

function listFiles(dir, prefix = "") {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git") continue
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      out.push(...listFiles(p, prefix + entry.name + "/"))
    } else {
      out.push(prefix + entry.name)
    }
  }
  return out
}

export const scaffoldArtifactTool = tool({
  description: "按产物形态（opencode-plugin | skill | mcp-server | cli-tool）从 templates/ 生成产物骨架。生成结果遵循 opencode-plugin-template 封装格式。",
  args: {
    name: tool.schema.string().describe("产物名，kebab-case 的 <verb-target> 风格，如 writing-weekly-report"),
    type: tool.schema
      .string()
      .describe("产物形态：opencode-plugin（默认）| skill | mcp-server | cli-tool")
      .optional(),
    targetPath: tool.schema.string().describe("目标父目录，默认 process.cwd()").optional(),
  },
  async execute(args) {
    const type = args.type || "opencode-plugin"
    const result = runScaffold({ name: args.name, type, targetPath: args.targetPath })
    return {
      title: `Artifact scaffolded: ${args.name} (${type})`,
      output: `✓ 已创建 ${result.dest}\n  共 ${result.files} 个文件\n\n下一步：\n  1. 编辑 SKILL.md 填各章节\n  2. 按形态补具体实现\n  3. 跑 node src/tools/validate-frontmatter.js ${result.dest} 校验`,
      metadata: result,
    }
  },
})

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = parseArgs(process.argv)
  let result
  try {
    result = runScaffold(args)
  } catch (err) {
    console.error(`错误: ${err.message || err}`)
    process.exit(1)
  }
  console.log(`✓ 已创建产物骨架: ${args.type}`)
  console.log(`  路径: ${result.dest}`)
  console.log(`  文件数: ${result.files}`)
  console.log(``)
  console.log(`下一步:`)
  console.log(`  1. 编辑 SKILL.md，按模板填各章节`)
  console.log(`  2. 按形态补具体实现（agents/skills/tools）`)
  console.log(`  3. 跑 node src/tools/validate-frontmatter.js ${result.dest} 校验`)
}
