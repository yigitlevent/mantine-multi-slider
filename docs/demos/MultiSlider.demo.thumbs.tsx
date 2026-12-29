import { Button, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { MultiSlider } from 'mantine-multi-slider';
import React, { useState } from 'react';

const code = `
import { useState } from 'react';
import { Button, Group } from '@mantine/core';
import { MultiSlider } from 'mantine-multi-slider';

const colors = ['red', 'yellow', 'teal', 'blue', 'grape', 'orange'];

function Demo() {
  const [value, setValue] = useState([10, 10, 10]);

  return (
    <>
      <MultiSlider
        sections={value.map((_, index) => ({ color: colors[index] }))}
        value={value}
        onChange={setValue}
      />
      <Group mt="xl">
        <Button
          disabled={value.length === colors.length}
          onClick={() => setValue([...value, 10])}
        >
          Add section
        </Button>
        <Button disabled={value.length === 1} onClick={() => setValue(value.slice(0, -1))}>
          Remove section
        </Button>
      </Group>
    </>
  );
}
`;

const colors = ['red', 'yellow', 'teal', 'blue', 'grape', 'orange'];

function Demo() {
  const [value, setValue] = useState([10, 10, 10]);

  return (
    <>
      <MultiSlider
        sections={value.map((_, index) => ({ color: colors[index] }))}
        value={value}
        onChange={setValue}
      />
      <Group mt="xl">
        <Button disabled={value.length === colors.length} onClick={() => setValue([...value, 10])}>
          Add section
        </Button>
        <Button disabled={value.length === 1} onClick={() => setValue(value.slice(0, -1))}>
          Remove section
        </Button>
      </Group>
    </>
  );
}

export const thumbs: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
  maxWidth: 480,
};
