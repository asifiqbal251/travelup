// <define:import.meta.env>
var define_import_meta_env_default = {};

// src/pages/Results.jsx
import { useEffect as useEffect2, useState as useState3 } from "react";
import { useNavigate, Link } from "react-router-dom";

// src/components/ui/button.jsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";

// src/lib/utils.js
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
function cn(...inputs) {
  return twMerge(clsx(inputs));
}
var isIframe = window.self !== window.top;

// src/components/ui/button.jsx
import { jsx } from "react/jsx-runtime";
var buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline: "border border-input bg-transparent shadow-sm hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
var Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return /* @__PURE__ */ jsx(
    Comp,
    {
      className: cn(buttonVariants({ variant, size, className })),
      ref,
      ...props
    }
  );
});
Button.displayName = "Button";

// src/components/ui/image.jsx
import * as React3 from "react";

// src/hooks/use-size.jsx
import * as React2 from "react";
function useSize(ref) {
  const [size, setSize] = React2.useState(null);
  React2.useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    setSize({ width: rect.width, height: rect.height });
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

// src/components/ui/image-helpers.js
var WIX_MEDIA_HOSTS = {
  "media.base44.com": "/images/public/",
  "static.wixstatic.com": "/media/"
};
var DEFAULT_TRANSFORM_WIDTH = 1024;
var IMAGE_LOAD_MODE = {
  OPTIMIZED: "optimized",
  ORIGINAL: "original",
  FALLBACK: "fallback"
};
var DEVICE_PIXEL_RATIOS = [1, 2, 3];
var MAX_DIMENSION = 6e3;
function parseWixMediaUrl(src) {
  try {
    const url = new URL(src);
    if (url.protocol !== "https:" || url.username || url.password || url.port && url.port !== "443") {
      return null;
    }
    const pathPrefix = WIX_MEDIA_HOSTS[url.hostname];
    if (!pathPrefix) return null;
    const transformed = url.pathname.match(/^(.*)\/v1\/(?:fill|fit)\/[^/]+\/[^/]+$/i);
    const basePath = transformed ? transformed[1] : url.pathname;
    const filename = basePath.split("/").pop();
    if (!basePath.startsWith(pathPrefix) || !filename || !/\.[a-z0-9]+$/i.test(filename) || /\.svg$/i.test(filename)) {
      return null;
    }
    return { baseUrl: `${url.origin}${basePath}`, filename };
  } catch {
    return null;
  }
}
var clampDim = (n) => Math.min(Math.max(Math.round(n), 1), MAX_DIMENSION);
var clamp01 = (n) => Math.min(1, Math.max(0, n));
function buildTransformUrl({ baseUrl, filename }, { width, height, crop, focalPoint, quality }) {
  const params = [`w_${clampDim(width)}`, `h_${clampDim(height || width)}`];
  if (crop) {
    params.push(
      focalPoint ? `fp_${clamp01(focalPoint.x).toFixed(2)}_${clamp01(focalPoint.y).toFixed(2)}` : "al_c"
    );
  }
  params.push(`q_${quality}`, "usm_0.66_1.00_0.01", "enc_webp", "quality_auto");
  const outputName = /\.gif$/i.test(filename) ? filename : filename.replace(/\.[a-z0-9]+$/i, "") + ".webp";
  return `${baseUrl}/v1/${crop ? "fill" : "fit"}/${params.join(",")}/${outputName}`;
}
function buildSrcSet(parsed, options) {
  return DEVICE_PIXEL_RATIOS.map(
    (dpr) => `${buildTransformUrl(parsed, {
      ...options,
      width: options.width * dpr,
      height: options.height ? options.height * dpr : void 0
    })} ${dpr}x`
  ).join(", ");
}
function getOriginalImageUrl(src, parsed) {
  return parsed?.baseUrl || src;
}
function nextImageLoadMode(mode) {
  return mode === IMAGE_LOAD_MODE.OPTIMIZED ? IMAGE_LOAD_MODE.ORIGINAL : IMAGE_LOAD_MODE.FALLBACK;
}

// src/components/ui/image.jsx
import { jsx as jsx2, jsxs } from "react/jsx-runtime";
var FALLBACK_IMAGE_URL = "https://static.wixstatic.com/media/12d367_4f26ccd17f8f4e3a8958306ea08c2332~mv2.png";
var ImageWrapper = React3.forwardRef(({ aspectRatio, className, style, children }, ref) => /* @__PURE__ */ jsx2(
  "span",
  {
    ref,
    className: cn("inline-block relative", className),
    style: { aspectRatio, ...style },
    children
  }
));
ImageWrapper.displayName = "ImageWrapper";
var ResponsiveImage = React3.forwardRef(
  ({ parsed, fittingType, focalPoint, quality, className, style, aspectRatio, onLoad, ...props }, parentRef) => {
    const wrapperRef = React3.useRef(null);
    const imgRef = React3.useRef(null);
    const size = useSize(wrapperRef);
    const [loaded, setLoaded] = React3.useState(false);
    React3.useImperativeHandle(parentRef, () => imgRef.current);
    React3.useEffect(() => {
      setLoaded(false);
    }, [parsed.baseUrl]);
    const crop = fittingType !== "fit";
    const options = size && {
      width: size.width || DEFAULT_TRANSFORM_WIDTH,
      height: size.height ? size.height : void 0,
      crop,
      focalPoint: crop ? focalPoint : void 0,
      quality
    };
    return /* @__PURE__ */ jsxs(ImageWrapper, { ref: wrapperRef, aspectRatio, className, style, children: [
      options && !loaded && /* @__PURE__ */ jsx2(
        "img",
        {
          src: buildTransformUrl(parsed, {
            ...options,
            width: 20,
            height: options.height ? Math.max(1, Math.round(20 * options.height / options.width)) : void 0,
            quality: 20
          }),
          alt: "",
          "aria-hidden": "true",
          className: "w-full h-full inset-0 absolute",
          style: {
            objectFit: fittingType === "fit" ? "contain" : "cover",
            filter: "blur(10px)",
            transform: "scale(1.1)"
          }
        }
      ),
      options && /* @__PURE__ */ jsx2(
        "img",
        {
          ref: imgRef,
          src: buildTransformUrl(parsed, options),
          srcSet: buildSrcSet(parsed, options),
          loading: "lazy",
          className: cn(
            "w-full h-full inset-0 absolute",
            fittingType === "fit" ? "object-contain" : "object-cover"
          ),
          onLoad: (e) => {
            setLoaded(true);
            onLoad?.(e);
          },
          ...props
        }
      )
    ] });
  }
);
ResponsiveImage.displayName = "ResponsiveImage";
var Image = React3.forwardRef(
  ({
    src,
    fittingType = "fill",
    originWidth,
    originHeight,
    focalPointX,
    focalPointY,
    quality = 90,
    onError,
    fallbackSrc,
    ...props
  }, ref) => {
    const parsedSource = src && src !== FALLBACK_IMAGE_URL ? parseWixMediaUrl(src) : null;
    const initialMode = parsedSource ? IMAGE_LOAD_MODE.OPTIMIZED : IMAGE_LOAD_MODE.ORIGINAL;
    const [loadState2, setLoadState] = React3.useState({ src, mode: initialMode });
    const mode = loadState2.src === src ? loadState2.mode : initialMode;
    React3.useEffect(() => {
      setLoadState({ src, mode: initialMode });
    }, [src, initialMode]);
    const handleError = (event) => {
      if (mode === IMAGE_LOAD_MODE.FALLBACK) return;
      const nextMode = nextImageLoadMode(mode);
      setLoadState({ src, mode: nextMode });
      if (nextMode === IMAGE_LOAD_MODE.FALLBACK) onError?.(event);
    };
    const imageProps = {
      ...props,
      onError: handleError
    };
    if (!src) {
      return /* @__PURE__ */ jsx2("img", { ref, src: fallbackSrc || FALLBACK_IMAGE_URL, ...imageProps, "data-empty-image": true });
    }
    const parsed = mode === IMAGE_LOAD_MODE.OPTIMIZED ? parsedSource : null;
    if (!parsed) {
      const isErrorMode = mode === IMAGE_LOAD_MODE.FALLBACK;
      const imageSrc = isErrorMode ? fallbackSrc || FALLBACK_IMAGE_URL : getOriginalImageUrl(src, parsedSource);
      return /* @__PURE__ */ jsx2("img", { ref, src: imageSrc, ...imageProps, "data-error-image": isErrorMode || void 0 });
    }
    const focalPoint = typeof focalPointX === "number" && typeof focalPointY === "number" ? { x: focalPointX, y: focalPointY } : void 0;
    const aspectRatio = originWidth && originHeight ? `${originWidth} / ${originHeight}` : void 0;
    return /* @__PURE__ */ jsx2(
      ResponsiveImage,
      {
        ref,
        parsed,
        fittingType,
        focalPoint,
        quality,
        aspectRatio,
        ...imageProps
      }
    );
  }
);
Image.displayName = "Image";

// src/api/base44Client.js
var H = () => globalThis.__classicHarness;
var base44 = {
  entities: {
    Destination: {
      list: async () => H().destinations,
      get: async (id) => H().getDestination ? H().getDestination(id) : H().destinations.find((d) => d.id === id) || Promise.reject(new Error("harness: no destination " + id))
    },
    DestinationRequest: { create: async (r) => r },
    SavedTrip: {
      filter: async () => H().savedTripRecords,
      create: async (r) => {
        H().savedTripRecords.push(r);
        return r;
      },
      update: async (id, r) => r,
      delete: async () => ({})
    }
  },
  auth: {
    me: () => {
      H().calls.me += 1;
      return H().me();
    },
    isAuthenticated: () => false,
    logout: (to) => {
      H().calls.logout.push(to);
    },
    redirectToLogin: (from) => {
      H().calls.redirectToLogin.push(from);
    },
    loginWithProvider: () => {
    },
    loginViaEmailPassword: async () => ({}),
    register: async () => ({}),
    verifyOtp: async () => ({}),
    resendOtp: async () => ({}),
    resetPassword: async () => ({}),
    resetPasswordRequest: async () => ({}),
    setToken: () => {
    }
  }
};

// src/lib/tripName.js
var MAX_NAME_LENGTH = 80;
function formatNameList(names) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
function tripLabel(trip) {
  const legs = Array.isArray(trip?.legs) ? trip.legs.filter((l) => l && l.name) : [];
  if (legs.length >= 2) return formatNameList(legs.map((l) => String(l.name)));
  const destination = trip?.destination || {};
  return destination.name || destination.country || "Saved trip";
}
function tripDays(trip) {
  const fromPrefs = Number(trip?.preferences?.travelDays);
  if (Number.isFinite(fromPrefs) && fromPrefs > 0) return fromPrefs;
  const fromItinerary = Array.isArray(trip?.itinerary) ? trip.itinerary.length : 0;
  return fromItinerary > 0 ? fromItinerary : null;
}
function autoTripName(trip) {
  const label = tripLabel(trip);
  const days = tripDays(trip);
  if (!days) return label;
  return `${label} \xB7 ${days} ${days === 1 ? "day" : "days"}`;
}
function cleanTripName(value) {
  return typeof value === "string" ? value.trim().slice(0, MAX_NAME_LENGTH) : "";
}

// src/lib/storage.js
var KEY = "travelup_state_v1";
var MAX_SAVED_TRIPS = 30;
function loadState() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}
function persistState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return { ok: true };
  } catch (e) {
    const name = e && e.name;
    const code = e && e.code;
    if (name === "QuotaExceededError" || code === 22 || code === 1014) {
      return { ok: false, reason: "quota" };
    }
    return { ok: false, reason: "unavailable" };
  }
}
function getPrefs() {
  return loadState().prefs || null;
}
function setPrefs(prefs) {
  const s = loadState();
  s.prefs = prefs;
  persistState(s);
}
function getSelectedDestinationId() {
  return loadState().selectedDestinationId || null;
}
function setSelectedDestinationId(id) {
  const s = loadState();
  s.selectedDestinationId = id;
  if (id != null) delete s.multiStopLegs;
  persistState(s);
}
function normStr(v) {
  if (v == null) return "";
  return String(v).trim().toLowerCase();
}
function dedupeSort(arr) {
  if (!Array.isArray(arr)) return [];
  return [...new Set(arr.map((s) => String(s == null ? "" : s).trim()).filter(Boolean))].sort();
}
function tripFingerprint(prefs, destinationId) {
  if (!prefs) return "v1:";
  let destField;
  if (Array.isArray(destinationId)) {
    destField = destinationId.map((l) => `${l.destinationId}:${l.days}`).join("|");
  } else {
    destField = String(destinationId || "");
  }
  const fields = {
    destinationId: destField,
    residenceCountry: normStr(prefs.residenceCountry),
    departureCity: normStr(prefs.departureCity),
    citizenship: normStr(prefs.citizenship),
    travelMonth: prefs.travelMonth != null ? String(prefs.travelMonth) : "",
    travelDays: prefs.travelDays != null ? String(prefs.travelDays) : "",
    travellerType: normStr(prefs.travellerType),
    budget: normStr(prefs.budget),
    interests: dedupeSort(prefs.interests),
    climate: dedupeSort(prefs.climate),
    // now an array, same pattern as interests
    pace: normStr(prefs.pace),
    activity: normStr(prefs.activity),
    dietary: normStr(prefs.dietary),
    dietaryOther: normStr(prefs.dietaryOther)
  };
  return "v1:" + JSON.stringify(fields);
}
function normalizePackingState(p) {
  if (!p || typeof p !== "object") return { checkedItemIds: [], customItems: [], removedItemIds: [] };
  const checked = Array.isArray(p.checkedItemIds) ? p.checkedItemIds : Array.isArray(p.checked) ? p.checked : [];
  const custom = Array.isArray(p.customItems) ? p.customItems : Array.isArray(p.custom) ? p.custom : [];
  const removed = Array.isArray(p.removedItemIds) ? p.removedItemIds : [];
  return { checkedItemIds: [...checked], customItems: [...custom], removedItemIds: [...removed] };
}
function getActiveTripPacking(fingerprint) {
  const s = loadState();
  if (s.packingByTrip && s.packingByTrip[fingerprint]) {
    return normalizePackingState(s.packingByTrip[fingerprint]);
  }
  return null;
}
function seedActiveTripPacking(fingerprint, legacyDestinationId) {
  const existing = getActiveTripPacking(fingerprint);
  if (existing) return existing;
  if (!legacyDestinationId) return { checkedItemIds: [], customItems: [], removedItemIds: [] };
  const s = loadState();
  if (s.packing && s.packing[legacyDestinationId]) {
    const seeded = normalizePackingState(s.packing[legacyDestinationId]);
    setActiveTripPacking(fingerprint, seeded);
    return seeded;
  }
  return { checkedItemIds: [], customItems: [], removedItemIds: [] };
}
function setActiveTripPacking(fingerprint, packing) {
  const s = loadState();
  s.packingByTrip = s.packingByTrip || {};
  s.packingByTrip[fingerprint] = normalizePackingState(packing);
  const res = persistState(s);
  return res.ok ? { ok: true } : res;
}
var GUEST_TRIP_LIMIT = 1;
function setPendingTripSnapshot(snapshot) {
  const s = loadState();
  s.pendingTripSnapshot = snapshot;
  return persistState(s);
}
function isGuestSavePromptDismissed() {
  return !!loadState().guestSavePromptDismissed;
}
function dismissGuestSavePrompt() {
  const s = loadState();
  s.guestSavePromptDismissed = true;
  return persistState(s);
}
function genId() {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch {
  }
  return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
}
function isValidSavedTrip(t) {
  return !!t && typeof t === "object" && t.schemaVersion === 1 && typeof t.id === "string" && typeof t.fingerprint === "string" && !!t.destination && Array.isArray(t.itinerary);
}
function rawSavedTrips(state) {
  return Array.isArray(state.savedTrips) ? state.savedTrips : [];
}
function getSavedTrips() {
  const arr = rawSavedTrips(loadState()).filter(isValidSavedTrip);
  return arr.slice().sort(
    (a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""))
  );
}
function findSavedTripByFingerprint(fingerprint) {
  return getSavedTrips().find((t) => t.fingerprint === fingerprint) || null;
}
function getSavedTripCount() {
  return getSavedTrips().length;
}
function saveNewTrip(snapshot) {
  if (!isValidSavedTrip(snapshot)) return { ok: false, reason: "invalid" };
  const s = loadState();
  const arr = rawSavedTrips(s).filter(isValidSavedTrip);
  if (arr.length >= MAX_SAVED_TRIPS) return { ok: false, reason: "limit" };
  if (arr.some((t) => t.fingerprint === snapshot.fingerprint)) {
    return { ok: false, reason: "duplicate" };
  }
  s.savedTrips = [snapshot, ...arr];
  const res = persistState(s);
  return res.ok ? { ok: true, value: snapshot } : res;
}
function replaceSavedTrip(id, snapshot) {
  const s = loadState();
  const arr = rawSavedTrips(s).filter(isValidSavedTrip);
  const original = arr.find((t) => t.id === id);
  if (!original) return { ok: false, reason: "invalid" };
  const updated = {
    ...snapshot,
    id: original.id,
    savedAt: original.savedAt,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  s.savedTrips = [updated, ...arr.filter((t) => t.id !== id)];
  const res = persistState(s);
  return res.ok ? { ok: true, value: updated } : res;
}
function buildTripSnapshot({
  dest,
  prefs,
  fingerprint,
  itinerary,
  packingGroups,
  packingState,
  travelFit,
  score,
  existingId,
  existingSavedAt,
  legs,
  name
}) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const id = existingId || genId();
  const cleanedName = cleanTripName(name);
  return {
    schemaVersion: 1,
    id,
    savedAt: existingSavedAt || now,
    updatedAt: now,
    // The traveller's own name for this trip, when they gave one. Optional and
    // additive: a snapshot without it (every trip saved before names existed)
    // still validates, and readers fall back to the automatic name.
    ...cleanedName ? { name: cleanedName } : {},
    fingerprint,
    // Travel Fit final score (0-100) at save time, for the ring badge on the
    // Saved Trips card. Optional: trips saved before this field existed
    // simply omit it — isValidSavedTrip() doesn't require it, so old saves
    // stay valid and callers fall back to the qualitative fit badge.
    score: typeof score === "number" ? score : null,
    destination: {
      id: dest.id,
      name: dest.name,
      country: dest.country,
      region: dest.region,
      imageUrl: dest.image_url,
      intro: dest.intro,
      topExperiences: dest.top_experiences || [],
      bestForSummary: dest.best_for_summary || "",
      minDays: dest.min_days,
      maxDays: dest.max_days,
      budgetCategories: dest.budget_categories || [],
      climateTags: dest.climate_tags || [],
      travellerTypes: dest.traveller_types || [],
      dietaryNotes: dest.dietary_notes || "",
      currencyCode: dest.currency_code || "",
      currencyName: dest.currency_name || "",
      languages: dest.languages || [],
      plugTypes: dest.plug_types || [],
      voltage: dest.voltage || "",
      emergencyNumbers: dest.emergency_number || [],
      connectivityNote: dest.connectivity_note || "",
      etiquetteNotes: dest.etiquette_notes || [],
      tippingNorm: dest.tipping_norm || "",
      paymentNorm: dest.payment_norm || "",
      dailyCostLow: dest.daily_cost_low,
      dailyCostMid: dest.daily_cost_mid,
      dailyCostHigh: dest.daily_cost_high,
      airportTransferNote: dest.airport_transfer_note || "",
      localTransportNote: dest.local_transport_note || "",
      intercityNote: dest.intercity_note || "",
      entryOverview: dest.entry_overview || "",
      passportValidity: dest.passport_validity || "",
      typicalTouristStay: dest.typical_tourist_stay || "",
      entryRequirementsNotes: dest.entry_requirements_notes || [],
      officialSourceName: dest.official_source_name || "",
      officialSourceUrl: dest.official_source_url || "",
      entryLastReviewed: dest.entry_last_reviewed || ""
    },
    preferences: {
      residenceCountry: prefs.residenceCountry,
      departureCity: prefs.departureCity,
      citizenship: prefs.citizenship,
      travelMonth: prefs.travelMonth,
      travelDays: prefs.travelDays,
      travellerType: prefs.travellerType,
      budget: prefs.budget,
      interests: prefs.interests || [],
      climate: prefs.climate,
      pace: prefs.pace,
      activity: prefs.activity,
      dietary: prefs.dietary,
      dietaryOther: prefs.dietaryOther
    },
    travelFit: travelFit ? {
      level: travelFit.level,
      tier: travelFit.tier,
      message: travelFit.message,
      oneWayHours: travelFit.oneWayHours,
      roundTripHours: travelFit.roundTripHours,
      travelShare: travelFit.travelShare,
      travelPenalty: travelFit.travelPenalty,
      usableDestinationDays: travelFit.usableDestinationDays,
      travelMode: travelFit.travelMode,
      distanceKm: travelFit.distanceKm,
      known: travelFit.known,
      isDomestic: travelFit.isDomestic,
      isOverride: travelFit.isOverride
    } : null,
    itinerary,
    packing: {
      groups: packingGroups,
      checkedItemIds: packingState && packingState.checkedItemIds || [],
      customItems: packingState && packingState.customItems || [],
      removedItemIds: packingState && packingState.removedItemIds || []
    },
    ...legs ? { isMultiStop: true, legs } : {}
  };
}
function setMultiStopLegs(legs) {
  const s = loadState();
  s.multiStopLegs = legs;
  if (Array.isArray(legs) && legs.length > 0) s.selectedDestinationId = null;
  persistState(s);
}
function getMultiStopLegs() {
  const legs = loadState().multiStopLegs;
  return Array.isArray(legs) && legs.length > 0 ? legs : null;
}
function clearMultiStopLegs() {
  const s = loadState();
  delete s.multiStopLegs;
  persistState(s);
}
function normalizeDestinationDisplay(d) {
  if (!d) return null;
  return {
    id: d.id,
    name: d.name,
    country: d.country,
    region: d.region,
    imageUrl: d.image_url != null ? d.image_url : d.imageUrl,
    intro: d.intro,
    topExperiences: d.top_experiences || d.topExperiences || [],
    bestForSummary: d.best_for_summary != null ? d.best_for_summary : d.bestForSummary || "",
    minDays: d.min_days != null ? d.min_days : d.minDays,
    maxDays: d.max_days != null ? d.max_days : d.maxDays,
    budgetCategories: d.budget_categories || d.budgetCategories || [],
    climateTags: d.climate_tags || d.climateTags || [],
    travellerTypes: d.traveller_types || d.travellerTypes || [],
    dietaryNotes: d.dietary_notes != null ? d.dietary_notes : d.dietaryNotes || "",
    currencyCode: d.currency_code != null ? d.currency_code : d.currencyCode || "",
    currencyName: d.currency_name != null ? d.currency_name : d.currencyName || "",
    languages: d.languages || [],
    plugTypes: d.plug_types || d.plugTypes || [],
    voltage: d.voltage || "",
    emergencyNumbers: d.emergency_number || d.emergencyNumbers || [],
    connectivityNote: d.connectivity_note != null ? d.connectivity_note : d.connectivityNote || "",
    etiquetteNotes: d.etiquette_notes || d.etiquetteNotes || [],
    tippingNorm: d.tipping_norm != null ? d.tipping_norm : d.tippingNorm || "",
    paymentNorm: d.payment_norm != null ? d.payment_norm : d.paymentNorm || "",
    dailyCostLow: d.daily_cost_low != null ? d.daily_cost_low : d.dailyCostLow,
    dailyCostMid: d.daily_cost_mid != null ? d.daily_cost_mid : d.dailyCostMid,
    dailyCostHigh: d.daily_cost_high != null ? d.daily_cost_high : d.dailyCostHigh,
    airportTransferNote: d.airport_transfer_note != null ? d.airport_transfer_note : d.airportTransferNote || "",
    localTransportNote: d.local_transport_note != null ? d.local_transport_note : d.localTransportNote || "",
    intercityNote: d.intercity_note != null ? d.intercity_note : d.intercityNote || "",
    entryOverview: d.entry_overview != null ? d.entry_overview : d.entryOverview || "",
    passportValidity: d.passport_validity != null ? d.passport_validity : d.passportValidity || "",
    typicalTouristStay: d.typical_tourist_stay != null ? d.typical_tourist_stay : d.typicalTouristStay || "",
    entryRequirementsNotes: d.entry_requirements_notes || d.entryRequirementsNotes || [],
    officialSourceName: d.official_source_name != null ? d.official_source_name : d.officialSourceName || "",
    officialSourceUrl: d.official_source_url != null ? d.official_source_url : d.officialSourceUrl || "",
    entryLastReviewed: d.entry_last_reviewed != null ? d.entry_last_reviewed : d.entryLastReviewed || ""
  };
}

// src/lib/fallbackImage.js
var TRAVEL_FALLBACK_IMAGE = "https://media.base44.com/images/public/6a7ce8f29cef18f569162dc7/a27644fbe_generated_image.png";

// src/lib/options.js
var MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
var BUDGET_ORDER = ["Budget", "Moderate", "Comfortable", "Premium"];
var PACE_ORDER = ["Relaxed", "Balanced", "Fast-paced"];
var ACTIVITY_ORDER = ["Light", "Moderate", "Active", "Highly active"];
var CLIMATE_ORDER = ["Warm", "Mild", "Cool", "Cold or snowy"];

// src/lib/coordinates.js
function norm(s) {
  if (!s) return "";
  return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}
