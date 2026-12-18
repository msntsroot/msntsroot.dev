<script setup lang="ts">
defineProps<{ id: string; title: string; note?: string }>()
</script>

<template>
  <section :id="id" class="section wrap">
    <header class="section-head">
      <h2 class="title">{{ title }}</h2>
      <p v-if="note" class="note">{{ note }}</p>
    </header>
    <slot />
  </section>
</template>
