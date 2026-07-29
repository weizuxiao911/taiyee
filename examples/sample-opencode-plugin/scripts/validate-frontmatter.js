#!/usr/bin/env node
import { tool } from "@opencode-ai/plugin"
import fs from "node:fs"
import path from "node:path"
import process from "node:process"
import { fileURLToPath, pathToFileURL } from "node:url"

const REQUIRED_FIELDS = ["name", "version", "description"]
const NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)+$/
const VERB_SUFFIXES = [
  "ing", "ting", "ding", "ning", "ling", "ring", "sing",
  "ating", "izing", "ifying", "ruct", "ploy",
]
const NOUN_ONLY_BLACKLIST = [
  "skill", "tool", "helper", "report", "reports", "document", "file",
  "data", "script", "note", "notes", "list", "template",
]

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n/)
  if (!match) return null
  const frontmatter = {}
  const lines = match[1].split("\n")
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const idx = trimmed.indexOf(":")
    if (idx <= 0) continue
    const key = trimmed.slice(0, idx).trim()
    let value = trimmed.slice(idx + 1).trim()
    // YAML block scalar（key: | 或 key: >，可带 -/+ chomping）：消费后续缩进行
    if (/^[|>][+-]?$/.test(value)) {
      const folded = value.startsWith(">")
      const blockLines = []
      while (i + 1 < lines.length && /^[ \t]+\S/.test(lines[i + 1])) {
        i++
        blockLines.push(lines[i].trim())
      }
      value = folded ? blockLines.join(" ") : blockLines.join("\n")
    } else {
      value = value.replace(/^["']|["']$/g, "")
    }
    frontmatter[key] = value
  }
  return frontmatter
}

function validateFile(skillPath) {
  const errors = []
  const warnings = []
  if (!fs.existsSync(skillPath)) {
    return { errors: [`文件不存在: ${skillPath}`], warnings: [] }
  }
  const content = fs.readFileSync(skillPath, "utf8")
  const fm = parseFrontmatter(content)
  if (!fm) {
    errors.push("frontmatter 不存在或格式错误（应以 --- 开头和结尾）")
    return { errors, warnings }
  }
  for (const field of REQUIRED_FIELDS) {
    if (!fm[field] || fm[field].trim() === "") {
      errors.push(`必填字段缺失: ${field}`)
    }
  }
  if (fm.name && !NAME_PATTERN.test(fm.name)) {
    errors.push(`name 格式错误: "${fm.name}"（必须是 kebab-case 的 <verb>-<target> 风格）`)
  }
  if (fm.name) {
    const firstSegment = fm.name.split("-")[0]
    const hasVerbSuffix = VERB_SUFFIXES.some((s) => firstSegment.endsWith(s))
    const isNounOnly = NOUN_ONLY_BLACKLIST.some(
      (noun) => firstSegment === noun || fm.name.endsWith(`-${noun}`),
    )
    if (!hasVerbSuffix && isNounOnly) {
      errors.push(`name "${fm.name}" 是纯名词（必须以动词开头，如 writing-report、validating-input）`)
    }
  }
  if (fm.version && !/^\d+\.\d+\.\d+$/.test(fm.version)) {
    errors.push(`version 格式错误: "${fm.version}"（应为 MAJOR.MINOR.PATCH）`)
  }
  if (fm.description && !fm.description.startsWith("Use when")) {
    errors.push(`description 必须以 "Use when" 开头`)
  }
  if (fm.description && fm.description.length > 300) {
    warnings.push(`description 过长 (${fm.description.length} 字符，建议 ≤ 300)`)
  }
  if (fm.name) {
    const dirName = path.basename(path.dirname(path.resolve(skillPath)))
    if (dirName !== fm.name && dirName !== path.basename(skillPath, ".md")) {
      warnings.push(`name "${fm.name}" 与目录名 "${dirName}" 不一致（部分 runtime 会拒绝加载）`)
    }
  }
  const body = content.replace(/^---\n[\s\S]*?\n---\n/, "")
  const lineCount = body.split("\n").length
  if (lineCount > 500) {
    warnings.push(`SKILL.md 正文过长 (${lineCount} 行，建议 ≤ 500，深内容拆 references/)`)
  }
  return { errors, warnings }
}

function runValidation(target) {
  const files = []
  const stat = fs.statSync(target)
  if (stat.isFile()) {
    files.push(target)
  } else if (stat.isDirectory()) {
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          if (entry.name === "node_modules" || entry.name.startsWith(".")) continue
          walk(full)
        } else if (entry.name === "SKILL.md") {
          files.push(full)
        }
      }
    }
    walk(target)
  } else {
    throw new Error(`路径无效: ${target}`)
  }
  return files.map((f) => ({ file: f, ...validateFile(f) }))
}

export const validateFrontmatterTool = tool({
  description: "校验 SKILL.md 的 frontmatter（必填字段、name 格式、version 格式、description 约定、正文长度）。可传入文件或目录（递归扫描）。",
  args: {
    target: tool.schema.string().describe("SKILL.md 文件路径或包含 SKILL.md 的目录路径"),
  },
  async execute(args) {
    const results = runValidation(args.target)
    const errors = results.reduce((acc, r) => acc + r.errors.length, 0)
    const warnings = results.reduce((acc, r) => acc + r.warnings.length, 0)
    const lines = [`校验 ${results.length} 个文件，错误 ${errors}，警告 ${warnings}`]
    for (const item of results) {
      const status = item.errors.length === 0 ? "OK" : "FAIL"
      lines.push(`${status} ${item.file}`)
      for (const err of item.errors) lines.push(`  ERROR: ${err}`)
      for (const w of item.warnings) lines.push(`  WARN:  ${w}`)
    }
    return {
      title: "Frontmatter Validation",
      output: lines.join("\n"),
      metadata: { totalFiles: results.length, errors, warnings },
    }
  },
})

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const targets = process.argv.slice(2)
  if (targets.length === 0) {
    console.error("用法: node scripts/validate-frontmatter.js <path> [path...]")
    process.exit(1)
  }
  let results
  try {
    results = targets.flatMap((t) => runValidation(t))
  } catch (err) {
    console.error(String(err.message || err))
    process.exit(1)
  }
  let totalErrors = 0
  let totalWarnings = 0
  for (const item of results) {
    const status = item.errors.length === 0 ? "✓" : "✗"
    console.log(`\n${status} ${item.file}`)
    for (const err of item.errors) console.log(`  ERROR: ${err}`)
    for (const w of item.warnings) console.log(`  WARN:  ${w}`)
    totalErrors += item.errors.length
    totalWarnings += item.warnings.length
  }
  console.log(`\n${"=".repeat(50)}`)
  console.log(`校验完成: ${results.length} 个文件`)
  console.log(`错误: ${totalErrors}, 警告: ${totalWarnings}`)
  if (totalErrors > 0) process.exit(1)
}
