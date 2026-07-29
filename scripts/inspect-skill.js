#!/usr/bin/env node
/**
 * 列出 skill 目录结构与基本校验结果
 *
 * 用法:
 *   node scripts/inspect-skill.js <path>
 *
 * 示例:
 *   node scripts/inspect-skill.js examples/writing-daily-report/
 *   node scripts/inspect-skill.js examples/  # 列出所有
 *
 * 退出码:
 *   0 - 检查完成
 */

import fs from "node:fs"
import path from "node:path"
import process from "node:process"

function listDir(dir, prefix = "") {
  if (!fs.existsSync(dir)) return []
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const lines = []
  const sorted = entries.sort((a, b) => {
    if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1
    return a.name.localeCompare(b.name)
  })

  sorted.forEach((entry, idx) => {
    const isLast = idx === sorted.length - 1
    const connector = isLast ? "└─ " : "├─ "
    const fullPath = path.join(dir, entry.name)

    if (entry.isDirectory()) {
      lines.push(`${prefix}${connector}${entry.name}/`)
      const childPrefix = prefix + (isLast ? "   " : "│  ")
      lines.push(...listDir(fullPath, childPrefix))
    } else {
      const stat = fs.statSync(fullPath)
      const size = entry.name.endsWith(".md")
        ? ` (${stat.size} bytes)`
        : ""
      lines.push(`${prefix}${connector}${entry.name}${size}`)
    }
  })
  return lines
}

function inspectSkill(skillDir) {
  const result = {
    path: skillDir,
    name: path.basename(skillDir),
    structure: [],
    hasSkillMd: false,
    lineCount: 0,
    hasReferences: false,
    hasExamples: false,
    hasScripts: false,
    issues: [],
  }

  if (!fs.existsSync(skillDir)) {
    result.issues.push(`目录不存在: ${skillDir}`)
    return result
  }

  result.structure = listDir(skillDir)

  const skillMdPath = path.join(skillDir, "SKILL.md")
  if (fs.existsSync(skillMdPath)) {
    result.hasSkillMd = true
    result.lineCount = fs.readFileSync(skillMdPath, "utf8").split("\n").length
    if (result.lineCount > 500) {
      result.issues.push(`SKILL.md 过长 (${result.lineCount} 行，建议 ≤ 500)`)
    }
  } else {
    result.issues.push("缺少 SKILL.md")
  }

  result.hasReferences = fs.existsSync(path.join(skillDir, "references"))
  result.hasExamples = fs.existsSync(path.join(skillDir, "examples"))
  result.hasScripts = fs.existsSync(path.join(skillDir, "scripts"))

  return result
}

function formatReport(skill) {
  const lines = []
  lines.push(``)
  lines.push(`━━━ ${skill.name} ━━━`)
  lines.push(`path: ${skill.path}`)
  lines.push(``)
  lines.push(`structure:`)
  lines.push(...skill.structure)
  lines.push(``)
  lines.push(`checks:`)
  lines.push(`  ${skill.hasSkillMd ? "✓" : "✗"} SKILL.md (${skill.lineCount} 行)`)
  lines.push(`  ${skill.hasReferences ? "✓" : "·"} references/`)
  lines.push(`  ${skill.hasExamples ? "✓" : "·"} examples/`)
  lines.push(`  ${skill.hasScripts ? "✓" : "·"} scripts/`)

  if (skill.issues.length > 0) {
    lines.push(``)
    lines.push(`issues:`)
    for (const issue of skill.issues) {
      lines.push(`  ⚠ ${issue}`)
    }
  }

  return lines.join("\n")
}

function main() {
  const target = process.argv[2]
  if (!target) {
    console.error("用法: node scripts/inspect-skill.js <path>")
    process.exit(1)
  }

  const skills = []

  if (fs.statSync(target).isFile()) {
    console.error("请传入目录路径，不是文件")
    process.exit(1)
  }

  // 找出所有 skill 目录（含 SKILL.md 的目录）
  const findSkills = (dir) => {
    if (fs.existsSync(path.join(dir, "SKILL.md"))) {
      skills.push(dir)
      return
    }
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory() && !entry.name.startsWith(".")) {
        findSkills(path.join(dir, entry.name))
      }
    }
  }
  findSkills(target)

  if (skills.length === 0) {
    console.log(`未在 ${target} 下找到 skill 目录（含 SKILL.md 的目录）`)
    process.exit(0)
  }

  for (const skillDir of skills) {
    const skill = inspectSkill(skillDir)
    console.log(formatReport(skill))
  }
}

main()