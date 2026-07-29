// taiyee OpenCode plugin entry.
//
// Single-skill design: AGENTS.md (root) is the OpenCode runtime primary agent;
// SKILL.md (root) is the Agent Skills protocol entry + OpenCode plugin skill
// discovery. Both install methods (npx skills add / local plugin reference)
// point at the same files — no mirror, no skills/ wrapper.

import fs from "node:fs"
import path from "node:path"
import process from "node:process"
import { fileURLToPath, pathToFileURL } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const pluginRoot = path.resolve(__dirname, "../..")
const agentFile = path.join(pluginRoot, "AGENTS.md")
const skillFile = path.join(pluginRoot, "SKILL.md")
const toolsDir = path.join(pluginRoot, "scripts")

function parseFrontmatter(markdown) {
  const match = markdown.match(/---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) return { frontmatter: {}, body: markdown.trimStart() }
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
  return { frontmatter, body: match[2].trimStart() }
}

function registerAgent(config) {
  if (!fs.existsSync(agentFile)) return
  const md = fs.readFileSync(agentFile, "utf8")
  const { frontmatter, body } = parseFrontmatter(md)
  const name = frontmatter.name || "taiyee"
  config.agent ||= {}
  config.agent[name] = {
    ...config.agent[name],
    description: frontmatter.description || `${name} agent`,
    mode: frontmatter.mode || "subagent",
    color: frontmatter.color,
    prompt: body,
  }
}

function registerSkill(config) {
  if (!fs.existsSync(skillFile)) return
  // Both install paths share the single root SKILL.md.
  // npx skills add reads this file as Agent Skills entry;
  // OpenCode runtime discovers it as a skill path.
  config.skills ||= {}
  config.skills.paths ||= []
  if (!config.skills.paths.includes(pluginRoot)) {
    config.skills.paths.push(pluginRoot)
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
  for (const fileName of fs.readdirSync(toolsDir).filter((n) => n.endsWith(".js") && !n.startsWith("."))) {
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
      registerAgent(config)
      registerSkill(config)
    },
    tool: tools,
  }
}

export default ExtensionPlugin