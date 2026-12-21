const fs = require('fs')
async function main() {
  const { PDFParse } = await import('pdf-parse')
  const files = process.argv.slice(2)
  for (const f of files) {
    const buf = fs.readFileSync(f)
    const parser = new PDFParse({ data: new Uint8Array(buf) })
    const result = await parser.getText()
    const out = f.replace(/\.pdf$/i, '') + '.txt'
    fs.writeFileSync(out, result.text)
    console.log(f, '->', out, result.text.length, 'chars')
    await parser.destroy()
  }
}
main().catch(e => { console.error(e); process.exit(1) })
