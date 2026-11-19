// COMPONENT TESTS: mount the Vue component in a fake DOM (jsdom),
// interact with it, and check what it renders.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import NearestSites from '../src/components/NearestSites.vue';
import { getLocation } from '../src/lib/location.js';
import sites from '../src/data/sites.json';

// Replace the real getLocation() with a fake we control.
// We keep the real CITIES list by spreading in the original module.
vi.mock('../src/lib/location.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getLocation: vi.fn(),
}));

describe('<NearestSites>', () => {
  beforeEach(() => {
    vi.mocked(getLocation).mockReset();
  });

  it('shows no results until we know where you are', () => {
    const wrapper = mount(NearestSites, { props: { sites } });
    expect(wrapper.find('[data-cy="results"]').exists()).toBe(false);
  });

  it('lists the 3 nearest sites when a city is picked', async () => {
    const wrapper = mount(NearestSites, { props: { sites } });

    await wrapper.find('[data-cy="city-select"]').setValue('Boston, MA');

    const items = wrapper.findAll('[data-cy="results"] li');
    expect(items).toHaveLength(5);
    expect(items[0].text()).toContain('Statue of Liberty');
  });

  it('uses the browser location when the button is clicked', async () => {
    // Pretend the visitor is in Philadelphia.
    vi.mocked(getLocation).mockResolvedValue({ lat: 39.95, lon: -75.16 });
    const wrapper = mount(NearestSites, { props: { sites } });

    await wrapper.find('[data-cy="use-location"]').trigger('click');
    await flushPromises(); // wait for the fake getLocation() promise

    expect(wrapper.find('[data-cy="results"] li').text()).toContain('Independence Hall');
  });

  it('shows an error message if location is blocked', async () => {
    vi.mocked(getLocation).mockRejectedValue(new Error('User denied Geolocation'));
    const wrapper = mount(NearestSites, { props: { sites } });

    await wrapper.find('[data-cy="use-location"]').trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-cy="status"]').text()).toContain('Pick a city');
    expect(wrapper.find('[data-cy="results"]').exists()).toBe(false);
  });
});
