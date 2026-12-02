export function scrollToSection(id: string): void {
  document.getElementById(id)?.scrollIntoView({ behavior: 'auto', block: 'start' })
}
