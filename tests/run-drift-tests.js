#!/usr/bin/env node
/**
 * 漂移检测：太一自身、opencode-plugin 模板、sample-opencode-plugin 样例
 * 三处共享同一份 single-source 架构契约，本测试确保副本之间零漂移。
 *
 * 契约：
 * 1. scripts/validate-frontmatter.js、scripts/inspect-skill.js
 *    在太一 scripts/、模板 scripts/、example scripts/ 三处字节一致。
 * 2. .opencode/plugins/extension.js：太一与 example 必须是模板
 *    分别以 name=taiyee / name=sample-opencode-plugin 渲染的结果。
 * 3. 结构：模板与 example 均无 src/ 层，且都有 agents/ 与 scripts/。
 */
import fs from "node:fs"
import path from "node:path"
import process from "node:process"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, "..")
const TEMPLATE = path.join(ROOT, "templates", "opencode-plugin")
const EXAMPLE = path.join(ROOT, "examples", "sample-opencode-plugin")

let failures = 0

function check(label, ok, detail = "") {
  if (ok) {
    console.log(`✓ ${label}`)
  } else {
    failures++
    console.error(`✗ ${label}${detail ? `\n  ${detail}` : ""}`)
  }
}

function read(p) {
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null
}

// 1. 共享 scripts 三处字节一致
for (const name of ["validate-frontmatter.js", "inspect-skill.js"]) {
  const canonical = read(path.join(ROOT, "scripts", name))
  const tpl = read(path.join(TEMPLATE, "scripts", name))
  const ex = read(path.join(EXAMPLE, "scripts", name))
  check(`scripts/${name} 存在于三处`, canonical !== null && tpl !== null && ex !== null)
  if (canonical !== null) {
    check(`templates scripts/${name} 与太一 scripts/ 一致`, tpl === canonical,
      "不同步：改太一 scripts/ 后需同步模板副本（见 AGENTS.md 修改规则）")
    check(`examples scripts/${name} 与太一 scripts/ 一致`, ex === canonical,
      "不同步：改太一 scripts/ 后需同步 example 副本（见 AGENTS.md 修改规则）")
  }
}

// 1b. example-tool.js：模板与 example 字节一致（太一自身无此文件）
{
  const tpl = read(path.join(TEMPLATE, "scripts", "example-tool.js"))
  const ex = read(path.join(EXAMPLE, "scripts", "example-tool.js"))
  check("example-tool.js 存在于模板与 example", tpl !== null && ex !== null)
  if (tpl !== null && ex !== null) {
    check("example-tool.js 模板与 example 一致", tpl === ex,
      "不同步：改模板 scripts/example-tool.js 后需同步 example 副本")
  }
}

// 2. extension.js：实例必须是模板的精确渲染
const tplExt = read(path.join(TEMPLATE, ".opencode", "plugins", "extension.js"))
check("模板 extension.js 存在", tplExt !== null)
if (tplExt !== null) {
  check("模板 extension.js 不含旧式 ${title}/${year}/${type} 占位符", !/\$\{(title|year|type)\}/.test(tplExt))
  check("模板 extension.js 入口注释使用 {{name}} 占位符", tplExt.includes("// {{name}} OpenCode plugin entry."))
  check("模板 extension.js 错误日志保留运行时 ${fileName} 插值", tplExt.includes("[{{name}}] failed to load ${fileName}"))
  for (const [label, dir, name] of [
    ["太一", ROOT, "taiyee"],
    ["example", EXAMPLE, "sample-opencode-plugin"],
  ]) {
    const actual = read(path.join(dir, ".opencode", "plugins", "extension.js"))
    const expected = tplExt.replace(/\{\{name\}\}/g, name)
    check(`${label} extension.js 是模板按 name=${name} 的精确渲染`, actual === expected,
      "不同步：extension.js 结构变更需先改模板，再渲染同步到实例（见 AGENTS.md 修改规则）")
  }
}

// 3. 结构契约：无 src/ 层，agents/ 与 scripts/ 存在
for (const [label, dir] of [["模板", TEMPLATE], ["example", EXAMPLE]]) {
  check(`${label} 无 src/ 层`, !fs.existsSync(path.join(dir, "src")))
  check(`${label} 有 agents/ 目录`, fs.existsSync(path.join(dir, "agents")))
  check(`${label} 有 scripts/ 目录`, fs.existsSync(path.join(dir, "scripts")))
  check(`${label} 根 SKILL.md 存在`, fs.existsSync(path.join(dir, "SKILL.md")))
}
check("太一自身有 agents/ 目录", fs.existsSync(path.join(ROOT, "agents")))

console.log("")
if (failures > 0) {
  console.error(`漂移检测失败: ${failures} 项不一致`)
  process.exit(1)
}
console.log("漂移检测通过: 模板 / example / 太一自身零漂移")
