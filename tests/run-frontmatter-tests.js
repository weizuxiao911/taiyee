#!/usr/bin/env node
/**
 * 跑 tests/test-frontmatter-cases.json 中的所有用例
 *
 * 用法:
 *   node tests/run-frontmatter-tests.js
 *
 * 退出码:
 *   0 - 全部通过
 *   1 - 有失败
 *
 * 工作流程:
 *   1. 读取 tests/test-frontmatter-cases.json
 *   2. 对每个 case 写入临时 SKILL.md 到 tmp/
 *   3. 调用 src/tools/validate-frontmatter.js
 *   4. 比对实际输出与 expected_errors / expected_warnings
 *   5. 输出 PASS/FAIL 明细 + 总计
 */

import fs from "node:fs"
import path from "node:path"
import process from "node:process"
import { fileURLToPath } from "node:url"
import { spawnSync } from "node:child_process"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, "..")
const TEST_FILE = path.join(ROOT, "tests", "test-frontmatter-cases.json")
const VALIDATOR = path.join(ROOT, "src", "tools", "validate-frontmatter.js")
const TMP_DIR = path.join(ROOT, "tmp", "test-frontmatter")

const allCategories = ["valid_cases", "error_cases", "warning_cases"]

function setup() {
  if (!fs.existsSync(TMP_DIR)) {
    fs.mkdirSync(TMP_DIR, { recursive: true })
  }
}

function cleanup() {
  if (fs.existsSync(TMP_DIR)) {
    fs.rmSync(TMP_DIR, { recursive: true, force: true })
  }
}

function runValidator(skillPath) {
  const result = spawnSync("node", [VALIDATOR, skillPath], {
    encoding: "utf8",
  })
  return {
    stdout: result.stdout || "",
    stderr: result.stderr || "",
    exitCode: result.status,
  }
}

function checkMatch(actualOutput, expectedPatterns) {
  if (expectedPatterns.length === 0) {
    return { matched: true, missing: [] }
  }
  const missing = expectedPatterns.filter((pattern) => {
    // 兼容 ERROR: 和 WARN: 前缀
    const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const regex = new RegExp(escaped)
    return !regex.test(actualOutput)
  })
  return { matched: missing.length === 0, missing }
}

function resolveFrontmatter(testCase) {
  if (testCase.frontmatter === "GENERATE_LONG_BODY") {
    const header = "---\nname: writing-test\nversion: 0.1.0\ndescription: Use when x\n---\n\n"
    return header + "# line\n".repeat(600)
  }
  return testCase.frontmatter
}

function runCase(category, testCase) {
  const tmpFile = path.join(TMP_DIR, `${category}-${testCase.id}.md`)

  const frontmatter = resolveFrontmatter(testCase)
  const body = frontmatter.includes("\n# ")
    ? ""
    : "\n\n# Body\n\nTest body for this case."
  fs.writeFileSync(tmpFile, frontmatter + body, "utf8")

  // 运行校验器
  const { stdout, exitCode } = runValidator(tmpFile)

  // 比对 errors 和 warnings
  const errorCheck = checkMatch(stdout, testCase.expected_errors)
  const warningCheck = checkMatch(stdout, testCase.expected_warnings)

  // 退出码期望：error_cases 应该 exit 1，valid_cases 和 warning_cases 应该 exit 0
  let exitCodeOk = true
  if (category === "error_cases" && exitCode === 0) {
    exitCodeOk = false
  }
  if (category === "valid_cases" && exitCode !== 0) {
    exitCodeOk = false
  }
  if (category === "warning_cases" && exitCode !== 0) {
    exitCodeOk = false
  }

  return {
    id: testCase.id,
    category,
    description: testCase.description,
    passed:
      errorCheck.matched &&
      warningCheck.matched &&
      exitCodeOk,
    errorCheck,
    warningCheck,
    exitCode,
    expectedExitCode: category === "error_cases" ? 1 : 0,
  }
}

function main() {
  setup()

  const testData = JSON.parse(fs.readFileSync(TEST_FILE, "utf8"))
  const results = []

  for (const category of allCategories) {
    const cases = testData[category] || []
    for (const testCase of cases) {
      try {
        results.push(runCase(category, testCase))
      } catch (error) {
        results.push({
          id: testCase.id,
          category,
          description: testCase.description,
          passed: false,
          error: error.message,
        })
      }
    }
  }

  // 打印明细
  let passed = 0
  let failed = 0
  const byCategory = {}

  for (const r of results) {
    byCategory[r.category] = byCategory[r.category] || {
      passed: 0,
      failed: 0,
    }

    if (r.passed) {
      passed++
      byCategory[r.category].passed++
      console.log(`✓ [${r.category}] ${r.id}: ${r.description}`)
    } else {
      failed++
      byCategory[r.category].failed++
      console.log(`✗ [${r.category}] ${r.id}: ${r.description}`)
      if (r.error) {
        console.log(`    ERROR: ${r.error}`)
      }
      if (r.errorCheck && !r.errorCheck.matched) {
        console.log(
          `    缺少预期错误: ${r.errorCheck.missing.join(" / ")}`,
        )
      }
      if (r.warningCheck && !r.warningCheck.matched) {
        console.log(
          `    缺少预期警告: ${r.warningCheck.missing.join(" / ")}`,
        )
      }
      if (r.exitCode !== r.expectedExitCode) {
        console.log(
          `    退出码不匹配: 实际 ${r.exitCode}, 预期 ${r.expectedExitCode}`,
        )
      }
    }
  }

  console.log(``)
  console.log(`${"=".repeat(50)}`)
  console.log(`总计: ${results.length} 个用例`)
  console.log(`通过: ${passed}`)
  console.log(`失败: ${failed}`)
  for (const [cat, stat] of Object.entries(byCategory)) {
    console.log(`  ${cat}: ${stat.passed} 通过 / ${stat.failed} 失败`)
  }

  cleanup()

  process.exit(failed === 0 ? 0 : 1)
}

main()