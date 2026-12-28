// Enhance code blocks consistently, regardless of the containing page.
// Unenhanced <pre> elements remain fully readable when JavaScript is disabled.
(() => {
    const previewLines = 15
    let nextId = 0
    const canCopy = typeof navigator.clipboard?.writeText === 'function'

    function adaptPreview(pre, wrapper, viewport, toggle, previewHeight, lineHeight, padding) {
        if (!window.ResizeObserver) return

        // A grid shortcode identifies the columns; the content doesn't need an opt-in.
        const column = wrapper.closest('.layout-grid-entry')
        const parent = column?.parentElement
        if (!parent?.classList.contains('layout-grid') || parent.children.length !== 2) return

        const reference = [...parent.children].find(child => child !== column)
        if (!reference.classList.contains('layout-grid-entry') || reference.querySelector('pre')) return
        const layout = getComputedStyle(parent)
        if (!['flex', 'inline-flex', 'grid', 'inline-grid'].includes(layout.display)) return
        const alignment = getComputedStyle(reference).alignSelf
        const alignItems = alignment === 'auto' ? layout.alignItems : alignment
        if (!['start', 'flex-start', 'self-start'].includes(alignItems)) return

        let buttonHeight = toggle.getBoundingClientRect().height
        function update() {
            if (!pre.getClientRects().length || toggle.getAttribute('aria-expanded') === 'true') return
            const a = column.getBoundingClientRect(), b = reference.getBoundingClientRect()
            const beside = b.width > 0 && Math.abs(a.top - b.top) < 1 && (a.right <= b.left + 1 || b.right <= a.left + 1)
            const singleBlock = [...column.querySelectorAll('pre')].filter(el => el.getClientRects().length).length === 1
            if (!toggle.hidden) buttonHeight = toggle.getBoundingClientRect().height
            const available = beside && singleBlock
                ? viewport.getBoundingClientRect().height + b.bottom - a.bottom - (toggle.hidden ? buttonHeight : 0)
                : previewHeight
            const height = Math.max(previewHeight, Math.ceil(Math.round((available - padding) / lineHeight) * lineHeight + padding))
            const fits = height >= viewport.scrollHeight
            wrapper.style.setProperty('--code-preview-height', `${height}px`)
            wrapper.classList.toggle('code-block--collapsed', !fits)
            toggle.hidden = fits
        }
        const observer = new ResizeObserver(() => requestAnimationFrame(update))
        observer.observe(reference)
        observer.observe(viewport)
        observer.observe(parent)
        update()
    }

    function addCopyButton(pre, wrapper) {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'code-block__copy'
        button.setAttribute('aria-label', 'Copy code')
        button.title = 'Copy code'

        const status = document.createElement('span')
        status.className = 'visually-hidden'
        status.setAttribute('role', 'status')

        let resetTimer
        button.addEventListener('click', async () => {
            clearTimeout(resetTimer)
            status.textContent = ''
            button.removeAttribute('data-state')
            try {
                const code = (pre.querySelector('code') || pre).cloneNode(true)
                for (const marker of code.querySelectorAll('.conum')) marker.remove()
                await navigator.clipboard.writeText(code.textContent)
                button.dataset.state = 'copied'
                status.textContent = 'Code copied'
            } catch {
                button.dataset.state = 'failed'
                status.textContent = 'Copy failed. Select and copy the code manually.'
            }
            button.title = status.textContent
            resetTimer = setTimeout(() => {
                button.removeAttribute('data-state')
                button.title = 'Copy code'
                status.textContent = ''
            }, 2000)
        })

        wrapper.append(button, status)
    }

    function enhanceCodeBlocks(root = document) {
        for (const pre of root.querySelectorAll('pre')) {
            if (pre.closest('.code-block') || pre.matches(':focus-within') || !pre.getClientRects().length) continue

            const style = getComputedStyle(pre)
            const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5
            const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
            const previewHeight = Math.ceil(previewLines * lineHeight + padding)
            const expandable = pre.scrollHeight > previewHeight + 2
            if (!expandable && !canCopy) continue

            const wrapper = document.createElement('div')
            wrapper.className = 'code-block'
            wrapper.style.setProperty('--code-preview-height', `${previewHeight}px`)

            const viewport = document.createElement('div')
            viewport.className = 'code-block__viewport'
            // Chroma wraps its <pre> in .highlight; keep the background and
            // the syntax highlighting together, with the button outside it.
            const block = pre.parentElement.classList.contains('highlight') ? pre.parentElement : pre
            block.before(wrapper)
            wrapper.append(viewport)
            viewport.append(block)

            if (canCopy) addCopyButton(pre, wrapper)
            if (!expandable) continue

            do { nextId++ } while (document.getElementById(`code-block-${nextId}`))
            viewport.id = `code-block-${nextId}`

            const toggle = document.createElement('button')
            toggle.type = 'button'
            toggle.className = 'code-block__toggle'
            toggle.setAttribute('aria-controls', viewport.id)
            toggle.setAttribute('aria-expanded', 'false')
            toggle.textContent = 'Show full code'
            toggle.addEventListener('click', () => {
                const expanded = !wrapper.classList.toggle('code-block--collapsed')
                toggle.setAttribute('aria-expanded', String(expanded))
                toggle.textContent = expanded ? 'Show less' : 'Show full code'
            })
            wrapper.append(toggle)
            wrapper.classList.add('code-block--collapsed')
            adaptPreview(pre, wrapper, viewport, toggle, previewHeight, lineHeight, padding)
        }
    }

    // Code blocks inside closed native <details> have no measurable height yet.
    // Enhance them when the user opens the details element.
    document.addEventListener('toggle', event => {
        if (event.target.matches('details[open]')) enhanceCodeBlocks(event.target)
    }, true)

    // Unselected radio panels only have a measurable height once selected.
    document.addEventListener('change', event => {
        if (!event.target.matches('.content-tab-choice:checked')) return
        const panel = document.getElementById(event.target.getAttribute('aria-controls'))
        if (panel) enhanceCodeBlocks(panel)
    })

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => enhanceCodeBlocks())
    } else {
        // Wait until the deferred bundle has finished its synchronous setup.
        requestAnimationFrame(() => enhanceCodeBlocks())
    }
})()
