// Where is the visitor?
//
// This week: ask the BROWSER (the visitor must click "Allow").
// Next week: ask the SERVER instead, e.g. a Cloudflare Worker that reads
// the visitor's approximate location from the request. Only this function
// needs to change -- the component and the math stay the same:
//
//   export async function getLocation() {
//     const res = await fetch('/api/where');
//     return res.json(); // { lat, lon }
//   }

/** @returns {Promise<{lat:number, lon:number}>} */
export function getLocation() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('This browser does not support geolocation.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({ lat: position.coords.latitude, lon: position.coords.longitude }),
      (error) => reject(error),
      { timeout: 10000 }
    );
  });
}

// Fallback for people who say "Block" (and an easy path for tests).
export const CITIES = [
  { name: 'Boston, MA', lat: 42.3601, lon: -71.0589 },
  { name: 'Chicago, IL', lat: 41.8781, lon: -87.6298 },
  { name: 'Denver, CO', lat: 39.7392, lon: -104.9903 },
  { name: 'Honolulu, HI', lat: 21.3069, lon: -157.8583 },
  { name: 'Los Angeles, CA', lat: 34.0522, lon: -118.2437 },
  { name: 'Miami, FL', lat: 25.7617, lon: -80.1918 },
  { name: 'New Orleans, LA', lat: 29.9511, lon: -90.0715 },
  { name: 'Seattle, WA', lat: 47.6062, lon: -122.3321 },
];