var CITIES = {
  // Brazil
  "sao paulo": { lat: -23.55, lng: -46.63 },
  "sao paulo city": { lat: -23.55, lng: -46.63 },
  "rio de janeiro": { lat: -22.91, lng: -43.17 },
  rio: { lat: -22.91, lng: -43.17 },
  brasilia: { lat: -15.79, lng: -47.88 },
  salvador: { lat: -12.88, lng: -38.32 },
  recife: { lat: -8.05, lng: -34.9 },
  fortaleza: { lat: -3.72, lng: -38.53 },
  "belo horizonte": { lat: -19.92, lng: -43.94 },
  curitiba: { lat: -25.43, lng: -49.27 },
  "porto alegre": { lat: -30.03, lng: -51.23 },
  florianopolis: { lat: -27.59, lng: -48.55 },
  "foz do iguacu": { lat: -25.55, lng: -54.59 },
  manaus: { lat: -3.12, lng: -60.02 },
  paraty: { lat: -23.22, lng: -44.71 },
  // South America
  "buenos aires": { lat: -34.6, lng: -58.38 },
  mendoza: { lat: -32.89, lng: -68.83 },
  santiago: { lat: -33.45, lng: -70.67 },
  valparaiso: { lat: -33.05, lng: -71.62 },
  montevideo: { lat: -34.9, lng: -56.16 },
  colonia: { lat: -34.46, lng: -57.84 },
  lima: { lat: -12.02, lng: -77.11 },
  cusco: { lat: -13.52, lng: -71.97 },
  arequipa: { lat: -16.4, lng: -71.53 },
  iquitos: { lat: -3.74, lng: -73.25 },
  cartagena: { lat: 10.39, lng: -75.51 },
  bogota: { lat: 4.71, lng: -74.07 },
  quito: { lat: -0.18, lng: -78.47 },
  "la paz": { lat: -16.5, lng: -68.15 },
  asuncion: { lat: -25.26, lng: -57.58 },
  // North America
  "mexico city": { lat: 19.44, lng: -99.13 },
  cancun: { lat: 21.16, lng: -86.85 },
  monterrey: { lat: 25.68, lng: -100.32 },
  montreal: { lat: 45.47, lng: -73.75 },
  "quebec city": { lat: 46.81, lng: -71.21 },
  toronto: { lat: 43.65, lng: -79.38 },
  vancouver: { lat: 49.28, lng: -123.12 },
  "new york": { lat: 40.71, lng: -74.01 },
  "new york city": { lat: 40.71, lng: -74.01 },
  "los angeles": { lat: 34.05, lng: -118.24 },
  miami: { lat: 25.76, lng: -80.19 },
  chicago: { lat: 41.88, lng: -87.63 },
  "san francisco": { lat: 37.77, lng: -122.42 },
  havana: { lat: 23.13, lng: -82.38 },
  "santo domingo": { lat: 18.49, lng: -69.87 },
  // Europe
  london: { lat: 51.51, lng: -0.13 },
  paris: { lat: 48.86, lng: 2.35 },
  amsterdam: { lat: 52.37, lng: 4.9 },
  berlin: { lat: 52.52, lng: 13.4 },
  frankfurt: { lat: 50.11, lng: 8.68 },
  munich: { lat: 48.14, lng: 11.58 },
  rome: { lat: 41.9, lng: 12.5 },
  milan: { lat: 45.46, lng: 9.19 },
  madrid: { lat: 40.42, lng: -3.7 },
  barcelona: { lat: 41.39, lng: 2.17 },
  lisbon: { lat: 38.72, lng: -9.14 },
  porto: { lat: 41.15, lng: -8.62 },
  athens: { lat: 37.98, lng: 23.73 },
  istanbul: { lat: 41, lng: 28.98 },
  vienna: { lat: 48.21, lng: 16.37 },
  zurich: { lat: 47.37, lng: 8.55 },
  dublin: { lat: 53.35, lng: -6.26 },
  moscow: { lat: 55.76, lng: 37.62 },
  warsaw: { lat: 52.23, lng: 21.01 },
  // Middle East / Asia
  dubai: { lat: 25.25, lng: 55.36 },
  doha: { lat: 25.29, lng: 51.53 },
  "tel aviv": { lat: 32.09, lng: 34.78 },
  amman: { lat: 31.95, lng: 35.91 },
  tbilisi: { lat: 41.72, lng: 44.79 },
  tokyo: { lat: 35.68, lng: 139.77 },
  osaka: { lat: 34.69, lng: 135.5 },
  seoul: { lat: 37.56, lng: 126.99 },
  beijing: { lat: 39.9, lng: 116.4 },
  shanghai: { lat: 31.23, lng: 121.47 },
  "hong kong": { lat: 22.32, lng: 114.17 },
  singapore: { lat: 1.35, lng: 103.82 },
  bangkok: { lat: 13.76, lng: 100.5 },
  "kuala lumpur": { lat: 3.14, lng: 101.69 },
  jakarta: { lat: -6.21, lng: 106.85 },
  manila: { lat: 14.6, lng: 120.98 },
  delhi: { lat: 28.61, lng: 77.21 },
  mumbai: { lat: 19.08, lng: 72.88 },
  bengaluru: { lat: 12.97, lng: 77.59 },
  bangalore: { lat: 12.97, lng: 77.59 },
  kolkata: { lat: 22.57, lng: 88.36 },
  chennai: { lat: 13.08, lng: 80.27 },
  hyderabad: { lat: 17.39, lng: 78.49 },
  kochi: { lat: 9.93, lng: 76.26 },
  cochin: { lat: 9.93, lng: 76.26 },
  chittagong: { lat: 22.36, lng: 91.78 },
  chattogram: { lat: 22.36, lng: 91.78 },
  // Africa / Oceania
  "cape town": { lat: -33.97, lng: 18.6 },
  johannesburg: { lat: -26.2, lng: 28.05 },
  nairobi: { lat: -1.29, lng: 36.82 },
  cairo: { lat: 30.04, lng: 31.24 },
  casablanca: { lat: 33.59, lng: -7.61 },
  marrakech: { lat: 31.63, lng: -8 },
  "dar es salaam": { lat: -6.82, lng: 39.27 },
  auckland: { lat: -36.85, lng: 174.76 },
  wellington: { lat: -41.29, lng: 174.78 },
  queenstown: { lat: -45.03, lng: 168.66 },
  sydney: { lat: -33.87, lng: 151.21 },
  melbourne: { lat: -37.81, lng: 144.96 },
  perth: { lat: -31.95, lng: 115.86 },
  denpasar: { lat: -8.65, lng: 115.22 },
  reykjavik: { lat: 64.15, lng: -21.94 },
  calgary: { lat: 51.12, lng: -114 },
  edmonton: { lat: 53.55, lng: -113.49 },
  // Added origins so departure cities resolve across the supported country list
  oslo: { lat: 59.91, lng: 10.75 },
  stockholm: { lat: 59.33, lng: 18.07 },
  copenhagen: { lat: 55.68, lng: 12.57 },
  helsinki: { lat: 60.17, lng: 24.94 },
  dhaka: { lat: 23.81, lng: 90.41 },
  karachi: { lat: 24.86, lng: 67.01 },
  lahore: { lat: 31.55, lng: 74.34 },
  islamabad: { lat: 33.68, lng: 73.05 },
  lagos: { lat: 6.52, lng: 3.38 },
  accra: { lat: 5.6, lng: -0.19 },
  kathmandu: { lat: 27.71, lng: 85.32 },
  colombo: { lat: 6.93, lng: 79.86 },
  hanoi: { lat: 21.03, lng: 105.85 },
  "ho chi minh": { lat: 10.82, lng: 106.63 },
  "phnom penh": { lat: 11.56, lng: 104.93 },
  prague: { lat: 50.08, lng: 14.44 },
  budapest: { lat: 47.5, lng: 19.04 },
  bucharest: { lat: 44.43, lng: 26.1 },
  sofia: { lat: 42.7, lng: 23.32 },
  zagreb: { lat: 45.81, lng: 15.98 },
  kyiv: { lat: 50.45, lng: 30.52 },
  riga: { lat: 56.95, lng: 24.11 },
  vilnius: { lat: 54.69, lng: 25.28 },
  tallinn: { lat: 59.44, lng: 24.75 },
  brussels: { lat: 50.85, lng: 4.35 },
  geneva: { lat: 46.2, lng: 6.14 },
  tehran: { lat: 35.69, lng: 51.39 },
  riyadh: { lat: 24.71, lng: 46.68 },
  tunis: { lat: 36.81, lng: 10.18 },
  caracas: { lat: 10.49, lng: -66.88 },
  valletta: { lat: 35.9, lng: 14.51 }
};
var COUNTRY_CENTROIDS = {
  brazil: { lat: -14.24, lng: -51.93 },
  argentina: { lat: -38.42, lng: -63.62 },
  chile: { lat: -35.68, lng: -71.54 },
  uruguay: { lat: -32.52, lng: -55.77 },
  peru: { lat: -9.19, lng: -75.02 },
  colombia: { lat: 4.57, lng: -74.3 },
  ecuador: { lat: -1.83, lng: -78.18 },
  bolivia: { lat: -16.29, lng: -63.59 },
  paraguay: { lat: -23.44, lng: -58.44 },
  mexico: { lat: 23.63, lng: -102.55 },
  canada: { lat: 56.13, lng: -106.35 },
  "united states": { lat: 39.83, lng: -98.58 },
  "united states of america": { lat: 39.83, lng: -98.58 },
  usa: { lat: 39.83, lng: -98.58 },
  "united kingdom": { lat: 55.38, lng: -3.44 },
  ireland: { lat: 53.41, lng: -8.24 },
  france: { lat: 46.23, lng: 2.21 },
  germany: { lat: 51.17, lng: 10.45 },
  spain: { lat: 40.46, lng: -3.75 },
  portugal: { lat: 39.4, lng: -8.22 },
  italy: { lat: 41.87, lng: 12.57 },
  netherlands: { lat: 52.13, lng: 5.29 },
  greece: { lat: 39.07, lng: 21.82 },
  turkey: { lat: 38.96, lng: 35.24 },
  georgia: { lat: 42.32, lng: 43.36 },
  japan: { lat: 36.2, lng: 138.25 },
  "south korea": { lat: 35.91, lng: 127.77 },
  china: { lat: 35, lng: 104.2 },
  india: { lat: 22.59, lng: 79.96 },
  thailand: { lat: 15.87, lng: 100.99 },
  indonesia: { lat: -2.49, lng: 117.89 },
  australia: { lat: -25.27, lng: 133.78 },
  "new zealand": { lat: -41, lng: 174 },
  "south africa": { lat: -30.56, lng: 22.94 },
  morocco: { lat: 31.79, lng: -7.09 },
  egypt: { lat: 26.82, lng: 30.8 },
  tanzania: { lat: -6.37, lng: 34.89 },
  iceland: { lat: 64.96, lng: -19.02 },
  jordan: { lat: 30.59, lng: 36.24 },
  "united arab emirates": { lat: 23.42, lng: 53.85 },
  qatar: { lat: 25.35, lng: 51.18 },
  israel: { lat: 31.05, lng: 34.85 },
  // Completing the supported country list so an unrecognized departure city
  // still resolves to its country centroid.
  austria: { lat: 47.52, lng: 14.55 },
  bangladesh: { lat: 23.69, lng: 90.36 },
  bulgaria: { lat: 42.73, lng: 25.49 },
  cambodia: { lat: 12.57, lng: 104.99 },
  croatia: { lat: 45.1, lng: 15.2 },
  cuba: { lat: 21.52, lng: -77.78 },
  cyprus: { lat: 35.13, lng: 33.43 },
  "czech republic": { lat: 49.82, lng: 15.47 },
  denmark: { lat: 56.26, lng: 9.5 },
  estonia: { lat: 58.6, lng: 25.01 },
  finland: { lat: 61.92, lng: 25.75 },
  ghana: { lat: 7.95, lng: -1.02 },
  "hong kong": { lat: 22.32, lng: 114.17 },
  hungary: { lat: 47.16, lng: 19.5 },
  iran: { lat: 32.43, lng: 53.69 },
  kenya: { lat: -0.02, lng: 37.91 },
  latvia: { lat: 56.88, lng: 24.61 },
  lithuania: { lat: 55.17, lng: 23.88 },
  malaysia: { lat: 4.21, lng: 101.98 },
  namibia: { lat: -22.96, lng: 18.49 },
  nepal: { lat: 28.39, lng: 84.12 },
  nigeria: { lat: 9.08, lng: 8.68 },
  norway: { lat: 60.47, lng: 8.47 },
  pakistan: { lat: 30.38, lng: 69.35 },
  philippines: { lat: 12.88, lng: 121.77 },
  poland: { lat: 51.92, lng: 19.15 },
  romania: { lat: 45.94, lng: 24.97 },
  "saudi arabia": { lat: 23.89, lng: 45.08 },
  serbia: { lat: 44.02, lng: 21 },
  singapore: { lat: 1.35, lng: 103.82 },
  slovakia: { lat: 48.67, lng: 19.7 },
  "sri lanka": { lat: 7.87, lng: 80.77 },
  sweden: { lat: 60.13, lng: 18.64 },
  switzerland: { lat: 46.82, lng: 8.23 },
  taiwan: { lat: 23.7, lng: 121 },
  tunisia: { lat: 33.89, lng: 9.54 },
  turkiye: { lat: 38.96, lng: 35.24 },
  ukraine: { lat: 48.38, lng: 31.17 },
  venezuela: { lat: 6.42, lng: -66.59 },
  vietnam: { lat: 14.06, lng: 108.28 },
  belgium: { lat: 50.5, lng: 4.47 }
};
function getCityCoords(cityName, countryName) {
  const key = norm(cityName);
  if (key && CITIES[key]) return CITIES[key];
  if (key) {
    const stripped = key.replace(/\bcity\b/g, "").trim();
    if (stripped && CITIES[stripped]) return CITIES[stripped];
  }
  const ck = norm(countryName);
  if (ck && COUNTRY_CENTROIDS[ck]) return COUNTRY_CENTROIDS[ck];
  return null;
}
function getDestinationCoords(dest) {
  if (dest && Number.isFinite(dest.gateway_lat) && Number.isFinite(dest.gateway_lng)) {
    return { lat: dest.gateway_lat, lng: dest.gateway_lng };
  }
  return null;
}

// src/lib/regionalRoutes.js
function norm2(s) {
  if (!s) return "";
  return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, "and").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}
var ORIGIN_ALIASES = {
  vancouver: "vancouver",
  "los angeles": "los angeles",
  la: "los angeles",
  "san francisco": "san francisco",
  sf: "san francisco",
  london: "london",
  "london uk": "london",
  "london england": "london"
};
function originKey(raw) {
  const n = norm2(raw);
  const stripped = n.replace(/\b(bc|ca|wa|or|ny|tx|fl|il|nv|az|on|ab|qc)\b/g, " ").trim().replace(/\s+/g, " ");
  return ORIGIN_ALIASES[stripped] || ORIGIN_ALIASES[n] || stripped || n;
}
function destKey(raw) {
  return norm2(raw);
}
var OVERRIDES = [
  { country: "Canada", origin: "vancouver", dest: "victoria", mode: "Ferry + ground transfer", oneWayHours: 4 },
  { country: "Canada", origin: "vancouver", dest: "whistler", mode: "Drive or scheduled shuttle", oneWayHours: 2 },
  { country: "Canada", origin: "vancouver", dest: "tofino", mode: "Ferry + drive", oneWayHours: 6 },
  { country: "Canada", origin: "vancouver", dest: "kelowna and the okanagan valley", mode: "Drive", oneWayHours: 4.5 },
  { country: "United States", origin: "los angeles", dest: "san diego", mode: "Drive or train", oneWayHours: 2.5 },
  { country: "United States", origin: "los angeles", dest: "las vegas", mode: "Flight or drive", oneWayHours: 4.5 },
  { country: "United States", origin: "san francisco", dest: "napa and sonoma", mode: "Drive", oneWayHours: 1.5 },
  { country: "United States", origin: "san francisco", dest: "yosemite national park", mode: "Drive", oneWayHours: 4.5 },
  { country: "United Kingdom", origin: "london", dest: "paris", mode: "Direct Eurostar train", oneWayHours: 3 },
  { country: "United Kingdom", origin: "london", dest: "edinburgh", mode: "Direct train", oneWayHours: 4.5 },
  { country: "United Kingdom", origin: "london", dest: "amsterdam", mode: "Direct Eurostar train", oneWayHours: 5 },
  { country: "United Kingdom", origin: "london", dest: "bath", mode: "Direct train + local transfer", oneWayHours: 2 },
  { country: "United Kingdom", origin: "london", dest: "lake district", mode: "Train + onward local transfer", oneWayHours: 4 },
  { country: "United Kingdom", origin: "london", dest: "brussels and bruges", mode: "Eurostar + onward Belgian train", oneWayHours: 3.5 },
  { country: "United Kingdom", origin: "london", dest: "isle of skye", mode: "Flight to Inverness + road transfer", oneWayHours: 8 },
  { country: "United Kingdom", origin: "london", dest: "dublin", mode: "Short flight", oneWayHours: 2 }
];
function getRegionalRoute(prefs, dest) {
  if (!prefs || !dest) return null;
  const country = norm2(prefs.residenceCountry);
  const ok = originKey(prefs.departureCity);
  const dk = destKey(dest.name);
  if (!country || !ok || !dk) return null;
  const m = OVERRIDES.find(
    (o) => norm2(o.country) === country && o.origin === ok && o.dest === dk
  );
  return m ? { mode: m.mode, oneWayHours: m.oneWayHours } : null;
}
var LOCAL_TRANSPORT = {
  "Victoria": "Walking, local buses, taxis and harbour transport where useful.",
  "Whistler": "Walking, village transit and local shuttles.",
  "Tofino": "Rental car or local taxi/shuttle, with walking in the village.",
  "Kelowna and the Okanagan Valley": "Car, designated-driver tour or local transportation.",
  "San Diego": "Public transit, rideshare or car depending on the area.",
  "Las Vegas": "Walking, monorail, taxi or rideshare.",
  "Napa and Sonoma": "Guided tour, designated driver or car when no tasting is involved.",
  "Yosemite National Park": "Park shuttle when operating, car and walking trails.",
  "Paris": "Walking and the metro; taxis for longer hops.",
  "Edinburgh": "Walking and Lothian buses; taxis for longer hops.",
  "Amsterdam": "Walking, trams and bikes; taxis for longer hops.",
  "Bath": "Walking; local buses and taxis for longer hops.",
  "Lake District": "Local buses and a car give the most flexibility; taxis with prior booking.",
  "Dublin": "Walking, Dublin Bus, Luas tram and taxis.",
  "Brussels & Bruges": "Walking and local trains between Brussels and Bruges; trams within each city.",
  "Isle of Skye": "A car is strongly recommended; local buses are very limited.",
  "Beijing": "Metro, taxis and ride-hailing apps.",
  "Shanghai": "Metro, taxis and ride-hailing apps."
};
function getLocalTransport(destName) {
  return destName && LOCAL_TRANSPORT[destName] || null;
}
var DRIVE = {
  outbound: [["Departure", "Begin the drive", "Head out from your origin with rest stops along the way."]],
  return: [["Return begins", "Begin the return drive", "Check out and drive home with rest stops along the way."]]
};
var FERRY = {
  outbound: [
    ["Departure", "Drive or transfer to the ferry terminal", "Allow time to check in for the ferry."],
    ["Ferry crossing", "Board the ferry", "Cross by ferry; times are indicative only."],
    ["Onward travel", "Continue by road after arrival", "Drive or transfer toward your destination."]
  ],
  return: [
    ["Return begins", "Head to the ferry terminal", "Check out and transfer to the terminal in good time."],
    ["Ferry crossing", "Board the ferry", "Cross by ferry on the way home."]
  ]
};
var SHUTTLE = {
  outbound: [
    ["Departure", "Reach the pickup point", "Meet the scheduled shuttle."],
    ["Shuttle", "Board the scheduled shuttle", "Travel to the destination."]
  ],
  return: [
    ["Return begins", "Reach the pickup point", "Meet the return shuttle."],
    ["Shuttle", "Board the scheduled shuttle", "Travel home."]
  ]
};
var TRAIN = {
  outbound: [
    ["Departure", "Reach the station", "Allow time before departure."],
    ["Train", "Board the train", "Travel to the destination."]
  ],
  return: [
    ["Return begins", "Reach the station", "Allow time before departure."],
    ["Train", "Board the train", "Travel home."]
  ]
};
var NEUTRAL = {
  outbound: [["Departure", "Depart for your destination", "Travel by your chosen mode."]],
  return: [["Return begins", "Begin the return journey", "Check out and travel home."]]
};
function modeWording(mode) {
  const m = (mode || "").toLowerCase();
  if (m.includes("ferry")) return FERRY;
  if (m.includes("shuttle")) return SHUTTLE;
  if (m.includes("train") && !m.includes("or")) return TRAIN;
  if (m === "drive") return DRIVE;
  return NEUTRAL;
}

// src/lib/travelMode.js
function normalizeMode(mode) {
  if (!mode) return "Local transport";
  return String(mode).replace(/local ground transportation/gi, "local transport").replace(/ground transportation/gi, "local transport").replace(/ground transfer/gi, "transfer");
}
function genericTravelMode(isDomestic) {
  return normalizeMode(
    isDomestic ? "Domestic flight + local ground transportation" : "International flight + local ground transportation"
  );
}
function roundedTravelHours(hours) {
  const n = Number(hours);
  if (hours == null || Number.isNaN(n)) return null;
  return Math.round(n);
}

// src/lib/practicality.js
var EARTH_R = 6371;
function toRad(d) {
  return d * Math.PI / 180;
}
function haversineKm(a, b) {
  if (!a || !b) return null;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const la1 = toRad(a.lat);
  const la2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(h)));
}
function flightHours(distanceKm) {
  if (distanceKm == null) return null;
  return distanceKm / 800 + 0.75;
}
function connectionBurden(distanceKm) {
  if (distanceKm == null) return 0;
  if (distanceKm < 4e3) return 0;
  if (distanceKm < 8e3) return 2;
  if (distanceKm < 12e3) return 3;
  return 5;
}
var DOMESTIC_OVERHEAD = 1.5;
var INTERNATIONAL_OVERHEAD = 2.5;
function levelAndMessage(travelShare) {
  if (travelShare <= 0.2) return { level: "Practical", message: "Practical for your selected trip length." };
  if (travelShare <= 0.3) return { level: "Manageable", message: "Manageable for your trip length, but allow time for travel." };
  if (travelShare <= 0.45) return { level: "Stretch", message: "Travel may consume a significant share of this trip." };
  return { level: "Poor practical fit", message: "A large share of this trip would be spent travelling." };
}
var PENALTY_FLOOR_HOURS = 3.5;
var PENALTY_HOURS_CAP = 24;
var PENALTY_MAX = 38;
var PENALTY_LENGTH_FLOOR = 0.62;
var PENALTY_LENGTH_REF_DAYS = 14;
var PENALTY_LENGTH_MIN_DAYS = 3;
function penaltyFor(oneWayHours, tripDays2) {
  const shape = oneWayHours <= PENALTY_FLOOR_HOURS ? 0 : Math.min(1, (oneWayHours - PENALTY_FLOOR_HOURS) / (PENALTY_HOURS_CAP - PENALTY_FLOOR_HOURS));
  const clampedDays = Math.max(PENALTY_LENGTH_MIN_DAYS, Math.min(PENALTY_LENGTH_REF_DAYS, tripDays2));
  const lengthFactor = (PENALTY_LENGTH_REF_DAYS - clampedDays) / (PENALTY_LENGTH_REF_DAYS - PENALTY_LENGTH_MIN_DAYS);
  const modifier = PENALTY_LENGTH_FLOOR + (1 - PENALTY_LENGTH_FLOOR) * lengthFactor;
  return PENALTY_MAX * shape * modifier;
}
function assessOverride(dest, prefs, override) {
  const oneWayHours = override.oneWayHours;
  const roundTripHours = oneWayHours * 2;
  const tripDays2 = Number(prefs && prefs.travelDays || 0);
  const tripHours = tripDays2 * 24;
  const travelShare = tripHours > 0 ? roundTripHours / tripHours : 0;
  const { level, message } = levelAndMessage(travelShare);
  const penalty = penaltyFor(oneWayHours, tripDays2);
  const usableRaw = tripDays2 - roundTripHours / 24;
  const usableDestinationDays = Math.max(0, Math.min(tripDays2, Math.round(usableRaw * 2) / 2));
  const isDomestic = !!prefs && !!prefs.residenceCountry && !!dest && String(prefs.residenceCountry).toLowerCase().trim() === String(dest.country).toLowerCase().trim();
  const tier = oneWayHours <= 5 ? "fold" : oneWayHours <= 8 ? "partialFold" : oneWayHours <= 15 ? "medium" : "long";
  return {
    level,
    tier,
    message,
    oneWayHours: Math.round(oneWayHours * 10) / 10,
    roundTripHours: Math.round(roundTripHours * 10) / 10,
    travelShare,
    travelPenalty: penalty,
    usableDestinationDays,
    travelMode: override.mode,
    distanceKm: null,
    known: true,
    isDomestic,
    isOverride: true
  };
}
function assessPracticality(dest, prefs) {
  const override = getRegionalRoute(prefs, dest);
  if (override) {
    return assessOverride(dest, prefs, override);
  }
  const destCoords = getDestinationCoords(dest);
  const origin = getCityCoords(
    prefs && prefs.departureCity,
    prefs && prefs.residenceCountry
  );
  const isDomestic = !!prefs && !!prefs.residenceCountry && !!dest && String(prefs.residenceCountry).toLowerCase().trim() === String(dest.country).toLowerCase().trim();
  const internalAccess = isDomestic ? 0 : Number(dest && dest.internal_access_penalty || 0);
  let distanceKm = null;
  let baseHours;
  let known = true;
  if (origin && destCoords) {
    distanceKm = haversineKm(origin, destCoords);
    baseHours = flightHours(distanceKm);
  } else {
    known = false;
    baseHours = 16;
  }
  const overhead = isDomestic ? DOMESTIC_OVERHEAD : INTERNATIONAL_OVERHEAD;
  const routeConnection = distanceKm != null ? connectionBurden(distanceKm) : 4;
  const oneWayHours = baseHours + overhead + routeConnection + internalAccess;
  const roundTripHours = oneWayHours * 2;
  const tripDays2 = Number(prefs && prefs.travelDays || 0);
  const tripHours = tripDays2 * 24;
  const travelShare = tripHours > 0 ? roundTripHours / tripHours : 0;
  const { level, message } = levelAndMessage(travelShare);
  const penalty = penaltyFor(oneWayHours, tripDays2);
  const tier = oneWayHours <= 5 ? "fold" : oneWayHours <= 8 ? "partialFold" : oneWayHours <= 15 ? "medium" : "long";
  let usableRaw;
  if (tier === "fold") usableRaw = tripDays2;
  else if (tier === "partialFold") usableRaw = tripDays2 - 1;
  else if (tier === "medium") usableRaw = tripDays2 - 2;
  else usableRaw = tripDays2 - 4;
  const usableDestinationDays = Math.max(0, Math.round(usableRaw * 2) / 2);
  const travelMode = genericTravelMode(isDomestic);
  return {
    level,
    tier,
    message,
    oneWayHours: Math.round(oneWayHours * 10) / 10,
    roundTripHours: Math.round(roundTripHours * 10) / 10,
    travelShare,
    travelPenalty: penalty,
    usableDestinationDays,
    travelMode,
    distanceKm: distanceKm ? Math.round(distanceKm) : null,
    known,
    isDomestic,
    isOverride: false
  };
}

// src/lib/scoring.js
function travelScope(prefs) {
  if (prefs && prefs.travelScope) return prefs.travelScope;
  if (prefs && prefs.allowDomestic === false) return "international";
  return "both";
}
var VISITED_PENALTY = 12;
var CLIMATE_BREADTH_CAP = { 1: 10, 2: 8, 3: 6 };
function joinOr(list) {
  if (list.length <= 1) return list[0] || "";
  if (list.length === 2) return `${list[0]} or ${list[1]}`;
  return `${list.slice(0, -1).join(", ")} or ${list[list.length - 1]}`;
}
function climateDistance(a, b) {
  const ia = CLIMATE_ORDER.indexOf(a);
  const ib = CLIMATE_ORDER.indexOf(b);
  if (ia < 0 || ib < 0) return 99;
  return Math.abs(ia - ib);
}
function levelDistance(order, a, b) {
  const ia = order.indexOf(a);
  const ib = order.indexOf(b);
  if (ia < 0 || ib < 0) return 99;
  return Math.abs(ia - ib);
}
function travellerMatches(types, t) {
  if (!t || !types || !types.length) return false;
  const n = (x) => String(x || "").toLowerCase().trim();
  const tn = n(t);
  const plur = tn.endsWith("y") ? tn.slice(0, -1) + "ies" : tn + "s";
  return types.some((d) => {
    const dn = n(d);
    return dn === tn || dn === plur;
  });
}
function scoreDestination(dest, prefs) {
  let season = 0;
  if (!prefs.travelMonth || prefs.travelMonth === "flexible") {
    season = 20;
  } else {
    const m = Number(prefs.travelMonth);
    if (dest.strong_months && dest.strong_months.includes(m)) season = 25;
    else if (dest.shoulder_months && dest.shoulder_months.includes(m)) season = 12;
    else season = 0;
  }
  const userInterests = prefs.interests || [];
  let interest = 0;
  if (userInterests.length) {
    const primary = dest.primary_interests || [];
    const all = dest.interest_tags || [];
    let sum = 0;
    userInterests.forEach((i) => {
      if (primary.includes(i)) sum += 1;
      else if (all.includes(i)) sum += 0.6;
    });
    interest = 25 * sum / userInterests.length;
  }
  const matchedInterests = userInterests.filter(
    (i) => (dest.interest_tags || []).includes(i)
  );
  let budget = 0;
  if (prefs.budget === "No preference") {
    budget = 15;
  } else if (typeof prefs.budget === "number" && Number.isFinite(prefs.budget)) {
    const low = dest.daily_cost_low;
    const mid = dest.daily_cost_mid;
    if (low == null || mid == null) {
      budget = 15;
    } else if (prefs.budget >= mid) {
      budget = 15;
    } else if (prefs.budget >= low) {
      budget = 10 + 5 * (prefs.budget - low) / (mid - low);
    } else {
      budget = 10 * Math.max(0, prefs.budget / low);
    }
  }
  let length = 0;
  const d = prefs.travelDays;
  if (typeof d === "number") {
    const mn = dest.min_days;
    const mx = dest.max_days;
    if (d >= mn && d <= mx) length = 15;
    else if (d >= mn - 2 && d <= mx + 2) length = 8;
    else length = 0;
  }
  let climate = 0;
  const climateSelected = Array.isArray(prefs.climate) ? prefs.climate : [];
  if (climateSelected.length === 0 || climateSelected.length >= CLIMATE_ORDER.length) {
    climate = 10;
  } else {
    const monthNum = prefs.travelMonth && prefs.travelMonth !== "flexible" ? Number(prefs.travelMonth) : null;
    let effectiveClimateTags = dest.climate_tags || [];
    if (monthNum >= 1 && monthNum <= 12 && Array.isArray(dest.climateByMonth) && dest.climateByMonth.length === 12) {
      const mc = dest.climateByMonth[monthNum - 1];
      if (mc) {
        let label;
        if (mc.isColdOrSnowy) {
          label = "Cold or snowy";
        } else if (mc.avgTempC >= 24) {
          label = "Warm";
        } else if (mc.avgTempC >= 15) {
          label = "Mild";
        } else if (mc.avgTempC >= 5) {
          label = "Cool";
        } else {
          label = "Cold or snowy";
        }
        effectiveClimateTags = [label];
      }
    }
    let best = 0;
    effectiveClimateTags.forEach((c) => {
      climateSelected.forEach((s) => {
        if (c === s) best = Math.max(best, 10);
        else if (climateDistance(s, c) === 1) best = Math.max(best, 5);
      });
    });
    climate = Math.min(best, CLIMATE_BREADTH_CAP[climateSelected.length] ?? 10);
  }
  let paceFit = 0;
  const paceTags = dest.pace_tags || [];
  if (prefs.pace && paceTags.length) {
    const dist = Math.min(
      ...paceTags.map((p) => levelDistance(PACE_ORDER, prefs.pace, p))
    );
    if (dist === 0) paceFit = 4;
    else if (dist === 1) paceFit = 2;
    else paceFit = 0;
  }
  let activityFit = 0;
  const activityLevels = dest.activity_levels || [];
  if (prefs.activity && activityLevels.length) {
    const dist = Math.min(
      ...activityLevels.map((a) => levelDistance(ACTIVITY_ORDER, prefs.activity, a))
    );
    if (dist === 0) activityFit = 4;
    else if (dist === 1) activityFit = 2;
    else activityFit = 0;
  }
  const travellerFit = travellerMatches(dest.traveller_types, prefs.travellerType) ? 2 : 0;
  const pace = paceFit + activityFit + travellerFit;
  let baseFull = season + interest + budget + length + climate + pace;
  let visited = false;
  let visitedPenalty = 0;
  if (prefs.visitedCountries && prefs.visitedCountries.length) {
    const visitedList = (prefs.visitedCountries || []).map((s) => s.toLowerCase().trim()).filter(Boolean);
    if (visitedList.includes((dest.country || "").toLowerCase()) || visitedList.includes((dest.name || "").toLowerCase())) {
      visited = true;
      visitedPenalty = VISITED_PENALTY;
      baseFull -= VISITED_PENALTY;
    }
  }
  baseFull = Math.max(0, baseFull);
  return {
    score: baseFull,
    breakdown: { season, interest, budget, length, climate, pace },
    matchedInterests,
    visited,
    visitedPenalty
  };
}
function isMinDaysExcluded(dest, prefs) {
  const tripDays2 = Number(prefs && prefs.travelDays || 0);
  const minDays = Number(dest && dest.min_days || 0);
  return minDays > 0 && tripDays2 > 0 && minDays > tripDays2;
}
function isExcluded(dest, prefs) {
  const excl = (prefs.excludedDestinations || []).map((s) => norm2(s)).filter(Boolean);
  if (excl.some(
    (e) => norm2(dest.country || "").includes(e) || norm2(dest.name || "").includes(e)
  )) {
    return true;
  }
  const scope = travelScope(prefs);
  const sameCountry = norm2(prefs.residenceCountry || "") === norm2(dest.country || "");
  if (scope === "international" && sameCountry) return true;
  if (scope === "domestic" && !sameCountry) return true;
  return false;
}
function scoreWithPracticality(dest, prefs, prac) {
  const result = scoreDestination(dest, prefs);
  const practicality = prac || assessPracticality(dest, prefs);
  const baseFull = result.score;
  const penaltyFull = practicality.travelPenalty;
  const finalRaw = baseFull - penaltyFull;
  const baseScore = Math.round(baseFull);
  const travelPenalty = Math.min(Math.round(penaltyFull), baseScore);
  const finalScore = Math.max(0, Math.min(100, baseScore - travelPenalty));
  const matchLabel = finalScore >= 70 ? "Strong match" : finalScore >= 50 ? "Fair match" : finalScore >= 30 ? "Weak match" : "Poor practical match";
  return {
    ...result,
    practicality,
    baseScore,
    travelPenalty,
    finalScore,
    finalRaw,
    matchLabel
  };
}
function minUsableDays(tripDays2) {
  if (tripDays2 <= 4) return 1.5;
  if (tripDays2 <= 7) return 2;
  if (tripDays2 <= 10) return 2.5;
  return 3;
}
function isPractical(prac, tripDays2) {
  if (!prac) return false;
  return prac.usableDestinationDays >= minUsableDays(tripDays2);
}
function rankDestinations(destinations, prefs) {
  const tripDays2 = Number(prefs && prefs.travelDays || 0);
  return destinations.filter((d) => !isExcluded(d, prefs)).map((d) => ({ dest: d, practicality: assessPracticality(d, prefs) })).filter((r) => isPractical(r.practicality, tripDays2)).filter((r) => !isMinDaysExcluded(r.dest, prefs)).map((r) => ({ dest: r.dest, result: scoreWithPracticality(r.dest, prefs, r.practicality) })).sort((a, b) => {
    if (b.result.finalRaw !== a.result.finalRaw)
      return b.result.finalRaw - a.result.finalRaw;
    const ah = a.result.practicality.oneWayHours;
    const bh = b.result.practicality.oneWayHours;
    if (ah !== bh) return ah - bh;
    if (b.result.breakdown.length !== a.result.breakdown.length)
      return b.result.breakdown.length - a.result.breakdown.length;
    if (b.result.breakdown.interest !== a.result.breakdown.interest)
      return b.result.breakdown.interest - a.result.breakdown.interest;
    return String(a.dest.id || "").localeCompare(String(b.dest.id || ""));
  });
}
function practicalityExcludedCount(destinations, prefs) {
  const tripDays2 = Number(prefs && prefs.travelDays || 0);
  let count2 = 0;
  destinations.forEach((d) => {
    if (isExcluded(d, prefs)) return;
    const prac = assessPracticality(d, prefs);
    if (!isPractical(prac, tripDays2)) count2 += 1;
  });
  return count2;
}
function minDaysExcludedCount(destinations, prefs) {
  const tripDays2 = Number(prefs && prefs.travelDays || 0);
  let count2 = 0;
  destinations.forEach((d) => {
    if (isExcluded(d, prefs)) return;
    const prac = assessPracticality(d, prefs);
    if (!isPractical(prac, tripDays2)) return;
    if (isMinDaysExcluded(d, prefs)) count2 += 1;
  });
  return count2;
}
function buildReasons(dest, prefs, result) {
  const reasons = [];
  const monthName = prefs.travelMonth && prefs.travelMonth !== "flexible" ? MONTHS[Number(prefs.travelMonth) - 1] : null;
  if (result.matchedInterests.length) {
    reasons.push(
      `Great for ${result.matchedInterests.slice(0, 3).map((i2) => i2.toLowerCase()).join(", ")}`
    );
  }
  if (result.breakdown.season >= 25 && monthName) {
    reasons.push(`Peak season in ${monthName}`);
  } else if (result.breakdown.season >= 12) {
    reasons.push("Enjoyable in your chosen month");
  }
  if (result.breakdown.budget >= 15) {
    reasons.push("Daily costs on the ground fit your budget");
  } else if (result.breakdown.budget >= 10) {
    reasons.push("On-the-ground costs close to your daily budget");
  }
  if (result.breakdown.length >= 15) {
    reasons.push(`Ideal for ${prefs.travelDays} total days`);
  }
  const climateChoice = Array.isArray(prefs.climate) ? prefs.climate : [];
  const climateIsPreference = climateChoice.length > 0 && climateChoice.length < CLIMATE_ORDER.length;
  const climateCap = climateIsPreference ? CLIMATE_BREADTH_CAP[climateChoice.length] ?? 10 : 0;
  if (climateIsPreference && result.breakdown.climate >= climateCap) {
    reasons.push(`${joinOr(climateChoice.map((c) => c.toLowerCase()))} climate as you prefer`);
  }
  if (result.breakdown.pace >= 7) {
    reasons.push("Pace, activity and group type suit you");
  }
  let i = 0;
  while (reasons.length < 3 && dest.top_experiences && i < dest.top_experiences.length) {
    reasons.push(dest.top_experiences[i]);
    i++;
  }
  while (reasons.length < 3) reasons.push("A memorable trip awaits");
  return reasons.slice(0, 3);
}
function buildSuggestions(ranked, prefs, minDaysExcluded = 0) {
  const top = ranked.slice(0, 3);
  if (!top.length) return [];
  const lowScore = top.some((r) => r.result.finalScore < 50);
  const fewerThanThree = top.length < 3;
  if (!lowScore && !fewerThanThree) return [];
  const anyPoor = top.some((r) => r.result.practicality.level === "Poor practical fit");
  const anyStretch = top.some((r) => r.result.practicality.level === "Stretch");
  const anyLen0 = top.some((r) => r.result.breakdown.length === 0);
  const anyBudgetLow = top.some((r) => r.result.breakdown.budget < 8);
  const anySeason0 = top.some((r) => r.result.breakdown.season === 0);
  const anyClimate0 = top.some((r) => r.result.breakdown.climate === 0);
  const anyPace0 = top.some((r) => r.result.breakdown.pace === 0);
  const anyInterestLow = top.some((r) => r.result.breakdown.interest < 25);
  const out = [];
  if ((anyPoor || anyStretch || anyLen0 || minDaysExcluded > 0) && Number(prefs.travelDays) < 7)
    out.push({ label: "Increase your trip to at least 7 days.", step: 1 });
  if (anyBudgetLow && typeof prefs.budget === "number")
    out.push({ label: "Increase your daily budget.", step: 8 });
  if (anyInterestLow && (prefs.interests || []).length < 3)
    out.push({ label: "Select more interests that appeal to you.", step: 4 });
  if (travelScope(prefs) === "international")
    out.push({ label: "Allow domestic destinations.", step: 0 });
  if (travelScope(prefs) === "domestic")
    out.push({ label: "Allow international destinations.", step: 0 });
  if (anySeason0 && prefs.travelMonth && prefs.travelMonth !== "flexible")
    out.push({ label: "Choose a flexible travel month.", step: 2 });
  if (anyPoor || anyStretch)
    out.push({ label: "Consider a closer region.", step: 0 });
  if (anyClimate0 && Array.isArray(prefs.climate) && prefs.climate.length > 0)
    out.push({ label: "Select 'No preference' for climate.", step: 5 });
  if (anyPace0)
    out.push({ label: "Revise your pace or activity preference.", step: 6 });
  if (fewerThanThree && !out.length && Number(prefs.travelDays) < 14)
    out.push({ label: "Increase your trip length.", step: 1 });
  return out.slice(0, 3);
}
function monthClimateLabel(dest, monthNum) {
  if (monthNum >= 1 && monthNum <= 12 && Array.isArray(dest.climateByMonth) && dest.climateByMonth.length === 12) {
    const mc = dest.climateByMonth[monthNum - 1];
    if (mc) {
      if (mc.isColdOrSnowy) return "Cold or snowy";
      if (mc.avgTempC >= 24) return "Warm";
      if (mc.avgTempC >= 15) return "Mild";
      if (mc.avgTempC >= 5) return "Cool";
      return "Cold or snowy";
    }
  }
  return null;
}
function climateTagsForMonth(dest, monthNum) {
  const label = monthClimateLabel(dest, monthNum);
  return label ? [label] : dest.climate_tags || [];
}
var CLIMATE_MISMATCH_THRESHOLD = 5;
function climateMismatch(ranked, prefs) {
  const selected = Array.isArray(prefs.climate) ? prefs.climate : [];
  if (!selected.length || selected.length >= CLIMATE_ORDER.length) return null;
  if (!prefs.travelMonth || prefs.travelMonth === "flexible") return null;
  const monthNum = Number(prefs.travelMonth);
  const top = ranked.slice(0, 3);
  if (!top.length) return null;
  const allBelowThreshold = top.every((r) => r.result.breakdown.climate < CLIMATE_MISMATCH_THRESHOLD);
  const wantsCold = selected.includes("Cold or snowy");
  const noExactColdMatch = wantsCold && !top.some((r) => {
    const mc = Array.isArray(r.dest.climateByMonth) && r.dest.climateByMonth.length === 12 && r.dest.climateByMonth[monthNum - 1];
    return mc && mc.isColdOrSnowy;
  });
  if (!allBelowThreshold && !noExactColdMatch) return null;
  return {
    preference: joinOr(selected),
    monthName: MONTHS[Number(prefs.travelMonth) - 1]
  };
}
function suggestAlternatives(destinations, prefs) {
  const selected = Array.isArray(prefs.climate) ? prefs.climate : [];
  const monthNum = Number(prefs.travelMonth);
  if (!selected.length || !(monthNum >= 1 && monthNum <= 12)) {
    return { months: [], climates: [] };
  }
  const tripDays2 = Number(prefs && prefs.travelDays || 0);
  const reachable = destinations.filter((d) => !isExcluded(d, prefs)).filter((d) => isPractical(assessPracticality(d, prefs), tripDays2)).filter((d) => !isMinDaysExcluded(d, prefs));
  if (!reachable.length) return { months: [], climates: [] };
  const monthCounts = [];
  for (let m = 1; m <= 12; m++) {
    if (m === monthNum) continue;
    const count2 = reachable.filter(
      (d) => climateTagsForMonth(d, m).some((c) => selected.includes(c))
    ).length;
    monthCounts.push({ month: m, count: count2 });
  }
  const months = monthCounts.filter((x) => x.count > 0).sort((a, b) => b.count - a.count || a.month - b.month).slice(0, 2).map((x) => ({ month: x.month, monthName: MONTHS[x.month - 1], count: x.count }));
  const climates = CLIMATE_ORDER.filter((c) => !selected.includes(c)).map((c) => ({
    climate: c,
    count: reachable.filter((d) => climateTagsForMonth(d, monthNum).includes(c)).length
  })).filter((x) => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 2);
  return { months, climates };
}

