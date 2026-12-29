import { Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { MultiSlider } from 'mantine-multi-slider';
import React, { useState } from 'react';

const code = `
import { useState } from 'react';
import { Text } from '@mantine/core';
import { MultiSlider } from 'mantine-multi-slider';

const sections = [
  { color: 'red', name: 'Rent' },
  { color: 'yellow', name: 'Food' },
  { color: 'teal', name: 'Savings' },
  { color: 'blue', name: 'Fun' },
];

function Demo() {
  const [value, setValue] = useState([4, 8, 4, 2]);

  return (
    <>
      <MultiSlider sections={sections} value={value} onChange={setValue} />
      <Text mt="md">{sections.map(({ name }, index) => \`\${name}: \${value[index]}\`).join(', ')}</Text>
    </>
  );
}
`;

const sections = [
  { color: 'red', name: 'Rent' },
  { color: 'yellow', name: 'Food' },
  { color: 'teal', name: 'Savings' },
  { color: 'blue', name: 'Fun' },
];

function Demo() {
  const [value, setValue] = useState([4, 8, 4, 2]);

  return (
    <>
      <MultiSlider sections={sections} value={value} onChange={setValue} />
      <Text mt="md">
        {sections.map(({ name }, index) => `${name}: ${value[index]}`).join(', ')}
      </Text>
    </>
  );
}

export const usage: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 480,
};
