// taiyee OpenCode plugin entry.
//
// Single-skill design: AGENTS.md at root is the OpenCode runtime primary agent;
// skills/taiyee/SKILL.md is the Agent Skills protocol entry + OpenCode plugin
// skill discovery. Both install methods (npx skills add / local plugin ref)
// point at the same files — no mirror, no dual maintenance.

import fs from "node:fs"
import path from "node:path"
import process from "node:process"
import { fileURLToPath, pathToFileURL } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const pluginRoot = path.resolve(__dirname, "../..")
const agentFile = path.join(pluginRoot, "AGENTS.md")
const skillsDir = path.join(pluginRoot, "skills")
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

function registerSkills(config) {
  // Agent Skills protocol expects each skill to be a subdirectory containing SKILL.md.
  // Scan skills/ for subdirs; add each as a skill path.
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
      registerSkills(config)
    },
    tool: tools,
  }
}

export default ExtensionPlugin