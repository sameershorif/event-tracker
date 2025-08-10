import { describe, it, expect, vi } from 'vitest';
import { downloadEventsCSV, type EventDTO } from '../utils/exportCsv';

// Mocks for URL + anchor element
const click = vi.fn();
const createObjectURL = vi.fn(() => 'blob:fake');
const revokeObjectURL = vi.fn();

vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });

// Make document.createElement('a') return an object with a click method
vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
    if (tag === 'a') {
        return { click } as any;
    }
    return document.createElement(tag);
});

describe('downloadEventsCSV', () => {
    it('creates CSV blob and triggers a download', () => {
        const events: EventDTO[] = [{
            _id: '1',
            name: 'Gig "A", Night\nOne',
            category: 'music',
            dateTime: '2025-01-01T10:00:00.000Z',
            locationName: 'Hall, 1',
            description: 'Line1\nLine2',
            attendees: ['u1','u2'],
            creatorId: 'creator1',
            createdAt: '2025-01-01T09:00:00.000Z',
            updatedAt: '2025-01-01T09:30:00.000Z',
        }];

        downloadEventsCSV('events.csv', events);

        expect(click).toHaveBeenCalled();
        expect(createObjectURL).toHaveBeenCalled();
        expect(revokeObjectURL).toHaveBeenCalled();
    });
});

