// Keep the most recently reached section active, even between visible headings.
// The TOC remains ordinary anchor links without JavaScript.
(() => {
    const toc = document.querySelector('.docs-toc')
    const mobile = document.querySelector('.docs-toc-mobile')
    const content = document.querySelector('.docs-content')
    if (!toc || !mobile || !content) return

    const summary = mobile.querySelector('summary')
    const label = summary.querySelector('.docs-toc-label')
    const defaultLabel = label.textContent.trim()

    mobile.addEventListener('click', event => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        if (event.target.closest('a[href^="#"]')) mobile.open = false
    })
    mobile.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !mobile.open) return
        event.preventDefault()
        mobile.open = false
        summary.focus({ preventScroll: true })
    })

    const byHeading = new Map()
    for (const link of [...toc.querySelectorAll('a[href^="#"]'), ...mobile.querySelectorAll('a[href^="#"]')]) {
        const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)))
        if (!heading || !content.contains(heading)) continue
        if (!byHeading.has(heading)) byHeading.set(heading, { heading, links: [] })
        byHeading.get(heading).links.push(link)
    }
    const entries = [...byHeading.values()]
    if (!entries.length) return

    let active = null
    let frame = null
    function update() {
        frame = null
        const visible = entries.filter(({ heading }) => heading.getClientRects().length)
        if (!visible.length) return

        // Use the same reading position as native fragment navigation.
        const offset = parseFloat(getComputedStyle(visible[0].heading).scrollMarginTop) + 1
        const root = document.scrollingElement
        const atEnd = root.scrollTop > 0 && root.scrollHeight - root.clientHeight - root.scrollTop <= 2
        let current = null
        for (const entry of visible) {
            if (!atEnd && entry.heading.getBoundingClientRect().top > offset) break
            current = entry
        }

        // Before the first section, the mobile control retains its default label.
        const title = current?.links[0].textContent.trim() || defaultLabel
        if (label.textContent !== title) {
            label.textContent = title
            summary.setAttribute('aria-label', title === defaultLabel ? title : `${defaultLabel}: ${title}`)
        }

        // Preserve the desktop TOC's initial first-section highlight.
        current ||= visible[0]
        if (active === current) return
        for (const link of active?.links || []) {
            link.classList.remove('active')
            link.removeAttribute('aria-current')
        }
        for (const link of current.links) {
            link.classList.add('active')
            link.setAttribute('aria-current', 'location')
        }
        active = current

        // Only scroll the desktop TOC, never the document or mobile disclosure.
        const link = current.links.find(link => !link.closest('details') && link.getClientRects().length)
        if (!link || toc.scrollHeight <= toc.clientHeight) return

        const bounds = toc.getBoundingClientRect()
        const item = link.getBoundingClientRect()
        const style = getComputedStyle(toc)
        const top = bounds.top + parseFloat(style.scrollPaddingTop)
        const bottom = bounds.bottom - parseFloat(style.scrollPaddingBottom)
        if (item.top < top) toc.scrollTop += item.top - top
        else if (item.bottom > bottom) toc.scrollTop += item.bottom - bottom
    }

    function schedule() {
        if (frame === null) frame = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('pageshow', schedule)
    // Expanding code or loading images can move the section boundaries.
    if (window.ResizeObserver) new ResizeObserver(schedule).observe(content)
    schedule()
})()
