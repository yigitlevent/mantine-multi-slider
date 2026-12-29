import { MantineDemo } from '@mantinex/demo';
import { MultiSlider } from 'mantine-multi-slider';
import React, { useState } from 'react';

const code = `
import { useState } from 'react';
import { MultiSlider } from 'mantine-multi-slider';

const sections = [{ color: 'red' }, { color: 'yellow' }, { color: 'teal' }];

function Demo() {
  const [value, setValue] = useState([40, 30, 30]);

  return (
    <MultiSlider sections={sections} value={value} onChange={setValue} minRange={10} step={5} />
  );
}
`;

const sections = [{ color: 'red' }, { color: 'yellow' }, { color: 'teal' }];

function Demo() {
  const [value, setValue] = useState([40, 30, 30]);

  return (
    <MultiSlider sections={sections} value={value} onChange={setValue} minRange={10} step={5} />
  );
}

export const minRange: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 480,
};
