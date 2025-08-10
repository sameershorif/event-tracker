import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// 1) Mock the api module used by Home
vi.mock('@/services/api', () => ({
    default: {
        get: vi.fn(() =>
            Promise.resolve({
                data: [
                    { _id: '1', name: 'Music Fest', category: 'music', dateTime: '2025-09-20T12:00:00Z', locationName: 'Main Hall' },
                    { _id: '2', name: 'Coding Workshop', category: 'workshops', dateTime: '2025-09-22T10:00:00Z', locationName: 'Lab 3' },
                ],
            })
        ),
    },
}));

import Home from '../pages/home';

describe('Home page', () => {
    it('renders event names from API', async () => {
        render(
            <MemoryRouter>
                <Home />
            </MemoryRouter>
        );

        // Heading exists
        expect(await screen.findByText(/Discover events/i)).toBeInTheDocument();

        // Events from mocked API appear
        expect(await screen.findByText('Music Fest')).toBeInTheDocument();
        expect(await screen.findByText('Coding Workshop')).toBeInTheDocument();
    });
});
