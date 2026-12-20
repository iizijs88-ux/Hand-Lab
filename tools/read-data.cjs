// Display individual entries without editing the shipped lookup tables.
const id = process.argv[2] || 'pummel_red'
for (const file of ['faces', 'catalogue', 'prints', 'gear-catalogue']) {
  require('../extension/lib/' + file + '.js')
}
console.dir({
  id,
  printed: PrintedCards[id],
  reference: Faces[id],
  equipment: GearBook.entries[id],
  traits: PrintBook.traits[id],
  formatMask: PrintBook.legal[id],
  printings: Object.keys(PrintBook.ids).filter(code => PrintBook.ids[code] === id)
}, { depth: null })
