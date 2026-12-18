<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import HeroSection from './components/HeroSection.vue'
import PageSection from './components/PageSection.vue'
import ProjectCard from './components/ProjectCard.vue'
import ContactLinks from './components/ContactLinks.vue'
import Ascii3D from './components/Ascii3D.vue'
import CheckList from './components/CheckList.vue'
import StoryChat from './components/StoryChat.vue'
import SkillBars from './components/SkillBars.vue'
import DialogBox from './components/DialogBox.vue'
import Term from './components/Term.vue'
import CertModal from './components/CertModal.vue'
import NavCat from './components/NavCat.vue'
import Wallpaper from './components/Wallpaper.vue'
import ExtLink from './components/ExtLink.vue'
import { slug } from './utils/slug'
import { usePhone } from './utils/usePhone'
import { buildTimeline } from './timeline'
import type { Certification } from './types'
import { profile } from './data/profile'
import { about } from './data/about'
import { skills } from './data/skills'
import { education } from './data/education'
import { certifications } from './data/certifications'
import { channel, social, socialIntro } from './data/social'
import { projects } from './data/projects'

const nav = [
  { id: 'sobre', label: 'sobre' },
  { id: 'projetos', label: 'projetos' },
  { id: 'stack', label: 'stack' },
  { id: 'formacao', label: 'formação' },
  { id: 'social', label: 'social' }
]

const filters = [
  { key: 'all', label: 'todos' },
  { key: 'product', label: 'no ar' },
  { key: 'open', label: 'abertos' }
].filter(f => {
  if (f.key === 'all') return true
  const n = projects.filter(p => p.visibility === f.key).length
  return n > 0 && n < projects.length
})

const phone = usePhone()

const filter = ref('all')
const shownProjects = computed(() =>
  filter.value === 'all' ? projects : projects.filter(p => p.visibility === filter.value)
)

const seen = ref(''), picked = ref('')
const active = computed(() => picked.value || seen.value)
const release = () => (picked.value = '')
const byHand = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const
let spy: IntersectionObserver | undefined
onMounted(() => {
  byHand.forEach(type => addEventListener(type, release, { passive: true }))
  if (!('IntersectionObserver' in window)) return
  spy = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) seen.value = e.target.id
      else if (seen.value === e.target.id) seen.value = ''
    }),
    { rootMargin: '-45% 0px -50% 0px' }
  )
  document.querySelectorAll('main > section[id], main > header[id]').forEach(s => spy?.observe(s))
})
onBeforeUnmount(() => {
  byHand.forEach(type => removeEventListener(type, release))
  spy?.disconnect()
})

const timeline = buildTimeline(education, certifications)

const stack = {
  main: skills.main.filter(s => s.name),
  also: skills.also.filter(s => s.name),
  learning: skills.learning.filter(Boolean)
}
const viewing = shallowRef<Certification | null>(null)

const year = new Date().getFullYear()
</script>

