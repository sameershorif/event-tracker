export type EventDTO = {
    _id: string;
    name: string;
    category: 'music' | 'study' | 'sports' | 'clubs' | 'workshops' | 'other';
    description?: string;
    dateTime: string;            // ISO string from API
    locationName: string;
    latitude?: number;
    longitude?: number;
    creatorId?: string;          // usually a stringified ObjectId
    attendees?: string[];        // array of user ids
    createdAt?: string;
    updatedAt?: string;
};

const csvEscape = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

// Optional BOM so Excel opens UTF-8 cleanly
const BOM = "\uFEFF";

/**
 * Export events (your backend shape) to CSV.
 * You can change `fields` to control column order/content.
 */
export function downloadEventsCSV(
    filename: string,
    events: EventDTO[],
    fields: { key: keyof EventDTO | 'attendeeCount'; header: string }[] = [
        { key: '_id', header: 'id' },
        { key: 'name', header: 'name' },
        { key: 'category', header: 'category' },
        { key: 'dateTime', header: 'dateTime' },       // ISO; format in Excel if needed
        { key: 'locationName', header: 'location' },
        { key: 'latitude', header: 'latitude' },
        { key: 'longitude', header: 'longitude' },
        { key: 'attendeeCount', header: 'attendees' }, // derived
        { key: 'creatorId', header: 'creatorId' },
        { key: 'description', header: 'description' },
        { key: 'createdAt', header: 'createdAt' },
        { key: 'updatedAt', header: 'updatedAt' },
    ]
) {
    const header = fields.map(f => csvEscape(f.header)).join(",");
    const rows = events.map(e => {
        const vals = fields.map(f => {
            if (f.key === 'attendeeCount') return (e.attendees?.length ?? 0);
            const v = (e as any)[f.key];
            return csvEscape(v);
        });
        return vals.join(",");
    });

    const csv = [header, ...rows].join("\n");
    const blob = new Blob([BOM + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: filename });
    a.click();
    URL.revokeObjectURL(url);
}
