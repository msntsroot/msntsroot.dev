<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { profile } from '../data/profile'

withDefaults(defineProps<{ cmd: string; cwd?: string; as?: string }>(), { as: 'div', cwd: '~' })

const body = ref<HTMLElement | null>(null)
const probe = ref<HTMLElement | null>(null)
const size = ref('')
let ro: ResizeObserver | undefined
onMounted(() => {
  const measure = () => {
    const c = probe.value!.getBoundingClientRect()
    if (c.width) size.value = `${Math.floor(body.value!.clientWidth / c.width)}×${Math.floor(body.value!.clientHeight / c.height)}`
  }
  ro = new ResizeObserver(measure)
  ro.observe(body.value!)
  document.fonts?.ready.then(() => probe.value && measure())
})
onBeforeUnmount(() => ro?.disconnect())
</script>

<template>
  <component :is="as" v-drag class="tile">
    <div class="bar" aria-hidden="true"><span>{{ profile.shell }}: {{ cwd }}</span><span>{{ size }}</span></div>
    <div ref="body" class="term">
      <p class="prompt" aria-hidden="true">
        <span class="host">{{ profile.shell }}</span><span class="dir">{{ cwd }}</span><span class="git">git:(<em>main</em>)</span><b>❯</b> {{ cmd }}
      </p>
      <div class="out"><slot /></div>
      <slot name="foot"><p class="prompt" aria-hidden="true"><b>❯</b> <span class="cursor">&nbsp;</span></p></slot>
      <span ref="probe" class="probe" aria-hidden="true">&nbsp;</span>
    </div>
  </component>
</template>
