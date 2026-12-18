<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { profile } from '../data/profile'
import type { Chapter } from '../types'
import { usePhone } from '../utils/usePhone'
import Ascii3D from './Ascii3D.vue'
import Term from './Term.vue'

const props = defineProps<{ chapters: Chapter[] }>()

const THINK = 900, NEXT = 450

const me = profile.shell.split('@')[0]
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const phone = usePhone()
const chat = ref<HTMLElement | null>(null)
const talk = ref([{ chapter: 0, said: props.chapters[0].messages.length }])
const timers: number[] = []

const asked = computed(() => talk.value.map(t => props.chapters[t.chapter]))
const left = computed(() => props.chapters.map((c, i) => ({ ...c, i })).filter(c => !talk.value.some(t => t.chapter === c.i)))

async function ask(chapter: number) {
  const total = props.chapters[chapter].messages.length
  const at = talk.value.push({ chapter, said: still ? total : 0 }) - 1
  if (!still) {
    for (let n = 1; n <= total; n++) timers.push(window.setTimeout(() => (talk.value[at].said = n), THINK + (n - 1) * NEXT))
  }
  await nextTick()
  const fresh = chat.value?.querySelector<HTMLElement>('.exchange:last-child')
  if (!chat.value || !fresh) return
  fresh.focus({ preventScroll: true })
  const overflow = chat.value.getBoundingClientRect().bottom + 16 - innerHeight
  const free = fresh.getBoundingClientRect().top - (innerWidth > 700 ? 96 : 12)
  const move = Math.min(overflow, free)
  if (move > 0) scrollBy({ top: move, behavior: still ? 'instant' : 'smooth' })
}

onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div class="story">
    <Term cmd="tail -f historia.log" cwd="~/sobre" class="stage" aria-hidden="true">
      <div class="screen">
        <Ascii3D :shapes="asked.map(c => c.shape)" :at="asked.length - 1" :cols="phone ? 44 : 80" :rows="phone ? 25 : 46" />
      </div>
      <template #foot>
        <p class="pager">
          <span>historia.log</span>
          <i class="level" :style="{ '--level': `${(asked.length / chapters.length) * 100}%` }"></i>
          <span>{{ asked.length }}/{{ chapters.length }}</span>
        </p>
      </template>
    </Term>
    <div ref="chat" v-drag class="tile chat">
      <div class="bar" aria-hidden="true"><span>irssi: #sobre</span><span>2 online</span></div>
      <div class="chat-log" role="log" aria-label="Conversa sobre a minha história">
        <div v-for="(t, k) in talk" :key="t.chapter" class="exchange" tabindex="-1">
          <h3 class="topic">{{ chapters[t.chapter].note }}</h3>
          <div class="msg ask" :class="{ fresh: k }">
            <b>visitante</b>
            <p>{{ chapters[t.chapter].question }}</p>
          </div>
          <div class="msg say">
            <b>{{ me }}</b>
            <div class="answer">
              <p v-if="!t.said" class="typing">digitando</p>
              <p v-for="(m, n) in chapters[t.chapter].messages" :key="m" class="line" :class="{ sent: n < t.said }">{{ m }}</p>
            </div>
          </div>
        </div>
      </div>
      <div class="asks">
        <p class="asks-title">{{ left.length ? 'pergunte:' : 'Isso é tudo por aqui.' }}</p>
        <button v-for="c in left" :key="c.i" type="button" @click="ask(c.i)">{{ c.question }}</button>
        <a v-if="!left.length" href="#contato">Bora conversar?</a>
      </div>
    </div>
  </div>
</template>
