<script setup lang="ts">
import { computed } from 'vue'
import { safeUrl } from '../utils/safeUrl'

const props = defineProps<{ href?: string }>()
const url = computed(() => safeUrl(props.href))
</script>

<template>
  <a v-if="url" :href="url" target="_blank" rel="noopener noreferrer">
    <slot />
  </a>
</template>
