import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ToolServiceLogo } from '@/components/ui/connector-logo'

describe('ToolServiceLogo', () => {
  const fallback = <span data-testid="fallback-glyph">wrench</span>

  it('renders a curated brand SVG for Slack and monochrome class for GitHub', () => {
    const { container, rerender } = render(
      <ToolServiceLogo fallback={fallback} subject={{ name: 'slack', title: 'Slack' }} />
    )

    const wrap = container.querySelector('[data-slot="tool-service-logo"]')
    expect(wrap?.getAttribute('data-service-logo')).toBe('slack')
    expect(wrap?.querySelector('svg')).not.toBeNull()
    expect(screen.queryByTestId('fallback-glyph')).toBeNull()

    rerender(<ToolServiceLogo fallback={fallback} subject={{ name: 'github', title: 'GitHub' }} />)
    const ghSvg = container.querySelector('[data-slot="tool-service-logo"] svg')
    expect(ghSvg?.getAttribute('class')).toContain('text-(--ui-text-secondary)')
  })

  it('renders a domain-bridged brand SVG for popular services like Cloudflare', () => {
    const { container } = render(
      <ToolServiceLogo
        fallback={fallback}
        subject={{ name: 'edge', title: 'Edge', url: 'https://mcp.cloudflare.com/mcp' }}
      />
    )

    expect(container.querySelector('[data-slot="tool-service-logo"] svg')).not.toBeNull()
  })

  it('renders an explicit iconUrl image and falls back cleanly when the image fails to load', () => {
    const { container } = render(
      <ToolServiceLogo
        fallback={fallback}
        subject={{ iconUrl: 'https://example.test/broken.png', name: 'acme-custom', title: 'Acme Custom' }}
      />
    )

    const img = container.querySelector('[data-slot="tool-service-logo"] img')
    expect(img).not.toBeNull()
    expect(img?.getAttribute('src')).toBe('https://example.test/broken.png')

    fireEvent.error(img!)
    expect(screen.getByTestId('fallback-glyph')).toBeTruthy()
  })

  it('renders the Nous BrandMark (light + dark) for Hermes-native session and agent tools', () => {
    const { container } = render(
      <ToolServiceLogo fallback={fallback} subject={{ hermes: true, name: 'hermes', title: 'Hermes' }} />
    )

    const wrap = container.querySelector('[data-slot="tool-service-logo"]')
    expect(wrap?.getAttribute('data-service-logo')).toBe('hermes')
    const imgs = [...(wrap?.querySelectorAll('img') ?? [])]
    expect(imgs).toHaveLength(2)
    expect(imgs[0]?.getAttribute('src')).toContain('nous-girl.png')
    expect(imgs[1]?.getAttribute('src')).toContain('nous-girl-dark.png')
    expect(screen.queryByTestId('fallback-glyph')).toBeNull()
  })

  it('renders light and dark iconUrl variants when iconUrlDark is provided', () => {
    const { container } = render(
      <ToolServiceLogo
        fallback={fallback}
        subject={{
          iconUrl: 'data:image/png;base64,light',
          iconUrlDark: 'data:image/png;base64,dark',
          name: 'acme-themed',
          title: 'Acme Themed'
        }}
      />
    )

    const imgs = [...container.querySelectorAll('[data-slot="tool-service-logo"] img')]
    expect(imgs).toHaveLength(2)
    expect(imgs[0]?.getAttribute('src')).toBe('data:image/png;base64,light')
    expect(imgs[0]?.getAttribute('class')).toContain('dark:hidden')
    expect(imgs[1]?.getAttribute('src')).toBe('data:image/png;base64,dark')
    expect(imgs[1]?.getAttribute('class')).toContain('dark:block')
  })

  it('renders fallback glyph for a local stdio MCP server with no brand, iconUrl, or public URL', () => {
    render(
      <ToolServiceLogo
        fallback={fallback}
        subject={{ name: 'internal-local-helper', title: 'Internal Local Helper', url: 'http://127.0.0.1:8787/mcp' }}
      />
    )

    expect(screen.getByTestId('fallback-glyph')).toBeTruthy()
  })
})
