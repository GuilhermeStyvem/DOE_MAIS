import { useEffect, useMemo, useRef } from "react";
import { Platform, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { colors, fonts } from "../constants/theme";
import type { Unit } from "../lib/units";

type Props = { units: Unit[]; selectedId: string | null; user: { latitude: number; longitude: number } | null };

const DF = { latitude: -15.7939, longitude: -47.8828 };

function buildHtml(points: { id: string; name: string; lat: number; lng: number }[], user: Props["user"]) {
  const data = JSON.stringify(points);
  const me = JSON.stringify(user);
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#m{height:100%;margin:0}</style></head><body><div id="m"></div><script>
var pts=${data},me=${me},mk={};
var map=L.map('m',{zoomControl:true}).setView([${DF.latitude},${DF.longitude}],10);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(map);
pts.forEach(function(p){mk[p.id]=L.marker([p.lat,p.lng]).addTo(map).bindPopup(p.name);});
if(me){L.circleMarker([me.latitude,me.longitude],{radius:8,color:'#9D122B',fillColor:'#9D122B',fillOpacity:.9}).addTo(map).bindPopup('Você está aqui');}
if(pts.length){map.fitBounds(pts.map(function(p){return[p.lat,p.lng]}),{padding:[30,30]});}
function focusUnit(id){var m=mk[id];if(m){map.flyTo(m.getLatLng(),15,{duration:.8});m.openPopup();}}
</script></body></html>`;
}

export function UnitsMap({ units, selectedId, user }: Props) {
  const ref = useRef<WebView>(null);
  const points = useMemo(
    () => units.filter((u) => u.latitude !== null && u.longitude !== null).map((u) => ({ id: u.id, name: u.name, lat: u.latitude as number, lng: u.longitude as number })),
    [units],
  );
  const html = useMemo(() => buildHtml(points, user), [points, user]);
  useEffect(() => {
    if (selectedId) ref.current?.injectJavaScript(`focusUnit(${JSON.stringify(selectedId)});true;`);
  }, [selectedId]);

  const box = { height: 220, borderRadius: 24, borderBottomLeftRadius: 10, overflow: "hidden" as const, borderWidth: 1, borderColor: colors.line };
  if (points.length === 0) {
    return (
      <View style={[box, { justifyContent: "center", padding: 20, backgroundColor: colors.inputBg }]}>
        <Text style={{ fontFamily: fonts.regular, color: colors.muted }}>Mapa indisponível: nenhuma unidade com localização.</Text>
      </View>
    );
  }
  if (Platform.OS === "web") {
    const p = points.find((x) => x.id === selectedId) ?? points[0];
    const d = 0.02;
    const src = `https://www.openstreetmap.org/export/embed.html?bbox=${p.lng - d},${p.lat - d},${p.lng + d},${p.lat + d}&layer=mapnik&marker=${p.lat},${p.lng}`;
    return (
      <View style={box} accessibilityLabel="Mapa das unidades">
        <iframe title="Mapa das unidades" src={src} style={{ border: 0, width: "100%", height: "100%" }} />
      </View>
    );
  }
  return (
    <View style={box} accessibilityLabel="Mapa das unidades de doação">
      <WebView ref={ref} originWhitelist={["*"]} source={{ html }} javaScriptEnabled nestedScrollEnabled />
    </View>
  );
}
