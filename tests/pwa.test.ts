import { describe, expect, it, vi } from 'vitest'
import { PUBLIC_FILES, pwaPlugin, serviceWorkerSource } from '../build/pwa'
import { setupPwa, useInstallPrompt } from '@/pwa'

describe('service worker generation', () => {
  it('lists the app shell and uses a versioned cache', () => {
    const source = serviceWorkerSource(['assets/a.js', 'index.html'], 'abc123')
    expect(source).toContain("const CACHE = 'pixel-logic-abc123'")
    expect(source).toContain('["./","assets/a.js","index.html"]')
    // Relative to the worker scope, so it works under a GitHub Pages sub-path.
    expect(source).toContain('self.registration.scope')
    expect(source).toContain('ignoreVary: true')
  })

  it('emits sw.js with every built file, the public files and index.html', () => {
    const plugin = pwaPlugin()
    const emitted: { fileName: string; source: string }[] = []
    const generate = plugin.generateBundle as unknown as (
      this: { emitFile: (file: { fileName: string; source: string }) => void },
      options: unknown,
      bundle: Record<string, unknown>,
    ) => void
    generate.call(
      { emitFile: (file) => emitted.push(file) },
      {},
      {
        'assets/index-1.js': {},
        'assets/index-1.js.map': {},
        'assets/index-1.css': {},
      },
    )
    expect(emitted).toHaveLength(1)
    expect(emitted[0]!.fileName).toBe('sw.js')
    const files = JSON.parse(/const FILES = (\[.*\])/.exec(emitted[0]!.source)![1]!) as string[]
    expect(files).toContain('assets/index-1.js')
    expect(files).not.toContain('assets/index-1.js.map')
    expect(files).toContain('index.html')
    for (const f of PUBLIC_FILES) expect(files).toContain(f)
  })

  it('changes the cache version when the files change', () => {
    const versionOf = (bundle: Record<string, unknown>) => {
      let source = ''
      const generate = pwaPlugin().generateBundle as unknown as (
        this: { emitFile: (file: { source: string }) => void },
        options: unknown,
        bundle: Record<string, unknown>,
      ) => void
      generate.call({ emitFile: (file) => (source = file.source) }, {}, bundle)
      return /pixel-logic-([0-9a-f]+)/.exec(source)![1]
    }
    expect(versionOf({ 'assets/a.js': {} })).not.toBe(versionOf({ 'assets/b.js': {} }))
  })
})

describe('install prompt', () => {
  it('offers installation when the browser allows it', async () => {
    setupPwa()
    const { canInstall, install, installed } = useInstallPrompt()
    expect(canInstall.value).toBeNull()

    const prompt = vi.fn().mockResolvedValue(undefined)
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt,
      userChoice: Promise.resolve({ outcome: 'accepted' as const }),
    })
    window.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(canInstall.value).not.toBeNull()

    await install()
    expect(prompt).toHaveBeenCalled()
    expect(installed.value).toBe(true)
    expect(canInstall.value).toBeNull()
  })
})
