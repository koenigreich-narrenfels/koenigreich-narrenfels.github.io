// Opening day of the hotel (Berlin date). The START button writes the real day here; until then it is only for the preview.
export const EROEFFNUNG = '2027-01-01';
export const VORTAG = new Date(Date.parse(EROEFFNUNG) - 864e5).toISOString().slice(0, 10);   // day 0, so the opening day is Tag 1
