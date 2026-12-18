<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { render } from '../ascii3d'
import type { ShapeName } from '../types'

const props = withDefaults(defineProps<{ shapes: ShapeName[]; cols?: number; rows?: number; at?: number }>(), { cols: 64, rows: 30 })
const emit = defineEmits<{ show: [index: number] }>()

const HOLD = 5200, MORPH = 1100, FRAME = 1000 / 24
const root = ref<HTMLElement | null>(null)
let raf = 0, io: IntersectionObserver | undefined
let clock = 0, last = 0, shown = -1, eased = props.at ?? 0

function frame(): [from: number, to: number, progress: number] {
  const n = props.shapes.length, cycle = HOLD + MORPH
  if (props.at !== undefined) {
    const i = Math.min(Math.floor(eased), n - 1)
    return [i, Math.min(i + 1, n - 1), Math.max(0, Math.min(1, (eased - i - 0.28) / 0.44))]
  }
  if (n < 2) return [0, 0, 0]
  const i = Math.floor(clock / cycle) % n
  return [i, (i + 1) % n, Math.max(0, ((clock % cycle) - HOLD) / MORPH)]
}
function draw() {
  const [i, next, t] = frame()
  const mix = t * t * (3 - 2 * t)
  const spin = Math.sin(clock * 0.0011 - 0.7) * 0.75 + mix * Math.PI * 2
  const layers = render(props.shapes[i], props.shapes[next], mix, spin, props.cols, props.rows)
  layers.forEach((text, k) => (root.value!.children[k].textContent = text))
  const now = t > 0.5 ? next : i
  if (now !== shown) emit('show', (shown = now))
}
function tick(now: number) {
  raf = requestAnimationFrame(tick)
  const dt = now - last
  if (dt < FRAME - 2) return
  last = now
  clock += Math.min(dt, 100)
  if (props.at !== undefined) eased += Math.max(-0.05, Math.min(0.05, (props.at - eased) * 0.3))
  draw()
}

watch(() => [props.cols, props.rows], draw, { flush: 'post' })

onMounted(() => {
  draw()
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    watch(() => Math.round(props.at ?? 0), at => {
      eased = at
      draw()
    })
    return
  }
  io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf)
    if (e.isIntersecting) raf = requestAnimationFrame(tick)
  })
  io.observe(root.value!)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  io?.disconnect()
})
</script>

<template>
  <div ref="root" class="a3d" aria-hidden="true" :style="{ '--cols': cols, '--rows': rows }">
    <pre class="lo"></pre>
    <pre class="mid"></pre>
    <pre class="hi"></pre>
  </div>
</template>
