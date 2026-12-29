import { MantineDemo } from '@mantinex/demo';
import { MultiSlider, MultiSliderProps } from 'mantine-multi-slider';
import React from 'react';

const code = `
import { MultiSlider } from 'mantine-multi-slider';

const sections = [{ color: 'red' }, { color: 'yellow' }, { color: 'teal' }, { color: 'blue' }];

function Demo() {
  return <MultiSlider sections={sections}{{props}} />;
}
`;

const sections = [{ color: 'red' }, { color: 'yellow' }, { color: 'teal' }, { color: 'blue' }];

function Wrapper(props: Partial<MultiSliderProps>) {
  return <MultiSlider sections={sections} {...props} />;
}

export const configurator: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  centered: true,
  maxWidth: 480,
  controls: [
    { type: 'size', prop: 'size', initialValue: 'md', libraryValue: 'md' },
    { type: 'size', prop: 'radius', initialValue: 'xl', libraryValue: '__' },
    { type: 'color', prop: 'thumbColor', initialValue: 'dark', libraryValue: '__' },
    { type: 'boolean', prop: 'disabled', initialValue: false, libraryValue: false },
  ],
};
