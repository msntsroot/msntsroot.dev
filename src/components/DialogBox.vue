<script setup lang="ts">
withDefaults(defineProps<{ title: string; as?: string; level?: 2 | 3 }>(), { as: 'div', level: 3 })
</script>

<template>
  <component :is="as" v-drag class="tile box">
    <div class="frame">
      <component :is="`h${level}`" class="box-title">{{ title }}</component>
      <div v-if="$slots.default" class="out"><slot /></div>
      <div v-if="$slots.buttons" class="box-btns"><slot name="buttons" /></div>
    </div>
  </component>
</template>
