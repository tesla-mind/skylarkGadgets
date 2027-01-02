function blurActiveElement() {
  const activeElement = document.activeElement
  if (activeElement instanceof HTMLElement) activeElement.blur()
}

function resetAdminScrollPosition() {
  window.scrollTo(0, 0)
}

export function resetAdminViewport() {
  blurActiveElement()
  resetAdminScrollPosition()
  window.requestAnimationFrame(() => {
    if (document.activeElement === document.body || document.activeElement === document.documentElement) {
      resetAdminScrollPosition()
    }
    window.setTimeout(() => {
      if (document.activeElement === document.body || document.activeElement === document.documentElement) {
        resetAdminScrollPosition()
      }
    }, 120)
  })
}
