<script setup lang="ts">
import { HEIGHT, lettering } from '../lettering'

const props = defineProps<{ name: string }>()
const words = lettering(props.name)
</script>

<template>
  <span :class="{ 'sr-only': words }">{{ name }}</span>
  <span v-if="words" class="tag" aria-hidden="true">
    <svg v-for="(w, k) in words" :key="k" :viewBox="`-12 -16 ${w.width + 24} ${HEIGHT + 24}`" preserveAspectRatio="none" :style="{ aspectRatio: `${w.width + 24} / ${HEIGHT + 24}` }">
      <filter :id="`paint-${k}`" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="1" :seed="k + 3" />
        <feDisplacementMap in="SourceGraphic" scale="4" />
      </filter>
      <g :filter="`url(#paint-${k})`">
        <g v-for="(l, i) in w.letters" :key="i" :transform="`translate(${l.x} 0)`">
          <path :d="l.d" :style="{ '--i': i + k * 6 }" />
        </g>
      </g>
    </svg>
  </span>
</template>
