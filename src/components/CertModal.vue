<script setup lang="ts">
import { nextTick, ref, shallowRef, watch } from 'vue'
import ExtLink from './ExtLink.vue'
import { slug } from '../utils/slug'
import type { Certification } from '../types'

const open = defineModel<Certification | null>({ required: true })

const dialog = ref<HTMLDialogElement | null>(null)
const size = ref({ w: 1600, h: 1131 })
const shown = shallowRef<Certification | null>(null)

const MAX_WAIT = 600
let request = 0

watch(open, async c => {
  const mine = ++request
  if (!c) return dialog.value?.close()
  const img = new Image()
  img.src = c.image ?? ''
  await Promise.race([img.decode().catch(() => {}), new Promise(done => setTimeout(done, MAX_WAIT))])
  if (mine !== request) return
  measure(img)
  shown.value = c
  await nextTick()
  if (mine === request && !dialog.value?.open) dialog.value?.showModal()
}, { flush: 'post' })

function measure(img: HTMLImageElement) {
  if (img.naturalWidth) size.value = { w: img.naturalWidth, h: img.naturalHeight }
}
</script>

<template>
  <dialog
    ref="dialog"
    class="viewer"
    aria-labelledby="viewer-title"
    :style="{ '--w': size.w, '--h': size.h }"
    @close="open = null"
    @click.self="open = null"
  >
    <div v-if="shown" class="viewer-win">
      <div class="bar">
        <span aria-hidden="true">feh: {{ slug(shown.name) }}.webp</span>
        <span aria-hidden="true">{{ size.w }}×{{ size.h }}</span>
        <button type="button" class="viewer-close" aria-label="Fechar" @click="open = null">[x]</button>
      </div>
      <img :key="shown.name" :src="shown.image" :alt="shown.alt" :width="size.w" :height="size.h" decoding="sync" @load="measure($event.target as HTMLImageElement)" />
      <div class="viewer-foot">
        <p>
          <strong id="viewer-title">{{ shown.name }}</strong>
          <span>{{ shown.issuer }}<template v-if="shown.date"> · {{ shown.date }}</template></span>
        </p>
        <ExtLink v-if="shown.verifyUrl" :href="shown.verifyUrl">verificar ↗</ExtLink>
      </div>
    </div>
  </dialog>
</template>
