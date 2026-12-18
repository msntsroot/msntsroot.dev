<script setup lang="ts">
import type { Skill } from '../types'

defineProps<{ items: Skill[] }>()
</script>

<template>
  <ul class="well checks levels">
    <li v-for="(s, i) in items" :key="s.name" v-drag>
      <span class="mark" aria-hidden="true">[*]</span>
      <span class="num" aria-hidden="true">{{ i + 1 }}</span>
      <span class="name-of">{{ s.name }}</span>
      <i class="level" aria-hidden="true" :style="{ '--level': `${s.level}%` }"></i>
      <span class="pct">{{ s.level }}%</span>
    </li>
  </ul>
</template>
