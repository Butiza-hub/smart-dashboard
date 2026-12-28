// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import SceneBackground from '../../src/components/SceneBackground.jsx'

afterEach(cleanup)

describe('SceneBackground', () => {
  it('is hidden from screen readers', () => {
    const { container } = render(<SceneBackground nightOpacity={0} />)

    expect(container.firstChild.getAttribute('aria-hidden')).toBe('true')
  })

  it.each([0, 0.5, 1])('shows the night layer at opacity %s', (opacity) => {
    const { container } = render(<SceneBackground nightOpacity={opacity} />)

    expect(container.querySelector('.scene-night').style.opacity).toBe(String(opacity))
  })
})
