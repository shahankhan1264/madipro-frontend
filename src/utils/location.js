// The buyer's location stays in this browser; it is only sent with product searches.
const KEY = "madipro_location";

// about 100 m precision is enough to sort stores
const round = (n) => Math.round(n * 1000) / 1000;

export const getSavedLocation = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Number.isFinite(v?.lat) && Number.isFinite(v?.lng) ? v : null;
  } catch {
    return null;
  }
};

export const saveLocation = (value) => {
  try {
    if (value) localStorage.setItem(KEY, JSON.stringify(value));
    else localStorage.removeItem(KEY);
  } catch {
    /* private mode: ignore */
  }
};

// asks the browser (works only on https or localhost)
export const requestLocation = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("This browser can't share a location"));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: round(coords.latitude), lng: round(coords.longitude) }),
      (err) => reject(new Error(err.code === 1 ? "Location permission was denied" : "Could not find your location")),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
