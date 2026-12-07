import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import HomeView from '@/views/HomeView.vue'

describe('HomeView', () => {
  it('renders the game title', () => {
    const wrapper = mount(HomeView)
    expect(wrapper.find('h1').text()).toBe('Pixel Logic')
  })
})
