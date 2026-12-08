#!/usr/bin/env node
import {readdirSync, readFileSync} from 'node:fs'
import {join} from 'node:path'

const LOCALES_DIR = 'src/i18n/locales'

function flattenKeys(obj, prefix = '') {
  const keys = []
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k
    if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, full))
    } else {
      keys.push(full)
    }
  }
  return keys
}

const files = readdirSync(LOCALES_DIR).filter(f => f.endsWith('.json')).sort()
if (files.length < 2) {
  console.log(`ℹ️  Tylko ${files.length} locale – nie ma czego porównywać.`)
  process.exit(0)
}

const locales = files.map(f => {
  const name = f.replace('.json', '')
  const content = JSON.parse(readFileSync(join(LOCALES_DIR, f), 'utf-8'))
  return {name, keys: new Set(flattenKeys(content))}
})

const reference = locales[0]
let failed = false

for (const loc of locales.slice(1)) {
  const missing = [...reference.keys].filter(k => !loc.keys.has(k)).sort()
  const extra = [...loc.keys].filter(k => !reference.keys.has(k)).sort()

  if (missing.length > 0) {
    console.error(`❌ [${loc.name}] brakuje ${missing.length} kluczy:`)
    for (const k of missing.slice(0, 20)) console.error(`   - ${k}`)
    if (missing.length > 20) console.error(`   ... i ${missing.length - 20} więcej`)
    failed = true
  }
  if (extra.length > 0) {
    console.error(`❌ [${loc.name}] ma ${extra.length} nadmiarowych kluczy:`)
    for (const k of extra.slice(0, 20)) console.error(`   - ${k}`)
    if (extra.length > 20) console.error(`   ... i ${extra.length - 20} więcej`)
    failed = true
  }
}

if (failed) process.exit(1)
console.log(`✅ i18n key parity OK: ${locales.length} locales × ${reference.keys.size} keys`)