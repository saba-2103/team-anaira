// The Google Sheet that holds everyone's details. Edit people there; the site shows changes on the next reload.
// Sharing must be "Anyone with the link: Viewer" so the site can read it.
// Columns (row 1 headers): Name | Role | City | Team | Unofficial title | Quip
export const PEOPLE_SHEET_ID = process.env.PEOPLE_SHEET_ID ?? "1Q6MFWOkEcUuAaMMX3aj3VcLk7Per2vMBoFjN1Fhg1CM";
export const PEOPLE_SHEET_TAB = process.env.PEOPLE_SHEET_TAB ?? "People";
export const PETS_SHEET_TAB = process.env.PETS_SHEET_TAB ?? "Pets"; // Name | Type (Dog/Cat) | Owner | Colour | Quip
