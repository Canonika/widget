import { describe, it, expect } from 'vitest'
import { Widget } from '../src/widget.js'

describe('Widget', () => {
  it('should export Widget class', () => {
    expect(Widget).toBeDefined()
    expect(typeof Widget).toBe('function')
  })

  it('should throw if target not found', () => {
    expect(() => new Widget({
      apiKey: 'cnk_test',
      target: '#nonexistent',
    })).toThrow('target')
  })
})
