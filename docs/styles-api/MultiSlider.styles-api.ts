import type { MultiSliderFactory } from 'mantine-multi-slider';
import type { StylesApiData } from '../components/styles-api.types';

export const MultiSliderStylesApi: StylesApiData<MultiSliderFactory> = {
  selectors: {
    root: 'Root element',
    track: 'Contains sections and thumbs, handles dragging',
    section: 'Colored part of the track, one for each value',
    value: 'Value inside the section, displayed when `withValues` is set',
    thumb: 'Thumb between two sections',
    label: 'Label displayed above the hovered section or the active thumb',
  },

  vars: {
    root: {
      '--multi-slider-size': 'Controls track `height`',
      '--multi-slider-radius': 'Controls `border-radius` of the track and thumbs',
      '--multi-slider-thumb-size': 'Controls thumbs `width` and `height`',
      '--multi-slider-thumb-color': 'Controls thumbs color',
    },
  },

  modifiers: [
    {
      modifier: 'data-disabled',
      selector: ['root', 'track', 'section', 'thumb'],
      condition: '`disabled` prop is set',
    },
    { modifier: 'data-first', selector: 'section', condition: 'First section that is not empty' },
    { modifier: 'data-last', selector: 'section', condition: 'Last section that is not empty' },
  ],
};
