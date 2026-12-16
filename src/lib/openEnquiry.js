// Call openEnquiry() from any client component (for example a button's onClick) to open the enquiry popup.
export const OPEN_EVENT = 'usi:open-enquiry';

export function openEnquiry() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}
