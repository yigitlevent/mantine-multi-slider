import { render, screen, tests } from '@mantine-tests/core';
import { DirectionProvider } from '@mantine/core';
import { act, fireEvent } from '@testing-library/react';
import React from 'react';
import { MultiSlider, MultiSliderProps, MultiSliderStylesNames } from './MultiSlider';

const defaultProps: MultiSliderProps = {
  sections: [
    { color: 'red', name: 'first' },
    { color: 'blue', name: 'second' },
    { color: 'teal', name: 'third' },
    { color: '#fff', name: 'fourth' },
  ],
  defaultValue: [4, 8, 4, 2],
};

const waitForMove = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 40)));

/** Track is 180px wide, 10px for each unit when the total is 18 */
function getTrack() {
  const track = screen.getAllByRole('slider')[0].parentElement!;
  track.getBoundingClientRect = () => ({ left: 0, top: 0, width: 180, height: 16 }) as DOMRect;
  return track;
}

async function press(clientX: number) {
  fireEvent.mouseDown(getTrack(), { clientX });
  await waitForMove();
}

async function move(clientX: number) {
  fireEvent.mouseMove(document, { clientX });
  await waitForMove();
}

async function release() {
  fireEvent.mouseUp(document);
  await waitForMove();
}

describe('MultiSlider', () => {
  tests.itSupportsSystemProps<MultiSliderProps, MultiSliderStylesNames>({
    component: MultiSlider,
    props: defaultProps,
    styleProps: true,
    extend: true,
    variant: true,
    size: true,
    classes: true,
    refType: HTMLDivElement,
    displayName: 'MultiSlider',
    stylesApiSelectors: ['root', 'track', 'section', 'thumb'],
  });

  it('renders one thumb less than sections', () => {
    const { container } = render(<MultiSlider {...defaultProps} />);
    expect(screen.getAllByRole('slider')).toHaveLength(3);
    expect(container.querySelectorAll('.mantine-MultiSlider-section')).toHaveLength(4);
    expect(screen.getAllByRole('slider')[0]).toHaveAccessibleName('first / second');
  });

  it('moves the closest thumb when dragged', async () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    render(<MultiSlider {...defaultProps} onChange={onChange} onChangeEnd={onChangeEnd} />);

    await press(41);
    expect(onChange).not.toHaveBeenCalled();
    await move(20);
    expect(onChange).toHaveBeenLastCalledWith([2, 10, 4, 2]);
    expect(onChangeEnd).not.toHaveBeenCalled();
    expect(screen.getAllByRole('slider')[0]).toHaveFocus();
    await move(175);
    expect(onChange).toHaveBeenLastCalledWith([12, 0, 4, 2]);
    await release();
    expect(onChangeEnd).toHaveBeenCalledTimes(1);
    expect(onChangeEnd).toHaveBeenCalledWith([12, 0, 4, 2]);
  });

  it('moves stacked thumbs in both directions during the same drag', async () => {
    const onChange = jest.fn();
    render(<MultiSlider {...defaultProps} defaultValue={[9, 0, 0, 9]} onChange={onChange} />);

    await press(90);
    await move(60);
    expect(onChange).toHaveBeenLastCalledWith([6, 3, 0, 9]);
    await move(120);
    expect(onChange).toHaveBeenLastCalledWith([9, 0, 3, 6]);
    await release();
  });

  it('does not get stuck when all thumbs are at the end', async () => {
    const onChange = jest.fn();
    render(<MultiSlider {...defaultProps} defaultValue={[18, 0, 0, 0]} onChange={onChange} />);

    await press(180);
    await move(100);
    expect(onChange).toHaveBeenLastCalledWith([10, 8, 0, 0]);
    await release();
  });

  it('supports keyboard', () => {
    const onChange = jest.fn();
    render(<MultiSlider {...defaultProps} onChange={onChange} />);
    const thumb = screen.getAllByRole('slider')[1];

    fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith([4, 9, 3, 2]);
    fireEvent.keyDown(thumb, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith([4, 0, 12, 2]);
    fireEvent.keyDown(thumb, { key: 'ArrowRight', shiftKey: true });
    expect(onChange).toHaveBeenLastCalledWith([4, 10, 2, 2]);
    fireEvent.keyDown(thumb, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith([4, 12, 0, 2]);
    fireEvent.keyDown(thumb, { key: 'End' });
    expect(onChange).toHaveBeenCalledTimes(4);
  });

  it('inverts horizontal arrows and dragging in rtl', async () => {
    const onChange = jest.fn();
    render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <MultiSlider {...defaultProps} onChange={onChange} />
      </DirectionProvider>
    );

    fireEvent.keyDown(screen.getAllByRole('slider')[0], { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith([3, 9, 4, 2]);
    await press(150);
    await move(160);
    expect(onChange).toHaveBeenLastCalledWith([2, 10, 4, 2]);
    await release();
  });

  it('supports controlled value', () => {
    const onChange = jest.fn();
    render(<MultiSlider {...defaultProps} value={[4, 8, 4, 2]} onChange={onChange} />);
    const thumb = screen.getAllByRole('slider')[0];
    fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith([5, 7, 4, 2]);
    expect(thumb).toHaveAttribute('aria-valuenow', '4');
  });

  it('does not change when disabled or empty', async () => {
    const onChange = jest.fn();
    const { rerender } = render(<MultiSlider {...defaultProps} disabled onChange={onChange} />);
    await press(20);
    await release();
    fireEvent.keyDown(screen.getAllByRole('slider')[0], { key: 'ArrowRight' });

    rerender(<MultiSlider {...defaultProps} value={[0, 0, 0, 0]} onChange={onChange} />);
    await press(20);
    await release();
    expect(onChange).not.toHaveBeenCalled();
  });
});
