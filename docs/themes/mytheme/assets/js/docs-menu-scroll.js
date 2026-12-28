// Preserve the documentation menu's scroll position across full page loads.
// The menu and links stay usable without JavaScript or sessionStorage.
(() => {
    function revealMobileActive(panel) {
        const active = panel.querySelector('a[aria-current="page"]') || panel.querySelector('a.active')
        if (!active) {
            panel.scrollTop = 0
            return
        }

        // Give the selected entry context above and below it without scrolling
        // the page or changing the keyboard focus.
        const viewport = panel.getBoundingClientRect()
        const entry = active.getBoundingClientRect()
        panel.scrollTop += (entry.top + entry.bottom - viewport.top - viewport.bottom) / 2
    }

    const offcanvas = document.getElementById('docsMenuContent')
    if (offcanvas) {
        const panel = offcanvas.querySelector('.offcanvas-body')
        // The panel is already laid out when the opening transition begins.
        offcanvas.addEventListener('show.bs.offcanvas', () => revealMobileActive(panel))
    }

    const nativePanel = document.querySelector('.native-navigation .navigation-panel-scroll.docs-sidebar')
    if (nativePanel) {
        const disclosure = nativePanel.closest('details')
        disclosure.addEventListener('toggle', () => {
            if (disclosure.open) revealMobileActive(nativePanel)
        })
    }

    // Only the desktop sidebar persists its scroll position across page loads.
    const nav = document.querySelector('.docs-layout > .docs-sidebar > nav')
    if (!nav || !nav.getClientRects().length) return
    const menu = nav.parentElement

    const key = `heimdall:docs-menu-scroll:${nav.dataset.scrollKey}`
    try {
        const stored = sessionStorage.getItem(key)
        const offset = Number(stored)
        if (stored !== null && Number.isFinite(offset) && offset >= 0) {
            menu.scrollTop = offset
        }
    } catch {
        // Storage can be disabled; active-link visibility still works.
    }

    const active = menu.querySelector('a.active')
    if (!active || active === menu.querySelector('a')) {
        // Overview pages and the first menu entry should start at the top,
        // not inherit a deep scroll position from another page.
        menu.scrollTop = 0
    } else {
        // Keep the saved context when possible, but always reveal the active
        // page if it falls outside the visible menu.
        const viewport = menu.getBoundingClientRect()
        const entry = active.getBoundingClientRect()
        const style = getComputedStyle(menu)
        const top = viewport.top + parseFloat(style.scrollPaddingTop)
        const bottom = viewport.bottom - parseFloat(style.scrollPaddingBottom)
        if (entry.top < top) {
            menu.scrollTop -= top - entry.top
        } else if (entry.bottom > bottom) {
            menu.scrollTop += entry.bottom - bottom
        }
    }

    window.addEventListener('pagehide', () => {
        try {
            sessionStorage.setItem(key, String(menu.scrollTop))
        } catch {
            // Persisting the position is optional.
        }
    })
})()
