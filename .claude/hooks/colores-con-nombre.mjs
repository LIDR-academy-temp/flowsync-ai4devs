// Lógica de colores-con-nombre.sh. Va en un fichero aparte y no en `node -e`
// porque Git Bash en Windows se come las barras invertidas de los argumentos
// que pasa a node.exe, y con ellas todas las expresiones regulares.
let raw = ""
process.stdin.on("data", (c) => (raw += c))
process.stdin.on("end", () => {
  let input
  try { input = JSON.parse(raw) } catch { process.exit(0) }

  const ti = input.tool_input || {}
  const file = String(ti.file_path || "").replace(/\\/g, "/")
  if (!/(^|\/)frontend\/src\//.test(file)) process.exit(0)
  if (/(^|\/)frontend\/src\/index\.css$/.test(file)) process.exit(0)

  const escrito = [ti.content, ti.new_string, ...(ti.edits || []).map((e) => e.new_string)]
    .filter((t) => typeof t === "string")
    .join("\n")
  if (!escrito) process.exit(0)

  const PALETA = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
  const UTIL = "bg|text|border(?:-[trblxyse])?|ring|ring-offset|outline|divide|from|via|to|fill|stroke|shadow|decoration|accent|caret|placeholder"
  const reglas = [
    /(?<![\w&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g,
    new RegExp(`\\b(?:${UTIL})-(?:${PALETA})-(?:50|[1-9]00|950)\\b`, "g"),
    new RegExp(`\\b(?:${UTIL})-(?:white|black)\\b`, "g"),
    /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/g,
  ]

  const hallazgos = []
  escrito.split(/\r?\n/).forEach((linea) => {
    for (const re of reglas) {
      for (const m of linea.matchAll(re)) {
        hallazgos.push(`  ${m[0]}   en: ${linea.trim().slice(0, 120)}`)
      }
    }
  })
  if (hallazgos.length === 0) process.exit(0)

  const rel = file.replace(/^.*?(frontend\/src\/)/, "$1")
  const lista = hallazgos.slice(0, 10).join("\n") +
    (hallazgos.length > 10 ? `\n  …y ${hallazgos.length - 10} más` : "")

  const contexto = [
    `AVISO de colores-con-nombre.sh: acabas de escribir ${hallazgos.length} color(es) a pelo en ${rel}:`,
    lista,
    "En frontend/src/ el color sale de los tokens de frontend/src/index.css (bg-primary, text-muted-foreground, bg-destructive, border-border...).",
    "Sustituye el valor por el token que corresponda. Si no existe ninguno que sirva, añádelo en index.css (en :root y en .dark) y úsalo por su nombre.",
    "No es un bloqueo: si el literal está justificado, dilo en la respuesta.",
  ].join("\n")

  process.stdout.write(JSON.stringify({
    systemMessage: `colores-con-nombre: ${hallazgos.length} color(es) a pelo en ${rel}`,
    hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: contexto },
  }))
  process.exit(0)
})
