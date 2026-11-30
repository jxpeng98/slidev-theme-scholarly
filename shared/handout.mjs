// Shared by the CLI and the handout page; keep URL and command options identical.
export function handoutOptions(input = {}) {
  const choice = (name, fallback, allowed) => {
    const value = input[name] ?? fallback
    if (!allowed.includes(value)) throw new Error(`${name} must be one of: ${allowed.join(', ')}.`)
    return value
  }
  const audience = choice('audience', 'student', ['student', 'teacher'])
  const layout = choice('layout', 'notes', ['notes', 'compact'])
  const paper = choice('paper', 'a4', ['a4', 'letter'])
  const perPage = Number(input.perPage ?? 4)
  if (![2, 4, 6].includes(perPage)) throw new Error('perPage must be 2, 4 or 6.')
  if (audience === 'teacher' && layout === 'compact') throw new Error('Teacher notes need layout=notes so long notes can continue onto the next page.')
  const speakerNotes = input.speakerNotes === true || input.speakerNotes === 'true'
  if (speakerNotes && audience !== 'teacher') throw new Error('--speaker-notes requires --audience teacher.')
  return { audience, layout, paper, perPage, speakerNotes }
}

// Resolve at view creation: Slidev's shared printRange can be initialized before routing.
export function handoutRange(total, range) {
  if (range === undefined || range === null || range === '') return Array.from({ length: total }, (_, i) => i + 1)
  const value = String(range).replace(/\s/g, '')
  if (!/^\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*$/.test(value)) throw new Error('range must use slide numbers such as 1,3-5.')
  const intervals = value.split(',').map(part => {
    const [start, end = start] = part.split('-').map(Number)
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 1 || end < start)
      throw new Error('range must contain positive slide numbers in ascending ranges.')
    return [start, end]
  })
  return Array.from({ length: total }, (_, i) => i + 1).filter(no => intervals.some(([start, end]) => no >= start && no <= end))
}

export function parseHandoutArgs(args, defaultEntry = 'slides.md') {
  const valued = new Set(['audience', 'layout', 'paper', 'per-page', 'output', 'range', 'wait', 'timeout', 'executable-path'])
  const options = {}
  let entry
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (!arg.startsWith('-')) {
      if (entry) throw new Error(`Unexpected argument: ${arg}`)
      entry = arg
      continue
    }
    if (arg === '--speaker-notes') {
      options.speakerNotes = true
      continue
    }
    const [name, ...inline] = arg.replace(/^--/, '').split('=')
    if (!valued.has(name)) throw new Error(`Unknown handout option: ${arg}`)
    const value = inline.length ? inline.join('=') : args[++i]
    if (!value || value.startsWith('--')) throw new Error(`Missing value for --${name}.`)
    options[name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = value
  }
  for (const name of ['wait', 'timeout']) {
    if (options[name] === undefined) continue
    options[name] = Number(options[name])
    if (!Number.isFinite(options[name]) || options[name] < (name === 'timeout' ? 1 : 0))
      throw new Error(`${name} must be a ${name === 'timeout' ? 'positive' : 'non-negative'} number.`)
  }
  handoutRange(0, options.range)
  return { entry: entry ?? defaultEntry, ...options, ...handoutOptions(options) }
}
