import { onBeforeUnmount, onMounted, ref } from 'vue'

export function usePhone() {
  const query = matchMedia('(max-width: 500px)')
  const phone = ref(query.matches)
  const update = () => (phone.value = query.matches)
  onMounted(() => query.addEventListener('change', update))
  onBeforeUnmount(() => query.removeEventListener('change', update))
  return phone
}
