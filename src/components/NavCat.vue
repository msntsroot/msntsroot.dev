<script setup lang="ts">
const base = import.meta.env.BASE_URL
</script>

<template>
  <a href="#topo" class="nav-cat" aria-label="Voltar ao topo">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" :srcset="`${base}gato-parado.webp`" />
      <img :src="`${base}gato.webp`" alt="" width="164" height="110" draggable="false" />
    </picture>
  </a>
</template>
