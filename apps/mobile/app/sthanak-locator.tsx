import { useEffect, useMemo, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import * as Location from "expo-location";
import { WebView } from "react-native-webview";
import type { JainSthanak } from "@jainam/shared";
import { ScreenContainer } from "@/components/ScreenContainer";
import { ScreenHeader } from "@/components/ScreenHeader";
import { AsyncBoundary } from "@/components/AsyncBoundary";
import { Card } from "@/components/Card";
import { MapPinIcon } from "@/components/icons";
import { useSthanaks } from "@/hooks/data";
import { colors, radius, spacing, type } from "@/theme";

type Coords = { lat: number; lng: number };

/** Self-contained Leaflet/OpenStreetMap page — no API key needed (PLAN.md §4.8 addendum). */
function buildMapHtml(sthanaks: JainSthanak[], userLoc: Coords | null): string {
  const center = userLoc ?? (sthanaks[0] ? { lat: sthanaks[0].latitude, lng: sthanaks[0].longitude } : { lat: 39.8283, lng: -98.5795 });
  const zoom = userLoc ? 9 : 4;
  return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />
<style>html,body,#map{height:100%;margin:0;padding:0;}</style>
</head>
<body>
<div id="map"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
<script>
  var sthanaks = ${JSON.stringify(sthanaks)};
  var userLoc = ${JSON.stringify(userLoc)};
  var map = L.map('map', { zoomControl: true }).setView([${center.lat}, ${center.lng}], ${zoom});
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);
  var goldIcon = L.divIcon({
    className: '',
    html: '<div style="background:#B8945A;width:16px;height:16px;border-radius:50%;border:2px solid #F7F2E7;box-shadow:0 1px 3px rgba(0,0,0,0.4);"></div>',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
  sthanaks.forEach(function (s) {
    var label = s.name + '<br/>' + s.city + (s.region ? ', ' + s.region : '');
    L.marker([s.latitude, s.longitude], { icon: goldIcon }).addTo(map).bindPopup(label);
  });
  if (userLoc) {
    L.circleMarker([userLoc.lat, userLoc.lng], {
      radius: 7, color: '#2C2C0A', weight: 2, fillColor: '#2C2C0A', fillOpacity: 0.9,
    }).addTo(map).bindPopup('You are here');
  }
</script>
</body>
</html>`;
}

function openDirections(s: JainSthanak) {
  // Free web URL, no API key — opens the device's own maps app/browser.
  Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${s.latitude},${s.longitude}`);
}

export default function SthanakLocatorScreen() {
  const [userLoc, setUserLoc] = useState<Coords | null>(null);
  const [locationDenied, setLocationDenied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        if (!cancelled) setLocationDenied(true);
        return;
      }
      try {
        const pos = await Location.getCurrentPositionAsync({});
        if (!cancelled) setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      } catch {
        if (!cancelled) setLocationDenied(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { data, isLoading, error, refetch } = useSthanaks(userLoc);
  const sthanaks = useMemo(() => data?.sthanaks ?? [], [data]);
  const mapHtml = useMemo(() => buildMapHtml(sthanaks, userLoc), [sthanaks, userLoc]);

  return (
    <ScreenContainer>
      <ScreenHeader title="Jain Sthanak Locator" subtitle="Find a Sthanak or Jain community center near you." />

      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerText}>
          ⚠️ Sample data — these locations are illustrative and have not been verified. Confirm
          before visiting.
        </Text>
      </View>

      {locationDenied ? (
        <View style={styles.deniedNote}>
          <Text style={styles.deniedText}>
            Location access was denied — showing all known Sthanaks without sorting by distance.
          </Text>
        </View>
      ) : null}

      <AsyncBoundary loading={isLoading} error={error} onRetry={refetch}>
        <View style={styles.mapWrap}>
          {sthanaks.length > 0 ? (
            <WebView source={{ html: mapHtml }} style={styles.map} originWhitelist={["*"]} />
          ) : null}
        </View>

        <View style={styles.list}>
          {sthanaks.map((s) => (
            <Card key={s.id} style={styles.row}>
              <View style={styles.rowIcon}>
                <MapPinIcon />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowName}>{s.name}</Text>
                <Text style={styles.rowLocation}>
                  {s.city}
                  {s.region ? `, ${s.region}` : ""}
                  {s.distanceKm !== undefined ? ` · ${s.distanceKm} km away` : ""}
                </Text>
              </View>
              <Pressable onPress={() => openDirections(s)} accessibilityRole="button" hitSlop={8}>
                <Text style={styles.directions}>Directions</Text>
              </Pressable>
            </Card>
          ))}
        </View>
      </AsyncBoundary>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  disclaimer: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  disclaimerText: {
    ...type.bodySm,
    color: colors.textSecondary,
  },
  deniedNote: {
    marginBottom: spacing.md,
  },
  deniedText: {
    ...type.bodySm,
    color: colors.textMuted,
  },
  mapWrap: {
    height: 260,
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  map: {
    flex: 1,
  },
  list: {
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  rowName: {
    ...type.labelMd,
    color: colors.textPrimary,
  },
  rowLocation: {
    ...type.bodySm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  directions: {
    ...type.labelSm,
    color: colors.goldDeep,
  },
});