<template>
  <Wallpaper />

  <nav class="corner-nav" aria-label="Seções">
    <NavCat />
    <a
      v-for="(n, i) in nav"
      :key="n.id"
      :href="`#${n.id}`"
      class="nav-link"
      :class="{ on: active === n.id }"
      :style="{ '--i': i }"
      :aria-current="active === n.id ? 'location' : undefined"
      @click="picked = n.id"
    >
      {{ n.label }}
    </a>
  </nav>

  <main>
    <HeroSection />

    <section class="beliefs wrap tiles" aria-label="No que eu acredito">
      <DialogBox title="No que eu acredito" :level="2" class="motto-tile">
        <blockquote class="motto">{{ profile.motto }}</blockquote>
      </DialogBox>
      <DialogBox title="Meus pilares" class="pillars-tile">
        <CheckList :items="profile.pillars" :numbered="false" />
      </DialogBox>
      <DialogBox title="Meus valores" class="values-tile">
        <ul class="well list">
          <li v-for="v in profile.values" :key="v" v-drag>{{ v }}</li>
        </ul>
      </DialogBox>
    </section>

    <PageSection id="sobre" title="Sobre">
      <StoryChat :chapters="about.story" />
      <h3 class="sub">Fora do código</h3>
      <div class="hobbies">
        <Term v-for="h in about.hobbies" :key="h.title" as="article" :cmd="`cat ${slug(h.title)}.md`" cwd="~/hobbies" class="hobby">
          <h4 class="md">{{ h.title }}</h4>
          <Ascii3D :shapes="[h.shape]" :cols="phone ? 40 : 64" :rows="phone ? 22 : 30" />
          <p>{{ h.text }}</p>
        </Term>
      </div>
    </PageSection>

    <PageSection id="projetos" title="Projetos" note="todos no ar, é só clicar">
      <div v-if="filters.length > 1" class="tabs" role="group" aria-label="Filtrar projetos">
        <button
          v-for="f in filters"
          :key="f.key"
          type="button"
          :class="{ on: filter === f.key }"
          :aria-pressed="filter === f.key"
          @click="filter = f.key"
        >
          {{ f.label }}
        </button>
      </div>
      <div class="projects">
        <ProjectCard v-for="p in shownProjects" :key="p.title" :project="p" />
      </div>
    </PageSection>

    <PageSection id="stack" title="Stack">
      <div class="tiles stack">
        <DialogBox title="Dia a dia"><SkillBars :items="stack.main" /></DialogBox>
        <DialogBox title="Também"><SkillBars :items="stack.also" /></DialogBox>
        <DialogBox title="Aprendendo agora"><CheckList :items="stack.learning" :checked="false" /></DialogBox>
      </div>
    </PageSection>

    <PageSection id="formacao" title="Formação & certificações">
      <Term cmd="git log --graph" cwd="~/formacao">
        <ol class="log">
          <li v-for="t in timeline" :key="t.kind + t.title" :class="t.kind">
            <span class="log-year">{{ t.year }}</span>
            <span class="log-kind">{{ t.kind === 'cert' ? 'certificação' : 'formação' }}</span>
            <h3>
              <button v-if="t.cert" type="button" class="open-cert" aria-haspopup="dialog" @click="viewing = t.cert">{{ t.title }}</button>
              <template v-else>{{ t.title }}</template>
            </h3>
            <p>
              {{ t.detail }}
              <ExtLink v-if="t.verifyUrl" :href="t.verifyUrl">verificar ↗</ExtLink>
            </p>
          </li>
        </ol>
      </Term>
      <CertModal v-model="viewing" />
    </PageSection>

    <PageSection id="social" title="Iniciativas sociais">
      <div class="tiles social">
        <DialogBox title="Comunidade">
          <p>{{ socialIntro }}</p>
        </DialogBox>
        <DialogBox :title="channel.name">
          <p class="meta">YouTube · {{ channel.handle }}</p>
          <p>{{ channel.description }}</p>
          <template #buttons><ExtLink class="btn" :href="channel.url">Ver canal ↗</ExtLink></template>
        </DialogBox>
        <template v-if="social.length">
          <DialogBox v-for="s in social" :key="s.title" as="article" :title="s.title">
            <p class="meta">{{ s.org }} · {{ s.period }}</p>
            <p>{{ s.description }}</p>
            <p v-if="s.impact"><span class="meta">impacto: </span>{{ s.impact }}</p>
            <template v-if="s.url" #buttons><ExtLink class="btn" :href="s.url">Saiba mais ↗</ExtLink></template>
          </DialogBox>
        </template>
      </div>
    </PageSection>
  </main>

  <footer id="contato" class="footer wrap">
    <DialogBox title="Bora conversar?" :level="2">
      <template #buttons><ContactLinks /></template>
    </DialogBox>
    <p class="footer-sign">© {{ year }} {{ profile.name }} · sem cookies, sem rastreador, só um gato girando.</p>
  </footer>
</template>
