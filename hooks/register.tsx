import type { Register, ThemeMessageRule, ThemeSetArgs, ThemeSound } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

// Strawberry milk by day, moonlit plum by night.
const { theme, problems } = makeColors({
  label: 'Bunny meadow',
  roles: { accent: '#c4577a', danger: '#b8323f', success: '#4f7f4a', warning: '#a8700f', pro: '#8560a8' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#fbf0ee',
        'surface-1': '#fdf6f3',
        'surface-2': '#fffbf9',
        'text-primary': '#43282f',
        'text-secondary': '#634550',
        'text-muted': '#755660',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#211c30',
        'surface-1': '#282238',
        'surface-2': '#2e2740',
        'surface-3': '#342c47',
        'text-primary': '#f8edf2',
        'text-secondary': '#dccbd7',
        'text-muted': '#baa8b8',
      },
    },
  },
})

// Raw message colors for each mode, which makeColors doesn't take.
const colors = {
  ...theme,
  inputs: {
    light: { ...theme.inputs.light, 'bg-user-message': '#f5b8c6', 'text-user-message': '#43282f' },
    dark: { ...theme.inputs.dark, 'bg-user-message': '#5a3f5e', 'text-user-message': '#fdf1f5' },
  },
} as const

// Her message: a bubble with two bunny ears on its top right corner.
const bunnyBubble: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fill: {
    vector: {
      viewBox: 96,
      slice: [46, 48, 18, 18],
      paths: [
        { d: 'M57 34C49 20 48 3 55 1C63 0 69 16 69 34Z', color: 'bg-user-message' },
        { d: 'M71 34C71 16 78 1 86 3C92 6 89 21 81 34Z', color: 'bg-user-message' },
        { d: 'M59 27C54 18 53 8 56 6C61 7 64 17 64 27Z', color: '#b56f8d' },
        { d: 'M75 27C76 17 81 8 85 8C87 11 84 20 79 27Z', color: '#b56f8d' },
        { d: 'M18 28H78A18 18 0 0 1 96 46V78A18 18 0 0 1 78 96H18A18 18 0 0 1 0 78V46A18 18 0 0 1 18 28Z', color: 'bg-user-message' },
      ],
    },
  },
  paddingTop: 38,
  paddingBottom: 11,
  paddingX: 18,
  shadow: { y: 2, blur: 8, color: '#5a2a3a33' },
}

// A music box in a breezy field, for whoever presses the speaker in the title bar.
const SOUND: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'pink', drone: true, gain: 0.1, filter: { type: 'lowpass', hz: 420, to: 800 } },
      { wave: 'bell', notes: ['C5', 'E5', 'G5', 'A5', 'D6'], scatter: 0.09, gain: 0.12, release: 2.4 },
    ],
    reverb: 0.4,
  },
  cues: {
    send: { layers: [{ wave: 'sine', notes: ['G5', 'C6'], step: 0.09, glide: 3, gain: 0.3, release: 0.16 }] },
    done: { layers: [{ wave: 'bell', notes: ['C5', 'E5', 'G5', 'C6'], step: 0.13, gain: 0.3, release: 1 }], reverb: 0.3 },
    ask: { layers: [{ wave: 'bell', notes: ['E5', 'A5'], step: 0.16, gain: 0.3, release: 0.8 }], reverb: 0.2 },
    error: { layers: [{ wave: 'sine', notes: ['E4', 'C4'], step: 0.18, gain: 0.3, release: 0.4 }] },
    click: { layers: [{ wave: 'bell', notes: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'], gain: 0.25, release: 0.9 }], reverb: 0.3 },
  },
}

const BASE: ThemeSetArgs = { colors, backdrop: { scene: 'meadow', glass: { blur: 14, opacity: 0.78 } } }

const STYLED: ThemeSetArgs = {
  ...BASE,
  style: {
    Text: { fontSize: 15, lineHeight: 25 },
    Heading: { fontFamily: ['serif'], fontWeight: 'semibold', color: 'text-accent' },
    UserMessage: bunnyBubble,
    AssistantMessage: {
      color: 'text-primary',
      backgroundColor: 'surface-2',
      borderColor: 'border-accent',
      borderWidth: 1,
      radius: 20,
      paddingX: 20,
      paddingY: 14,
    },
    ToolUse: { color: 'text-secondary', backgroundColor: 'surface-1', radius: 14, paddingX: 12, paddingY: 2 },
  },
}

const THINKING = ['Nibbling on a thought', 'Twitching my nose', 'Sniffing out clover', 'Following the white rabbit', 'Ears up, listening']

export const register: Register = on => {
  let turn = 0

  on('session.start', async ($, e, next) => {
    // After the plugins beneath, so this look wins over an older theme.
    const result = await next(e)

    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    // An older build refuses the whole set over `sound` or `style`.
    let set
    try {
      set = await $.theme.set({ ...STYLED, sound: SOUND })
    } catch (error) {
      $.ui.log(String(error))
      set = await $.theme.set(BASE)
    }

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return result
  })

  on('prompt.submit', ($, e, next) => {
    turn += 1

    return next(e)
  })

  // Only while thinking: the row still says what each step really does.
  on('ui.render', { component: 'Spinner' }, ($, e, next) =>
    e.props.mode === 'thinking' && e.props.message === null
      ? next({ ...e, props: { ...e.props, word: THINKING[turn % THINKING.length] ?? e.props.word } })
      : next(e),
  )

  on('ui.render', { component: 'Placeholder' }, ($, e, next) =>
    next({ ...e, props: { ...e.props, text: 'What shall we hop into today?' } }),
  )

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.plugin !== 'bunny-meadow' || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="A soft meadow where two bunnies cuddle under a rabbit moon" isInteractive />
  })
}
