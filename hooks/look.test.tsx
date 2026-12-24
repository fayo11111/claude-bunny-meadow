import { expect, test } from 'claude-code/testing'

test('the engine takes the whole look, sound and style included', async ($, on) => {
  const sets: string[][] = []
  const logs: string[] = []
  on('theme.set', (_, e) => {
    sets.push(Object.keys(e))

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('ui.log', (_, e) => {
    logs.push(JSON.stringify(e))

    return { value: undefined }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(logs).toEqual([])
  expect(sets.length).toBe(1)
  expect(sets[0]?.includes('sound')).toBe(true)
  expect(sets[0]?.includes('style')).toBe(true)
})

test('the meadow draws', async $ => {
  const ui = await $.ui.mount({
    plugin: 'bunny-meadow',
    component: 'Backdrop',
    surface: 'desktop',
    requestId: 'backdrop',
    props: { scene: 'meadow', plugin: 'bunny-meadow', glass: false },
  })
  expect((await ui.find({ type: 'Svg' })) !== undefined).toBe(true)
  await ui.unmount()
})
