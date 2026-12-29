import { MantineDemo } from '@mantinex/demo';
import { MultiSlider } from 'mantine-multi-slider';
import React from 'react';

const code = `
import { MultiSlider } from 'mantine-multi-slider';

const sections = [
  { color: 'red', name: 'Rent' },
  { color: 'yellow', name: 'Food' },
  { color: 'teal', name: 'Savings' },
];

function Demo() {
  return (
    <MultiSlider
      sections={sections}
      defaultValue={[40, 25, 35]}
      size={24}
      thumbSize={24}
      withValues
      autoContrast
      renderValue={(value, index) => \`\${sections[index].name} \${value}%\`}
    />
  );
}
`;

const sections = [
  { color: 'red', name: 'Rent' },
  { color: 'yellow', name: 'Food' },
  { color: 'teal', name: 'Savings' },
];

function Demo() {
  return (
    <MultiSlider
      sections={sections}
      defaultValue={[40, 25, 35]}
      size={24}
      thumbSize={24}
      withValues
      autoContrast
      renderValue={(value, index) => `${sections[index].name} ${value}%`}
    />
  );
}

export const values: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 480,
};
