import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'
import type { Checklist } from '../types'

const PANE = 'tiba-web-checklist'
const TITLE = 'Checklist'
const FILE = '/root/workspaces/tiba-web/TIBA-web/docs/checklist-guia-entrada.json'

const data = atom({ plugin: 'tiba-web-checklist', key: 'data' } as const, { sections: [] } as Checklist, { shape: 'checklist-1' })
const expanded = atom({ plugin: 'tiba-web-checklist', key: 'expanded' } as const, {} as Record<string, boolean>, { shape: 'expanded-1' })
let lastText = ''

async function load($: EngineInterface) {   // tem de ser uma função declarada no topo do ficheiro (regra do validador)
  let text = ''
  try { text = await $.fs.read(FILE) } catch {
    if (lastText !== '__missing__') { lastText = '__missing__'; await update($, data, () => ({ sections: [], error: 'Ficheiro não encontrado: ' + FILE })) }
    return
  }
  if (text === lastText) return
  lastText = text
  try {
    const parsed = JSON.parse(text) as Checklist
    await update($, data, () => ({ ...parsed, sections: parsed.sections ?? [] }))
  } catch (err) {
    await update($, data, old => ({ ...old, error: 'JSON inválido: ' + String(err) }))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'checklist', description: 'Abrir o painel da checklist' })
    await load($)
    $.clock.every(3000, () => load($))
    void $.ui.open({ id: PANE, title: TITLE })
    return next(e)
  })
  on('command.run', { command: 'checklist' }, async $ => {
    await load($)
    await $.ui.open({ id: PANE, title: TITLE })
    return { text: 'Painel aberto.' }
  })
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Progress } = $.ui.resolve(e)
    const list = await read($, data)
    const open = await read($, expanded)
    const all = list.sections.flatMap(s => s.items)
    const done = all.filter(i => i.done).length
    return (
      <Box flexDirection="column">
        <Text bold>{list.title ?? 'Checklist'} · {done}/{all.length}</Text>
        <Progress label="Progresso da checklist" value={done} max={all.length || 1} valueText={`${done} de ${all.length}`} color={done === all.length && all.length > 0 ? 'green' : 'yellow'} />
        {list.updated && <Text dimColor>Atualizado: {list.updated}</Text>}
        {list.note && <Text dimColor>{list.note}</Text>}
        {list.error && <Text color="red">{list.error}</Text>}
        <Box flexDirection="column" overflowY="scroll" paddingRight={3}>
          {list.sections.map(section => {
            const n = section.items.filter(i => i.done).length
            return (
              <Box flexDirection="column" marginTop={1}>
                <Text bold dimColor={n === section.items.length && n > 0}>{section.title} ({n}/{section.items.length})</Text>
                {section.items.map(item => (
                  <Box flexDirection="column">
                    {item.exemplo ? (
                      <Button
                        key={item.text}
                        plain
                        dimColor={item.done}
                        label={`${item.done ? '  ✔ ' : '  ☐ '}${item.text} ${open[item.text] ? '[▲ exemplo]' : '[▼ exemplo]'}`}
                        onPress={() => update($, expanded, cur => ({ ...cur, [item.text]: !cur[item.text] }))}
                      />
                    ) : (
                      <Text dimColor={item.done}>{item.done ? '  ✔ ' : '  ☐ '}{item.text}</Text>
                    )}
                    {item.exemplo && open[item.text] && <Text dimColor>      💡 {item.exemplo}</Text>}
                    {item.nota && <Text color="yellow">      ⚠ {item.nota}</Text>}
                    {item.fase && <Text color="cyan">      ⏳ {item.fase}</Text>}
                  </Box>
                ))}
              </Box>
            )
          })}
        </Box>
      </Box>
    )
  })
}
