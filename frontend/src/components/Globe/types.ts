// Shared Globe types. Extracted from the retired useGlobe hook (the old
// Three.js renderer) so the live Leaflet view doesn't depend on dead code.
export interface GlobePin {
  _id: string;
  lat: number;
  lng: number;
  username: string;
  city: string;
  country: string;
  title: string;
  note: string;
  technique: string;
  likeCount: number;
  userId?: string;
  /** True for the viewer's own pins; the server never sends userId. */
  mine?: boolean;
  createdAt: string;
  photoUrl?: string;
}
