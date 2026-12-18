<script setup lang="ts">
withDefaults(defineProps<{ items: string[]; checked?: boolean; numbered?: boolean }>(), { checked: true, numbered: true })
</script>

<template>
  <ul class="well checks">
    <li v-for="(item, i) in items" :key="item" v-drag>
      <span class="mark" aria-hidden="true">{{ checked ? '[*]' : '[ ]' }}</span>
      <span v-if="numbered" class="num" aria-hidden="true">{{ i + 1 }}</span>
      <span class="name-of">{{ item }}</span>
    </li>
  </ul>
</template>
