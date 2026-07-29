// taiyee OpenCode plugin entry.
//
// Per the opencode-plugin-template convention, this file is the
// package.json.main entry. It dynamically scans the OpenCode
// plugin scope under src/ and registers any Agents, Skills and
// Tools it finds.
//
// Layout:
//
//   src/
//   ├── agents/    # optional — Agent definitions (*.md)
//   ├── skills/    # optional — Skill collections (<skill-name>/SKILL.md)
//   └── tools/     # optional — OpenCode custom tools (*.js, exports *Tool)
//
// taiyee itself is not an Agent and registers no Tool here by
// default. SKILL.md is the runtime capability entry: when present
// under src/skills/<name>/, it is registered as a Skill via
// config.skills.paths so that Agent runtimes loading the plugin
// also discover the SKILL.md collections.

import fs from "node:fs"
import path from "node:path"
import process from "node:process"
import { fileURLToPath, pathToFileURL } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const pluginRoot = path.resolve(__dirname, "../..")
const srcDir = path.join(pluginRoot, "src")
const agentsDir = path.join(srcDir, "agents")
const skillsDir = path.join(srcDir, "skills")
const toolsDir = path.join(srcDir, "tools")

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) return { frontmatter: {}, body: markdown.trimStart() }
  const frontmatter = {}
  for (const line of match[1].split("\n")) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const idx = trimmed.indexOf(":")
    if (idx <= 0) continue
    const key = trimmed.slice(0, idx).trim()
    const value = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "")
    frontmatter[key] = value
  }
  return { frontmatter, body: match[2].trimStart() }
}

function registerSkills(config) {
  if (!fs.existsSync(skillsDir)) return
  const entries = fs.readdirSync(skillsDir, { withFileTypes: true })
  const skillDirs = entries.filter((e) => e.isDirectory())
  if (skillDirs.length === 0) return
  config.skills ||= {}
  config.skills.paths ||= []
  for (const entry of skillDirs) {
    const skillPath = path.join(skillsDir, entry.name)
    if (!config.skills.paths.includes(skillPath)) {
      config.skills.paths.push(skillPath)
    }
  }
}

function registerAgents(config) {
  if (!fs.existsSync(agentsDir)) return
  config.agent ||= {}
  for (const fileName of fs.readdirSync(agentsDir).filter((n) => n.endsWith(".md"))) {
    const agentName = path.basename(fileName, ".md")
    const markdown = fs.readFileSync(path.join(agentsDir, fileName), "utf8")
    const { frontmatter, body } = parseFrontmatter(markdown)
    config.agent[agentName] = {
      ...config.agent[agentName],
      description: frontmatter.description || `${agentName} agent`,
      mode: frontmatter.mode || "subagent",
      color: frontmatter.color,
      prompt: body,
    }
  }
}

function camelToSnake(value) {
  return value
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
    .replace(/([a-z\d])([A-Z])/g, "$1_$2")
    .toLowerCase()
}

async function loadTools() {
  if (!fs.existsSync(toolsDir)) return {}
  const tools = {}
  const files = fs
    .readdirSync(toolsDir)
    .filter((n) => n.endsWith(".js") && !n.startsWith("."))
  for (const fileName of files) {
    const fullPath = path.join(toolsDir, fileName)
    try {
      const source = fs.readFileSync(fullPath, "utf8")
      if (!/from\s+["']@opencode-ai\/plugin["']/.test(source)) continue
      const module = await import(pathToFileURL(fullPath).href)
      for (const [exportName, value] of Object.entries(module)) {
        if (!exportName.endsWith("Tool")) continue
        if (!value || typeof value.execute !== "function" || !value.description) continue
        tools[camelToSnake(exportName.slice(0, -4))] = value
      }
    } catch (error) {
      process.stderr.write(`[taiyee] failed to load ${fileName}: ${error.message}\n`)
    }
  }
  return tools
}

export const ExtensionPlugin = async () => {
  const tools = await loadTools()
  return {
    config: async (config) => {
      registerSkills(config)
      registerAgents(config)
    },
    tool: tools,
  }
}

export default ExtensionPlugin