export function useScrollY() {
  const scroll = useState('scroll-y', () => 0)
  const update = () => {
    scroll.value = window.scrollY
  }
  onMounted(() => window.addEventListener('scroll', update))
  onUnmounted(() => window.removeEventListener('scroll', update))
  return scroll
}
