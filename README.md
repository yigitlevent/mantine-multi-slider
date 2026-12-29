# mantine-multi-slider

A [Mantine](https://mantine.dev) slider with any number of thumbs. It splits a total into colored sections, for example, to divide a budget.

```txt
----X--------X----X--    [4, 8, 4, 2]
--X----------X----X--    [2, 10, 4, 2]
```

- Any number of thumbs, there is one between every two sections
- Each section has its own color and value
- Moving a thumb changes only the two sections next to it, the total always stays the same
- Label with the value of the hovered section, and of both sections next to a moving thumb
- Optional values inside sections with custom content
- Mouse, touch, keyboard and right-to-left support
- Mantine Styles API and theme default props

## Installation

Requires `@mantine/core` and `@mantine/hooks` 9.

```bash
npm install mantine-multi-slider
```

Import styles at the root of your application, after `@mantine/core` styles:

```tsx
import '@mantine/core/styles.css';
import 'mantine-multi-slider/styles.css';
```

## Usage

```jsx
import { useState } from 'react';
import { MultiSlider } from 'mantine-multi-slider';

const sections = [
  { color: 'red', name: 'Rent' },
  { color: 'yellow', name: 'Food' },
  { color: 'teal', name: 'Savings' },
  { color: '#4c6ef5', name: 'Fun' },
];

function Demo() {
  const [value, setValue] = useState([4, 8, 4, 2]);
  return <MultiSlider sections={sections} value={value} onChange={setValue} />;
}
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sections` | `{ color, name? }[]` | – | One item for each value, `name` labels thumbs for screen readers |
| `value` | `number[]` | – | Size of each section |
| `defaultValue` | `number[]` | Equal parts of 100 | Uncontrolled default value |
| `onChange` | `(value: number[]) => void` | – | Called when a thumb moves |
| `onChangeEnd` | `(value: number[]) => void` | – | Called when the user stops dragging, and on each key press |
| `step` | `number` | `1` | How far thumbs move at once |
| `largeStep` | `number` | `10 × step` | The same for `Shift + Arrow`, `PageUp` and `PageDown` |
| `minRange` | `number` | `0` | Minimum size of each section |
| `label` | `((value: number, index: number) => ReactNode) \| null` | Value rounded to 2 decimals | Label shown on hover, focus and drag, `null` turns it off |
| `withValues` | `boolean` | `false` | Displays values inside sections, a value that does not fit is hidden |
| `renderValue` | `(value: number, index: number) => ReactNode` | Value rounded to 2 decimals | Content of the values inside sections |
| `autoContrast` | `boolean` | `theme.autoContrast` | Uses dark text for values on light sections |
| `disabled` | `boolean` | `false` | Hides thumbs and disables interactions |
| `size` | `MantineSize \| number` | `'md'` | Track height |
| `radius` | `MantineRadius` | `1000px` | Border radius of the track and thumbs |
| `thumbSize` | `number \| string` | Twice the track height | Thumb width and height |
| `thumbColor` | `MantineColor` | `'dark.6'` | Color of all thumbs |

## Development

Requires Node.js 24 and [Yarn](https://yarnpkg.com/corepack).

- `yarn` – install dependencies
- `npm run docgen` – generate props documentation, required before the first `npm run dev`
- `npm run dev` – start the documentation
- `npm run storybook` – start the storybook
- `npm run build` – build the package
- `npm test` – run all checks

Based on [Mantine extension template](https://github.com/mantinedev/extension-template).

## License

MIT
