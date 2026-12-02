import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MarkerClusterGroup, type MarkerCluster } from "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import type { EventListItemOut } from "../../api/schema";
import { formatEventTime } from "../../utils/dates";
import { CloseIcon } from "../ui/Icons";
import "./shared.css";

interface MapCanvasProps {
  mode: "discovery" | "picker";
  center: { lat: number; lng: number };
  radiusKm?: number;
  events?: EventListItemOut[];
  onSelectEvent?: (eventId: number) => void;
  pinPosition?: { lat: number; lng: number } | null;
  onPickLocation?: (pos: { lat: number; lng: number }) => void;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function createEventMarkerIcon(ev: EventListItemOut): L.DivIcon {
  const dot = ev.is_ongoing
    ? `<span class="em-badge-dot" style="color: var(--color-warning)"></span>`
    : "";
  const infoSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>`;
  return L.divIcon({
    className: "em-leaflet-marker-wrap",
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<div class="em-map-marker-hit" style="position:relative;transform:none;"><span class="em-map-marker-pill">${dot}${infoSvg}<span class="em-map-marker-title">${escapeHtml(ev.title)}</span></span></div>`,
  });
}

function createClusterIcon(count: number): L.DivIcon {
  return L.divIcon({
    className: "em-leaflet-cluster-wrap",
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<div class="em-map-cluster-btn tabular-nums" style="position:relative;transform:none;">${count}</div>`,
  });
}

function createPinPickerIcon(): L.DivIcon {
  return L.divIcon({
    className: "em-leaflet-pin-wrap",
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    html: `<svg width="32" height="32" viewBox="0 0 24 24" fill="#2563eb" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="#ffffff"/></svg>`,
  });
}

/** Shared Leaflet + OpenStreetMap wrapper for Discovery (US-01/12/13) and Form Pin-Picker (US-09). */
export function MapCanvas({
  mode,
  center,
  radiusKm = 10,
  events = [],
  onSelectEvent,
  pinPosition,
  onPickLocation,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const clusterLayerRef = useRef<MarkerClusterGroup | null>(null);
  const radiusCircleRef = useRef<L.Circle | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);
  const onSelectEventRef = useRef(onSelectEvent);
  const onPickLocationRef = useRef(onPickLocation);
  const [venueEvents, setVenueEvents] = useState<EventListItemOut[] | null>(null);

  onSelectEventRef.current = onSelectEvent;
  onPickLocationRef.current = onPickLocation;

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom: mode === "discovery" ? 13 : 14,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    if (mode === "discovery") {
      const clusterGroup = new MarkerClusterGroup({
        showCoverageOnHover: false,
        zoomToBoundsOnClick: false,
        spiderfyOnMaxZoom: false,
        maxClusterRadius: 48,
        iconCreateFunction: (cluster: MarkerCluster) => createClusterIcon(cluster.getChildCount()),
      });

      (clusterGroup as unknown as L.FeatureGroup).on("clusterclick", (e: L.LeafletEvent) => {
        const cluster = (e as unknown as { layer: MarkerCluster }).layer;
        const childMarkers = cluster.getAllChildMarkers();
        const childEvents = childMarkers
          .map((m) => (m.options as { eventItem?: EventListItemOut }).eventItem)
          .filter((item): item is EventListItemOut => Boolean(item));

        if (childEvents.length === 0) return;

        // Check whether all events in this cluster share the same venue/coordinates (US-13)
        const first = childEvents[0];
        const sameSpot = childEvents.every(
          (item) => Math.abs(item.lat - first.lat) < 0.0002 && Math.abs(item.lng - first.lng) < 0.0002,
        );

        if (sameSpot || map.getZoom() >= map.getMaxZoom()) {
          setVenueEvents(childEvents);
        } else {
          setVenueEvents(null);
          cluster.zoomToBounds({ padding: [48, 48] });
        }
      });

      map.addLayer(clusterGroup as unknown as L.Layer);
      clusterLayerRef.current = clusterGroup;

      map.on("click", () => setVenueEvents(null));
    } else {
      map.on("click", (e: L.LeafletMouseEvent) => {
        onPickLocationRef.current?.({
          lat: Number(e.latlng.lat.toFixed(6)),
          lng: Number(e.latlng.lng.toFixed(6)),
        });
      });
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      clusterLayerRef.current = null;
      radiusCircleRef.current = null;
      pickerMarkerRef.current = null;
    };
    // Intentionally initialize once per mount; center/events updates handled in dedicated effects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // Update map center & radius circle when user changes city or radius (US-01, US-04)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (mode === "discovery") {
      map.setView([center.lat, center.lng], map.getZoom());
      if (radiusCircleRef.current) {
        radiusCircleRef.current.setLatLng([center.lat, center.lng]);
        radiusCircleRef.current.setRadius(radiusKm * 1000);
      } else {
        radiusCircleRef.current = L.circle([center.lat, center.lng], {
          radius: radiusKm * 1000,
          color: "#2563eb",
          weight: 1.5,
          opacity: 0.35,
          fillColor: "#2563eb",
          fillOpacity: 0.05,
        }).addTo(map);
      }
    }
  }, [mode, center.lat, center.lng, radiusKm]);

  // Sync discovery event markers into cluster layer (US-01, US-02, US-12, US-13)
  useEffect(() => {
    if (mode !== "discovery" || !clusterLayerRef.current) return;
    const group = clusterLayerRef.current;
    group.clearLayers();
    setVenueEvents(null);

    const markers = events.map((ev) => {
      const marker = L.marker([ev.lat, ev.lng], {
        icon: createEventMarkerIcon(ev),
        title: ev.title,
        ...({ eventItem: ev } as Record<string, unknown>),
      });
      marker.on("click", () => {
        setVenueEvents(null);
        onSelectEventRef.current?.(ev.id);
      });
      return marker;
    });

    group.addLayers(markers);
  }, [mode, events]);

  // Sync pin-picker marker (US-09)
  useEffect(() => {
    const map = mapRef.current;
    if (mode !== "picker" || !map) return;

    if (!pinPosition) {
      if (pickerMarkerRef.current) {
        pickerMarkerRef.current.remove();
        pickerMarkerRef.current = null;
      }
      return;
    }

    if (pickerMarkerRef.current) {
      pickerMarkerRef.current.setLatLng([pinPosition.lat, pinPosition.lng]);
    } else {
      const marker = L.marker([pinPosition.lat, pinPosition.lng], {
        icon: createPinPickerIcon(),
        draggable: true,
      }).addTo(map);
      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        onPickLocationRef.current?.({
          lat: Number(pos.lat.toFixed(6)),
          lng: Number(pos.lng.toFixed(6)),
        });
      });
      pickerMarkerRef.current = marker;
    }
  }, [mode, pinPosition]);

  return (
    <div
      className={`em-map-frame ${mode === "discovery" ? "em-map-frame--discovery" : "em-map-frame--picker"}`}
      aria-label={mode === "discovery" ? "Interactive sports event map" : "Venue location picker map"}
    >
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

      {mode === "discovery" && venueEvents && venueEvents.length > 0 && (
        <div
          className="em-map-popover"
          style={{ left: "50%", top: 16, transform: "translateX(-50%)", zIndex: 500 }}
        >
          <div className="em-map-popover-header">
            <span>{venueEvents[0].venue_name}</span>
            <button
              type="button"
              onClick={() => setVenueEvents(null)}
              aria-label="Close venue list"
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
                color: "var(--text-secondary)",
                padding: 4,
              }}
            >
              <CloseIcon size={14} />
            </button>
          </div>
          {venueEvents.map((ev) => (
            <button
              key={ev.id}
              type="button"
              className="em-map-popover-item"
              onClick={() => {
                setVenueEvents(null);
                onSelectEvent?.(ev.id);
              }}
            >
              <span style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)" }}>{ev.title}</span>
              <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                {formatEventTime(ev.start_at, ev.timezone)} · {ev.sport.name}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
