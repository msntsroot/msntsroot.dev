<script setup lang="ts">
import { profile } from '../data/profile'
import ExtLink from './ExtLink.vue'

const email = `${profile.email.user}@${profile.email.domain}`
</script>

<template>
  <div class="cta">
    <a class="btn" :href="`mailto:${email}`">{{ email }}</a>
    <ExtLink v-for="l in profile.links" :key="l.label" class="btn ghost" :href="l.url"><span>{{ l.label }}<span class="ext"> ↗</span></span></ExtLink>
  </div>
</template>
