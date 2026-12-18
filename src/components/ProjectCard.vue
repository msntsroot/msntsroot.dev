<script setup lang="ts">
import DialogBox from './DialogBox.vue'
import ExtLink from './ExtLink.vue'
import type { Project, Visibility } from '../types'

defineProps<{ project: Project }>()

const labels: Partial<Record<Visibility, string>> = { open: 'código aberto', product: 'no ar' }
</script>

<template>
  <DialogBox as="article" :title="project.title" class="project">
    <p v-if="project.role || labels[project.visibility]" class="meta project-head">
      <span>{{ project.role }}</span>
      <span v-if="labels[project.visibility]" :class="['badge', project.visibility]">{{ labels[project.visibility] }}</span>
    </p>
    <p>{{ project.description }}</p>

    <p v-if="project.highlight"><span class="meta">o desafio: </span>{{ project.highlight }}</p>
    <p v-if="project.outcome"><span class="meta">resultado: </span>{{ project.outcome }}</p>

    <ul v-if="project.stack?.length" class="chips">
      <li v-for="s in project.stack" :key="s">{{ s }}</li>
    </ul>
    <p v-if="project.visibility === 'private'" class="meta">Detalhes técnicos em conversa, respeitando o NDA.</p>

    <template v-if="project.visibility !== 'private'" #buttons>
      <ExtLink v-if="project.siteUrl" class="btn" :href="project.siteUrl">Ver produto ↗</ExtLink>
      <ExtLink v-if="project.repoUrl" class="btn ghost" :href="project.repoUrl">Código ↗</ExtLink>
    </template>
  </DialogBox>
</template>
