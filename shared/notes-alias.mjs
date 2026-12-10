import { statSync } from 'node:fs'
import path from 'node:path'

export function findProjectNotesComponent(entry) {
  const components = path.join(path.dirname(entry), 'components')
  return ['vue', 'ts', 'tsx', 'js', 'jsx', 'md']
    .map(extension => path.join(components, `Notes.${extension}`))
    .find(file => statSync(file, { throwIfNoEntry: false })?.isFile())
}
