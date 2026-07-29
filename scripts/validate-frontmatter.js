#!/usr/bin/env node
/**
 * 校验 SKILL.md 的 frontmatter 完整性
 *
 * 用法:
 *   node scripts/validate-frontmatter.js <path-to-SKILL.md>
 *   node scripts/validate-frontmatter.js examples/  # 校验整个目录
 *
 * 退出码:
 *   0 - 全部通过
 *   1 - 有校验失败
 */

import fs from "node:fs"
import path from "node:path"
import process from "node:process"

const REQUIRED_FIELDS = ["name", "version", "description"]
const NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)+$/
// 常见动词后缀（第三人称单数现在时 / 动名词）
const VERB_SUFFIXES = [
  "ing",
  "ting",
  "ding",
  "ning",
  "ling",
  "ring",
  "sing",
  "ting",
  "ating",
  "izing",
  "ifying",
  "ating",
  "ruct",
  "ploy",
]
// 黑名单：纯名词（即使格式正确也不应作为 skill 名）
const NOUN_ONLY_BLACKLIST = [
  "skill",
  "tool",
  "helper",
  "report",
  "reports",
  "document",
  "file",
  "data",
  "script",
  "note",
  "notes",
  "list",
  "template",
]

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n/)
  if (!match) return null

  const frontmatter = {}
  for (const line of match[1].split("\n")) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const idx = trimmed.indexOf(":")
    if (idx <= 0) continue
    const key = trimmed.slice(0, idx).trim()
    const value = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "")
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

  // 必填字段
  for (const field of REQUIRED_FIELDS) {
    if (!fm[field] || fm[field].trim() === "") {
      errors.push(`必填字段缺失: ${field}`)
    }
  }

  // name 格式
  if (fm.name && !NAME_PATTERN.test(fm.name)) {
    errors.push(
      `name 格式错误: "${fm.name}"（必须是 kebab-case 的 <verb>-<target> 风格）`,
    )
  }

  // name 必须是动词开头的 <verb>-<target> 风格，不能是纯名词
  if (fm.name) {
    const firstSegment = fm.name.split("-")[0]
    const hasVerbSuffix = VERB_SUFFIXES.some((suffix) =>
      firstSegment.endsWith(suffix),
    )
    const isNounOnly = NOUN_ONLY_BLACKLIST.some(
      (noun) => firstSegment === noun || fm.name.endsWith(`-${noun}`),
    )
    if (!hasVerbSuffix && isNounOnly) {
      errors.push(
        `name "${fm.name}" 是纯名词（必须以动词开头，如 writing-report、validating-input）`,
      )
    }
  }

  // version 格式（语义化版本）
  if (fm.version && !/^\d+\.\d+\.\d+$/.test(fm.version)) {
    errors.push(`version 格式错误: "${fm.version}"（应为 MAJOR.MINOR.PATCH）`)
  }

  // description 开头（区分大小写，约定 "Use when"）
  if (fm.description && !fm.description.startsWith("Use when")) {
    errors.push(`description 必须以 "Use when" 开头`)
  }

  // description 长度
  if (fm.description && fm.description.length > 300) {
    warnings.push(
      `description 过长 (${fm.description.length} 字符，建议 ≤ 300)`,
    )
  }

  // name 与目录名一致
  if (fm.name) {
    const dirName = path.basename(path.dirname(skillPath))
    if (dirName !== fm.name && dirName !== path.basename(skillPath, ".md")) {
      warnings.push(
        `name "${fm.name}" 与目录名 "${dirName}" 不一致（部分 runtime 会拒绝加载）`,
      )
    }
  }

  // 正文长度检查
  const body = content.replace(/^---\n[\s\S]*?\n---\n/, "")
  const lineCount = body.split("\n").length
  if (lineCount > 500) {
    warnings.push(`SKILL.md 正文过长 (${lineCount} 行，建议 ≤ 500，深内容拆 references/)`)
  }

  return { errors, warnings }
}

function main() {
  const target = process.argv[2]
  if (!target) {
    console.error("用法: node scripts/validate-frontmatter.js <path>")
    process.exit(1)
  }

  const files = []
  const stat = fs.statSync(target)

  if (stat.isFile()) {
    files.push(target)
  } else if (stat.isDirectory()) {
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) {
          walk(full)
        } else if (entry.name === "SKILL.md") {
          files.push(full)
        }
      }
    }
    walk(target)
  } else {
    console.error(`路径无效: ${target}`)
    process.exit(1)
  }

  if (files.length === 0) {
    console.log("未找到 SKILL.md 文件")
    process.exit(0)
  }

  let totalErrors = 0
  let totalWarnings = 0

  for (const file of files) {
    const { errors, warnings } = validateFile(file)
    const status = errors.length === 0 ? "✓" : "✗"
    console.log(`\n${status} ${file}`)

    for (const err of errors) {
      console.log(`  ERROR: ${err}`)
      totalErrors++
    }
    for (const warn of warnings) {
      console.log(`  WARN:  ${warn}`)
      totalWarnings++
    }
  }

  console.log(`\n${"=".repeat(50)}`)
  console.log(`校验完成: ${files.length} 个文件`)
  console.log(`错误: ${totalErrors}, 警告: ${totalWarnings}`)

  if (totalErrors > 0) {
    process.exit(1)
  }
}

main()