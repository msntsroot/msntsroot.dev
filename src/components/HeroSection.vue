<script setup lang="ts">
import { ref } from 'vue'
import { profile } from '../data/profile'
import type { ShapeName } from '../types'
import Ascii3D from './Ascii3D.vue'
import ContactLinks from './ContactLinks.vue'
import NameTag from './NameTag.vue'
import Term from './Term.vue'

const pieces: [ShapeName, string][] = [
  ['mobile', 'mobile'],
  ['chip', 'hardware'],
  ['laptop', 'codigo'],
  ['gear', 'automacao'],
  ['headphones', 'musica'],
  ['pencil', 'desenho'],
  ['dumbbell', 'constancia'],
  ['mug', 'cafe']
]
const piece = ref(0)
</script>

<template>
  <header id="topo" class="hero wrap tiles">
    <Term cmd="whoami" class="intro">
      <h1 class="name">
        <NameTag :name="profile.name" />
      </h1>
      <p class="md">{{ profile.role }}</p>
      <p>{{ profile.summary }}</p>
      <ContactLinks />
    </Term>
    <Term :cmd="`./render ${pieces[piece][1]}`" cwd="~/historia" class="screen-tile">
      <div
        class="screen"
        role="img"
        aria-label="Objetos 3D girando em ASCII, um virando o outro: celular, chip, notebook, engrenagem, fones de ouvido, lápis, halter e caneca de café"
      >
        <Ascii3D :shapes="pieces.map(p => p[0])" :cols="92" :rows="52" @show="piece = $event" />
      </div>
    </Term>
  </header>
</template>
