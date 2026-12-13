import { describe, expect, it, vi } from 'vitest';
import { navigationIndex } from './navigation.js';

function keyEvent(key: string, control = '') {
	return {
		key,
		preventDefault: vi.fn(),
		target: { closest: (query: string) => control && query.split(', ').includes(control) }
	} as unknown as KeyboardEvent;
}

describe('document and deck shortcuts', () => {
	it('clamps at the ends of a document, wraps in a deck', () => {
		expect(navigationIndex(keyEvent('PageUp'), false, 0, 3)).toBe(0);
		expect(navigationIndex(keyEvent('ArrowDown'), false, 2, 3)).toBe(2);
		expect(navigationIndex(keyEvent('ArrowLeft'), true, 0, 3)).toBe(2);
		expect(navigationIndex(keyEvent(' '), true, 2, 3)).toBe(0);
	});

	it('leaves scrolling keys available in a single-section document', () => {
		const event = keyEvent('PageDown');
		expect(navigationIndex(event, false, 0, 1)).toBeUndefined();
		expect(event.preventDefault).not.toHaveBeenCalled();
	});

	it.each([
		[' ', 'button'],
		['ArrowRight', 'video'],
		['ArrowLeft', 'input'],
		['Home', '.ss-panel']
	])('leaves %s available on %s', (key, control) => {
		const event = keyEvent(key, control);
		expect(navigationIndex(event, true, 0, 3)).toBeUndefined();
		expect(event.preventDefault).not.toHaveBeenCalled();
	});
});