// src/lib/destinationLabel.js
function nameWithCountry(name, country) {
  const n = (name || "").trim();
  const c = (country || "").trim();
  if (!n) return c;
  if (!c) return n;
  const nLow = n.toLowerCase();
  const cLow = c.toLowerCase();
  if (nLow === cLow) return n;
  if (nLow.includes(cLow)) return n;
  return `${n}, ${c}`;
}

// src/lib/countryFlag.js
var COUNTRY_TO_ISO2 = {
  "Argentina": "AR",
  "Australia": "AU",
  "Austria": "AT",
  "Bangladesh": "BD",
  "Belgium": "BE",
  "Brazil": "BR",
  "Bulgaria": "BG",
  "Cambodia": "KH",
  "Canada": "CA",
  "Chile": "CL",
  "China": "CN",
  "Colombia": "CO",
  "Croatia": "HR",
  "Cuba": "CU",
  "Cyprus": "CY",
  "Czech Republic": "CZ",
  "Denmark": "DK",
  "Egypt": "EG",
  "Estonia": "EE",
  "Finland": "FI",
  "France": "FR",
  "Germany": "DE",
  "Ghana": "GH",
  "Greece": "GR",
  "Hong Kong": "HK",
  "Hungary": "HU",
  "Iceland": "IS",
  "India": "IN",
  "Indonesia": "ID",
  "Iran": "IR",
  "Ireland": "IE",
  "Israel": "IL",
  "Italy": "IT",
  "Japan": "JP",
  "Jordan": "JO",
  "Kenya": "KE",
  "Latvia": "LV",
  "Lithuania": "LT",
  "Malaysia": "MY",
  "Mexico": "MX",
  "Morocco": "MA",
  "Namibia": "NA",
  "Nepal": "NP",
  "Netherlands": "NL",
  "New Zealand": "NZ",
  "Nigeria": "NG",
  "Norway": "NO",
  "Pakistan": "PK",
  "Peru": "PE",
  "Philippines": "PH",
  "Poland": "PL",
  "Portugal": "PT",
  "Qatar": "QA",
  "Romania": "RO",
  "Russia": "RU",
  "Saudi Arabia": "SA",
  "Serbia": "RS",
  "Singapore": "SG",
  "Slovakia": "SK",
  "South Africa": "ZA",
  "South Korea": "KR",
  "Spain": "ES",
  "Sri Lanka": "LK",
  "Sweden": "SE",
  "Switzerland": "CH",
  "Taiwan": "TW",
  "Tanzania": "TZ",
  "Thailand": "TH",
  "Tunisia": "TN",
  "T\xFCrkiye": "TR",
  "Turkey": "TR",
  "Ukraine": "UA",
  "United Arab Emirates": "AE",
  "United Kingdom": "GB",
  "United States": "US",
  "Uruguay": "UY",
  "Venezuela": "VE",
  "Vietnam": "VN",
  "Costa Rica": "CR",
  "Georgia": "GE"
};
function iso2ToFlag(iso2) {
  if (!iso2 || iso2.length !== 2) return "";
  const a = iso2.toUpperCase();
  const c1 = a.charCodeAt(0) - 65;
  const c2 = a.charCodeAt(1) - 65;
  if (c1 < 0 || c1 > 25 || c2 < 0 || c2 > 25) return "";
  return String.fromCodePoint(127462 + c1, 127462 + c2);
}
function flagForCountry(country) {
  if (!country) return "";
  const trimmed = String(country).trim();
  const direct = COUNTRY_TO_ISO2[trimmed];
  if (direct) return iso2ToFlag(direct);
  const first = trimmed.split(/&|,| and |\//i)[0].trim();
  const iso = COUNTRY_TO_ISO2[first];
  return iso ? iso2ToFlag(iso) : "";
}

// src/components/TravelFitRing.jsx
import { jsx as jsx3, jsxs as jsxs2 } from "react/jsx-runtime";
var SIZES = {
  lg: { box: 104, cx: 52, cy: 52, backdropR: 49, r: 46, stroke: 6, fontSize: 32, labelSize: 9, gap: 3 },
  md: { box: 76, cx: 38, cy: 38, backdropR: 36, r: 33, stroke: 5, fontSize: 22, labelSize: 8, gap: 2 }
};
function TravelFitRing({ score, size = "md", className = "" }) {
  const cfg = SIZES[size] || SIZES.md;
  const circumference = 2 * Math.PI * cfg.r;
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const offset = circumference * (1 - clamped / 100);
  return /* @__PURE__ */ jsxs2(
    "div",
    {
      role: "img",
      "aria-label": `Travel Fit score ${clamped} out of 100`,
      className: `relative inline-flex items-center justify-center shrink-0 rounded-full overflow-hidden ${className}`,
      style: {
        width: cfg.box,
        height: cfg.box,
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)"
      },
      children: [
        /* @__PURE__ */ jsxs2("svg", { width: cfg.box, height: cfg.box, viewBox: `0 0 ${cfg.box} ${cfg.box}`, className: "-rotate-90", children: [
          /* @__PURE__ */ jsx3("circle", { cx: cfg.cx, cy: cfg.cy, r: cfg.backdropR, fill: "rgba(6,16,32,.38)" }),
          /* @__PURE__ */ jsx3(
            "circle",
            {
              cx: cfg.cx,
              cy: cfg.cy,
              r: cfg.r,
              fill: "none",
              stroke: "rgba(255,255,255,0.22)",
              strokeWidth: cfg.stroke
            }
          ),
          /* @__PURE__ */ jsx3(
            "circle",
            {
              cx: cfg.cx,
              cy: cfg.cy,
              r: cfg.r,
              fill: "none",
              stroke: "rgb(var(--wn-cyan))",
              strokeWidth: cfg.stroke,
              strokeLinecap: "round",
              strokeDasharray: circumference,
              strokeDashoffset: offset,
              className: "motion-safe:transition-[stroke-dashoffset] motion-safe:duration-700 motion-safe:ease-out"
            }
          )
        ] }),
        /* @__PURE__ */ jsxs2("div", { className: "absolute inset-0 flex flex-col items-center justify-center leading-none", children: [
          /* @__PURE__ */ jsx3(
            "span",
            {
              className: "font-display font-extrabold text-white tabular-nums",
              style: { fontSize: cfg.fontSize, marginBottom: cfg.gap },
              children: clamped
            }
          ),
          /* @__PURE__ */ jsx3(
            "span",
            {
              className: "font-semibold uppercase tracking-wide text-white/[.72]",
              style: { fontSize: cfg.labelSize },
              children: "Travel Fit"
            }
          )
        ] })
      ]
    }
  );
}

