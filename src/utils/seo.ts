import { events } from '../data/events';
import { RouteState } from './navigation';

const DEFAULT_TITLE = "YUGA'26 | CAS Vazhakkad Tech Festival";
const DEFAULT_DESCRIPTION =
  "YUGA'26 at College of Applied Science (IHRD), Vazhakkad — Jan 7–8, 2027. Hackathons, workshops, creative contests & gaming with ₹12,500+ in prizes.";
const DEFAULT_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

function upsertMeta(name: string, content: string): void {
  if (typeof document === 'undefined') return;
  let tag = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.name = name;
    document.head.appendChild(tag);
  }
  tag.content = content;
}

export function updateDocumentSeo(route: RouteState): void {
  if (typeof document === 'undefined') return;

  if (route.page === 'admin') {
    document.title = "Admin Desk | YUGA'26";
    upsertMeta('description', "YUGA'26 event check-in and QR pass verification desk.");
    upsertMeta('robots', 'noindex, nofollow');
    return;
  }

  if (route.page === 'register') {
    const selectedEvent = route.preselectedEventId
      ? events.find((event) => event.id === route.preselectedEventId)
      : undefined;

    document.title = selectedEvent
      ? `Register: ${selectedEvent.title} | YUGA'26`
      : "Register | YUGA'26 — CAS Vazhakkad Tech Festival";

    upsertMeta(
      'description',
      selectedEvent
        ? `Register for ${selectedEvent.title} (${selectedEvent.date}, ${selectedEvent.time}) at YUGA'26, College of Applied Science, Vazhakkad. ${selectedEvent.registrationFee}.`
        : "Online registration for YUGA'26 at College of Applied Science, Vazhakkad (Jan 7–8, 2027). ₹50 per event for students, ₹150 for others. Instant QR pass."
    );
    upsertMeta('robots', DEFAULT_ROBOTS);
    return;
  }

  document.title = DEFAULT_TITLE;
  upsertMeta('description', DEFAULT_DESCRIPTION);
  upsertMeta('robots', DEFAULT_ROBOTS);
}