// src/components/ClimateMismatchBanner.jsx
import { ArrowRight } from "lucide-react";
import { jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
var CHIP_CLASS = "inline-flex items-center gap-1.5 text-[15px] font-medium bg-wn-surface-2 ring-1 ring-wn-line-2 hover:ring-wn-cyan rounded-lg px-3 py-2.5 min-h-11 text-wn-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan";
function ClimateMismatchBanner({ mismatch, nudges, onNudge }) {
  if (!mismatch) return null;
  const months = nudges && nudges.months || [];
  const climates = nudges && nudges.climates || [];
  return /* @__PURE__ */ jsxs3("div", { className: "rounded-2xl bg-wn-surface ring-1 ring-wn-line p-4 mb-6", children: [
    /* @__PURE__ */ jsxs3("p", { className: "text-[15px] font-medium text-wn-text", children: [
      "No destinations matched your \u2018",
      mismatch.preference,
      "\u2019 preference for ",
      mismatch.monthName,
      " \u2014 showing best overall matches instead."
    ] }),
    (months.length > 0 || climates.length > 0) && /* @__PURE__ */ jsxs3("div", { className: "mt-3 flex flex-wrap gap-2", children: [
      months.map((m) => /* @__PURE__ */ jsxs3(
        "button",
        {
          type: "button",
          className: CHIP_CLASS,
          onClick: () => onNudge({ travelMonth: String(m.month) }),
          children: [
            "Try ",
            m.monthName,
            " instead",
            " ",
            /* @__PURE__ */ jsxs3("span", { className: "text-wn-text-3 text-[13px]", children: [
              "(",
              m.count,
              ")"
            ] }),
            /* @__PURE__ */ jsx4(ArrowRight, { className: "w-3.5 h-3.5" })
          ]
        },
        `month-${m.month}`
      )),
      climates.map((c) => /* @__PURE__ */ jsxs3(
        "button",
        {
          type: "button",
          className: CHIP_CLASS,
          onClick: () => onNudge({ climate: [c.climate] }),
          children: [
            "For ",
            mismatch.monthName,
            ", try \u2018",
            c.climate,
            "\u2019",
            " ",
            /* @__PURE__ */ jsxs3("span", { className: "text-wn-text-3 text-[13px]", children: [
              "(",
              c.count,
              ")"
            ] }),
            /* @__PURE__ */ jsx4(ArrowRight, { className: "w-3.5 h-3.5" })
          ]
        },
        `climate-${c.climate}`
      ))
    ] })
  ] });
}

// src/pages/Results.jsx
import { ArrowLeft, ArrowRight as ArrowRight2, Info, ChevronDown, Compass, Clock, Gauge } from "lucide-react";
import { jsx as jsx5, jsxs as jsxs4 } from "react/jsx-runtime";
function withDedupedPills(top, prefs) {
  const used = /* @__PURE__ */ new Set();
  return top.map(({ dest, result }) => {
    const reasons = buildReasons(dest, prefs, result);
    const pills = [];
    for (const r of reasons) {
      if (pills.length >= 2) break;
      if (used.has(r)) continue;
      pills.push(r);
      used.add(r);
    }
    return { dest, result, pills };
  });
}
function Results() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState3(true);
  const [ranked, setRanked] = useState3([]);
  const [allDestinations, setAllDestinations] = useState3([]);
  const [prefs, setPrefsState] = useState3(null);
  const [error, setError] = useState3("");
  const [showMore, setShowMore] = useState3(false);
  const [prevPrefs, setPrevPrefs] = useState3(null);
  useEffect2(() => {
    const p = getPrefs();
    if (!p) {
      navigate("/questionnaire");
      return;
    }
    setPrefsState(p);
    base44.entities.Destination.list().then((dests) => {
      setAllDestinations(dests);
      const r = rankDestinations(dests, p);
      setRanked(r);
      setLoading(false);
    }).catch(() => {
      setError("We couldn't load the destination list. Please try again.");
      setLoading(false);
    });
  }, [navigate]);
  const applyPrefsInPlace = (newPrefs) => {
    setPrevPrefs((p) => p ?? prefs);
    setPrefsState(newPrefs);
    setRanked(rankDestinations(allDestinations, newPrefs));
  };
  const applyNudge = (patch) => applyPrefsInPlace({ ...prefs, ...patch });
  const restoreOriginal = () => {
    setPrefsState(prevPrefs);
    setRanked(rankDestinations(allDestinations, prevPrefs));
    setPrevPrefs(null);
  };
  const selectDest = (id) => {
    setSelectedDestinationId(id);
    navigate("/trip");
  };
  if (loading) {
    return /* @__PURE__ */ jsx5("div", { className: "min-h-[100dvh] bg-wn-page text-wn-text", children: /* @__PURE__ */ jsxs4("div", { className: "max-w-2xl mx-auto px-4 py-20 text-center text-wn-text-2", children: [
      /* @__PURE__ */ jsx5("div", { className: "w-8 h-8 mx-auto border-4 border-wn-line border-t-wn-cyan rounded-full animate-spin mb-4" }),
      "Finding your best matches\u2026"
    ] }) });
  }
  if (error) {
    return /* @__PURE__ */ jsx5("div", { className: "min-h-[100dvh] bg-wn-page text-wn-text", children: /* @__PURE__ */ jsx5("div", { className: "max-w-2xl mx-auto px-4 py-20 text-center text-destructive", children: error }) });
  }
  const top = ranked.slice(0, 3);
  const more = ranked.slice(3, 6);
  const withPills = withDedupedPills(top, prefs);
  const minDaysExcluded = minDaysExcludedCount(allDestinations, prefs);
  const suggestions = buildSuggestions(ranked, prefs, minDaysExcluded);
  const lowScore = top.some((r) => r.result.finalScore < 50);
  const practicalityExcluded = practicalityExcludedCount(allDestinations, prefs);
  const hasTripLengthHint = suggestions.some((s) => /increase your trip|longer|7 days/i.test(s.label));
  const showPracticalityNote = practicalityExcluded > 0 && !hasTripLengthHint;
  const showMinDaysNote = minDaysExcluded > 0 && !hasTripLengthHint;
  const mismatch = climateMismatch(ranked, prefs);
  const nudges = mismatch ? suggestAlternatives(allDestinations, prefs) : null;
  const inPlacePrefs = (label) => {
    if (label === "Select 'No preference' for climate.") return { ...prefs, climate: [] };
    if (label === "Choose a flexible travel month.") return { ...prefs, travelMonth: "flexible" };
    return null;
  };
  return /* @__PURE__ */ jsx5("div", { className: "min-h-[100dvh] bg-wn-page text-wn-text", children: /* @__PURE__ */ jsxs4("div", { className: "max-w-[1320px] mx-auto px-8", children: [
    /* @__PURE__ */ jsxs4("div", { className: "pt-14 pb-8 flex items-end justify-between gap-6 flex-wrap", children: [
      /* @__PURE__ */ jsxs4("div", { children: [
        /* @__PURE__ */ jsx5("p", { className: "text-[11px] font-bold uppercase tracking-[0.16em] text-wn-cyan mb-3.5 flex items-center gap-2", children: "Your Travel Fit" }),
        /* @__PURE__ */ jsx5("h1", { className: "font-display font-extrabold text-wn-text", style: { fontSize: "clamp(34px, 4.4vw, 54px)", lineHeight: 1.02, letterSpacing: "-0.03em", marginBottom: 12 }, children: top.length === 0 ? "Your matches" : top.length === 1 ? "Your top match" : `Your top ${top.length} matches` }),
        /* @__PURE__ */ jsxs4("p", { className: "text-wn-text-2 max-w-[46ch] lg:max-w-none text-base", children: [
          "Scored on how well each place fits you, and how practical it is for ",
          prefs.travelDays,
          " days."
        ] })
      ] }),
      /* @__PURE__ */ jsxs4(
        Button,
        {
          variant: "outline",
          onClick: () => navigate("/questionnaire"),
          className: "min-h-11 flex-shrink-0 border-wn-line-2 bg-transparent text-wn-text hover:bg-wn-surface hover:text-wn-text",
          children: [
            /* @__PURE__ */ jsx5(ArrowLeft, { className: "w-4 h-4 mr-2" }),
            " Revise"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxs4("details", { className: "mb-6 rounded-2xl bg-wn-surface ring-1 ring-wn-line p-4 group", children: [
      /* @__PURE__ */ jsxs4("summary", { className: "cursor-pointer text-[15px] font-medium text-wn-text list-none flex items-center gap-2 [&::-webkit-details-marker]:hidden", children: [
        /* @__PURE__ */ jsx5(Info, { className: "w-4 h-4 text-wn-text-2" }),
        "How matches are calculated",
        /* @__PURE__ */ jsx5(ChevronDown, { className: "w-4 h-4 ml-auto text-wn-text-2 motion-safe:transition-transform motion-safe:duration-200 group-open:rotate-180" })
      ] }),
      /* @__PURE__ */ jsx5("p", { className: "text-[15px] text-wn-text-2 mt-3 leading-relaxed", children: "Scores are estimates based on your preferences and curated destination data, not live availability or flight schedules. Always verify visa and entry requirements through official government sources for your citizenship." })
    ] }),
    prevPrefs && /* @__PURE__ */ jsxs4("div", { className: "rounded-2xl bg-wn-surface ring-1 ring-wn-line px-4 py-3 mb-6 flex items-center justify-between gap-4 flex-wrap", children: [
      /* @__PURE__ */ jsx5("p", { className: "text-[14px] text-wn-text-2", children: "Showing updated results. Changes aren't saved." }),
      /* @__PURE__ */ jsxs4(
        "button",
        {
          onClick: restoreOriginal,
          className: "inline-flex items-center gap-1.5 text-[14px] font-medium text-wn-cyan hover:underline shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan rounded",
          children: [
            /* @__PURE__ */ jsx5(ArrowLeft, { className: "w-3.5 h-3.5" }),
            " Back to original results"
          ]
        }
      )
    ] }),
    showPracticalityNote && /* @__PURE__ */ jsx5("div", { className: "rounded-2xl bg-wn-surface ring-1 ring-wn-line p-4 mb-6", children: /* @__PURE__ */ jsx5("p", { className: "text-[15px] text-wn-text-2", children: "Some longer-distance destinations weren't included because this trip length doesn't leave enough time to make the travel worthwhile \u2014 a longer trip would open up more options." }) }),
    showMinDaysNote && /* @__PURE__ */ jsx5("div", { className: "rounded-2xl bg-wn-surface ring-1 ring-wn-line p-4 mb-6", children: /* @__PURE__ */ jsxs4("p", { className: "text-[15px] text-wn-text-2", children: [
      minDaysExcluded === 1 ? "1 destination" : `${minDaysExcluded} destinations`,
      " ",
      "needs more time than this trip allows \u2014 a longer trip would include",
      " ",
      minDaysExcluded === 1 ? "it" : "them",
      "."
    ] }) }),
    /* @__PURE__ */ jsx5(ClimateMismatchBanner, { mismatch, nudges, onNudge: applyNudge }),
    suggestions.length > 0 && /* @__PURE__ */ jsxs4("div", { className: "rounded-2xl bg-wn-surface ring-1 ring-wn-line p-4 mb-6", children: [
      /* @__PURE__ */ jsx5("p", { className: "text-[15px] font-medium text-wn-text", children: lowScore ? "These are weaker practical matches for your current preferences." : "Want more options to choose from? Here's what you could adjust." }),
      /* @__PURE__ */ jsx5("div", { className: "mt-3 flex flex-wrap gap-2", children: suggestions.map((s, i) => {
        const newPrefs = inPlacePrefs(s.label);
        if (newPrefs) {
          return /* @__PURE__ */ jsxs4(
            "button",
            {
              onClick: () => applyPrefsInPlace(newPrefs),
              className: "inline-flex items-center gap-1.5 text-[15px] font-medium bg-wn-surface-2 ring-1 ring-wn-line-2 hover:ring-wn-cyan rounded-lg px-3 py-2 min-h-9 text-wn-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan",
              children: [
                s.label,
                " ",
                /* @__PURE__ */ jsx5(ArrowRight2, { className: "w-3.5 h-3.5" })
              ]
            },
            i
          );
        }
        return /* @__PURE__ */ jsxs4(
          Link,
          {
            to: `/questionnaire?step=${s.step}`,
            className: "inline-flex items-center gap-1.5 text-[15px] font-medium bg-wn-surface-2 ring-1 ring-wn-line-2 hover:ring-wn-cyan rounded-lg px-3 py-2 min-h-9 text-wn-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan",
            children: [
              s.label,
              " ",
              /* @__PURE__ */ jsx5(ArrowRight2, { className: "w-3.5 h-3.5" })
            ]
          },
          i
        );
      }) })
    ] }),
    ranked.length > 0 && ranked.length < 3 && suggestions.length === 0 && /* @__PURE__ */ jsx5("div", { className: "rounded-2xl bg-wn-surface ring-1 ring-wn-line p-4 mb-6", children: /* @__PURE__ */ jsxs4("p", { className: "text-[15px] font-medium text-wn-text", children: [
      "We found ",
      ranked.length,
      " practical match",
      ranked.length === 1 ? "" : "es",
      " that fit your preferences well \u2014 there simply aren't more destinations in the catalogue that meet these specific constraints."
    ] }) }),
    withPills.length === 0 ? /* @__PURE__ */ jsxs4("div", { className: "text-center py-16 text-wn-text-2", children: [
      /* @__PURE__ */ jsxs4("p", { children: [
        "No practical destinations were found for a ",
        prefs.travelDays,
        "-day trip from your location in the current catalogue."
      ] }),
      /* @__PURE__ */ jsx5("p", { className: "mt-1", children: "Try a longer trip, broader preferences, or nearby and domestic destinations." }),
      /* @__PURE__ */ jsx5(Button, { onClick: () => navigate("/questionnaire"), className: "wn-cta-dark mt-4 min-h-11", children: "Revise answers" })
    ] }) : /* @__PURE__ */ jsxs4("div", { className: "space-y-7 pb-16", children: [
      withPills[0] && /* @__PURE__ */ jsx5(HeroMatchCard, { dest: withPills[0].dest, result: withPills[0].result, pills: withPills[0].pills, onSelect: selectDest }),
      withPills.length > 1 && /* @__PURE__ */ jsx5("div", { className: `grid gap-7 ${withPills.length > 2 ? "md:grid-cols-2" : "md:max-w-[calc(50%-14px)] md:mx-auto"}`, children: withPills.slice(1).map(({ dest, result, pills }) => /* @__PURE__ */ jsx5(MatchCard, { dest, result, pills, onSelect: selectDest }, dest.id)) }),
      more.length > 0 && /* @__PURE__ */ jsx5("div", { className: "pt-3", children: !showMore ? /* @__PURE__ */ jsx5("div", { className: "flex justify-center", children: /* @__PURE__ */ jsxs4(
        "button",
        {
          type: "button",
          onClick: () => setShowMore(true),
          className: "inline-flex items-center gap-1.5 text-[14px] font-medium text-wn-text-2 hover:text-wn-text rounded-lg px-4 py-2.5 ring-1 ring-wn-line-2 hover:ring-wn-cyan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan",
          children: [
            "More options ",
            /* @__PURE__ */ jsx5(ChevronDown, { className: "w-4 h-4" })
          ]
        }
      ) }) : /* @__PURE__ */ jsxs4("div", { className: "border-t border-wn-line pt-6", children: [
        /* @__PURE__ */ jsx5("p", { className: "text-[11px] font-bold uppercase tracking-[0.16em] text-wn-text-3 mb-4", children: "More options" }),
        /* @__PURE__ */ jsx5("div", { className: `grid gap-5 ${more.length > 1 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:max-w-sm"}`, children: more.map(({ dest, result }) => /* @__PURE__ */ jsx5(AltMatchCard, { dest, result, onSelect: selectDest }, dest.id)) })
      ] }) })
    ] })
  ] }) });
}
function ScoreBreakdown({ result }) {
  const [open, setOpen] = useState3(false);
  const b = result.breakdown;
  const rows = [
    ["Season", b.season, 25],
    ["Interests", b.interest, 25],
    ["Budget", b.budget, 15],
    ["Trip length", b.length, 15],
    ["Climate", b.climate, 10],
    ["Pace & activity", b.pace, 10]
  ];
  if (result.visited) {
    rows.push(["Visited before", -result.visitedPenalty, result.visitedPenalty]);
  }
  const finalScore = result.finalScore;
  return /* @__PURE__ */ jsxs4("details", { className: "why border-t border-wn-line pt-4", open, onToggle: (e) => setOpen(e.target.open), children: [
    /* @__PURE__ */ jsxs4("summary", { className: "cursor-pointer list-none text-[14px] font-semibold text-wn-text-2 flex items-center gap-2 [&::-webkit-details-marker]:hidden", children: [
      "How this score was built",
      /* @__PURE__ */ jsx5(ChevronDown, { className: `w-4 h-4 motion-safe:transition-transform motion-safe:duration-200 ${open ? "rotate-180" : ""}` })
    ] }),
    /* @__PURE__ */ jsxs4("div", { className: "mt-3.5 flex flex-col gap-2.5", children: [
      rows.map(([label, got, max]) => {
        const penalty = got < 0;
        const pct = Math.max(0, Math.min(100, got / max * 100));
        return /* @__PURE__ */ jsxs4("div", { className: "flex items-center gap-3 text-[14px] text-wn-text-2", children: [
          /* @__PURE__ */ jsx5("span", { className: "w-28 shrink-0 text-wn-text", children: label }),
          /* @__PURE__ */ jsx5("span", { className: "flex-1 h-[5px] rounded-full bg-wn-line overflow-hidden", children: /* @__PURE__ */ jsx5(
            "span",
            {
              className: `block h-full rounded-full ${penalty ? "bg-destructive" : "bg-wn-cyan"}`,
              style: { width: `${pct}%` }
            }
          ) }),
          /* @__PURE__ */ jsx5("span", { className: `w-9 text-right tabular-nums font-semibold ${penalty ? "text-destructive" : "text-wn-text"}`, children: penalty ? got : Math.round(got) })
        ] }, label);
      }),
      /* @__PURE__ */ jsxs4("div", { className: "border-t border-wn-line pt-2.5 mt-1 flex justify-between text-[14px] font-semibold text-wn-text", children: [
        /* @__PURE__ */ jsx5("span", { children: "Final match score" }),
        /* @__PURE__ */ jsxs4("span", { children: [
          finalScore,
          "/100"
        ] })
      ] })
    ] })
  ] });
}
function FactsGrid({ prac }) {
  const mode = normalizeMode(prac.travelMode);
  return /* @__PURE__ */ jsxs4("dl", { className: "grid grid-cols-2 gap-[2px] bg-wn-line border border-wn-line rounded-xl overflow-hidden", children: [
    /* @__PURE__ */ jsxs4("div", { className: "bg-wn-surface px-4 py-3.5 col-span-2 min-w-0", children: [
      /* @__PURE__ */ jsxs4("dt", { className: "text-[10px] font-bold uppercase tracking-[0.13em] text-wn-text-3 mb-1.5 flex items-center gap-1", children: [
        /* @__PURE__ */ jsx5(Compass, { className: "w-3 h-3" }),
        " Getting there"
      ] }),
      /* @__PURE__ */ jsx5("dd", { className: "text-[14.5px] font-semibold text-wn-text", children: mode })
    ] }),
    /* @__PURE__ */ jsxs4("div", { className: "bg-wn-surface px-4 py-3.5 min-w-0", children: [
      /* @__PURE__ */ jsxs4("dt", { className: "text-[10px] font-bold uppercase tracking-[0.13em] text-wn-text-3 mb-1.5 flex items-center gap-1", children: [
        /* @__PURE__ */ jsx5(Clock, { className: "w-3 h-3" }),
        " Travel time"
      ] }),
      /* @__PURE__ */ jsxs4("dd", { className: "text-[14.5px] font-semibold text-wn-text", children: [
        roundedTravelHours(prac.oneWayHours),
        "h total travel each way"
      ] })
    ] }),
    /* @__PURE__ */ jsxs4("div", { className: "bg-wn-surface px-4 py-3.5 min-w-0", children: [
      /* @__PURE__ */ jsxs4("dt", { className: "text-[10px] font-bold uppercase tracking-[0.13em] text-wn-text-3 mb-1.5 flex items-center gap-1", children: [
        /* @__PURE__ */ jsx5(Gauge, { className: "w-3 h-3" }),
        " On the ground"
      ] }),
      /* @__PURE__ */ jsxs4("dd", { className: "text-[14.5px] font-semibold text-wn-text", children: [
        prac.usableDestinationDays,
        "d"
      ] })
    ] })
  ] });
}
function Pills({ pills }) {
  if (!pills || !pills.length) return null;
  return /* @__PURE__ */ jsx5("div", { className: "flex flex-wrap gap-2", children: pills.map((p, i) => /* @__PURE__ */ jsx5(
    "span",
    {
      className: "inline-flex items-center text-[11px] font-semibold uppercase tracking-[0.1em] text-wn-text-2 border border-wn-line rounded-full px-3 py-1.5",
      children: p
    },
    i
  )) });
}
function HeroMatchCard({ dest, result, pills, onSelect }) {
  const prac = result.practicality;
  const finalScore = result.finalScore;
  return /* @__PURE__ */ jsxs4("article", { className: "rounded-3xl bg-wn-surface ring-1 ring-wn-line overflow-hidden md:grid", style: { gridTemplateColumns: "minmax(0,1.35fr) minmax(0,1fr)" }, children: [
    /* @__PURE__ */ jsxs4("div", { className: "grid relative aspect-[16/10] md:aspect-auto md:min-h-[440px]", children: [
      /* @__PURE__ */ jsx5(
        Image,
        {
          src: dest.image_url,
          alt: nameWithCountry(dest.name, dest.country),
          fittingType: "fill",
          fallbackSrc: TRAVEL_FALLBACK_IMAGE,
          className: "[grid-area:1/1] z-0 w-full h-full",
          loading: "eager"
        }
      ),
      /* @__PURE__ */ jsx5(
        "span",
        {
          className: "[grid-area:1/1] z-10",
          style: { background: "linear-gradient(180deg, rgba(8,20,40,0) 30%, rgba(8,20,40,.55) 68%, rgba(8,20,40,.94) 100%)" }
        }
      ),
      /* @__PURE__ */ jsxs4("div", { className: "[grid-area:1/1] z-20 flex flex-col justify-between p-[22px]", children: [
        /* @__PURE__ */ jsx5("span", { className: "self-start inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white bg-wn-coral/90 rounded-full px-3 py-2", children: "Best fit" }),
        /* @__PURE__ */ jsxs4("div", { children: [
          /* @__PURE__ */ jsx5(TravelFitRing, { score: finalScore, size: "lg" }),
          /* @__PURE__ */ jsx5(
            "h2",
            {
              className: "font-display font-extrabold text-white mt-4",
              style: { fontSize: "clamp(30px, 3.2vw, 42px)", letterSpacing: "-0.025em", lineHeight: 1.05 },
              children: dest.name
            }
          ),
          /* @__PURE__ */ jsxs4("p", { className: "flex items-center gap-2 mt-1.5 text-[13.5px]", style: { color: "rgba(255,255,255,.82)" }, children: [
            flagForCountry(dest.country) && /* @__PURE__ */ jsx5("span", { "aria-hidden": "true", children: flagForCountry(dest.country) }),
            dest.country,
            " \xB7 ",
            dest.region
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs4("div", { className: "p-6 md:p-[34px] flex flex-col gap-[22px]", children: [
      dest.intro && /* @__PURE__ */ jsx5("p", { className: "text-[17px] leading-[1.55] text-wn-text font-medium", style: { letterSpacing: "-0.01em" }, children: dest.intro }),
      /* @__PURE__ */ jsx5(FactsGrid, { prac }),
      /* @__PURE__ */ jsx5(Pills, { pills }),
      /* @__PURE__ */ jsx5(ScoreBreakdown, { result }),
      /* @__PURE__ */ jsxs4(Button, { onClick: () => onSelect(dest.id), className: "self-start wn-cta-dark min-h-12 px-8", children: [
        "View my trip ",
        /* @__PURE__ */ jsx5(ArrowRight2, { className: "w-4 h-4 ml-2" })
      ] })
    ] })
  ] });
}
function AltMatchCard({ dest, result, onSelect }) {
  const prac = result.practicality;
  return /* @__PURE__ */ jsxs4("article", { className: "flex flex-col rounded-xl bg-wn-surface ring-1 ring-wn-line overflow-hidden", children: [
    /* @__PURE__ */ jsxs4("div", { className: "relative aspect-[16/10]", children: [
      /* @__PURE__ */ jsx5(
        Image,
        {
          src: dest.image_url,
          alt: nameWithCountry(dest.name, dest.country),
          fittingType: "fill",
          fallbackSrc: TRAVEL_FALLBACK_IMAGE,
          className: "w-full h-full"
        }
      ),
      /* @__PURE__ */ jsx5(
        "span",
        {
          className: "absolute inset-0",
          style: { background: "linear-gradient(180deg, rgba(8,20,40,0) 45%, rgba(8,20,40,.85) 100%)" }
        }
      ),
      /* @__PURE__ */ jsx5("span", { className: "absolute top-2.5 right-2.5", "aria-hidden": "true", children: /* @__PURE__ */ jsx5(TravelFitRing, { score: result.finalScore, size: "md" }) }),
      /* @__PURE__ */ jsxs4("div", { className: "absolute inset-x-0 bottom-0 p-3.5", children: [
        /* @__PURE__ */ jsx5("h3", { className: "font-display font-bold text-white text-[16px] leading-tight", children: dest.name }),
        /* @__PURE__ */ jsxs4("p", { className: "flex items-center gap-1.5 mt-1 text-[12px]", style: { color: "rgba(255,255,255,.8)" }, children: [
          flagForCountry(dest.country) && /* @__PURE__ */ jsx5("span", { "aria-hidden": "true", children: flagForCountry(dest.country) }),
          dest.country
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs4("div", { className: "p-3.5 flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxs4("p", { className: "text-[13px] text-wn-text-2", children: [
        roundedTravelHours(prac.oneWayHours),
        "h travel \xB7 ",
        prac.usableDestinationDays,
        "d on the ground"
      ] }),
      /* @__PURE__ */ jsx5(
        Button,
        {
          variant: "outline",
          size: "sm",
          onClick: () => onSelect(dest.id),
          className: "flex-shrink-0 border-wn-line-2 bg-transparent text-wn-text hover:bg-wn-surface-2",
          children: "View trip"
        }
      )
    ] })
  ] });
}
function MatchCard({ dest, result, pills, onSelect }) {
  const prac = result.practicality;
  const finalScore = result.finalScore;
  return /* @__PURE__ */ jsxs4("article", { className: "flex flex-col rounded-2xl bg-wn-surface ring-1 ring-wn-line overflow-hidden motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-1", children: [
    /* @__PURE__ */ jsxs4("div", { className: "relative aspect-[16/10]", children: [
      /* @__PURE__ */ jsx5(
        Image,
        {
          src: dest.image_url,
          alt: nameWithCountry(dest.name, dest.country),
          fittingType: "fill",
          fallbackSrc: TRAVEL_FALLBACK_IMAGE,
          className: "w-full h-full"
        }
      ),
      /* @__PURE__ */ jsx5(
        "span",
        {
          className: "absolute inset-0",
          style: { background: "linear-gradient(180deg, rgba(8,20,40,0) 30%, rgba(8,20,40,.55) 68%, rgba(8,20,40,.94) 100%)" }
        }
      ),
      /* @__PURE__ */ jsxs4("div", { className: "absolute inset-0 flex flex-col justify-between p-[22px]", children: [
        /* @__PURE__ */ jsx5("span", { className: "self-end", children: /* @__PURE__ */ jsx5(TravelFitRing, { score: finalScore, size: "md" }) }),
        /* @__PURE__ */ jsxs4("div", { children: [
          /* @__PURE__ */ jsx5("h2", { className: "font-display font-extrabold text-white text-[25px]", style: { letterSpacing: "-0.025em", lineHeight: 1.05 }, children: dest.name }),
          /* @__PURE__ */ jsxs4("p", { className: "flex items-center gap-2 mt-1.5 text-[13.5px]", style: { color: "rgba(255,255,255,.82)" }, children: [
            flagForCountry(dest.country) && /* @__PURE__ */ jsx5("span", { "aria-hidden": "true", children: flagForCountry(dest.country) }),
            dest.country,
            " \xB7 ",
            dest.region
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs4("div", { className: "p-6 flex-1 flex flex-col gap-[18px]", children: [
      dest.intro && /* @__PURE__ */ jsx5("p", { className: "text-[17px] leading-[1.55] text-wn-text font-medium", style: { letterSpacing: "-0.01em" }, children: dest.intro }),
      /* @__PURE__ */ jsx5(FactsGrid, { prac }),
      /* @__PURE__ */ jsx5(Pills, { pills }),
      /* @__PURE__ */ jsx5(ScoreBreakdown, { result }),
      /* @__PURE__ */ jsxs4(Button, { onClick: () => onSelect(dest.id), className: "wn-cta-dark min-h-12 mt-auto", children: [
        "View my trip ",
        /* @__PURE__ */ jsx5(ArrowRight2, { className: "w-4 h-4 ml-2" })
      ] })
    ] })
  ] });
}

// src/pages/TripDetail.jsx
import { useEffect as useEffect9, useState as useState12 } from "react";
import { useNavigate as useNavigate2 } from "react-router-dom";

// src/components/ui/alert-dialog.jsx
import * as React4 from "react";
import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import { jsx as jsx6, jsxs as jsxs5 } from "react/jsx-runtime";
var AlertDialog = AlertDialogPrimitive.Root;
var AlertDialogPortal = AlertDialogPrimitive.Portal;
var AlertDialogOverlay = React4.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx6(
  AlertDialogPrimitive.Overlay,
  {
    className: cn(
      "fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    ),
    ...props,
    ref
  }
));
AlertDialogOverlay.displayName = AlertDialogPrimitive.Overlay.displayName;
var AlertDialogContent = React4.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxs5(AlertDialogPortal, { children: [
  /* @__PURE__ */ jsx6(AlertDialogOverlay, {}),
  /* @__PURE__ */ jsx6(
    AlertDialogPrimitive.Content,
    {
      ref,
      className: cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        className
      ),
      ...props
    }
  )
] }));
AlertDialogContent.displayName = AlertDialogPrimitive.Content.displayName;
var AlertDialogHeader = ({
  className,
  ...props
}) => /* @__PURE__ */ jsx6(
  "div",
  {
    className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
    ...props
  }
);
AlertDialogHeader.displayName = "AlertDialogHeader";
var AlertDialogFooter = ({
  className,
  ...props
}) => /* @__PURE__ */ jsx6(
  "div",
  {
    className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
    ...props
  }
);
AlertDialogFooter.displayName = "AlertDialogFooter";
var AlertDialogTitle = React4.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx6(AlertDialogPrimitive.Title, { ref, className: cn("text-lg font-semibold", className), ...props }));
AlertDialogTitle.displayName = AlertDialogPrimitive.Title.displayName;
var AlertDialogDescription = React4.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx6(
  AlertDialogPrimitive.Description,
  {
    ref,
    className: cn("text-sm text-muted-foreground", className),
    ...props
  }
));
AlertDialogDescription.displayName = AlertDialogPrimitive.Description.displayName;
var AlertDialogAction = React4.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx6(AlertDialogPrimitive.Action, { ref, className: cn(buttonVariants(), className), ...props }));
AlertDialogAction.displayName = AlertDialogPrimitive.Action.displayName;
var AlertDialogCancel = React4.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx6(
  AlertDialogPrimitive.Cancel,
  {
    ref,
    className: cn(buttonVariants({ variant: "outline" }), "mt-2 sm:mt-0", className),
    ...props
  }
));
AlertDialogCancel.displayName = AlertDialogPrimitive.Cancel.displayName;

// src/lib/diet.js
var HALAL_RULES = [
  [/\bbifana pork sandwich\b/gi, "grilled chicken sandwich"],
  [/\bbifana\b/gi, "grilled chicken sandwich"],
  [/\bpork sausage\b/gi, "chicken sausage"],
  [/\bpork\b/gi, "chicken"],
  [/\bbacon\b/gi, "turkey"],
  [/\bjamón\b/gi, "turkey"],
  [/\bjamon\b/gi, "turkey"],
  [/\bham\b/gi, "turkey"],
  [/\bchorizo\b/gi, "spiced chicken"],
  [/\bprosciutto\b/gi, "grilled chicken"],
  [/\bpata negra\b/gi, "cured turkey"],
  [/\bsai oua\b/gi, "grilled chicken"],
  [/\blardons\b/gi, "chicken bits"],
  [/\bfrancesinha\b/gi, "grilled chicken sandwich"],
  [/\bfrancesinho\b/gi, "grilled chicken sandwich"],
  [/\bport wine tasting\b/gi, "grape juice tasting"],
  [/\bport wine\b/gi, "grape juice"],
  [/\bwine tasting\b/gi, "vineyard tour"],
  [/\bwine estate\b/gi, "vineyard estate"],
  [/\bwine pairing\b/gi, "grape juice pairing"],
  [/\bwinery\b/gi, "vineyard"],
  [/\bqvevri wine\b/gi, "qvevri grape juice"],
  [/\bsanto wine\b/gi, "Santo grape juice"],
  [/\bcappadocia wine\b/gi, "Cappadocia grape juice"],
  [/\bhome wine\b/gi, "home-made juice"],
  [/\bcape brandy\b/gi, "grape juice"],
  [/\bbrandy\b/gi, "grape juice"],
  [/\bfino sherry\b/gi, "chilled tea"],
  [/\bsherry\b/gi, "grape juice"],
  [/\bpisco sour\b/gi, "lemon sour"],
  [/\bpisco\b/gi, "grape juice"],
  [/\bchampagne\b/gi, "sparkling grape juice"],
  [/\bprosecco\b/gi, "sparkling grape juice"],
  [/\bbeer\b/gi, "malt drink"],
  [/\bvodka\b/gi, "sparkling water"],
  [/\bmead\b/gi, "honey drink"],
  [/\bcocktail\b/gi, "mocktail"],
  [/\bcaipirinha\b/gi, "lime soda"],
  [/\bcachaca\b/gi, "lime soda"],
  [/\bwine\b/gi, "grape juice"],
  [/\bTry a northern Thai specialty\b/gi, "Try a halal-friendly northern Thai specialty"]
];
var VEGETARIAN_RULES = [
  [/\bnyama choma\b/gi, "grilled vegetable skewers"],
  [/\bbalik ekmek\b/gi, "grilled vegetable sandwich"],
  [/\bfish sauce\b/gi, "soy sauce"],
  [/\bfish tacos\b/gi, "vegetable tacos"],
  [/\bfish stew\b/gi, "vegetable stew"],
  [/\bgrilled fish\b/gi, "grilled halloumi"],
  [/\bbeef rib\b/gi, "portobello rib"],
  [/\bbeef\b/gi, "grilled portobello"],
  [/\blamb\b/gi, "grilled vegetables"],
  [/\balpaca\b/gi, "potato cake"],
  [/\bchicken\b/gi, "grilled vegetables"],
  [/\bturkey\b/gi, "grilled vegetables"],
  [/\bduck\b/gi, "vegetable stir-fry"],
  [/\bgoat\b/gi, "chickpea stew"],
  [/\bpork sausage\b/gi, "vegetable sausage"],
  [/\bpork\b/gi, "grilled vegetables"],
  [/\bbacon\b/gi, "smoked tofu"],
  [/\bham\b/gi, "smoked tofu"],
  [/\bsai oua\b/gi, "vegetable patty"],
  [/\bsausage\b/gi, "vegetable sausage"],
  [/\bchorizo\b/gi, "spiced vegetables"],
  [/\bprosciutto\b/gi, "grilled vegetables"],
  [/\bsteak\b/gi, "grilled portobello"],
  [/\bburger\b/gi, "vegetable burger"],
  [/\bmtsvadi\b/gi, "grilled vegetables"],
  [/\bcuy\b/gi, "potato cake"],
  [/\boxtail\b/gi, "vegetable stew"],
  [/\bbison\b/gi, "portobello"],
  [/\bvenison\b/gi, "mushroom"],
  [/\bmeat\b/gi, "vegetable"],
  [/\bseafood\b/gi, "grilled vegetables"],
  [/\bshrimp\b/gi, "grilled vegetables"],
  [/\bprawns\b/gi, "grilled vegetables"],
  [/\bprawn\b/gi, "grilled vegetables"],
  [/\bsquid\b/gi, "grilled vegetables"],
  [/\boctopus\b/gi, "grilled vegetables"],
  [/\bcalamari\b/gi, "grilled vegetables"],
  [/\bcrab\b/gi, "grilled vegetables"],
  [/\blobster\b/gi, "grilled vegetables"],
  [/\btrout\b/gi, "grilled halloumi"],
  [/\bsalmon\b/gi, "grilled halloumi"],
  [/\bsnapper\b/gi, "grilled halloumi"],
  [/\bsea bream\b/gi, "grilled halloumi"],
  [/\bsardines\b/gi, "grilled halloumi"],
  [/\bsardine\b/gi, "grilled halloumi"],
  [/\bmackerel\b/gi, "grilled halloumi"],
  [/\btuna\b/gi, "grilled halloumi"],
  [/\bcod\b/gi, "grilled halloumi"],
  [/\bwhiting\b/gi, "grilled halloumi"],
  [/\bmahi-mahi\b/gi, "grilled halloumi"],
  [/\bdorado\b/gi, "grilled halloumi"],
  [/\bbarramundi\b/gi, "grilled halloumi"],
  [/\bfish\b/gi, "grilled vegetables"]
];
var VEGAN_EXTRA_RULES = [
  [/\bpastel de nata\b/gi, "vegan custard tart"],
  [/\bhalloumi\b/gi, "cashew spread"],
  [/\bfeta\b/gi, "cashew spread"],
  [/\bgraviera\b/gi, "cashew spread"],
  [/\bpayoyo\b/gi, "cashew spread"],
  [/\bcheese\b/gi, "cashew spread"],
  [/\bcheesy\b/gi, "creamy"],
  [/\bdairy\b/gi, "plant-based alternative"],
  [/\begg coffee\b/gi, "black coffee"],
  [/\beggs\b/gi, "tofu scramble"],
  [/\begg\b/gi, "tofu scramble"],
  [/\bmilk\b/gi, "oat milk"],
  [/\bbutter\b/gi, "olive oil"],
  [/\bcream\b/gi, "coconut cream"],
  [/\byogurt\b/gi, "coconut yogurt"],
  [/\byoghurt\b/gi, "coconut yogurt"],
  [/\bhoney\b/gi, "agave syrup"],
  [/\bmayo\b/gi, "vegan mayo"],
  [/\bghee\b/gi, "olive oil"]
];
var GLUTEN_FREE_RULES = [
  [/\bsoy sauce\b/gi, "tamari"],
  [/\bflatbread\b/gi, "rice flatbread"],
  [/\bcornbread\b/gi, "gluten-free cornbread"],
  [/\bpancakes\b/gi, "rice pancakes"],
  [/\bpancake\b/gi, "rice pancake"],
  [/\bdumplings\b/gi, "rice dumplings"],
  [/\bdumpling\b/gi, "rice dumpling"],
  [/\bcouscous\b/gi, "rice"],
  [/\bbulgar\b/gi, "rice"],
  [/\bnoodles\b/gi, "rice noodles"],
  [/\bpasta\b/gi, "rice noodles"],
  [/\bpita\b/gi, "rice pita"],
  [/\bpastry\b/gi, "gluten-free pastry"],
  [/\bcrust\b/gi, "gluten-free crust"],
  [/\bflour\b/gi, "rice flour"],
  [/\bseitan\b/gi, "gluten-free protein"],
  [/\bwheat\b/gi, "rice"],
  [/\bbeer\b/gi, "gluten-free beer"],
  [/\bpretzel\b/gi, "gluten-free pretzel"],
  [/\bbiscuit\b/gi, "gluten-free biscuit"],
  [/\bbread\b/gi, "gluten-free bread"],
  [/\bpies\b/gi, "gluten-free pies"],
  [/\bpie\b/gi, "gluten-free pie"]
];
var RULES = {
  Halal: HALAL_RULES,
  Vegetarian: VEGETARIAN_RULES,
  Vegan: [...VEGETARIAN_RULES, ...VEGAN_EXTRA_RULES],
  "Gluten-free": GLUTEN_FREE_RULES
};
function applyDiet(text, dietary) {
  if (!text) return text;
  const rules = RULES[dietary];
  if (!rules || !rules.length) return text;
  let out = text;
  for (const [re, rep] of rules) out = out.replace(re, rep);
  out = out.replace(/\s{2,}/g, " ").trim();
  const first = text.charAt(0);
  if (first && first === first.toUpperCase() && first !== first.toLowerCase()) {
    out = out.charAt(0).toUpperCase() + out.slice(1);
  }
  return out;
}
function applyDietToItinerary(itinerary, dietary) {
  if (!itinerary || !itinerary.length) return itinerary;
  if (!RULES[dietary]) return itinerary;
  return itinerary.map((d) => ({
    ...d,
    timeline: (d.timeline || []).map((e) => ({
      ...e,
      name: applyDiet(e.name, dietary),
      note: applyDiet(e.note, dietary)
    }))
  }));
}

// src/lib/itinerary.js
var INT_ORDER = ["Light", "Moderate", "High", "Highly active"];
function applyPaceShift(intensity, shift) {
  const i = INT_ORDER.indexOf(intensity);
  if (i < 0 || shift === 0) return intensity;
  return INT_ORDER[Math.max(0, Math.min(INT_ORDER.length - 1, i + shift))];
}
function destShort(dest) {
  const n = dest.name || "";
  const i = n.indexOf(",");
  return i > 0 ? n.slice(0, i).trim() : n;
}
var TRAVELISH = /\b(arrival|arrive|depart|departure|return|onward|recovery|free day)\b/i;
function isTravelish(t) {
  return TRAVELISH.test(t.title || "");
}
function highlightLabels(t) {
  const out = (t.interests || []).slice(0, 3);
  if (t.flexible) {
    while (out.length < 3) out.push("Free time");
  }
  return out;
}
function gettingAroundText(mode) {
  const m = (mode || "").toLowerCase();
  if (/train/.test(m)) return "Local trains and walking; taxis for longer hops.";
  if (/ferry|boat/.test(m)) return "Ferries or boats plus local taxis and walking.";
  if (/rental car|driving/.test(m)) return "A rental car gives the most flexibility here.";
  if (/bus/.test(m)) return "Local buses and taxis.";
  return "Taxis, rideshares and local transit.";
}
function gettingAround(dest) {
  return getLocalTransport(dest.name) || gettingAroundText(dest.travel_mode);
}
function isDinnerish(note) {
  return /\b(dinner|evening meal|supper)\b/i.test(note || "");
}
function lunchNoteFor(t) {
  const fn = t && t.food_note || "";
  if (!fn || isDinnerish(fn)) return "A relaxed local lunch or caf\xE9 stop.";
  return fn;
}
function durationFromRange(range) {
  const m = range && String(range).match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
  if (!m) return "";
  let start = +m[1] * 60 + +m[2];
  let end = +m[3] * 60 + +m[4];
  if (end < start) end += 24 * 60;
  const hrs = (end - start) / 60;
  const r = Math.round(hrs * 2) / 2;
  if (!r) return "";
  return `~${r} hr`;
}
var act = (slot, time, name, note) => ({
  slot,
  time,
  duration: durationFromRange(time),
  name,
  source: null,
  note: note || null
});
var seq = (slot, name, note, duration) => ({
  slot,
  time: null,
  duration: duration || "",
  name,
  source: null,
  note
});
function selectTemplates(activityTemplates, templateBudget, dest, prefs) {
  if (templateBudget <= 0) return [];
  const prim = dest.primary_interests || [];
  const userI = prefs.interests || [];
  const scoreOf = (t) => {
    let s = 0;
    (t.interests || []).forEach((i) => {
      if (prim.includes(i)) s += 2;
      if (userI.includes(i)) s += 1;
    });
    return s;
  };
  const ranked = (arr) => arr.map((t, idx) => ({ t, idx, s: scoreOf(t) })).sort((a, b) => b.s - a.s || a.idx - b.idx).map((x) => x.t);
  const signature = activityTemplates.filter((t) => t.signature);
  const others = activityTemplates.filter((t) => !t.signature);
  if (signature.length >= templateBudget) {
    return ranked(signature).slice(0, templateBudget);
  }
  const remaining = templateBudget - signature.length;
  const fill = templateBudget <= 4 ? ranked(others).slice(0, remaining) : others.slice(0, remaining);
  const chosen = /* @__PURE__ */ new Set([...signature, ...fill]);
  return activityTemplates.filter((t) => chosen.has(t));
}
function buildTemplateDay(t, dest, shift, opts) {
  const o = opts || {};
  const intensity = applyPaceShift(t.intensity || "Moderate", shift);
  const highlights = highlightLabels(t);
  const location = dest.name;
  const timeline = [];
  const foodNote = lunchNoteFor(t);
  if (o.outbound) {
    timeline.push(seq("Departure", `Depart ${o.origin}`, "Check in and travel to your destination; confirm your transport."));
    timeline.push(seq("Arrival", `Arrive in ${o.dShort}`, "Clear arrivals and transfer to your stay."));
    timeline.push(act("Lunch", "12:30\u201314:00", "Local bite", foodNote));
    timeline.push(act("Afternoon", "15:00\u201318:00", t.morning || "First outing"));
    timeline.push(act("Evening", "18:30\u201321:00", t.evening || "Settle in"));
  } else if (o.returnFold) {
    timeline.push(act("Morning", "08:00\u201311:00", t.morning || "Morning activity"));
    timeline.push(act("Late morning", "11:00\u201312:30", t.afternoon || "Sightseeing"));
    timeline.push(act("Lunch", "12:30\u201314:00", "Local bite", foodNote));
    timeline.push(seq("Return begins", "Head to airport or station", "Allow time for transfer and check-in; confirm your departure time."));
    timeline.push(seq("Arrive home", `Return to ${o.origin}`, `Travel home to ${o.origin}.`));
  } else if (o.returnFoldLong) {
    timeline.push(act("Morning", "08:00\u201311:00", t.morning || "Morning activity"));
    timeline.push(act("Lunch", "12:30\u201314:00", "Local bite", foodNote));
    timeline.push(seq("Return begins", "Final activity, then depart", "A partial local activity before heading to the airport or station."));
    timeline.push(seq("Departure", "Check-in and depart", "Begin the return journey; travel continues overnight."));
  } else if (o.partialOutbound) {
    timeline.push(seq("Departure", `Depart ${o.origin}`, "Check in and travel to your destination; confirm your transport."));
    timeline.push(seq("Arrival", `Arrive in ${o.dShort}`, "Clear arrivals and transfer to your stay."));
    timeline.push(act("Evening", "18:30\u201321:00", t.evening || "Settle in"));
  } else if (o.partialReturn) {
    timeline.push(act("Morning", "08:00\u201310:30", t.morning || "Morning activity"));
    timeline.push(seq("Return begins", "Head to airport or station", "Allow time for transfer and check-in; confirm your departure time."));
    timeline.push(seq("Arrive home", `Return to ${o.origin}`, `Travel home to ${o.origin}.`));
  } else {
    timeline.push(act("Morning", "08:00\u201311:00", t.morning || "Morning activity"));
    timeline.push(seq("Late morning", "Mid-morning break", "A short break or local transit between stops."));
    timeline.push(act("Lunch", "12:30\u201314:00", "Local bite", foodNote));
    timeline.push(act("Afternoon", "14:00\u201318:00", t.afternoon || "Afternoon activity"));
    timeline.push(act("Evening", "18:30\u201321:30", t.evening || "Evening"));
  }
  const isReturnDay = o.returnFold || o.returnFoldLong || o.partialReturn;
  const hasJourney = o.outbound || o.returnFold || o.returnFoldLong || o.partialOutbound || o.partialReturn;
  return {
    title: t.title,
    location,
    intensity,
    isTravel: false,
    flexible: !!t.flexible,
    highlights,
    timeline,
    journey: hasJourney ? `Estimated total journey: about ${o.oneWay} hours each way.` : null,
    gettingAround: gettingAround(dest),
    planAhead: "Confirm opening hours and book popular tickets before you travel.",
    optionalSwap: t.optional_swap || o.unusedSwap || null,
    overnight: isReturnDay ? "Home" : `Overnight in ${location}.`
  };
}
function buildTravelDay(kind, o) {
  const { dest, origin, dShort, oneWay, long: isLong, hasConnection } = o;
  const journey = `Estimated total journey: about ${oneWay} hours each way.`;
  const conn = hasConnection ? [seq("Connection", "Change planes or services", "Allow time for your connection.")] : [];
  if (kind === "outbound") {
    const timeline2 = [
      seq("Departure", "Check-in and departure", "Allow time for check-in and security."),
      seq("In transit", `Travel to ${dest.name}`, journey),
      ...conn
    ];
    if (isLong) {
      timeline2.push(seq("Continue transit", "Long-haul travel", "The journey continues; rest where you can."));
    } else {
      timeline2.push(seq("Arrival", "Arrival and entry formalities", "Clear immigration and customs."));
      timeline2.push(seq("Transfer", "Transfer to accommodation", "Head to your stay."));
      timeline2.push(seq("Rest", "Rest or light orientation", "Take it easy after the journey."));
    }
    return {
      title: `Outbound: ${origin} \u2192 ${dest.name}`,
      location: "In transit",
      intensity: "Light",
      isTravel: true,
      flexible: false,
      highlights: ["Departure", "In transit", isLong ? "Continue transit" : "Arrival"],
      timeline: timeline2,
      journey,
      gettingAround: gettingAround(dest),
      planAhead: "Keep travel documents and accommodation confirmations accessible.",
      optionalSwap: "Arrange a private transfer for a smoother arrival.",
      overnight: isLong ? "Overnight in transit." : `Overnight in the ${dShort} area.`
    };
  }
  if (kind === "arrival") {
    return {
      title: "Arrival & recovery",
      location: dest.name,
      intensity: "Light",
      isTravel: true,
      flexible: false,
      highlights: ["Arrival", "Transfer", "Recovery"],
      timeline: [
        seq("Arrival", "Arrival and entry formalities", "Clear immigration and customs after the long haul."),
        seq("Transfer", "Transfer to accommodation", "Head to your stay and freshen up."),
        seq("Recovery", "Rest and recover", "Take it easy; adjust to the new time zone.")
      ],
      journey,
      gettingAround: gettingAround(dest),
      planAhead: "Don't over-schedule the first day after a long haul.",
      optionalSwap: "Add a short walk if you feel energetic.",
      overnight: `Overnight in ${dest.name}.`
    };
  }
  if (kind === "returnBegins") {
    return {
      title: `Return begins: ${dest.name} \u2192 ${origin}`,
      location: "In transit",
      intensity: "Light",
      isTravel: true,
      flexible: false,
      highlights: ["Check-out", "Return begins", "In transit"],
      timeline: [
        seq("Check-out", "Check out and depart", "Leave your accommodation in good time."),
        seq("Return begins", "Head to airport or station", "Allow time for transfer and check-in."),
        seq("Departure", "Check-in and depart", "Begin the return journey; confirm your departure."),
        seq("In transit", "Travel home", journey)
      ],
      journey,
      gettingAround: "Allow extra time for the transfer and check-in.",
      planAhead: "Reconfirm your departure time and documents.",
      optionalSwap: "Leave earlier to avoid rush.",
      overnight: "Overnight in transit."
    };
  }
  const timeline = isLong ? [
    seq("In transit", "Continue return journey", journey),
    ...conn,
    seq("Arrive home", `Arrive home in ${origin}`, `Travel home to ${origin}.`)
  ] : [
    seq("Check-out", "Check out and depart", "Leave your accommodation in good time."),
    seq("Return begins", "Head to airport or station", "Allow time for transfer and check-in."),
    seq("In transit", "Travel home", journey),
    ...conn,
    seq("Arrive home", `Arrive home in ${origin}`, `Travel home to ${origin}.`)
  ];
  return {
    title: `Return: ${dest.name} \u2192 ${origin}`,
    location: "In transit",
    intensity: "Light",
    isTravel: true,
    flexible: false,
    highlights: ["Return", "In transit", "Arrive home"],
    timeline,
    journey,
    gettingAround: "Allow extra time for the transfer and check-in.",
    planAhead: "Reconfirm your departure time and documents.",
    optionalSwap: "Leave earlier to avoid rush.",
    overnight: `Arrive home in ${origin}.`
  };
}
function buildRecoveryDay(dest, pace, optional) {
  return {
    title: optional ? "Optional rest day" : "Flexible day",
    location: dest.name,
    intensity: "Light",
    isTravel: false,
    flexible: true,
    highlights: ["Slow start", "Caf\xE9 and laundry", "Easy stroll"],
    timeline: [
      act("Morning", "09:00\u201311:00", "Slow start", "Sleep in or enjoy a relaxed breakfast."),
      seq("Late morning", "Caf\xE9 and laundry", "Catch up on laundry and postcards."),
      act("Lunch", "12:30\u201314:00", "Local bite", "An unhurried lunch at a spot you missed."),
      act("Afternoon", "14:00\u201317:00", "Easy stroll", "A gentle walk to stretch your legs."),
      act("Evening", "18:30\u201321:00", "Optional night out", "Rest, or revisit a favourite spot.")
    ],
    journey: null,
    gettingAround: gettingAround(dest),
    planAhead: optional ? "Skip or swap for sightseeing if you prefer a packed pace." : "Use this day to recharge or revisit a favourite.",
    optionalSwap: "Add a short excursion if you feel rested.",
    overnight: `Overnight in ${dest.name}.`
  };
}
function buildOverrideArrivalFoldDay(t, dest, shift, o) {
  const intensity = applyPaceShift(t.intensity || "Moderate", shift);
  const location = dest.name;
  const timeline = [];
  o.wording.outbound.forEach(([slot, name, note]) => timeline.push(seq(slot, name, note)));
  timeline.push(seq("Arrival", "Arrive and check in", "Reach your destination and settle into your stay."));
  if (o.profile === "light") {
    timeline.push(act("Afternoon", "14:00\u201317:00", t.afternoon || "First outing"));
    timeline.push(act("Evening", "18:30\u201320:30", "Dinner and rest", "A relaxed dinner near your stay after the day's travel."));
  } else {
    timeline.push(act("Evening", "18:30\u201321:00", t.evening || "Evening"));
  }
  return {
    title: t.title,
    location,
    intensity,
    isTravel: false,
    flexible: !!t.flexible,
    highlights: highlightLabels(t),
    timeline,
    journey: `Estimated total journey: about ${o.oneWay} hours each way.`,
    gettingAround: gettingAround(dest),
    planAhead: "Confirm opening hours and book popular tickets before you travel.",
    optionalSwap: t.optional_swap || o.unusedSwap || null,
    overnight: `Overnight in ${location}.`
  };
}
function buildOverrideReturnFoldDay(t, dest, shift, o) {
  const location = dest.name;
  const timeline = [];
  let title;
  let highlights;
  let intensity;
  if (o.profile === "light") {
    intensity = applyPaceShift(t.intensity || "Moderate", shift);
    timeline.push(act("Morning", "08:00\u201311:00", t.morning || "Morning activity"));
    title = t.title;
    highlights = highlightLabels(t);
  } else {
    intensity = "Light";
    timeline.push(seq("Morning", "Breakfast or a short walk", "A relaxed start before heading home."));
    title = `Return: ${dest.name} \u2192 ${o.origin}`;
    highlights = ["Breakfast", "Return", "Arrive home"];
  }
  o.wording.return.forEach(([slot, name, note]) => timeline.push(seq(slot, name, note)));
  timeline.push(seq("Arrive home", "Arrive home", `Travel home to ${o.origin}.`));
  return {
    title,
    location,
    intensity,
    isTravel: false,
    flexible: o.profile === "light" ? !!t.flexible : false,
    highlights,
    timeline,
    journey: `Estimated total journey: about ${o.oneWay} hours each way.`,
    gettingAround: gettingAround(dest),
    planAhead: "Confirm your departure time and any bookings.",
    optionalSwap: null,
    overnight: "Home"
  };
}
function buildOverrideDedicatedArrivalDay(dest, o) {
  const location = dest.name;
  const timeline = [];
  o.wording.outbound.forEach(([slot, name, note]) => timeline.push(seq(slot, name, note)));
  timeline.push(seq("Arrival", "Arrive and check in", "Reach your destination and settle into your stay."));
  timeline.push(seq("Evening", "Dinner and rest", "A simple dinner and a quiet evening to recover from travel."));
  return {
    title: `Outbound: ${o.origin} \u2192 ${dest.name}`,
    location: "In transit",
    intensity: "Light",
    isTravel: true,
    flexible: false,
    highlights: ["Departure", "Arrival", "Dinner and rest"],
    timeline,
    journey: `Estimated total journey: about ${o.oneWay} hours each way.`,
    gettingAround: gettingAround(dest),
    planAhead: "Confirm your travel and accommodation details.",
    optionalSwap: null,
    overnight: `Overnight in ${location}.`
  };
}
function buildOverrideDedicatedReturnDay(dest, o) {
  const timeline = [];
  timeline.push(seq("Check-out", "Check out and depart", "Leave your accommodation in good time."));
  o.wording.return.forEach(([slot, name, note]) => timeline.push(seq(slot, name, note)));
  timeline.push(seq("Arrive home", "Arrive home", `Travel home to ${o.origin}.`));
  return {
    title: `Return: ${dest.name} \u2192 ${o.origin}`,
    location: "In transit",
    intensity: "Light",
    isTravel: true,
    flexible: false,
    highlights: ["Check-out", "Return", "Arrive home"],
    timeline,
    journey: `Estimated total journey: about ${o.oneWay} hours each way.`,
    gettingAround: gettingAround(dest),
    planAhead: "Confirm your departure time.",
    optionalSwap: null,
    overnight: "Home"
  };
}
function buildMiddleBlock(middleTemplates, targetMiddle, buildDay, buildFiller, paceWantsRecovery) {
  let days = middleTemplates.map(buildDay);
  if (paceWantsRecovery && days.length >= 1 && days.length < targetMiddle) {
    const at = Math.floor(days.length / 2);
    days = days.slice(0, at).concat([buildFiller()], days.slice(at));
  }
  if (days.length > targetMiddle) days = days.slice(0, targetMiddle);
  while (days.length < targetMiddle) days.push(buildFiller());
  return days;
}
function buildOverrideItinerary(dest, prefs, prac, totalDays, templates) {
  const oneWay = prac.oneWayHours;
  const mode = prac.travelMode;
  const origin = (prefs.departureCity || "home").trim();
  const dShort = destShort(dest);
  const wording = modeWording(mode);
  const activityTemplates = templates.filter((t) => !isTravelish(t));
  let shift = 0;
  if (prefs.pace === "Relaxed") shift -= 1;
  else if (prefs.pace === "Fast-paced") shift += 1;
  const ai = ACTIVITY_ORDER.indexOf(prefs.activity);
  if (ai === 0) shift -= 1;
  else if (ai >= 2) shift += 1;
  shift = Math.max(-1, Math.min(1, shift));
  const pace = prefs.pace || "Balanced";
  const fastPace = pace === "Fast-paced";
  const paceWantsRecovery = totalDays >= 10 && (pace === "Relaxed" || pace === "Balanced");
  if (oneWay > 8) {
    return null;
  }
  const folded = oneWay <= 3 || oneWay > 3 && oneWay < 6;
  const profile = oneWay <= 3 ? "light" : "evening";
  const templateBudget = folded ? totalDays : totalDays - 2;
  const budget = Math.max(0, templateBudget);
  const selected = selectTemplates(activityTemplates, budget, dest, prefs);
  const unused = activityTemplates.filter((t) => !selected.includes(t));
  const unusedSwap = unused.length ? `Swap for \u201C${unused[0].title}\u201D if it suits your pace.` : null;
  const arrivalOpts = { profile, oneWay, mode, wording, origin, dShort, unusedSwap };
  const returnOpts = { profile, oneWay, mode, wording, origin, dShort };
  const dedicatedArrivalOpts = { oneWay, mode, wording, origin, dShort };
  const dedicatedReturnOpts = { oneWay, mode, wording, origin, dShort };
  const filler = () => buildRecoveryDay(dest, pace, false);
  const templateDay = (t) => buildTemplateDay(t, dest, shift, { unusedSwap });
  const days = [];
  if (folded) {
    const first = selected[0];
    const last = selected.length > 1 ? selected[selected.length - 1] : null;
    const middleTemplates = selected.length > 2 ? selected.slice(1, selected.length - 1) : [];
    const arrivalDay = first ? buildOverrideArrivalFoldDay(first, dest, shift, arrivalOpts) : buildOverrideDedicatedArrivalDay(dest, dedicatedArrivalOpts);
    const returnDay = last ? buildOverrideReturnFoldDay(last, dest, shift, returnOpts) : buildOverrideDedicatedReturnDay(dest, dedicatedReturnOpts);
    const targetMiddle = Math.max(0, totalDays - 2);
    const middleDays = buildMiddleBlock(middleTemplates, targetMiddle, templateDay, filler, paceWantsRecovery);
    days.push(arrivalDay, ...middleDays, returnDay);
  } else {
    const targetMiddle = Math.max(0, totalDays - 2);
    const middleDays = buildMiddleBlock(selected, targetMiddle, templateDay, filler, paceWantsRecovery);
    days.push(
      buildOverrideDedicatedArrivalDay(dest, dedicatedArrivalOpts),
      ...middleDays,
      buildOverrideDedicatedReturnDay(dest, dedicatedReturnOpts)
    );
  }
  const seqDays = days.slice(0, totalDays).map((d, i) => ({ ...d, day: i + 1 }));
  return applyDietToItinerary(seqDays, prefs.dietary);
}
function generateItinerary(dest, prefs) {
  const totalDays = Math.min(Math.max(prefs.travelDays || 7, 1), 14);
  const templates = (dest.day_templates || []).slice();
  if (!templates.length) return [];
  const prac = assessPracticality(dest, prefs);
  if (prac.isOverride) {
    const overridePlan = buildOverrideItinerary(dest, prefs, prac, totalDays, templates);
    if (overridePlan) return overridePlan;
  }
  const oneWay = prac.oneWayHours;
  const tier = prac.tier;
  const origin = (prefs.departureCity || "home").trim();
  const dShort = destShort(dest);
  const hasConnection = Number(dest.connection_hours || 0) > 0;
  let shift = 0;
  if (prefs.pace === "Relaxed") shift -= 1;
  else if (prefs.pace === "Fast-paced") shift += 1;
  const ai = ACTIVITY_ORDER.indexOf(prefs.activity);
  if (ai === 0) shift -= 1;
  else if (ai >= 2) shift += 1;
  shift = Math.max(-1, Math.min(1, shift));
  const pace = prefs.pace || "Balanced";
  const activityTemplates = templates.filter((t) => !isTravelish(t));
  let startTravel = 0, arrival = 0, tailTravel = 0;
  if (tier === "medium") {
    startTravel = 1;
    tailTravel = 1;
  } else if (tier === "long") {
    startTravel = 1;
    arrival = 1;
    tailTravel = 2;
  }
  const travelDays = startTravel + arrival + tailTravel;
  const paceWantsRecovery = totalDays >= 10 && (pace === "Relaxed" || pace === "Balanced");
  const fastPace = pace === "Fast-paced";
  let templateBudget = totalDays - travelDays - (paceWantsRecovery ? 1 : 0);
  if (templateBudget < 0) templateBudget = 0;
  const selected = selectTemplates(activityTemplates, templateBudget, dest, prefs);
  const unused = activityTemplates.filter((t) => !selected.includes(t));
  const unusedSwap = unused.length ? `Swap for \u201C${unused[0].title}\u201D if it suits your pace.` : null;
  const filler = () => buildRecoveryDay(dest, pace, fastPace);
  const templateDay = (t) => buildTemplateDay(t, dest, shift, { unusedSwap });
  const days = [];
  if (tier === "fold" || tier === "partialFold") {
    const first = selected[0];
    const last = selected.length > 1 ? selected[selected.length - 1] : null;
    const middleTemplates = selected.length > 2 ? selected.slice(1, selected.length - 1) : [];
    const outOpt = tier === "partialFold" ? { partialOutbound: true, origin, dShort, oneWay, unusedSwap } : { outbound: true, origin, dShort, oneWay, unusedSwap };
    const retOpt = tier === "partialFold" ? { partialReturn: true, origin, dShort, oneWay, unusedSwap } : { returnFold: true, origin, dShort, oneWay, unusedSwap };
    const arrivalDay = first ? buildTemplateDay(first, dest, shift, outOpt) : buildTravelDay("outbound", { dest, origin, dShort, oneWay, long: false, hasConnection });
    const returnDay = last ? buildTemplateDay(last, dest, shift, retOpt) : buildTravelDay("return", { dest, origin, dShort, oneWay, long: false, hasConnection });
    const targetMiddle = Math.max(0, totalDays - 2);
    const middleDays = buildMiddleBlock(middleTemplates, targetMiddle, templateDay, filler, paceWantsRecovery);
    days.push(arrivalDay, ...middleDays, returnDay);
  } else if (tier === "medium") {
    const targetMiddle = Math.max(0, totalDays - 2);
    const middleDays = buildMiddleBlock(selected, targetMiddle, templateDay, filler, paceWantsRecovery);
    days.push(
      buildTravelDay("outbound", { dest, origin, dShort, oneWay, long: false, hasConnection }),
      ...middleDays,
      buildTravelDay("return", { dest, origin, dShort, oneWay, long: false, hasConnection })
    );
  } else {
    const targetMiddle = Math.max(0, totalDays - 4);
    const middleDays = buildMiddleBlock(selected, targetMiddle, templateDay, filler, paceWantsRecovery);
    days.push(
      buildTravelDay("outbound", { dest, origin, dShort, oneWay, long: true, hasConnection }),
      buildTravelDay("arrival", { dest, origin, dShort, oneWay, long: true, hasConnection }),
      ...middleDays,
      buildTravelDay("returnBegins", { dest, origin, dShort, oneWay, long: true, hasConnection }),
      buildTravelDay("return", { dest, origin, dShort, oneWay, long: true, hasConnection })
    );
  }
  const seqDays = days.slice(0, totalDays).map((d, i) => ({ ...d, day: i + 1 }));
  return applyDietToItinerary(seqDays, prefs.dietary);
}

// src/lib/tripFit.js
function distributeLeftovers(legs, remaining) {
  const result = legs.map((l) => ({ ...l }));
  let rem = remaining;
  while (rem > 0) {
    let grew = false;
    for (const leg of result) {
      if (rem === 0) break;
      const cap = leg.destination.max_days ?? Infinity;
      if (leg.days < cap) {
        leg.days += 1;
        rem -= 1;
        grew = true;
      }
    }
    if (!grew) break;
  }
  return { legs: result, freeDays: rem };
}

// src/lib/multiDestItinerary.js
function isFoldBoundaryDay(day) {
  return day.isTravel === false && Array.isArray(day.timeline) && day.timeline.some((e) => e.time == null);
}
function stripFoldBoundaryDay(day, destName) {
  const activities = day.timeline.filter((e) => e.time != null);
  if (activities.length === 0) return null;
  return { ...day, timeline: activities, overnight: destName, journey: null };
}
function trimLeadingEdge(days, destName) {
  let start = 0;
  while (start < days.length && days[start].isTravel) start++;
  const d = start > 0 ? days.slice(start) : days;
  if (d.length > 0 && isFoldBoundaryDay(d[0])) {
    const stripped = stripFoldBoundaryDay(d[0], destName);
    if (stripped === null) return d.slice(1);
    return [stripped, ...d.slice(1)];
  }
  return d;
}
function trimTrailingEdge(days, destName) {
  let end = days.length - 1;
  while (end >= 0 && days[end].isTravel) end--;
  const d = days.slice(0, end + 1);
  if (d.length > 0 && isFoldBoundaryDay(d[d.length - 1])) {
    const stripped = stripFoldBoundaryDay(d[d.length - 1], destName);
    if (stripped === null) return d.slice(0, -1);
    return [...d.slice(0, -1), stripped];
  }
  return d;
}
function makeTransitDay(fromDest, toDest) {
  return {
    isTravel: true,
    flexible: false,
    isTransitBoundary: true,
    legDestinationId: toDest.id,
    label: "Travel day",
    intensity: null,
    overnight: toDest.name,
    title: `${fromDest.name} \u2192 ${toDest.name}`,
    timeline: [
      {
        slot: "Before you book",
        time: null,
        duration: "",
        name: "Check transport options",
        source: null,
        note: "Confirm the route, any connections and travel time before booking."
      }
    ]
  };
}
var MAX_REQUEST_DAYS = 14;
function generateLegDays(leg, prefs, isFirst, isLast, target) {
  if (target < 1) return [];
  let bestUnder = null;
  for (let request = target; request <= MAX_REQUEST_DAYS; request++) {
    let d = generateItinerary(leg.destination, { ...prefs, travelDays: request });
    if (!isFirst) d = trimLeadingEdge(d, leg.destination.name);
    if (!isLast) d = trimTrailingEdge(d, leg.destination.name);
    if (d.length === target) return d;
    if (d.length > target) break;
    if (d.length > 0) bestUnder = d;
  }
  return bestUnder || [];
}
function legTier(leg, prefs) {
  return assessPracticality(leg.destination, { ...prefs, travelDays: leg.days }).tier;
}
function generateMultiDestItinerary(legs, prefs) {
  if (!legs || legs.length === 0) return { days: [], legDays: [], droppedLegs: [] };
  let active = legs.slice();
  const droppedLegs = [];
  let trimmed;
  for (; ; ) {
    if (active.length === 1) {
      const only = active[0];
      const days = generateItinerary(only.destination, { ...prefs, travelDays: only.days });
      return {
        days,
        legDays: days.length ? [{ destinationId: only.destination.id, days: days.length }] : [],
        droppedLegs
      };
    }
    trimmed = active.map((leg, i) => {
      const isLast = i === active.length - 1;
      const target = isLast ? leg.days : leg.days - 1;
      const d = generateLegDays(leg, prefs, i === 0, isLast, target);
      if (d.length > 0 && d.length < target) {
        console.warn(
          `[multiDestItinerary] ${leg.destination.name} built ${d.length} of ${target} target days (allocated ${leg.days}d, tier ${legTier(leg, prefs)}).`
        );
      }
      return d.map((day) => ({ ...day, legDestinationId: leg.destination.id }));
    });
    const emptyIdx = trimmed.findIndex((d) => d.length === 0);
    if (emptyIdx === -1) break;
    const dropped = active[emptyIdx];
    const survivors = active.filter((_, i) => i !== emptyIdx);
    const { legs: grown, freeDays } = distributeLeftovers(survivors, dropped.days);
    console.warn(
      `[multiDestItinerary] Dropping ${dropped.destination.name} from the trip: allocated ${dropped.days}d (tier ${legTier(dropped, prefs)}) but it produced no days. Redistributed ${dropped.days - freeDays}d to the remaining legs${freeDays ? `; ${freeDays}d unplaced (all at max_days)` : ""}.`
    );
    droppedLegs.push({
      destinationId: dropped.destination.id,
      destinationName: dropped.destination.name,
      allocatedDays: dropped.days,
      absorbedBy: grown.filter((leg, i) => leg.days > survivors[i].days).map((leg) => leg.destination.id),
      unplacedDays: freeDays
    });
    active = grown;
  }
  const allDays = [];
  const legDays = [];
  let counter = 1;
  for (let i = 0; i < trimmed.length; i++) {
    for (const day of trimmed[i]) {
      allDays.push({ ...day, day: counter++ });
    }
    let achieved = trimmed[i].length;
    if (i < trimmed.length - 1) {
      const transit = makeTransitDay(active[i].destination, active[i + 1].destination);
      allDays.push({ ...transit, day: counter++ });
      achieved += 1;
    }
    legDays.push({ destinationId: active[i].destination.id, days: achieved });
  }
  return { days: allDays, legDays, droppedLegs };
}

// src/lib/packing.js
var CATEGORY_ORDER = [
  "Documents and money",
  "Clothing",
  "Footwear",
  "Toiletries and health",
  "Electronics",
  "Activity-specific equipment",
  "Destination-specific items",
  "Optional items"
];
function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function generatePackingList(dest, prefs, options = {}) {
  const buckets = {};
  CATEGORY_ORDER.forEach((c) => buckets[c] = []);
  const seen = /* @__PURE__ */ new Set();
  const add = (cat, label) => {
    if (!label) return;
    const key = String(label).trim().toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    if (!buckets[cat]) buckets[cat] = [];
    buckets[cat].push(label);
  };
  add("Documents and money", "Passport \u2014 verify destination validity requirements");
  add("Documents and money", "Travel insurance documents");
  add("Documents and money", "Credit and debit cards");
  add("Documents and money", "Some local currency");
  add("Documents and money", "Emergency cash (separate)");
  add("Documents and money", "Photocopy or photo of passport");
  add("Documents and money", "Return ticket copy");
  add("Clothing", "Underwear (enough for trip + 2)");
  add("Clothing", "Socks");
  add("Clothing", "T-shirts / tops");
  add("Clothing", "Long-sleeve shirt");
  add("Clothing", "Trousers or jeans");
  add("Clothing", "Light jumper or hoodie");
  add("Clothing", "Sleepwear");
  add("Clothing", "Rain jacket or light shell");
  add("Footwear", "Comfortable walking shoes");
  add("Footwear", "Sandals or flip-flops");
  add("Toiletries and health", "Toothbrush and toothpaste");
  add("Toiletries and health", "Deodorant");
  add("Toiletries and health", "Shampoo and soap");
  add("Toiletries and health", "Sunscreen");
  add("Toiletries and health", "Basic first-aid kit");
  add("Toiletries and health", "Personal medications");
  add("Toiletries and health", "Hand sanitiser");
  add("Electronics", "Phone and charger");
  add("Electronics", "Power adapter / converter");
  add("Electronics", "Power bank");
  add("Electronics", "Headphones");
  add("Optional items", "Reusable water bottle");
  add("Optional items", "Daypack or small backpack");
  add("Optional items", "Sunglasses");
  add("Optional items", "Notebook and pen");
  add("Optional items", "Snacks for travel");
  const statedClimates = Array.isArray(prefs.climate) ? prefs.climate : [];
  const climates = options.actualClimate ? [options.actualClimate] : statedClimates;
  if (climates.includes("Warm")) {
    add("Clothing", "Light breathable clothing");
    add("Clothing", "Sun hat");
    add("Toiletries and health", "Insect repellent");
  }
  if (climates.includes("Mild")) {
    add("Clothing", "Layers for cool evenings");
  }
  if (climates.includes("Cool")) {
    add("Clothing", "Warm jacket");
    add("Clothing", "Scarf");
  }
  if (climates.includes("Cold or snowy")) {
    add("Clothing", "Insulated winter coat");
    add("Clothing", "Thermal base layers");
    add("Clothing", "Gloves");
    add("Clothing", "Warm hat");
  }
  const interests = prefs.interests || [];
  if (interests.includes("Hiking")) {
    add("Footwear", "Hiking boots");
    add("Activity-specific equipment", "Moisture-wicking hiking clothes");
    add("Activity-specific equipment", "Trekking poles (optional)");
  }
  if (interests.includes("Beaches")) {
    add("Clothing", "Swimwear");
    add("Activity-specific equipment", "Quick-dry beach towel");
    add("Toiletries and health", "Reef-safe sunscreen");
  }
  if (interests.includes("Wildlife")) {
    add("Activity-specific equipment", "Binoculars (optional)");
    add("Clothing", "Neutral-coloured clothing");
  }
  if (interests.includes("Photography")) {
    add("Activity-specific equipment", "Camera and lenses");
    add("Activity-specific equipment", "Extra batteries and memory cards");
    add("Activity-specific equipment", "Tripod (optional)");
  }
  if (interests.includes("Adventure")) {
    add("Clothing", "Quick-dry clothing");
  }
  const diet = prefs.dietary;
  if (diet === "Vegetarian" || diet === "Vegan" || diet === "Gluten-free") {
    add("Optional items", `${diet} snacks for limited options`);
  }
  if (diet === "Halal") {
    add("Optional items", "Halal snack backup for remote areas");
  }
  const days = prefs.travelDays || 7;
  if (days >= 10) {
    add("Optional items", "Laundry bag");
    add("Optional items", "Travel detergent");
  }
  (dest.seasonal_packing || []).forEach((item) => add("Destination-specific items", item));
  return CATEGORY_ORDER.map((category) => {
    const labels = buckets[category] || [];
    return {
      category,
      items: labels.map((label, idx) => ({
        id: `${slug(category)}-${idx}`,
        label,
        custom: false
      }))
    };
  }).filter((g) => g.items.length > 0);
}

// src/lib/packingEdits.js
function addCustomPackingItem(packingState, item) {
  return {
    ...packingState,
    customItems: [...packingState.customItems, item]
  };
}
function removeCustomPackingItem(packingState, id) {
  return {
    ...packingState,
    checkedItemIds: packingState.checkedItemIds.filter((x) => x !== id),
    customItems: packingState.customItems.filter((c) => c.id !== id)
  };
}

// src/components/TripView.jsx
import { useState as useState9, useRef as useRef3, useEffect as useEffect7 } from "react";
import { Link as Link2 } from "react-router-dom";

// src/components/ui/tabs.jsx
import * as React5 from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { jsx as jsx7 } from "react/jsx-runtime";
var Tabs = TabsPrimitive.Root;
var TabsList = React5.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx7(
  TabsPrimitive.List,
  {
    ref,
    className: cn(
      "inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground",
      className
    ),
    ...props
  }
));
TabsList.displayName = TabsPrimitive.List.displayName;
var TabsTrigger = React5.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx7(
  TabsPrimitive.Trigger,
  {
    ref,
    className: cn(
      "inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow",
      className
    ),
    ...props
  }
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;
var TabsContent = React5.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx7(
  TabsPrimitive.Content,
  {
    ref,
    className: cn(
      "mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      className
    ),
    ...props
  }
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

// src/components/TravelFit.jsx
import React6 from "react";
import { jsx as jsx8, jsxs as jsxs6 } from "react/jsx-runtime";
var BADGE = {
  Practical: { label: "Good fit", cls: "bg-wn-cyan/15 text-wn-cyan-2" },
  Manageable: { label: "Manageable", cls: "bg-wn-text-l text-white" },
  Stretch: { label: "Travel-heavy", cls: "bg-wn-text-l/80 text-white" },
  "Poor practical fit": { label: "Poor fit", cls: "bg-destructive text-destructive-foreground" }
};
function TravelFit({ prac, prefs, notes }) {
  if (!prac) return null;
  const badge = BADGE[prac.level] || BADGE.Practical;
  const rounded = roundedTravelHours(prac.oneWayHours);
  const mode = normalizeMode(prac.travelMode);
  const eachWay = `About ${rounded} hour${rounded === 1 ? "" : "s"} total travel each way`;
  const timeThere = `About ${prac.usableDestinationDays} day${prac.usableDestinationDays === 1 ? "" : "s"}`;
  const transportRows = [
    notes && notes.airportTransferNote && ["From the airport", notes.airportTransferNote],
    notes && notes.localTransportNote && ["Getting around", notes.localTransportNote],
    notes && notes.intercityNote && ["Between cities", notes.intercityNote]
  ].filter(Boolean);
  return /* @__PURE__ */ jsxs6("section", { "aria-label": "Travel fit", className: "rounded-2xl bg-wn-surface-l p-4 mb-5", children: [
    /* @__PURE__ */ jsxs6("div", { className: "flex items-center justify-between mb-3", children: [
      /* @__PURE__ */ jsx8("h3", { className: "font-display text-sm font-bold text-wn-text-l", children: "Travel fit" }),
      /* @__PURE__ */ jsx8(
        "span",
        {
          className: `text-xs font-semibold px-2.5 py-1 rounded-full ${badge.cls}`,
          role: "status",
          "aria-label": `Travel fit: ${badge.label}`,
          children: badge.label
        }
      )
    ] }),
    /* @__PURE__ */ jsxs6("dl", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6", children: [
      /* @__PURE__ */ jsxs6("div", { className: "min-w-0 sm:col-span-2", children: [
        /* @__PURE__ */ jsx8("dt", { className: "text-[11px] uppercase tracking-wide text-wn-text-2-l", children: "How you'll travel" }),
        /* @__PURE__ */ jsx8("dd", { className: "text-[15px] font-medium text-wn-text-l mt-1", children: mode })
      ] }),
      /* @__PURE__ */ jsxs6("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx8("dt", { className: "text-[11px] uppercase tracking-wide text-wn-text-2-l", children: "Travel time" }),
        /* @__PURE__ */ jsx8("dd", { className: "text-[15px] font-medium text-wn-text-l mt-1", children: eachWay }),
        /* @__PURE__ */ jsx8("p", { className: "text-xs text-wn-text-2-l mt-1 leading-snug", children: "Total travel includes airport time, the flight, and getting to your destination \u2014 not just time in the air." })
      ] }),
      /* @__PURE__ */ jsxs6("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx8("dt", { className: "text-[11px] uppercase tracking-wide text-wn-text-2-l", children: "Time at destination" }),
        /* @__PURE__ */ jsx8("dd", { className: "text-[15px] font-medium text-wn-text-l mt-1", children: timeThere })
      ] })
    ] }),
    transportRows.length > 0 && /* @__PURE__ */ jsx8("div", { className: "mt-4 pt-4 border-t border-wn-line-l space-y-2.5", children: transportRows.map(([label, text]) => /* @__PURE__ */ jsxs6("p", { className: "text-sm leading-relaxed text-wn-text-l/80", children: [
      /* @__PURE__ */ jsxs6("span", { className: "font-medium text-wn-text-l", children: [
        label,
        ": "
      ] }),
      text
    ] }, label)) })
  ] });
}

// src/components/DayCard.jsx
import React7 from "react";
import {
  PlaneTakeoff,
  PlaneLanding,
  Plane,
  Home as HomeIcon,
  CornerUpLeft,
  LogOut,
  Car,
  Bed,
  UtensilsCrossed,
  Footprints,
  ChevronDown as ChevronDown2
} from "lucide-react";
import { Fragment, jsx as jsx9, jsxs as jsxs7 } from "react/jsx-runtime";
function eventIcon(e) {
  const t = `${e.slot || ""} ${e.name || ""}`.toLowerCase();
  if (/\bdepart/.test(t)) return PlaneTakeoff;
  if (/\barrive home|\breturn home/.test(t)) return HomeIcon;
  if (/\breturn begins/.test(t)) return CornerUpLeft;
  if (/\bcheck-out|\bcheck out/.test(t)) return LogOut;
  if (/\barrival|\barrive\b/.test(t)) return PlaneLanding;
  if (/\bcontinue transit|long-haul|overnight in transit/.test(t)) return Plane;
  if (/\bin transit|connection|change planes/.test(t)) return Plane;
  if (/\btransfer|onward|head to/.test(t)) return Car;
  if (/\brest|recovery|recover|settle|sleep|adjust|orientation/.test(t)) return Bed;
  if (/\blunch|bite|dinner|breakfast|meal|café|cafe|eat|food/.test(t)) return UtensilsCrossed;
  return Footprints;
}
function DetailLine({ label, value }) {
  if (!value) return null;
  return /* @__PURE__ */ jsxs7("div", { className: "flex gap-3", children: [
    /* @__PURE__ */ jsx9("span", { className: "text-xs font-semibold text-wn-text-2-l w-28 flex-shrink-0 uppercase tracking-wide", children: label }),
    /* @__PURE__ */ jsx9("span", { className: "text-sm text-wn-text-l/80 flex-1 min-w-0", children: value })
  ] });
}
function DayCard({ day, isOpen, badge, onToggle }) {
  const tag = day.isTravel ? " \xB7 Travel" : day.flexible ? " \xB7 Flexible" : "";
  return /* @__PURE__ */ jsxs7(
    "div",
    {
      className: `rounded-2xl motion-safe:transition-colors motion-safe:duration-200 ${isOpen ? "bg-wn-surface-l shadow-sm ring-1 ring-wn-line-l" : "bg-transparent"}`,
      children: [
        /* @__PURE__ */ jsxs7(
          "button",
          {
            type: "button",
            onClick: onToggle,
            "aria-expanded": isOpen,
            "aria-controls": `day-${day.day}-details`,
            className: "w-full text-left p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan rounded-2xl",
            children: [
              /* @__PURE__ */ jsxs7("div", { className: "flex items-start justify-between gap-3", children: [
                /* @__PURE__ */ jsxs7("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsxs7("div", { className: "text-xs font-semibold text-wn-text-2-l uppercase tracking-wide", children: [
                    "Day ",
                    day.day,
                    tag
                  ] }),
                  /* @__PURE__ */ jsx9("h3", { className: "font-display font-semibold text-wn-text-l break-words", children: day.title }),
                  /* @__PURE__ */ jsx9("div", { className: "text-xs text-wn-text-2-l mt-0.5", children: day.location })
                ] }),
                /* @__PURE__ */ jsxs7("span", { className: `text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0 ${badge}`, children: [
                  day.intensity,
                  " intensity"
                ] })
              ] }),
              /* @__PURE__ */ jsx9("div", { className: "flex flex-wrap gap-1.5 mt-3", children: (day.highlights || []).map((h, i) => /* @__PURE__ */ jsx9(
                "span",
                {
                  className: "text-xs bg-wn-surface-2-l text-wn-text-2-l rounded-full px-2 py-0.5",
                  children: h
                },
                i
              )) }),
              /* @__PURE__ */ jsxs7("span", { className: "inline-flex items-center gap-1 text-sm font-medium text-wn-text-l mt-3", children: [
                isOpen ? "Hide details" : "View details",
                /* @__PURE__ */ jsx9(ChevronDown2, { className: `w-4 h-4 motion-safe:transition-transform motion-safe:duration-200 ${isOpen ? "rotate-180" : ""}` })
              ] })
            ]
          }
        ),
        isOpen && /* @__PURE__ */ jsxs7("div", { id: `day-${day.day}-details`, className: "px-5 pb-5", children: [
          /* @__PURE__ */ jsxs7("ol", { className: "relative mt-3", children: [
            /* @__PURE__ */ jsx9("span", { className: "absolute left-3 top-1 bottom-1 w-px bg-wn-line-l", "aria-hidden": "true" }),
            (day.timeline || []).map((e, i) => {
              const Icon2 = eventIcon(e);
              const note = e.source ? day[e.source] : e.note;
              return /* @__PURE__ */ jsxs7("li", { className: "relative flex gap-3 pb-5 last:pb-0", children: [
                /* @__PURE__ */ jsx9(
                  "span",
                  {
                    className: "relative z-10 flex-shrink-0 w-6 h-6 rounded-full bg-wn-surface-l ring-1 ring-wn-line-l flex items-center justify-center text-wn-text-l",
                    "aria-hidden": "true",
                    children: /* @__PURE__ */ jsx9(Icon2, { className: "w-3 h-3" })
                  }
                ),
                /* @__PURE__ */ jsx9("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsxs7("div", { className: "flex gap-3", children: [
                  /* @__PURE__ */ jsx9("div", { className: "w-24 flex-shrink-0", children: e.time ? /* @__PURE__ */ jsxs7(Fragment, { children: [
                    /* @__PURE__ */ jsx9("div", { className: "text-xs font-medium text-wn-text-l", children: e.time }),
                    /* @__PURE__ */ jsx9("div", { className: "text-[10px] text-wn-text-2-l", children: e.duration }),
                    /* @__PURE__ */ jsx9("div", { className: "text-[10px] font-semibold text-wn-text-2-l uppercase mt-0.5", children: e.slot })
                  ] }) : /* @__PURE__ */ jsxs7(Fragment, { children: [
                    /* @__PURE__ */ jsx9("div", { className: "text-xs font-semibold text-wn-text-l leading-tight", children: e.slot }),
                    e.duration && /* @__PURE__ */ jsx9("div", { className: "text-[10px] text-wn-text-2-l mt-0.5", children: e.duration })
                  ] }) }),
                  /* @__PURE__ */ jsxs7("div", { className: "flex-1 min-w-0", children: [
                    /* @__PURE__ */ jsx9("div", { className: "text-sm font-medium text-wn-text-l", children: e.name }),
                    note && /* @__PURE__ */ jsx9("p", { className: "text-sm text-wn-text-l/75 mt-0.5", children: note })
                  ] })
                ] }) })
              ] }, i);
            })
          ] }),
          day.journey && /* @__PURE__ */ jsx9("p", { className: "text-xs text-wn-text-2-l mt-3 italic", children: day.journey }),
          /* @__PURE__ */ jsxs7("div", { className: "mt-5 space-y-3", children: [
            /* @__PURE__ */ jsx9(DetailLine, { label: "Getting around", value: day.gettingAround }),
            /* @__PURE__ */ jsx9(DetailLine, { label: "Plan ahead", value: day.planAhead }),
            /* @__PURE__ */ jsx9(DetailLine, { label: "Optional swap", value: day.optionalSwap }),
            /* @__PURE__ */ jsx9(DetailLine, { label: "Overnight", value: day.overnight })
          ] })
        ] })
      ]
    }
  );
}

// src/components/PackingView.jsx
import { useState as useState5 } from "react";

// src/components/ui/input.jsx
import * as React8 from "react";
import { jsx as jsx10 } from "react/jsx-runtime";
var Input = React8.forwardRef(({ className, type, ...props }, ref) => {
  return /* @__PURE__ */ jsx10(
    "input",
    {
      type,
      className: cn(
        "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      ),
      ref,
      ...props
    }
  );
});
Input.displayName = "Input";

// src/components/ui/label.jsx
import * as React9 from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva as cva2 } from "class-variance-authority";
import { jsx as jsx11 } from "react/jsx-runtime";
var labelVariants = cva2(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
);
var Label = React9.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx11(LabelPrimitive.Root, { ref, className: cn(labelVariants(), className), ...props }));
Label.displayName = LabelPrimitive.Root.displayName;

// src/components/ui/select.jsx
import * as React10 from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown as ChevronDown3, ChevronUp } from "lucide-react";
import { jsx as jsx12, jsxs as jsxs8 } from "react/jsx-runtime";
var Select = SelectPrimitive.Root;
var SelectValue = SelectPrimitive.Value;
var SelectTrigger = React10.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs8(
  SelectPrimitive.Trigger,
  {
    ref,
    className: cn(
      "flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background data-[placeholder]:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1",
      className
    ),
    ...props,
    children: [
      children,
      /* @__PURE__ */ jsx12(SelectPrimitive.Icon, { asChild: true, children: /* @__PURE__ */ jsx12(ChevronDown3, { className: "h-4 w-4 opacity-50" }) })
    ]
  }
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;
var SelectScrollUpButton = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx12(
  SelectPrimitive.ScrollUpButton,
  {
    ref,
    className: cn("flex cursor-default items-center justify-center py-1", className),
    ...props,
    children: /* @__PURE__ */ jsx12(ChevronUp, { className: "h-4 w-4" })
  }
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;
var SelectScrollDownButton = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx12(
  SelectPrimitive.ScrollDownButton,
  {
    ref,
    className: cn("flex cursor-default items-center justify-center py-1", className),
    ...props,
    children: /* @__PURE__ */ jsx12(ChevronDown3, { className: "h-4 w-4" })
  }
));
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName;
var SelectContent = React10.forwardRef(({ className, children, position = "popper", ...props }, ref) => /* @__PURE__ */ jsx12(SelectPrimitive.Portal, { children: /* @__PURE__ */ jsxs8(
  SelectPrimitive.Content,
  {
    ref,
    className: cn(
      "relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
      className
    ),
    position,
    ...props,
    children: [
      /* @__PURE__ */ jsx12(SelectScrollUpButton, {}),
      /* @__PURE__ */ jsx12(
        SelectPrimitive.Viewport,
        {
          className: cn("p-1", position === "popper" && "h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]"),
          children
        }
      ),
      /* @__PURE__ */ jsx12(SelectScrollDownButton, {})
    ]
  }
) }));
SelectContent.displayName = SelectPrimitive.Content.displayName;
var SelectLabel = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx12(
  SelectPrimitive.Label,
  {
    ref,
    className: cn("px-2 py-1.5 text-sm font-semibold", className),
    ...props
  }
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;
var SelectItem = React10.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs8(
  SelectPrimitive.Item,
  {
    ref,
    className: cn(
      "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    ),
    ...props,
    children: [
      /* @__PURE__ */ jsx12("span", { className: "absolute right-2 flex h-3.5 w-3.5 items-center justify-center", children: /* @__PURE__ */ jsx12(SelectPrimitive.ItemIndicator, { children: /* @__PURE__ */ jsx12(Check, { className: "h-4 w-4" }) }) }),
      /* @__PURE__ */ jsx12(SelectPrimitive.ItemText, { children })
    ]
  }
));
SelectItem.displayName = SelectPrimitive.Item.displayName;
var SelectSeparator = React10.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx12(
  SelectPrimitive.Separator,
  {
    ref,
    className: cn("-mx-1 my-1 h-px bg-muted", className),
    ...props
  }
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

// src/components/ui/use-toast.jsx
import { useState as useState4, useEffect as useEffect3 } from "react";
var TOAST_LIMIT = 20;
var TOAST_REMOVE_DELAY = 1e6;
var actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST"
};
var count = 0;
function genId2() {
  count = (count + 1) % Number.MAX_VALUE;
  return count.toString();
}
var toastTimeouts = /* @__PURE__ */ new Map();
var addToRemoveQueue = (toastId) => {
  if (toastTimeouts.has(toastId)) {
    return;
  }
  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId);
    dispatch({
      type: actionTypes.REMOVE_TOAST,
      toastId
    });
  }, TOAST_REMOVE_DELAY);
  toastTimeouts.set(toastId, timeout);
};
var reducer = (state, action) => {
  switch (action.type) {
    case actionTypes.ADD_TOAST:
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT)
      };
    case actionTypes.UPDATE_TOAST:
      return {
        ...state,
        toasts: state.toasts.map(
          (t) => t.id === action.toast.id ? { ...t, ...action.toast } : t
        )
      };
    case actionTypes.DISMISS_TOAST: {
      const { toastId } = action;
      if (toastId) {
        addToRemoveQueue(toastId);
      } else {
        state.toasts.forEach((toast2) => {
          addToRemoveQueue(toast2.id);
        });
      }
      return {
        ...state,
        toasts: state.toasts.map(
          (t) => t.id === toastId || toastId === void 0 ? {
            ...t,
            open: false
          } : t
        )
      };
    }
    case actionTypes.REMOVE_TOAST:
      if (action.toastId === void 0) {
        return {
          ...state,
          toasts: []
        };
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId)
      };
  }
};
var listeners = [];
var memoryState = { toasts: [] };
function dispatch(action) {
  memoryState = reducer(memoryState, action);
  listeners.forEach((listener) => {
    listener(memoryState);
  });
}
function toast({ ...props }) {
  const id = genId2();
  const update = (props2) => dispatch({
    type: actionTypes.UPDATE_TOAST,
    toast: { ...props2, id }
  });
  const dismiss = () => dispatch({ type: actionTypes.DISMISS_TOAST, toastId: id });
  dispatch({
    type: actionTypes.ADD_TOAST,
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) dismiss();
      }
    }
  });
  return {
    id,
    dismiss,
    update
  };
}

// src/components/ui/toast.jsx
import * as React11 from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { cva as cva3 } from "class-variance-authority";
import { X } from "lucide-react";
import { jsx as jsx13 } from "react/jsx-runtime";
var ToastViewport = React11.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx13(
  ToastPrimitives.Viewport,
  {
    ref,
    className: cn(
      "fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]",
      className
    ),
    ...props
  }
));
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;
var toastVariants = cva3(
  "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full",
  {
    variants: {
      variant: {
        default: "border bg-background text-foreground",
        destructive: "destructive group border-destructive bg-destructive text-destructive-foreground"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
var Toast = React11.forwardRef(({ className, variant, ...props }, ref) => {
  return /* @__PURE__ */ jsx13(
    ToastPrimitives.Root,
    {
      ref,
      className: cn(toastVariants({ variant }), className),
      ...props
    }
  );
});
Toast.displayName = ToastPrimitives.Root.displayName;
var ToastAction = React11.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx13(
  ToastPrimitives.Action,
  {
    ref,
    className: cn(
      "inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group-[.destructive]:border-muted/40 group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive group-[.destructive]:hover:text-destructive-foreground group-[.destructive]:focus:ring-destructive",
      className
    ),
    ...props
  }
));
ToastAction.displayName = ToastPrimitives.Action.displayName;
var ToastClose = React11.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx13(
  ToastPrimitives.Close,
  {
    ref,
    className: cn(
      "absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100 group-[.destructive]:text-red-300 group-[.destructive]:hover:text-red-50 group-[.destructive]:focus:ring-red-400 group-[.destructive]:focus:ring-offset-red-600",
      className
    ),
    "toast-close": "",
    ...props,
    children: /* @__PURE__ */ jsx13(X, { className: "h-4 w-4" })
  }
));
ToastClose.displayName = ToastPrimitives.Close.displayName;
var ToastTitle = React11.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx13(
  ToastPrimitives.Title,
  {
    ref,
    className: cn("text-sm font-semibold", className),
    ...props
  }
));
ToastTitle.displayName = ToastPrimitives.Title.displayName;
var ToastDescription = React11.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx13(
  ToastPrimitives.Description,
  {
    ref,
    className: cn("text-sm opacity-90", className),
    ...props
  }
));
ToastDescription.displayName = ToastPrimitives.Description.displayName;

// src/components/PackingRing.jsx
import { jsx as jsx14, jsxs as jsxs9 } from "react/jsx-runtime";
var BOX = 54;
var CENTER = BOX / 2;
var RADIUS = (BOX - 5) / 2;
var STROKE = 5;
var CIRCUMFERENCE = 2 * Math.PI * RADIUS;
var STOPS = [
  [0, 214, 14, 62],
  [1, 14, 82, 55],
  [25, 38, 90, 50],
  [50, 78, 58, 42],
  [75, 145, 58, 38],
  [100, 172, 66, 36]
];
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function colorForPercent(percent) {
  for (let i = 1; i < STOPS.length; i++) {
    const [pPrev, hPrev, sPrev, lPrev] = STOPS[i - 1];
    const [pNext, hNext, sNext, lNext] = STOPS[i];
    if (percent <= pNext) {
      const t = pNext === pPrev ? 1 : (percent - pPrev) / (pNext - pPrev);
      const h2 = lerp(hPrev, hNext, t);
      const s2 = lerp(sPrev, sNext, t);
      const l2 = lerp(lPrev, lNext, t);
      return `hsl(${h2.toFixed(1)} ${s2.toFixed(1)}% ${l2.toFixed(1)}%)`;
    }
  }
  const [, h, s, l] = STOPS[STOPS.length - 1];
  return `hsl(${h} ${s}% ${l}%)`;
}
function labelForPercent(percent) {
  if (percent <= 0) return "Nothing packed yet";
  if (percent < 25) return "Just getting started";
  if (percent < 50) return "Making progress";
  if (percent < 75) return "Over halfway";
  if (percent < 100) return "Almost there";
  return "All packed";
}
function PackingRing({ percent, done, total, onReset }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const color = colorForPercent(clamped);
  const label = labelForPercent(clamped);
  const offset = CIRCUMFERENCE * (1 - clamped / 100);
  return /* @__PURE__ */ jsxs9("div", { className: "flex items-center gap-3 py-3 border-b border-wn-line-l", children: [
    /* @__PURE__ */ jsxs9(
      "div",
      {
        role: "img",
        "aria-label": `${Math.round(clamped)}% packed. ${label}`,
        className: "relative inline-flex items-center justify-center shrink-0",
        style: { flex: "0 0 54px", width: BOX, height: BOX },
        children: [
          /* @__PURE__ */ jsxs9("svg", { width: BOX, height: BOX, viewBox: `0 0 ${BOX} ${BOX}`, style: { transform: "rotate(-90deg)" }, children: [
            /* @__PURE__ */ jsx14(
              "circle",
              {
                cx: CENTER,
                cy: CENTER,
                r: RADIUS,
                fill: "none",
                stroke: "#DFE5EB",
                strokeWidth: STROKE
              }
            ),
            /* @__PURE__ */ jsx14(
              "circle",
              {
                cx: CENTER,
                cy: CENTER,
                r: RADIUS,
                fill: "none",
                stroke: color,
                strokeWidth: STROKE,
                strokeLinecap: "round",
                strokeDasharray: CIRCUMFERENCE,
                strokeDashoffset: offset,
                className: "motion-safe:transition-[stroke-dashoffset] motion-safe:duration-[400ms] motion-safe:ease-[cubic-bezier(.4,0,.2,1)] motion-safe:[transition-property:stroke,stroke-dashoffset]"
              }
            )
          ] }),
          /* @__PURE__ */ jsxs9(
            "span",
            {
              className: "absolute inset-0 flex items-center justify-center font-display font-bold text-sm tabular-nums motion-safe:transition-colors motion-safe:duration-[400ms] motion-safe:ease-linear",
              style: { color, fontSize: 14 },
              children: [
                Math.round(clamped),
                "%"
              ]
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs9("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsx14(
        "p",
        {
          className: "font-semibold text-[15px] leading-tight truncate motion-safe:transition-colors motion-safe:duration-[400ms] motion-safe:ease-linear",
          style: { color },
          children: label
        }
      ),
      /* @__PURE__ */ jsxs9("p", { className: "text-[12.5px] text-wn-text-2-l mt-0.5", children: [
        done,
        " of ",
        total,
        " packed"
      ] })
    ] }),
    /* @__PURE__ */ jsx14(
      "button",
      {
        type: "button",
        onClick: onReset,
        className: "ml-auto shrink-0 text-xs font-semibold text-wn-text-2-l hover:text-wn-text-l underline decoration-wn-line-2-l underline-offset-2 min-h-9 px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan rounded",
        children: "Reset"
      }
    )
  ] });
}

// src/components/PackingView.jsx
import { Check as Check2, Plus, Trash2, X as X2 } from "lucide-react";
import { jsx as jsx15, jsxs as jsxs10 } from "react/jsx-runtime";
function slug2(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
function categoryAnchorId(category) {
  return `pack-cat-${slug2(category)}`;
}
function packingCategorySummaries(groups, state) {
  const checkedItemIds = state && state.checkedItemIds || [];
  const customItems = state && state.customItems || [];
  const removedItemIds = state && state.removedItemIds || [];
  const isChecked = (id) => checkedItemIds.includes(id);
  return (groups || []).map((group) => {
    const visibleGenerated = group.items.filter((it) => !removedItemIds.includes(it.id));
    const customInCat = customItems.filter((c) => c.category === group.category).map((c) => ({ ...c, custom: true }));
    const items = [...visibleGenerated, ...customInCat];
    const done = items.filter((it) => isChecked(it.id)).length;
    return {
      category: group.category,
      id: categoryAnchorId(group.category),
      items,
      total: items.length,
      done,
      allPacked: items.length > 0 && done === items.length
    };
  }).filter((g) => g.total > 0);
}
function PackingView({ groups, state, handlers, nav, scrollOffset }) {
  const [resetOpen, setResetOpen] = useState5(false);
  const [newItem, setNewItem] = useState5("");
  const [newCat, setNewCat] = useState5(groups && groups[0] && groups[0].category || "Optional items");
  const [showRemoved, setShowRemoved] = useState5(false);
  const { onToggle, onAdd, onRemove, onReset, onDelete, onRestore, onSetChecked } = handlers || {};
  const checkedItemIds = state && state.checkedItemIds || [];
  const removedItemIds = state && state.removedItemIds || [];
  const isRemoved = (id) => removedItemIds.includes(id);
  const summaries = packingCategorySummaries(groups, state);
  const totalItems = summaries.reduce((n, g) => n + g.total, 0);
  const done = summaries.reduce((n, g) => n + g.done, 0);
  const progress = totalItems ? Math.round(done / totalItems * 100) : 0;
  const allGeneratedItems = (groups || []).flatMap((g) => g.items);
  const removedEntries = removedItemIds.map((id) => allGeneratedItems.find((it) => it.id === id)).filter(Boolean);
  const addCustom = () => {
    const label = newItem.trim();
    if (!label) return;
    onAdd(label, newCat);
    setNewItem("");
  };
  const confirmReset = () => {
    onReset();
    setResetOpen(false);
  };
  const handleDelete = (id, label) => {
    onDelete(id);
    toast({
      description: `"${label}" removed from your packing list`,
      action: /* @__PURE__ */ jsx15(ToastAction, { altText: "Undo remove", onClick: () => onRestore(id), children: "Undo" })
    });
  };
  const togglePackAll = (categoryGroup) => {
    const ids = categoryGroup.items.map((it) => it.id);
    onSetChecked(ids, !categoryGroup.allPacked);
  };
  const jumpTo = (id) => {
    if (nav && nav.onSelect) nav.onSelect(id);
  };
  return /* @__PURE__ */ jsxs10("div", { children: [
    /* @__PURE__ */ jsx15(
      "div",
      {
        className: "sticky md:static z-10 bg-wn-page-l -mx-4 px-4 md:mx-0 md:px-0 mb-4",
        style: { top: scrollOffset },
        children: /* @__PURE__ */ jsx15(PackingRing, { percent: progress, done, total: totalItems, onReset: () => setResetOpen(true) })
      }
    ),
    /* @__PURE__ */ jsx15("h2", { className: "font-display text-sm font-bold text-wn-text-l mb-4", children: "Packing list" }),
    /* @__PURE__ */ jsxs10("div", { className: "mb-6", children: [
      /* @__PURE__ */ jsx15(Label, { children: "Add a custom item" }),
      /* @__PURE__ */ jsxs10("div", { className: "flex flex-col sm:flex-row gap-2 mt-2", children: [
        /* @__PURE__ */ jsx15(
          Input,
          {
            value: newItem,
            onChange: (e) => setNewItem(e.target.value),
            placeholder: "e.g. Travel pillow",
            className: "min-h-11 flex-1 bg-wn-surface-2-l",
            onKeyDown: (e) => e.key === "Enter" && addCustom()
          }
        ),
        /* @__PURE__ */ jsxs10(Select, { value: newCat, onValueChange: setNewCat, children: [
          /* @__PURE__ */ jsx15(SelectTrigger, { className: "min-h-11 sm:w-48 bg-wn-surface-2-l", "aria-label": "Category", children: /* @__PURE__ */ jsx15(SelectValue, {}) }),
          /* @__PURE__ */ jsx15(SelectContent, { children: (groups || []).map((g) => /* @__PURE__ */ jsx15(SelectItem, { value: g.category, children: g.category }, g.category)) })
        ] }),
        /* @__PURE__ */ jsxs10(Button, { onClick: addCustom, className: "bg-wn-text-l hover:bg-wn-text-l/90 text-white min-h-11", children: [
          /* @__PURE__ */ jsx15(Plus, { className: "w-4 h-4 mr-1" }),
          " Add"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs10("div", { className: "md:grid md:grid-cols-[200px_1fr] md:gap-8 md:items-start", children: [
      nav && nav.items.length > 0 && /* @__PURE__ */ jsx15(
        "nav",
        {
          "aria-label": "Packing categories",
          className: "hidden md:block sticky",
          style: { top: scrollOffset + 16 },
          children: /* @__PURE__ */ jsx15("ul", { className: "space-y-0.5", children: nav.items.map((item) => {
            const summary = summaries.find((s) => s.id === item.id);
            const active = nav.activeId === item.id;
            return /* @__PURE__ */ jsx15("li", { children: /* @__PURE__ */ jsxs10(
              "button",
              {
                type: "button",
                onClick: () => jumpTo(item.id),
                "aria-current": active ? "true" : void 0,
                className: cn(
                  "w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm min-h-9 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan",
                  active ? "bg-wn-text-l text-white font-semibold" : "text-wn-text-2-l hover:bg-wn-surface-2-l hover:text-wn-text-l"
                ),
                children: [
                  /* @__PURE__ */ jsx15("span", { className: "truncate", children: item.label }),
                  summary && /* @__PURE__ */ jsxs10(
                    "span",
                    {
                      className: cn(
                        "text-xs font-semibold tabular-nums flex-shrink-0",
                        summary.allPacked ? active ? "text-wn-cyan-bright" : "text-wn-cyan-2" : active ? "text-white/70" : "text-wn-text-3-l"
                      ),
                      children: [
                        summary.done,
                        "/",
                        summary.total
                      ]
                    }
                  )
                ]
              }
            ) }, item.id);
          }) })
        }
      ),
      /* @__PURE__ */ jsx15("div", { className: "space-y-6 min-w-0", children: summaries.map((group) => /* @__PURE__ */ jsxs10("div", { id: group.id, style: { scrollMarginTop: scrollOffset + 12 }, children: [
        /* @__PURE__ */ jsxs10("div", { className: "flex items-center justify-between gap-3 mb-3", children: [
          /* @__PURE__ */ jsx15("h3", { className: "font-display text-sm font-bold text-wn-text-l", children: group.category }),
          /* @__PURE__ */ jsx15(
            "button",
            {
              type: "button",
              onClick: () => togglePackAll(group),
              className: "text-xs font-semibold text-wn-text-l underline decoration-wn-line-2-l underline-offset-2 hover:decoration-wn-text-l min-h-9 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan rounded",
              children: group.allPacked ? "Unpack all" : "Pack all"
            }
          )
        ] }),
        /* @__PURE__ */ jsx15("ul", { className: "divide-y divide-wn-line-l", children: group.items.map((item) => /* @__PURE__ */ jsx15(
          PackingRow,
          {
            id: item.id,
            label: item.label,
            custom: !!item.custom,
            checked: checkedItemIds.includes(item.id) && !isRemoved(item.id),
            onToggle,
            onRemove: item.custom ? onRemove : void 0,
            onDelete: !item.custom ? () => handleDelete(item.id, item.label) : void 0
          },
          item.id
        )) })
      ] }, group.category)) })
    ] }),
    removedEntries.length > 0 && /* @__PURE__ */ jsxs10("div", { className: "mt-6 pt-4 border-t border-wn-line-l", children: [
      /* @__PURE__ */ jsxs10(
        "button",
        {
          type: "button",
          onClick: () => setShowRemoved((v) => !v),
          "aria-expanded": showRemoved,
          className: "text-xs font-medium text-wn-text-2-l hover:text-wn-text-l underline decoration-wn-line-2-l underline-offset-2 min-h-9 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan rounded",
          children: [
            removedEntries.length,
            " item",
            removedEntries.length === 1 ? "" : "s",
            " removed \u2014 ",
            showRemoved ? "hide" : "show"
          ]
        }
      ),
      showRemoved && /* @__PURE__ */ jsx15("ul", { className: "mt-2 divide-y divide-wn-line-l", children: removedEntries.map((item) => /* @__PURE__ */ jsxs10("li", { className: "flex items-center justify-between gap-3 py-2.5 min-h-11", children: [
        /* @__PURE__ */ jsx15("span", { className: "text-sm text-wn-text-2-l", children: item.label }),
        /* @__PURE__ */ jsx15(
          "button",
          {
            type: "button",
            onClick: () => onRestore(item.id),
            className: "flex-shrink-0 text-xs font-semibold text-wn-text-l underline decoration-wn-line-2-l underline-offset-2 min-h-9 px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan rounded",
            children: "Add back"
          }
        )
      ] }, item.id)) })
    ] }),
    /* @__PURE__ */ jsx15(AlertDialog, { open: resetOpen, onOpenChange: setResetOpen, children: /* @__PURE__ */ jsxs10(AlertDialogContent, { children: [
      /* @__PURE__ */ jsxs10(AlertDialogHeader, { children: [
        /* @__PURE__ */ jsx15(AlertDialogTitle, { children: "Reset packing progress?" }),
        /* @__PURE__ */ jsx15(AlertDialogDescription, { children: "This clears all checked items and custom items for this trip." })
      ] }),
      /* @__PURE__ */ jsxs10(AlertDialogFooter, { children: [
        /* @__PURE__ */ jsx15(AlertDialogCancel, { children: "Cancel" }),
        /* @__PURE__ */ jsx15(AlertDialogAction, { onClick: confirmReset, children: "Reset" })
      ] })
    ] }) })
  ] });
}
function PackingRow({ id, label, checked, onToggle, custom, onRemove, onDelete }) {
  return /* @__PURE__ */ jsxs10("li", { className: "flex items-center gap-1", children: [
    /* @__PURE__ */ jsxs10(
      "button",
      {
        type: "button",
        onClick: () => onToggle(id),
        role: "checkbox",
        "aria-checked": checked,
        className: "flex-1 flex items-center gap-3 py-3 min-h-11 text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan hover:bg-wn-surface-2-l/70 -mx-1 px-1",
        children: [
          /* @__PURE__ */ jsx15(
            "span",
            {
              "aria-hidden": "true",
              className: cn(
                "w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 transition-colors",
                checked ? "bg-wn-text-l text-white" : "ring-1 ring-wn-line-l bg-wn-surface-l"
              ),
              children: checked && /* @__PURE__ */ jsx15(Check2, { className: "w-4 h-4" })
            }
          ),
          /* @__PURE__ */ jsx15("span", { className: cn("text-sm flex-1", checked ? "line-through text-wn-text-2-l" : "text-wn-text-l"), children: label })
        ]
      }
    ),
    custom && /* @__PURE__ */ jsx15(
      "button",
      {
        onClick: () => onRemove(id),
        "aria-label": `Remove ${label}`,
        className: "text-wn-text-2-l hover:text-destructive p-1 min-h-9 min-w-9 flex-shrink-0",
        children: /* @__PURE__ */ jsx15(Trash2, { className: "w-4 h-4" })
      }
    ),
    !custom && onDelete && /* @__PURE__ */ jsx15(
      "button",
      {
        onClick: onDelete,
        "aria-label": `Remove ${label} from packing list`,
        className: "flex-shrink-0 flex items-center justify-center min-h-11 min-w-11 rounded-full text-wn-text-3-l hover:text-destructive hover:bg-wn-surface-2-l focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan",
        children: /* @__PURE__ */ jsx15(X2, { className: "w-4 h-4" })
      }
    )
  ] });
}

// src/lib/scrollNav.js
function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduceMotion = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

// src/hooks/useScrollSpy.js
import { useEffect as useEffect4, useState as useState6 } from "react";
function useScrollSpy(ids, { active = true, offsetPx = 0, pauseRef = null } = {}) {
  const idsKey = ids.join("|");
  const [activeId, setActiveId] = useState6(ids[0] || null);
  useEffect4(() => {
    if (!active || !ids.length) return void 0;
    setActiveId((cur) => ids.includes(cur) ? cur : ids[0]);
    const referenceLine = offsetPx + 1;
    let ticking = false;
    const compute = () => {
      ticking = false;
      if (pauseRef && pauseRef.current) return;
      const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
      if (!elements.length) return;
      let containing = null;
      let lastAbove = null;
      let lastAboveBottom = -Infinity;
      let firstBelow = null;
      let firstBelowTop = Infinity;
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= referenceLine && rect.bottom >= referenceLine) {
          containing = el;
          break;
        }
        if (rect.bottom < referenceLine && rect.bottom > lastAboveBottom) {
          lastAbove = el;
          lastAboveBottom = rect.bottom;
        }
        if (rect.top > referenceLine && rect.top < firstBelowTop) {
          firstBelow = el;
          firstBelowTop = rect.top;
        }
      }
      const winner = containing || lastAbove || firstBelow || elements[0];
      setActiveId(winner.id);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [idsKey, active, offsetPx]);
  return [activeId, setActiveId];
}

// src/hooks/useMeasuredHeight.js
import { useEffect as useEffect5, useRef as useRef2, useState as useState7 } from "react";
function useMeasuredHeight() {
  const ref = useRef2(null);
  const [height, setHeight] = useState7(0);
  useEffect5(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => setHeight(el.offsetHeight);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    update();
    return () => ro.disconnect();
  }, []);
  return [ref, height];
}

// src/hooks/use-mobile.jsx
import * as React12 from "react";
var MOBILE_BREAKPOINT = 768;
function useIsMobile() {
  const [isMobile, setIsMobile] = React12.useState(void 0);
  React12.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return !!isMobile;
}

// src/components/TripView.jsx
import { ArrowLeft as ArrowLeft2, ArrowRightLeft, ChevronDown as ChevronDown4, ChevronRight, ShieldCheck, ExternalLink, PlaneTakeoff as PlaneTakeoff2, Footprints as Footprints2 } from "lucide-react";
import { Fragment as Fragment2, jsx as jsx16, jsxs as jsxs11 } from "react/jsx-runtime";
var TAB_BAR_STICKY_TOP = 64;
function formatEmergencyNumbers(list) {
  if (!Array.isArray(list) || list.length === 0) return "";
  if (list.length === 1 && String(list[0].service || "").trim().toLowerCase() === "emergency") {
    return list[0].number;
  }
  return list.map((e) => `${e.service} ${e.number}`).join(" \xB7 ");
}
function formatReviewedDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `Checked ${d.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}`;
}
function orderedBudgetLabel(categories) {
  return (categories || []).slice().sort((a, b) => BUDGET_ORDER.indexOf(a) - BUDGET_ORDER.indexOf(b)).join(" \u2013 ");
}
var INTENSITY_COLOR = {
  Light: "bg-wn-surface-2-l text-wn-text-2-l",
  Moderate: "bg-wn-text-l/10 text-wn-text-l",
  High: "bg-wn-text-l text-white",
  "Highly active": "bg-wn-text-l text-white"
};
function overviewSectionFlags(display) {
  const hasVisa = !!(display.entryOverview || display.passportValidity || display.typicalTouristStay || Array.isArray(display.entryRequirementsNotes) && display.entryRequirementsNotes.length > 0 || formatReviewedDate(display.entryLastReviewed));
  const hasBudget = typeof display.dailyCostLow === "number" && typeof display.dailyCostMid === "number" && typeof display.dailyCostHigh === "number";
  const hasClimate = (display.climateTags || []).length > 0;
  const hasPractical = !!(display.currencyCode || display.currencyName || (display.languages || []).length || (display.plugTypes || []).length || display.voltage || formatEmergencyNumbers(display.emergencyNumbers) || display.connectivityNote || display.paymentNorm || display.tippingNorm || Array.isArray(display.etiquetteNotes) && display.etiquetteNotes.length > 0);
  return { summary: !!display.intro, visa: hasVisa, budget: hasBudget, climate: hasClimate, practical: hasPractical };
}
function MultiStopStrip({ legs }) {
  if (!legs || legs.length === 0) return null;
  return /* @__PURE__ */ jsx16("p", { className: "text-wn-text-2 text-[14px] sm:text-[15px] mt-2 leading-snug", children: legs.map((l, i) => /* @__PURE__ */ jsxs11("span", { children: [
    i > 0 && /* @__PURE__ */ jsx16("span", { className: "mx-1.5 text-wn-text-3", "aria-hidden": "true", children: "\u2192" }),
    /* @__PURE__ */ jsx16("span", { className: "text-wn-text font-medium", children: l.name }),
    /* @__PURE__ */ jsxs11("span", { className: "text-wn-text-3 ml-1", children: [
      "\xB7 ",
      l.days,
      "d"
    ] })
  ] }, l.destinationId || l.name || i)) });
}
function TripHeader({ display, score, backHref, backLabel, legs }) {
  const isMultiStop = Array.isArray(legs) && legs.length >= 2;
  return /* @__PURE__ */ jsxs11("div", { "data-trip-hero": true, className: "relative w-full h-[52vh] sm:h-[58vh] min-h-[380px] max-h-[620px] bg-wn-page overflow-hidden", children: [
    /* @__PURE__ */ jsx16(
      Image,
      {
        src: display.imageUrl,
        alt: isMultiStop ? display.country || "Multi-stop trip" : nameWithCountry(display.name, display.country),
        fittingType: "fill",
        fallbackSrc: TRAVEL_FALLBACK_IMAGE,
        className: "w-full h-full"
      }
    ),
    /* @__PURE__ */ jsx16(
      "div",
      {
        className: "absolute inset-0",
        style: {
          background: "linear-gradient(to top, rgba(6,16,31,0.92) 0%, rgba(6,16,31,0.45) 55%, rgba(6,16,31,0.1) 100%)"
        }
      }
    ),
    backHref && /* @__PURE__ */ jsx16(
      Link2,
      {
        to: backHref,
        "aria-label": backLabel || "Back",
        className: "glass-badge absolute top-4 left-4 sm:left-6 h-11 w-11 rounded-full flex items-center justify-center text-wn-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan",
        children: /* @__PURE__ */ jsx16(ArrowLeft2, { className: "w-5 h-5" })
      }
    ),
    !isMultiStop && typeof score === "number" && /* @__PURE__ */ jsx16("span", { className: "absolute top-4 right-4 sm:right-6", children: /* @__PURE__ */ jsx16(TravelFitRing, { score, size: "lg" }) }),
    /* @__PURE__ */ jsx16("div", { className: "absolute bottom-0 left-0 right-0 px-4 sm:px-6 pb-8 sm:pb-10", children: /* @__PURE__ */ jsx16("div", { className: "max-w-3xl mx-auto", children: isMultiStop ? /* @__PURE__ */ jsxs11(Fragment2, { children: [
      /* @__PURE__ */ jsx16("h1", { className: "font-display font-extrabold tracking-[-0.02em] text-wn-text text-4xl sm:text-5xl", children: display.country || "Multi-stop trip" }),
      /* @__PURE__ */ jsx16(MultiStopStrip, { legs })
    ] }) : /* @__PURE__ */ jsxs11(Fragment2, { children: [
      /* @__PURE__ */ jsx16("h1", { className: "font-display font-extrabold tracking-[-0.02em] text-wn-text text-4xl sm:text-5xl", children: display.name }),
      /* @__PURE__ */ jsxs11("p", { className: "text-wn-text-2 text-[15px] sm:text-base mt-2 flex items-center gap-2", children: [
        flagForCountry(display.country) && /* @__PURE__ */ jsx16("span", { "aria-hidden": "true", children: flagForCountry(display.country) }),
        display.country,
        " \xB7 ",
        display.region
      ] })
    ] }) }) })
  ] });
}
function JumpNav({ items, activeId, onSelect, ariaLabel, level = "section" }) {
  const isDay = level === "day";
  const containerRef = useRef3(null);
  useEffect7(() => {
    if (!containerRef.current) return;
    const active = containerRef.current.querySelector('[aria-selected="true"]');
    if (active) active.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeId]);
  if (!items.length) return null;
  return /* @__PURE__ */ jsx16(
    "div",
    {
      role: "tablist",
      "aria-label": ariaLabel,
      ref: containerRef,
      className: "w-full overflow-x-auto no-scrollbar pt-2 px-3",
      style: { scrollPaddingInline: "12px" },
      children: /* @__PURE__ */ jsx16("div", { className: "flex gap-2 pb-0.5 w-max mx-auto", children: items.map((item) => {
        const active = activeId === item.id;
        return /* @__PURE__ */ jsxs11(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": active,
            onClick: () => onSelect(item.id),
            className: cn(
              "flex items-center gap-1.5 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan focus-visible:ring-offset-2",
              isDay ? cn(
                "h-7 px-3 rounded-[7px] text-[12.5px] border",
                active ? "border-wn-cyan bg-[#E9FAFC] text-wn-cyan font-bold shadow-[0_0_0_3px_rgba(22,196,216,.16)]" : "border-wn-line-2-l bg-wn-surface-l text-wn-text-2-l font-medium hover:bg-wn-surface-2-l"
              ) : cn(
                "h-8 px-3.5 rounded-lg text-[13px] border font-medium",
                active ? "border-wn-text-l bg-wn-text-l text-white" : "border-wn-line-l bg-transparent text-wn-text-2-l hover:bg-wn-surface-2-l"
              )
            ),
            children: [
              item.label,
              item.filled && /* @__PURE__ */ jsx16(
                "span",
                {
                  "aria-hidden": "true",
                  className: cn("w-1.5 h-1.5 rounded-full flex-shrink-0", active ? "bg-white" : "bg-wn-cyan")
                }
              )
            ]
          },
          item.id
        );
      }) })
    }
  );
}
function destinationDayCount(itinerary) {
  if (!Array.isArray(itinerary) || itinerary.length === 0) return null;
  if (itinerary.some((d) => !d || typeof d.isTravel !== "boolean")) return null;
  const days = itinerary.filter((d) => d.isTravel === false && d.isTransitBoundary !== true).length;
  return days > 0 ? days : null;
}
function TimeAtDestination({ days }) {
  return /* @__PURE__ */ jsxs11("section", { "aria-label": "Time at destination", className: "rounded-2xl bg-wn-surface-l p-4 mb-5", children: [
    /* @__PURE__ */ jsx16("h3", { className: "font-display text-sm font-bold text-wn-text-l", children: "Time at destination" }),
    /* @__PURE__ */ jsxs11("p", { className: "text-[15px] font-medium text-wn-text-l mt-2", children: [
      "About ",
      days,
      " day",
      days === 1 ? "" : "s"
    ] }),
    /* @__PURE__ */ jsx16("p", { className: "text-xs text-wn-text-2-l mt-1 leading-snug", children: "Counts days with time at a destination. Travel-only days are excluded." })
  ] });
}
function TripView({
  display,
  itinerary,
  packingGroups,
  packingState,
  packingHandlers,
  travelFit,
  legs
}) {
  const [activeTab, setActiveTab] = useState9("itinerary");
  const [openDay, setOpenDay] = useState9(1);
  const isMobile = useIsMobile();
  const [stickyRef, stickyHeight] = useMeasuredHeight();
  const scrollOffset = TAB_BAR_STICKY_TOP + stickyHeight;
  const overviewFlags = overviewSectionFlags(display);
  const overviewItems = [
    overviewFlags.summary && { id: "ov-summary", label: "Summary" },
    overviewFlags.budget && { id: "ov-budget", label: "Budget" },
    overviewFlags.practical && { id: "ov-practical", label: "Travel essentials" },
    overviewFlags.visa && { id: "ov-visa", label: "Visa & entry" }
  ].filter(Boolean);
  const itineraryItems = (itinerary || []).map((d) => ({ id: `day-${d.day}`, label: `Day ${d.day}` }));
  const packingSummaries = packingCategorySummaries(packingGroups, packingState);
  const packingItems = packingSummaries.map((g) => ({ id: g.id, label: g.category, filled: g.allPacked }));
  const destinationDays = travelFit ? null : destinationDayCount(itinerary);
  const programmaticScrollRef = useRef3(false);
  const programmaticScrollTimer = useRef3(null);
  const [overviewActiveId, setOverviewActiveId] = useScrollSpy(
    overviewItems.map((i) => i.id),
    { active: activeTab === "overview", offsetPx: scrollOffset + 12, pauseRef: programmaticScrollRef }
  );
  const [itineraryActiveId, setItineraryActiveId] = useScrollSpy(
    itineraryItems.map((i) => i.id),
    { active: activeTab === "itinerary", offsetPx: scrollOffset + 12, pauseRef: programmaticScrollRef }
  );
  const [packingActiveId, setPackingActiveId] = useScrollSpy(
    packingItems.map((i) => i.id),
    { active: activeTab === "packing", offsetPx: scrollOffset + 12, pauseRef: programmaticScrollRef }
  );
  const jumpTo = (id, setter) => {
    setter(id);
    if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current);
    programmaticScrollRef.current = true;
    const correct = () => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const expected = scrollOffset + 12;
      if (Math.abs(top - expected) > 8) {
        window.scrollBy({ top: top - expected, behavior: "instant" });
      }
    };
    const clear = () => {
      programmaticScrollRef.current = false;
      if (programmaticScrollTimer.current) {
        clearTimeout(programmaticScrollTimer.current);
        programmaticScrollTimer.current = null;
      }
    };
    const onScrollEnd = () => {
      window.removeEventListener("scrollend", onScrollEnd);
      correct();
      clear();
    };
    window.addEventListener("scrollend", onScrollEnd, { once: true });
    programmaticScrollTimer.current = setTimeout(() => {
      window.removeEventListener("scrollend", onScrollEnd);
      correct();
      clear();
    }, 700);
    requestAnimationFrame(() => scrollToId(id));
  };
  const handleTabChange = (newTab) => {
    const firstOverviewId = overviewItems[0]?.id ?? null;
    const firstItineraryId = itineraryItems[0]?.id ?? null;
    const firstPackingId = packingItems[0]?.id ?? null;
    if (newTab === "overview") setOverviewActiveId(firstOverviewId);
    else if (newTab === "itinerary") {
      setItineraryActiveId(firstItineraryId);
      setOpenDay(1);
    } else if (newTab === "packing") setPackingActiveId(firstPackingId);
    if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current);
    programmaticScrollRef.current = true;
    setActiveTab(newTab);
    const sentinelId = `tab-top-${newTab}`;
    requestAnimationFrame(() => {
      const el = document.getElementById(sentinelId);
      if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
      programmaticScrollRef.current = false;
      programmaticScrollTimer.current = null;
    });
  };
  const showPackingPillRow = isMobile;
  let currentJumpNav = null;
  if (activeTab === "overview") {
    currentJumpNav = /* @__PURE__ */ jsx16(
      JumpNav,
      {
        items: overviewItems,
        activeId: overviewActiveId,
        onSelect: (id) => jumpTo(id, setOverviewActiveId),
        ariaLabel: "Jump to Overview section"
      }
    );
  } else if (activeTab === "itinerary") {
    currentJumpNav = /* @__PURE__ */ jsx16(
      JumpNav,
      {
        items: itineraryItems,
        activeId: itineraryActiveId,
        onSelect: (id) => {
          const day = Number(id.replace("day-", ""));
          if (!Number.isNaN(day)) setOpenDay(day);
          jumpTo(id, setItineraryActiveId);
        },
        ariaLabel: "Jump to day",
        level: "day"
      }
    );
  } else if (activeTab === "packing" && showPackingPillRow) {
    currentJumpNav = /* @__PURE__ */ jsx16(
      JumpNav,
      {
        items: packingItems,
        activeId: packingActiveId,
        onSelect: (id) => jumpTo(id, setPackingActiveId),
        ariaLabel: "Jump to packing category"
      }
    );
  }
  return /* @__PURE__ */ jsxs11(Tabs, { value: activeTab, onValueChange: handleTabChange, className: "w-full", children: [
    travelFit ? /* @__PURE__ */ jsx16("div", { className: "mb-6", children: /* @__PURE__ */ jsx16(
      TravelFit,
      {
        prac: travelFit,
        notes: {
          airportTransferNote: display.airportTransferNote,
          localTransportNote: display.localTransportNote,
          intercityNote: display.intercityNote
        }
      }
    ) }) : destinationDays !== null && /* @__PURE__ */ jsx16("div", { className: "mb-6", children: /* @__PURE__ */ jsx16(TimeAtDestination, { days: destinationDays }) }),
    /* @__PURE__ */ jsxs11("div", { ref: stickyRef, className: "sticky top-16 z-20 py-2 bg-wn-page-l border-b border-wn-line-l", children: [
      /* @__PURE__ */ jsxs11(
        TabsList,
        {
          className: "grid grid-cols-3 w-full h-11 p-1 rounded-xl bg-wn-surface-2-l",
          children: [
            /* @__PURE__ */ jsx16(
              TabsTrigger,
              {
                value: "itinerary",
                className: "h-full rounded-[9px] text-[14px] font-medium text-wn-text-2-l data-[state=active]:bg-white data-[state=active]:text-wn-text-l data-[state=active]:font-semibold data-[state=active]:shadow-[0_1px_3px_rgba(15,27,45,.13)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan focus-visible:ring-offset-2",
                children: "Itinerary"
              }
            ),
            /* @__PURE__ */ jsx16(
              TabsTrigger,
              {
                value: "packing",
                className: "h-full rounded-[9px] text-[14px] font-medium text-wn-text-2-l data-[state=active]:bg-white data-[state=active]:text-wn-text-l data-[state=active]:font-semibold data-[state=active]:shadow-[0_1px_3px_rgba(15,27,45,.13)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan focus-visible:ring-offset-2",
                children: "Packing"
              }
            ),
            /* @__PURE__ */ jsx16(
              TabsTrigger,
              {
                value: "overview",
                className: "h-full rounded-[9px] text-[14px] font-medium text-wn-text-2-l data-[state=active]:bg-white data-[state=active]:text-wn-text-l data-[state=active]:font-semibold data-[state=active]:shadow-[0_1px_3px_rgba(15,27,45,.13)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan focus-visible:ring-offset-2",
                children: "Overview"
              }
            )
          ]
        }
      ),
      currentJumpNav
    ] }),
    /* @__PURE__ */ jsxs11(TabsContent, { value: "itinerary", className: "mt-6", children: [
      /* @__PURE__ */ jsx16("div", { id: "tab-top-itinerary", style: { scrollMarginTop: scrollOffset + 12, height: 0 } }),
      /* @__PURE__ */ jsx16(
        ItineraryView,
        {
          itinerary,
          openDay,
          setOpenDay,
          scrollOffset,
          legs
        }
      )
    ] }),
    /* @__PURE__ */ jsxs11(TabsContent, { value: "packing", className: "mt-6", children: [
      /* @__PURE__ */ jsx16("div", { id: "tab-top-packing", style: { scrollMarginTop: scrollOffset + 12, height: 0 } }),
      /* @__PURE__ */ jsx16(
        PackingView,
        {
          groups: packingGroups,
          state: packingState,
          handlers: packingHandlers,
          scrollOffset,
          nav: { items: packingItems, activeId: packingActiveId, onSelect: (id) => jumpTo(id, setPackingActiveId) }
        }
      )
    ] }),
    /* @__PURE__ */ jsxs11(TabsContent, { value: "overview", className: "mt-6", children: [
      /* @__PURE__ */ jsx16("div", { id: "tab-top-overview", style: { scrollMarginTop: scrollOffset + 12, height: 0 } }),
      /* @__PURE__ */ jsx16(OverviewView, { display, scrollOffset, flags: overviewFlags, travelFit })
    ] })
  ] });
}
function buildLegNameMap(legs) {
  if (!Array.isArray(legs)) return {};
  const map = {};
  for (const l of legs) {
    if (l.destinationId) map[l.destinationId] = l.name;
  }
  return map;
}
function ItineraryView({ itinerary, openDay, setOpenDay, scrollOffset, legs }) {
  const isMultiStop = Array.isArray(legs) && legs.length >= 2;
  const legNameMap = isMultiStop ? buildLegNameMap(legs) : {};
  const [collapsedLegIds, setCollapsedLegIds] = useState9(
    () => new Set(isMultiStop ? legs.slice(1).map((l) => l.destinationId) : [])
  );
  if (!itinerary || !itinerary.length) {
    return /* @__PURE__ */ jsx16("p", { className: "text-wn-text-2-l", children: "No itinerary available for this combination." });
  }
  const toggleLeg = (destId) => {
    setCollapsedLegIds((prev) => {
      const next = new Set(prev);
      if (next.has(destId)) next.delete(destId);
      else next.add(destId);
      return next;
    });
  };
  return /* @__PURE__ */ jsxs11("div", { children: [
    /* @__PURE__ */ jsxs11("p", { className: "text-[15px] text-wn-text-2-l mb-5", children: [
      "A suggested ",
      itinerary.length,
      "-day plan including outbound and return travel. Indicative only \u2014 verify opening hours and tickets before you go."
    ] }),
    /* @__PURE__ */ jsxs11("div", { className: "relative", children: [
      /* @__PURE__ */ jsx16("span", { className: "absolute left-4 top-4 bottom-4 w-px bg-wn-line-l", "aria-hidden": "true" }),
      /* @__PURE__ */ jsx16("div", { className: "space-y-5", children: itinerary.map((d, idx) => {
        const prevDay = idx > 0 ? itinerary[idx - 1] : null;
        const showLegLabel = isMultiStop && d.legDestinationId && !d.isTransitBoundary && (idx === 0 || !prevDay || prevDay.isTransitBoundary || prevDay.legDestinationId !== d.legDestinationId);
        const legName = showLegLabel ? legNameMap[d.legDestinationId] || null : null;
        const isHidden = isMultiStop && d.legDestinationId && collapsedLegIds.has(d.legDestinationId) && !d.isTransitBoundary;
        return /* @__PURE__ */ jsxs11("div", { children: [
          legName && /* @__PURE__ */ jsxs11(
            "button",
            {
              type: "button",
              onClick: () => toggleLeg(d.legDestinationId),
              "aria-expanded": !collapsedLegIds.has(d.legDestinationId),
              "aria-label": `${legName} leg`,
              className: "flex items-center gap-2 mb-3 px-1 w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan rounded",
              children: [
                /* @__PURE__ */ jsx16("span", { className: "h-px flex-1 bg-wn-line-l", "aria-hidden": "true" }),
                /* @__PURE__ */ jsxs11("span", { className: "text-[11px] font-bold uppercase tracking-[0.14em] text-wn-cyan px-2 inline-flex items-center gap-1", children: [
                  legName,
                  collapsedLegIds.has(d.legDestinationId) ? /* @__PURE__ */ jsx16(ChevronRight, { className: "w-3 h-3", "aria-hidden": "true" }) : /* @__PURE__ */ jsx16(ChevronDown4, { className: "w-3 h-3", "aria-hidden": "true" })
                ] }),
                /* @__PURE__ */ jsx16("span", { className: "h-px flex-1 bg-wn-line-l", "aria-hidden": "true" })
              ]
            }
          ),
          !isHidden && /* @__PURE__ */ jsxs11(
            "div",
            {
              id: `day-${d.day}`,
              style: { scrollMarginTop: scrollOffset + 12 },
              className: "relative flex gap-4",
              children: [
                /* @__PURE__ */ jsx16(
                  "span",
                  {
                    className: "relative z-10 flex-shrink-0 w-8 h-8 rounded-full bg-wn-surface-l ring-1 ring-wn-line-l flex items-center justify-center font-display text-xs font-bold text-wn-text-l",
                    "aria-hidden": "true",
                    children: d.isTravel ? d.isTransitBoundary ? /* @__PURE__ */ jsx16(ArrowRightLeft, { className: "w-4 h-4" }) : /* @__PURE__ */ jsx16(PlaneTakeoff2, { className: "w-4 h-4" }) : d.flexible ? /* @__PURE__ */ jsx16(Footprints2, { className: "w-4 h-4" }) : d.day
                  }
                ),
                /* @__PURE__ */ jsx16("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsx16(
                  DayCard,
                  {
                    day: d,
                    isOpen: openDay === d.day,
                    badge: INTENSITY_COLOR[d.intensity] || "",
                    onToggle: () => setOpenDay((cur) => cur === d.day ? null : d.day)
                  }
                ) })
              ]
            }
          )
        ] }, d.day);
      }) })
    ] })
  ] });
}
function OverviewCard({ id, title, scrollOffset, children }) {
  return /* @__PURE__ */ jsxs11(
    "section",
    {
      id,
      style: { scrollMarginTop: scrollOffset + 12 },
      className: "bg-wn-surface-l border border-wn-line-l rounded-xl p-4 sm:p-[18px]",
      children: [
        /* @__PURE__ */ jsx16("h3", { style: { fontSize: "15.5px" }, className: "font-display font-bold text-wn-text-l leading-snug mb-4", children: title }),
        children
      ]
    }
  );
}
function TripBudgetContent({ display, travelFit }) {
  const { dailyCostLow, dailyCostMid, dailyCostHigh } = display;
  const days = travelFit && typeof travelFit.usableDestinationDays === "number" ? travelFit.usableDestinationDays : null;
  const tiers = [
    { label: "Budget", daily: dailyCostLow },
    { label: "Mid-range", daily: dailyCostMid },
    { label: "Comfort", daily: dailyCostHigh }
  ];
  return /* @__PURE__ */ jsxs11("div", { children: [
    /* @__PURE__ */ jsx16("dl", { className: "grid grid-cols-3 gap-2 sm:gap-4", children: tiers.map((t) => /* @__PURE__ */ jsxs11("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx16("dt", { className: "text-[11px] uppercase tracking-wide text-wn-text-2-l truncate", children: t.label }),
      /* @__PURE__ */ jsxs11("dd", { className: "text-[15px] font-semibold text-wn-text-l mt-1 tabular-nums", children: [
        "$",
        t.daily,
        /* @__PURE__ */ jsx16("span", { className: "text-wn-text-2-l font-normal", children: "/day" })
      ] }),
      days != null && /* @__PURE__ */ jsxs11("dd", { className: "text-xs text-wn-text-2-l mt-0.5 tabular-nums", children: [
        "~$",
        Math.round(t.daily * days),
        " total"
      ] })
    ] }, t.label)) }),
    /* @__PURE__ */ jsxs11("p", { className: "text-xs text-wn-text-2-l mt-3 pt-3 border-t border-wn-line-l", children: [
      "Per-person daily estimate in USD",
      days != null ? ` for ${days} day${days === 1 ? "" : "s"} at the destination` : "",
      " \u2014 accommodation, food, local transport and activities. ",
      /* @__PURE__ */ jsx16("span", { className: "font-semibold text-wn-text-l", children: "Flights are not included." })
    ] })
  ] });
}
function OverviewView({ display, scrollOffset, flags, travelFit }) {
  return /* @__PURE__ */ jsxs11("div", { className: "space-y-3", children: [
    flags.summary && /* @__PURE__ */ jsx16(OverviewCard, { id: "ov-summary", title: "Summary", scrollOffset, children: /* @__PURE__ */ jsxs11("div", { className: "space-y-5", children: [
      /* @__PURE__ */ jsx16("p", { className: "text-wn-text-l/80 leading-relaxed", children: display.intro }),
      /* @__PURE__ */ jsxs11("div", { children: [
        /* @__PURE__ */ jsx16("h4", { className: "font-display font-bold text-wn-text-l mb-3", children: "Top experiences" }),
        /* @__PURE__ */ jsx16("ul", { className: "space-y-2 text-sm text-wn-text-l/80", children: (display.topExperiences || []).map((e, i) => /* @__PURE__ */ jsxs11("li", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsx16("span", { className: "text-wn-text-l/40", children: "\u2022" }),
          e
        ] }, i)) })
      ] }),
      /* @__PURE__ */ jsxs11("div", { children: [
        /* @__PURE__ */ jsx16("h4", { className: "font-display font-bold text-wn-text-l mb-3", children: "Good to know" }),
        /* @__PURE__ */ jsxs11("dl", { className: "space-y-2 text-sm", children: [
          /* @__PURE__ */ jsxs11("div", { className: "flex justify-between gap-4 py-2 border-b border-wn-line-l", children: [
            /* @__PURE__ */ jsx16("dt", { className: "text-wn-text-2-l", children: "Best for" }),
            /* @__PURE__ */ jsx16("dd", { className: "text-wn-text-l text-right", children: display.bestForSummary })
          ] }),
          /* @__PURE__ */ jsxs11("div", { className: "flex justify-between gap-4 py-2 border-b border-wn-line-l", children: [
            /* @__PURE__ */ jsx16("dt", { className: "text-wn-text-2-l", children: "Suggested length" }),
            /* @__PURE__ */ jsxs11("dd", { className: "text-wn-text-l", children: [
              display.minDays,
              "\u2013",
              display.maxDays,
              " days"
            ] })
          ] }),
          /* @__PURE__ */ jsxs11("div", { className: "flex justify-between gap-4 py-2 border-b border-wn-line-l", children: [
            /* @__PURE__ */ jsx16("dt", { className: "text-wn-text-2-l", children: "Budget" }),
            /* @__PURE__ */ jsx16("dd", { className: "text-wn-text-l text-right", children: orderedBudgetLabel(display.budgetCategories) })
          ] }),
          flags.climate && /* @__PURE__ */ jsxs11("div", { className: "flex justify-between gap-4 py-2 border-b border-wn-line-l", children: [
            /* @__PURE__ */ jsx16("dt", { className: "text-wn-text-2-l", children: "Climate" }),
            /* @__PURE__ */ jsx16("dd", { className: "text-wn-text-l text-right", children: (display.climateTags || []).join(", ") })
          ] }),
          /* @__PURE__ */ jsxs11("div", { className: "flex justify-between gap-4 py-2 border-b border-wn-line-l", children: [
            /* @__PURE__ */ jsx16("dt", { className: "text-wn-text-2-l", children: "Suited to" }),
            /* @__PURE__ */ jsx16("dd", { className: "text-wn-text-l text-right", children: (display.travellerTypes || []).join(", ") })
          ] }),
          /* @__PURE__ */ jsxs11("div", { className: "flex justify-between gap-4 py-2", children: [
            /* @__PURE__ */ jsx16("dt", { className: "text-wn-text-2-l", children: "Dietary notes" }),
            /* @__PURE__ */ jsx16("dd", { className: "text-wn-text-l text-right", children: display.dietaryNotes })
          ] })
        ] })
      ] })
    ] }) }),
    flags.budget && /* @__PURE__ */ jsx16(OverviewCard, { id: "ov-budget", title: "Budget", scrollOffset, children: /* @__PURE__ */ jsx16(TripBudgetContent, { display, travelFit }) }),
    flags.practical && /* @__PURE__ */ jsx16(OverviewCard, { id: "ov-practical", title: "Travel essentials", scrollOffset, children: /* @__PURE__ */ jsx16(TravelEssentialsContent, { display }) }),
    flags.visa && /* @__PURE__ */ jsx16(OverviewCard, { id: "ov-visa", title: "Visa & entry", scrollOffset, children: /* @__PURE__ */ jsx16(EntryRequirementsContent, { display }) })
  ] });
}
function TravelEssentialsContent({ display }) {
  const {
    currencyCode,
    currencyName,
    languages,
    plugTypes,
    voltage,
    emergencyNumbers,
    connectivityNote,
    etiquetteNotes,
    tippingNorm,
    paymentNorm
  } = display;
  const currency = [currencyCode, currencyName].filter(Boolean).join(" \u2013 ");
  const languageLine = (languages || []).join(", ");
  const power = [
    (plugTypes || []).length ? `Type ${plugTypes.join("/")}` : "",
    voltage || ""
  ].filter(Boolean).join(" \xB7 ");
  const emergencyLine = formatEmergencyNumbers(emergencyNumbers);
  const glanceRows = [
    currency && ["Currency", currency],
    languageLine && ["Languages", languageLine],
    power && ["Power", power]
  ].filter(Boolean);
  const proseRows = [
    connectivityNote && ["Connectivity", connectivityNote],
    paymentNorm && ["Payment", paymentNorm],
    tippingNorm && ["Tipping", tippingNorm]
  ].filter(Boolean);
  const hasEtiquette = Array.isArray(etiquetteNotes) && etiquetteNotes.length > 0;
  return /* @__PURE__ */ jsxs11("div", { children: [
    glanceRows.length > 0 && /* @__PURE__ */ jsx16("dl", { className: "space-y-2 text-sm", children: glanceRows.map(([label, value]) => /* @__PURE__ */ jsxs11("div", { className: "flex justify-between gap-4 py-2 border-b border-wn-line-l", children: [
      /* @__PURE__ */ jsx16("dt", { className: "text-wn-text-2-l", children: label }),
      /* @__PURE__ */ jsx16("dd", { className: "text-wn-text-l text-right", children: value })
    ] }, label)) }),
    emergencyLine && /* @__PURE__ */ jsxs11("div", { className: "flex items-center justify-between gap-4 rounded-xl bg-wn-surface-2-l ring-1 ring-wn-line-l px-4 py-3 mt-3", children: [
      /* @__PURE__ */ jsx16("span", { className: "text-sm text-wn-text-2-l", children: "Emergency" }),
      /* @__PURE__ */ jsx16("span", { className: "text-sm font-semibold text-wn-text-l text-right", children: emergencyLine })
    ] }),
    (proseRows.length > 0 || hasEtiquette) && /* @__PURE__ */ jsxs11("div", { className: `space-y-2.5 text-sm ${glanceRows.length || emergencyLine ? "mt-4" : ""}`, children: [
      proseRows.map(([label, text]) => /* @__PURE__ */ jsxs11("p", { className: "text-wn-text-l/80 leading-relaxed", children: [
        /* @__PURE__ */ jsxs11("span", { className: "font-medium text-wn-text-l", children: [
          label,
          ": "
        ] }),
        text
      ] }, label)),
      hasEtiquette && /* @__PURE__ */ jsx16("ul", { className: "space-y-1.5 pt-1", children: etiquetteNotes.map((note, i) => /* @__PURE__ */ jsxs11("li", { className: "flex gap-2 text-wn-text-l/80", children: [
        /* @__PURE__ */ jsx16("span", { className: "text-wn-text-l/40", children: "\u2022" }),
        note
      ] }, i)) })
    ] })
  ] });
}
function EntryRequirementsContent({ display }) {
  const {
    entryOverview,
    passportValidity,
    typicalTouristStay,
    entryRequirementsNotes,
    officialSourceName,
    officialSourceUrl,
    entryLastReviewed
  } = display;
  const factRows = [
    passportValidity && ["Passport validity", passportValidity],
    typicalTouristStay && ["Typical stay", typicalTouristStay]
  ].filter(Boolean);
  const hasNotes = Array.isArray(entryRequirementsNotes) && entryRequirementsNotes.length > 0;
  const reviewedLabel = formatReviewedDate(entryLastReviewed);
  return /* @__PURE__ */ jsxs11("div", { children: [
    entryOverview && /* @__PURE__ */ jsx16("p", { className: "text-sm text-wn-text-l/80 leading-relaxed mb-4", children: entryOverview }),
    reviewedLabel && /* @__PURE__ */ jsx16("div", { className: "rounded-xl bg-wn-surface-2-l ring-1 ring-wn-line-l p-4 mb-4", children: /* @__PURE__ */ jsxs11("div", { className: "flex items-start gap-3", children: [
      /* @__PURE__ */ jsx16(ShieldCheck, { className: "w-5 h-5 text-wn-text-l flex-shrink-0 mt-0.5", "aria-hidden": "true" }),
      /* @__PURE__ */ jsxs11("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx16("p", { className: "text-sm font-semibold text-wn-text-l", children: "Confirm entry requirements with an official source before you travel" }),
        /* @__PURE__ */ jsx16("p", { className: "text-xs text-wn-text-2-l mt-1", children: reviewedLabel }),
        officialSourceUrl && /* @__PURE__ */ jsxs11(
          "a",
          {
            href: officialSourceUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "inline-flex items-center gap-1.5 -ml-1 mt-2 px-1 py-2 min-h-11 text-sm font-semibold text-wn-text-l underline decoration-wn-line-2-l underline-offset-2 hover:decoration-wn-text-l focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan rounded",
            children: [
              officialSourceName || "Official source",
              /* @__PURE__ */ jsx16(ExternalLink, { className: "w-3.5 h-3.5 flex-shrink-0", "aria-hidden": "true" })
            ]
          }
        )
      ] })
    ] }) }),
    factRows.length > 0 && /* @__PURE__ */ jsx16("div", { className: "space-y-2.5 text-sm", children: factRows.map(([label, text]) => /* @__PURE__ */ jsxs11("p", { className: "text-wn-text-l/80 leading-relaxed", children: [
      /* @__PURE__ */ jsxs11("span", { className: "font-medium text-wn-text-l", children: [
        label,
        ": "
      ] }),
      text
    ] }, label)) }),
    hasNotes && /* @__PURE__ */ jsx16("ul", { className: `space-y-1.5 text-sm ${factRows.length ? "mt-4" : ""}`, children: entryRequirementsNotes.map((note, i) => /* @__PURE__ */ jsxs11("li", { className: "flex gap-2 text-wn-text-l/80", children: [
      /* @__PURE__ */ jsx16("span", { className: "text-wn-text-l/40", children: "\u2022" }),
      note
    ] }, i)) })
  ] });
}

// src/pages/TripDetail.jsx
import { AlertCircle, Bookmark, BookmarkCheck } from "lucide-react";

// src/lib/AuthContext.jsx
import React13, { createContext, useState as useState10, useContext, useEffect as useEffect8 } from "react";

// src/lib/app-params.js
var isNode = typeof window === "undefined";
var windowObj = isNode ? { localStorage: /* @__PURE__ */ new Map() } : window;
var storage = windowObj.localStorage;
var toSnakeCase = (str) => {
  return str.replace(/([A-Z])/g, "_$1").toLowerCase();
};
var getAppParamValue = (paramName, { defaultValue = void 0, removeFromUrl = false } = {}) => {
  if (isNode) {
    return defaultValue;
  }
  const storageKey = `base44_${toSnakeCase(paramName)}`;
  const urlParams = new URLSearchParams(window.location.search);
  const searchParam = urlParams.get(paramName);
  if (removeFromUrl) {
    urlParams.delete(paramName);
    const newUrl = `${window.location.pathname}${urlParams.toString() ? `?${urlParams.toString()}` : ""}${window.location.hash}`;
    window.history.replaceState({}, document.title, newUrl);
  }
  if (searchParam) {
    storage.setItem(storageKey, searchParam);
    return searchParam;
  }
  if (defaultValue) {
    storage.setItem(storageKey, defaultValue);
    return defaultValue;
  }
  const storedValue = storage.getItem(storageKey);
  if (storedValue) {
    return storedValue;
  }
  return null;
};
var getAppParams = () => {
  if (getAppParamValue("clear_access_token") === "true") {
    storage.removeItem("base44_access_token");
    storage.removeItem("token");
  }
  return {
    appId: getAppParamValue("app_id", { defaultValue: define_import_meta_env_default.VITE_BASE44_APP_ID }),
    token: getAppParamValue("access_token", { removeFromUrl: true }),
    fromUrl: getAppParamValue("from_url", { defaultValue: window.location.href }),
    functionsVersion: getAppParamValue("functions_version", { defaultValue: define_import_meta_env_default.VITE_BASE44_FUNCTIONS_VERSION }),
    appBaseUrl: getAppParamValue("app_base_url", { defaultValue: define_import_meta_env_default.VITE_BASE44_APP_BASE_URL })
  };
};
var appParams = {
  ...getAppParams()
};

// classic-stub:classic-axios-client
var createAxiosClient = () => ({
  get: async () => globalThis.__classicHarness.publicSettings(),
  post: async () => ({}),
  put: async () => ({}),
  delete: async () => ({})
});

// src/lib/AuthContext.jsx
import { jsx as jsx17 } from "react/jsx-runtime";
var AuthContext = createContext();
var AuthProvider = ({ children }) => {
  const [user, setUser] = useState10(null);
  const [isAuthenticated, setIsAuthenticated] = useState10(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState10(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState10(true);
  const [authError, setAuthError] = useState10(null);
  const [authChecked, setAuthChecked] = useState10(false);
  const [appPublicSettings, setAppPublicSettings] = useState10(null);
  useEffect8(() => {
    checkAppState();
  }, []);
  const checkAppState = async () => {
    try {
      setIsLoadingPublicSettings(true);
      setAuthError(null);
      const appClient = createAxiosClient({
        baseURL: `/api/apps/public`,
        headers: {
          "X-App-Id": appParams.appId
        },
        token: appParams.token,
        // Include token if available
        interceptResponses: true
      });
      try {
        const publicSettings = await appClient.get(`/prod/public-settings/by-id/${appParams.appId}`);
        setAppPublicSettings(publicSettings);
        if (appParams.token) {
          await checkUserAuth();
        } else {
          setIsLoadingAuth(false);
          setIsAuthenticated(false);
          setAuthChecked(true);
        }
        setIsLoadingPublicSettings(false);
      } catch (appError) {
        console.error("App state check failed:", appError);
        if (appError.status === 403 && appError.data?.extra_data?.reason) {
          const reason = appError.data.extra_data.reason;
          if (reason === "auth_required") {
            setAuthError({
              type: "auth_required",
              message: "Authentication required"
            });
          } else if (reason === "user_not_registered") {
            setAuthError({
              type: "user_not_registered",
              message: "User not registered for this app"
            });
          } else {
            setAuthError({
              type: reason,
              message: appError.message
            });
          }
        } else {
          setAuthError({
            type: "unknown",
            message: appError.message || "Failed to load app"
          });
        }
        setIsLoadingPublicSettings(false);
        setIsLoadingAuth(false);
      }
    } catch (error) {
      console.error("Unexpected error:", error);
      setAuthError({
        type: "unknown",
        message: error.message || "An unexpected error occurred"
      });
      setIsLoadingPublicSettings(false);
      setIsLoadingAuth(false);
    }
  };
  const checkUserAuth = async () => {
    try {
      setIsLoadingAuth(true);
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      setIsAuthenticated(true);
      setIsLoadingAuth(false);
      setAuthChecked(true);
    } catch (error) {
      console.error("User auth check failed:", error);
      setIsLoadingAuth(false);
      setIsAuthenticated(false);
      setAuthChecked(true);
      if (error.status === 401 || error.status === 403) {
        setAuthError({
          type: "auth_required",
          message: "Authentication required"
        });
      }
    }
  };
  const logout = (redirectTo) => {
    setUser(null);
    setIsAuthenticated(false);
    base44.auth.logout(redirectTo);
  };
  const navigateToLogin = () => {
    base44.auth.redirectToLogin(window.location.href);
  };
  return /* @__PURE__ */ jsx17(AuthContext.Provider, { value: {
    user,
    isAuthenticated,
    isLoadingAuth,
    isLoadingPublicSettings,
    authError,
    appPublicSettings,
    authChecked,
    logout,
    navigateToLogin,
    checkUserAuth,
    checkAppState
  }, children });
};
var useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// src/lib/auth.js
function useAccountIdentity() {
  const { isAuthenticated, user } = useAuth();
  const signedIn = !!isAuthenticated && !!user;
  return {
    isSignedIn: signedIn,
    email: signedIn ? user.email || null : null,
    stableId: signedIn ? user.id || user.email || null : null
  };
}
function beginGoogleSignUp() {
  base44.auth.loginWithProvider("google", window.location.pathname);
}
function currentPathWithSearch() {
  return window.location.pathname + window.location.search;
}
function beginEmailSignUp() {
  window.location.href = "/register?returnTo=" + encodeURIComponent(currentPathWithSearch());
}
async function saveTripToAccount(identity, tripSnapshot) {
  if (!identity || !identity.isSignedIn) {
    return { ok: false, reason: "not_signed_in" };
  }
  try {
    await base44.entities.SavedTrip.create({
      client_id: tripSnapshot.id,
      fingerprint: tripSnapshot.fingerprint,
      snapshot: tripSnapshot,
      saved_at: tripSnapshot.savedAt,
      updated_at: tripSnapshot.updatedAt
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: "write_failed" };
  }
}
async function getAccountSavedTrips(identity) {
  if (!identity || !identity.isSignedIn) {
    return { ok: false, reason: "not_signed_in", trips: [] };
  }
  try {
    const records = await base44.entities.SavedTrip.filter(
      { created_by: identity.email },
      "-updated_at",
      5e3
    );
    const trips = records.filter((r) => r && r.snapshot && typeof r.snapshot === "object").map((r) => ({ ...r.snapshot, accountRecordId: r.id }));
    return { ok: true, trips };
  } catch (e) {
    return { ok: false, reason: "fetch_failed", trips: [] };
  }
}
async function updateTripSnapshotInAccount(accountRecordId, tripSnapshot) {
  try {
    await base44.entities.SavedTrip.update(accountRecordId, {
      snapshot: tripSnapshot,
      updated_at: tripSnapshot.updatedAt
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: "write_failed" };
  }
}

// src/components/guest/GuestUpgradeModal.jsx
import { Laptop2, ShieldCheck as ShieldCheck2, FolderHeart } from "lucide-react";
import { jsx as jsx18, jsxs as jsxs12 } from "react/jsx-runtime";
var BENEFITS = [
  { icon: FolderHeart, text: "Save more than one trip" },
  { icon: Laptop2, text: "Access your trips from any device" },
  { icon: ShieldCheck2, text: "Permanent backup, protected from local storage clearing" }
];
function GuestUpgradeModal({ open, onOpenChange }) {
  return /* @__PURE__ */ jsx18(AlertDialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs12(AlertDialogContent, { className: "max-h-[90dvh] overflow-y-auto", children: [
    /* @__PURE__ */ jsxs12(AlertDialogHeader, { children: [
      /* @__PURE__ */ jsx18(AlertDialogTitle, { children: "Create a free account to save more trips" }),
      /* @__PURE__ */ jsx18(AlertDialogDescription, { children: "You've already saved one trip on this device. A free account is needed to save additional trips." })
    ] }),
    /* @__PURE__ */ jsx18("ul", { className: "flex flex-col gap-2.5 py-1", children: BENEFITS.map(({ icon: Icon2, text }) => /* @__PURE__ */ jsxs12("li", { className: "flex items-center gap-3 text-sm text-foreground", children: [
      /* @__PURE__ */ jsx18(Icon2, { className: "w-4 h-4 text-muted-foreground flex-shrink-0", "aria-hidden": "true" }),
      text
    ] }, text)) }),
    /* @__PURE__ */ jsx18("p", { className: "text-xs text-muted-foreground", children: "Don't worry \u2014 the trip you just tried to save isn't lost. It'll save automatically the moment you finish creating your account." }),
    /* @__PURE__ */ jsxs12(AlertDialogFooter, { className: "flex-col sm:flex-col items-stretch space-x-0 sm:space-x-0 gap-2", children: [
      /* @__PURE__ */ jsx18(Button, { onClick: beginGoogleSignUp, className: "wn-cta-coral min-h-11 w-full", children: "Continue with Google" }),
      /* @__PURE__ */ jsx18(Button, { onClick: beginEmailSignUp, variant: "outline", className: "min-h-11 w-full", children: "Use email instead" }),
      /* @__PURE__ */ jsx18(AlertDialogCancel, { className: "w-full mt-0", children: "Not now" })
    ] })
  ] }) });
}

// src/components/guest/GuestSaveBanner.jsx
import { useState as useState11 } from "react";
import { X as X3, Sparkles } from "lucide-react";
import { jsx as jsx19, jsxs as jsxs13 } from "react/jsx-runtime";
function GuestSaveBanner({ className = "" }) {
  const { isSignedIn } = useAccountIdentity();
  const [dismissed, setDismissed] = useState11(() => isGuestSavePromptDismissed());
  if (isSignedIn || dismissed) return null;
  const onDismiss = () => {
    dismissGuestSavePrompt();
    setDismissed(true);
  };
  return /* @__PURE__ */ jsxs13(
    "div",
    {
      role: "status",
      className: `relative flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-2xl border border-wn-line-l bg-wn-surface-l px-4 py-4 pr-12 sm:pr-4 ${className}`,
      children: [
        /* @__PURE__ */ jsx19(Sparkles, { className: "w-5 h-5 text-wn-text-2-l flex-shrink-0", "aria-hidden": "true" }),
        /* @__PURE__ */ jsx19("p", { className: "text-sm text-wn-text-2-l flex-1", children: "Trip saved to this device. Create a free account to access it anywhere and save more." }),
        /* @__PURE__ */ jsx19(
          Button,
          {
            onClick: beginGoogleSignUp,
            className: "wn-cta-coral min-h-10 sm:min-h-9 w-full sm:w-auto flex-shrink-0",
            children: "Create free account"
          }
        ),
        /* @__PURE__ */ jsx19(
          "button",
          {
            type: "button",
            onClick: onDismiss,
            "aria-label": "Dismiss",
            className: "absolute top-2 right-2 sm:static grid h-9 w-9 flex-shrink-0 place-items-center rounded-full text-wn-text-2-l hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wn-cyan",
            children: /* @__PURE__ */ jsx19(X3, { className: "w-4 h-4" })
          }
        )
      ]
    }
  );
}

// src/components/TripNameInput.jsx
import { jsx as jsx20, jsxs as jsxs14 } from "react/jsx-runtime";
function TripNameInput({ id, value, placeholder, onChange }) {
  return /* @__PURE__ */ jsxs14("div", { className: "space-y-1.5", children: [
    /* @__PURE__ */ jsx20(Label, { htmlFor: id, className: "text-xs font-medium text-wn-text-2-l", children: "Trip name" }),
    /* @__PURE__ */ jsx20(
      Input,
      {
        id,
        value,
        placeholder,
        onChange: (e) => onChange(e.target.value),
        maxLength: 80,
        className: "min-h-11 bg-wn-surface-l"
      }
    ),
    /* @__PURE__ */ jsx20("p", { className: "text-[13px] text-wn-text-3-l", children: "Optional \u2014 keep the suggestion or give it your own name." })
  ] });
}

// src/pages/TripDetail.jsx
import { Fragment as Fragment3, jsx as jsx21, jsxs as jsxs15 } from "react/jsx-runtime";
var QUOTA_MSG = "This browser is out of space for another saved trip. Delete an older saved trip and try again.";
var GENERIC_MSG = "We couldn't save this itinerary in this browser. Check your browser storage settings and try again.";
var ACCOUNT_SAVE_MSG = "Check your connection and try again.";
function formatNameList2(names) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
function TripDetail() {
  const navigate = useNavigate2();
  const identity = useAccountIdentity();
  const { isSignedIn } = identity;
  const [dest, setDest] = useState12(null);
  const [prefs, setPrefsState] = useState12(null);
  const [loading, setLoading] = useState12(true);
  const [packingState, setPackingState] = useState12({ checkedItemIds: [], customItems: [], removedItemIds: [] });
  const [alreadySaved, setAlreadySaved] = useState12(false);
  const [fullLegs, setFullLegs] = useState12(null);
  const [snapshotLegs, setSnapshotLegs] = useState12(null);
  const [accountMatch, setAccountMatch] = useState12(null);
  const [savedName, setSavedName] = useState12(null);
  const [nameInput, setNameInput] = useState12(null);
  const [dupOpen, setDupOpen] = useState12(false);
  const [limitOpen, setLimitOpen] = useState12(false);
  const [upgradeOpen, setUpgradeOpen] = useState12(false);
  const readSavedCopy = async (fp) => {
    if (isSignedIn) {
      const res = await getAccountSavedTrips(identity);
      if (res.ok) {
        const match = res.trips.find((t) => t.fingerprint === fp) || null;
        setAccountMatch(match);
        setAlreadySaved(!!match);
        setSavedName(match?.name || null);
        return;
      }
      setAccountMatch(null);
    }
    const local = findSavedTripByFingerprint(fp);
    setAlreadySaved(!!local);
    setSavedName(local?.name || null);
  };
  useEffect9(() => {
    const storedLegs = getMultiStopLegs();
    const id = storedLegs ? null : getSelectedDestinationId();
    const p = getPrefs();
    if (!storedLegs && !id) {
      navigate("/results");
      return;
    }
    if (!p) {
      navigate("/results");
      return;
    }
    setPrefsState(p);
    if (storedLegs) {
      Promise.all(storedLegs.map((l) => base44.entities.Destination.get(l.destinationId))).then(async (dests) => {
        const assembled = storedLegs.map((l, i) => ({ destination: dests[i], days: l.days }));
        setFullLegs(assembled);
        setSnapshotLegs(storedLegs.map((l, i) => ({
          destinationId: l.destinationId,
          days: l.days,
          name: dests[i].name,
          country: dests[i].country
        })));
        setDest(dests[0]);
        const fp = tripFingerprint(p, storedLegs);
        setPackingState(seedActiveTripPacking(fp, dests[0].id));
        await readSavedCopy(fp);
        setLoading(false);
      }).catch(() => {
        navigate("/results");
      });
      return;
    }
    base44.entities.Destination.get(id).then(async (d) => {
      setDest(d);
      const fp = tripFingerprint(p, d.id);
      setPackingState(seedActiveTripPacking(fp, d.id));
      await readSavedCopy(fp);
      setLoading(false);
    }).catch(() => {
      navigate("/results");
    });
  }, [navigate, isSignedIn, identity.email]);
  if (loading) {
    return /* @__PURE__ */ jsx21("div", { className: "min-h-[100dvh] bg-wn-page text-wn-text-2", children: /* @__PURE__ */ jsxs15("div", { className: "max-w-2xl mx-auto px-4 py-20 text-center", children: [
      /* @__PURE__ */ jsx21("div", { className: "w-8 h-8 mx-auto border-4 border-wn-line border-t-wn-cyan rounded-full animate-spin mb-4" }),
      "Building your trip\u2026"
    ] }) });
  }
  const plannedMultiStop = Array.isArray(fullLegs) && fullLegs.length >= 2;
  const multi = plannedMultiStop ? generateMultiDestItinerary(fullLegs, prefs) : null;
  const itinerary = multi ? multi.days : generateItinerary(dest, prefs);
  const builtLegs = multi ? multi.legDays.map((b) => ({
    ...snapshotLegs.find((l) => l.destinationId === b.destinationId),
    days: b.days
  })) : null;
  const isMultiStop = !!builtLegs && builtLegs.length >= 2;
  const firstBuiltLeg = builtLegs && builtLegs.length > 0 ? builtLegs[0] : null;
  const firstBuiltDest = firstBuiltLeg ? fullLegs?.find((l) => l.destination?.id === firstBuiltLeg.destinationId)?.destination || null : null;
  const tripDest = firstBuiltDest || dest;
  const display = normalizeDestinationDisplay(tripDest);
  const shownLegs = isMultiStop ? builtLegs : null;
  const droppedNotes = multi ? multi.droppedLegs.map((d) => ({
    ...d,
    absorbedNames: builtLegs.filter((l) => d.absorbedBy.includes(l.destinationId)).map((l) => l.name)
  })) : [];
  const packingMonth = prefs.travelMonth && prefs.travelMonth !== "flexible" ? Number(prefs.travelMonth) : null;
  const packingGroups = generatePackingList(tripDest, prefs, {
    actualClimate: packingMonth ? monthClimateLabel(tripDest, packingMonth) : null
  });
  const travelFit = plannedMultiStop ? null : assessPracticality(dest, prefs);
  const score = plannedMultiStop ? null : scoreWithPracticality(dest, prefs, travelFit).finalScore;
  const fingerprint = plannedMultiStop ? tripFingerprint(prefs, snapshotLegs) : tripFingerprint(prefs, dest.id);
  const suggestedName = autoTripName({
    destination: { name: display.name, country: display.country },
    preferences: prefs,
    legs: shownLegs,
    itinerary
  });
  const nameValue = nameInput ?? savedName ?? suggestedName;
  const persistPacking = (next) => {
    setPackingState(next);
    setActiveTripPacking(fingerprint, next);
  };
  const handleToggle = (id) => {
    const checkedItemIds = packingState.checkedItemIds.includes(id) ? packingState.checkedItemIds.filter((x) => x !== id) : [...packingState.checkedItemIds, id];
    persistPacking({ ...packingState, checkedItemIds });
  };
  const handleAdd = (label, category) => {
    const id = `custom-${Date.now()}`;
    persistPacking(addCustomPackingItem(packingState, { id, label, category }));
  };
  const handleRemove = (id) => {
    persistPacking(removeCustomPackingItem(packingState, id));
  };
  const handleReset = () => persistPacking({ checkedItemIds: [], customItems: [], removedItemIds: packingState.removedItemIds });
  const handleSetChecked = (ids, checked) => {
    const idSet = new Set(ids);
    const withoutThese = packingState.checkedItemIds.filter((x) => !idSet.has(x));
    persistPacking({
      ...packingState,
      checkedItemIds: checked ? [...withoutThese, ...ids] : withoutThese
    });
  };
  const handleDeleteItem = (id) => {
    persistPacking({
      ...packingState,
      checkedItemIds: packingState.checkedItemIds.filter((x) => x !== id),
      removedItemIds: packingState.removedItemIds.includes(id) ? packingState.removedItemIds : [...packingState.removedItemIds, id]
    });
  };
  const handleRestoreItem = (id) => {
    persistPacking({
      ...packingState,
      removedItemIds: packingState.removedItemIds.filter((x) => x !== id)
    });
  };
  const reportSaveResult = (res) => {
    if (res.ok) {
      setAlreadySaved(true);
      toast({ title: "Itinerary saved" });
    } else if (res.reason === "quota") {
      toast({ title: "Couldn't save", description: QUOTA_MSG });
    } else {
      toast({ title: "Couldn't save", description: GENERIC_MSG });
    }
  };
  const saveNewAccountTrip = async () => {
    const snapshot = buildTripSnapshot({
      dest: tripDest,
      prefs,
      fingerprint,
      itinerary,
      packingGroups,
      packingState,
      travelFit,
      score,
      legs: shownLegs || void 0,
      name: nameValue
    });
    const res = await saveTripToAccount(identity, snapshot);
    if (res.ok) {
      const refreshed = await getAccountSavedTrips(identity);
      if (refreshed.ok) {
        setAccountMatch(refreshed.trips.find((t) => t.fingerprint === fingerprint) || null);
      }
      setAlreadySaved(true);
      toast({ title: "Itinerary saved" });
    } else {
      toast({ title: "Couldn't save", description: ACCOUNT_SAVE_MSG });
    }
  };
  const doSave = () => {
    if (isSignedIn) {
      if (accountMatch) {
        setDupOpen(true);
      } else {
        saveNewAccountTrip();
      }
      return;
    }
    const existing = findSavedTripByFingerprint(fingerprint);
    if (existing) {
      setDupOpen(true);
      return;
    }
    if (getSavedTripCount() >= GUEST_TRIP_LIMIT) {
      const snapshot2 = buildTripSnapshot({
        dest: tripDest,
        prefs,
        fingerprint,
        itinerary,
        packingGroups,
        packingState,
        travelFit,
        score,
        legs: shownLegs || void 0,
        name: nameValue
      });
      setPendingTripSnapshot(snapshot2);
      setUpgradeOpen(true);
      return;
    }
    if (getSavedTripCount() >= MAX_SAVED_TRIPS) {
      setLimitOpen(true);
      return;
    }
    const snapshot = buildTripSnapshot({
      dest: tripDest,
      prefs,
      fingerprint,
      itinerary,
      packingGroups,
      packingState,
      travelFit,
      score,
      legs: shownLegs || void 0,
      name: nameValue
    });
    reportSaveResult(saveNewTrip(snapshot));
  };
  const confirmReplace = async () => {
    setDupOpen(false);
    if (isSignedIn) {
      if (!accountMatch) return;
      const snapshot2 = buildTripSnapshot({
        dest: tripDest,
        prefs,
        fingerprint,
        itinerary,
        packingGroups,
        packingState,
        travelFit,
        score,
        existingId: accountMatch.id,
        existingSavedAt: accountMatch.savedAt,
        legs: shownLegs || void 0,
        name: nameValue
      });
      const res = await updateTripSnapshotInAccount(accountMatch.accountRecordId, snapshot2);
      if (res.ok) {
        setAccountMatch({ ...snapshot2, accountRecordId: accountMatch.accountRecordId });
        setAlreadySaved(true);
        toast({ title: "Itinerary saved" });
      } else {
        toast({ title: "Couldn't save", description: ACCOUNT_SAVE_MSG });
      }
      return;
    }
    const existing = findSavedTripByFingerprint(fingerprint);
    if (!existing) return;
    const snapshot = buildTripSnapshot({
      dest: tripDest,
      prefs,
      fingerprint,
      itinerary,
      packingGroups,
      packingState,
      travelFit,
      score,
      existingId: existing.id,
      existingSavedAt: existing.savedAt,
      legs: shownLegs || void 0,
      name: nameValue
    });
    reportSaveResult(replaceSavedTrip(existing.id, snapshot));
  };
  return /* @__PURE__ */ jsxs15("div", { children: [
    /* @__PURE__ */ jsx21(
      TripHeader,
      {
        display,
        score: isMultiStop ? null : score,
        backHref: "/results",
        backLabel: "Back to recommendations",
        legs: shownLegs
      }
    ),
    /* @__PURE__ */ jsx21("div", { className: "relative -mt-6 sm:-mt-8 rounded-t-[28px] sm:rounded-t-[32px] bg-wn-page-l overflow-clip", children: /* @__PURE__ */ jsxs15("div", { className: "max-w-3xl mx-auto px-4 pt-8 pb-8", children: [
      /* @__PURE__ */ jsxs15("div", { className: "mb-6 space-y-3", children: [
        /* @__PURE__ */ jsx21(
          TripNameInput,
          {
            id: "trip-name",
            value: nameValue,
            placeholder: suggestedName,
            onChange: setNameInput
          }
        ),
        /* @__PURE__ */ jsx21(
          Button,
          {
            onClick: doSave,
            variant: alreadySaved ? "outline" : "default",
            className: `w-full sm:w-auto min-h-12 ${alreadySaved ? "" : "wn-cta-light"}`,
            "aria-label": alreadySaved ? "Replace saved itinerary" : "Save itinerary",
            children: alreadySaved ? /* @__PURE__ */ jsxs15(Fragment3, { children: [
              /* @__PURE__ */ jsx21(BookmarkCheck, { className: "w-4 h-4 mr-2" }),
              " Saved \u2014 tap to replace"
            ] }) : /* @__PURE__ */ jsxs15(Fragment3, { children: [
              /* @__PURE__ */ jsx21(Bookmark, { className: "w-4 h-4 mr-2" }),
              " Save itinerary"
            ] })
          }
        )
      ] }),
      alreadySaved && /* @__PURE__ */ jsx21(GuestSaveBanner, { className: "mb-6" }),
      droppedNotes.map((d) => /* @__PURE__ */ jsxs15(
        "div",
        {
          className: "mb-5 rounded-xl bg-wn-amber/10 border border-wn-amber/30 px-4 py-3 flex items-start gap-2.5 text-[13px] text-wn-text-2-l",
          children: [
            /* @__PURE__ */ jsx21(AlertCircle, { className: "w-4 h-4 text-wn-amber shrink-0 mt-px", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxs15("span", { children: [
              /* @__PURE__ */ jsxs15("span", { className: "font-semibold text-wn-amber", children: [
                "Couldn't fit ",
                d.destinationName,
                "."
              ] }),
              " ",
              d.allocatedDays,
              " ",
              d.allocatedDays === 1 ? "day" : "days",
              " there wasn't enough once travel time was taken out.",
              d.absorbedNames.length > 0 && ` The time went to ${formatNameList2(d.absorbedNames)} instead.`,
              d.unplacedDays > 0 && ` ${d.unplacedDays} ${d.unplacedDays === 1 ? "day" : "days"} couldn't be reused \u2014 your other stops are already at their longest recommended stay.`
            ] })
          ]
        },
        d.destinationId
      )),
      /* @__PURE__ */ jsx21(
        TripView,
        {
          display,
          itinerary,
          packingGroups,
          packingState,
          travelFit,
          legs: shownLegs,
          packingHandlers: {
            onToggle: handleToggle,
            onAdd: handleAdd,
            onRemove: handleRemove,
            onReset: handleReset,
            onDelete: handleDeleteItem,
            onRestore: handleRestoreItem,
            onSetChecked: handleSetChecked
          }
        }
      )
    ] }) }),
    /* @__PURE__ */ jsx21(AlertDialog, { open: dupOpen, onOpenChange: setDupOpen, children: /* @__PURE__ */ jsxs15(AlertDialogContent, { children: [
      /* @__PURE__ */ jsxs15(AlertDialogHeader, { children: [
        /* @__PURE__ */ jsx21(AlertDialogTitle, { children: "Itinerary already saved" }),
        /* @__PURE__ */ jsx21(AlertDialogDescription, { children: "You've already saved this itinerary. Replace the saved copy with the current version?" })
      ] }),
      /* @__PURE__ */ jsxs15(AlertDialogFooter, { children: [
        /* @__PURE__ */ jsx21(AlertDialogCancel, { children: "Cancel" }),
        /* @__PURE__ */ jsx21(AlertDialogAction, { onClick: confirmReplace, children: "Replace saved copy" })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx21(AlertDialog, { open: limitOpen, onOpenChange: setLimitOpen, children: /* @__PURE__ */ jsxs15(AlertDialogContent, { children: [
      /* @__PURE__ */ jsxs15(AlertDialogHeader, { children: [
        /* @__PURE__ */ jsx21(AlertDialogTitle, { children: "Saved trips limit reached" }),
        /* @__PURE__ */ jsx21(AlertDialogDescription, { children: `You've saved the maximum of ${MAX_SAVED_TRIPS} trips. Delete one saved trip before saving a new one.` })
      ] }),
      /* @__PURE__ */ jsxs15(AlertDialogFooter, { children: [
        /* @__PURE__ */ jsx21(AlertDialogCancel, { children: "Cancel" }),
        /* @__PURE__ */ jsx21(AlertDialogAction, { onClick: () => {
          setLimitOpen(false);
          navigate("/saved-trips");
        }, children: "View saved trips" })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx21(GuestUpgradeModal, { open: upgradeOpen, onOpenChange: setUpgradeOpen })
  ] });
}

// <stdin>
import { default as default2 } from "react";
import * as ReactDOMClient from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
export {
  AuthProvider,
  MemoryRouter,
  default2 as React,
  ReactDOMClient,
  Results,
  Route,
  Routes,
  TripDetail,
  TripView,
  clearMultiStopLegs,
  generateMultiDestItinerary,
  getMultiStopLegs,
  getSavedTrips,
  getSelectedDestinationId,
  loadState,
  setMultiStopLegs,
  setPrefs,
  setSelectedDestinationId,
  tripFingerprint,
  useAuth
};
