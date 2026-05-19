import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import MapView, { Circle, Marker, Polyline } from "react-native-maps";

const TOPLANMA_ALANLARI = [
  {
    id: 1,
    isim: "Merkez Park",
    koordinat: { latitude: 37.0395, longitude: 36.22089 },
    kapasite: 45,
    durum: "Uygun",
    renk: "#16a34a",
  },
  {
    id: 2,
    isim: "Okul Bahçesi",
    koordinat: { latitude: 37.041, longitude: 36.223 },
    kapasite: 70,
    durum: "Orta",
    renk: "#d97706",
  },
  {
    id: 3,
    isim: "Kapalı Spor Salonu",
    koordinat: { latitude: 37.037, longitude: 36.218 },
    kapasite: 100,
    durum: "Dolu",
    renk: "#dc2626",
  },
];

function mesafeHesapla(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function enYakinUygunAlan(kullanici, alanlar) {
  return alanlar
    .filter((a) => a.kapasite < 100)
    .map((a) => ({
      ...a,
      mesafe: mesafeHesapla(
        kullanici.latitude,
        kullanici.longitude,
        a.koordinat.latitude,
        a.koordinat.longitude,
      ),
    }))
    .sort((a, b) => a.mesafe - b.mesafe)[0];
}

export default function MapScreen() {
  const mapRef = useRef(null);

  const [kullaniciKonum, setKullaniciKonum] = useState(null);
  const [onerilenAlan, setOnerilenAlan] = useState(null);
  const [rotaGoster, setRotaGoster] = useState(false);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [seciliAlan, setSeciliAlan] = useState(null);
  const [hata, setHata] = useState(null);

  useEffect(() => {
    konumAl();
  }, []);

  const konumAl = async () => {
    setYukleniyor(true);
    setHata(null);
    setRotaGoster(false);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setHata("Konum izni verilmedi.");
        setYukleniyor(false);
        return;
      }

      const konum = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const yeniKonum = {
        latitude: konum.coords.latitude,
        longitude: konum.coords.longitude,
      };

      setKullaniciKonum(yeniKonum);

      const alan = enYakinUygunAlan(yeniKonum, TOPLANMA_ALANLARI);
      setOnerilenAlan(alan);

      mapRef.current?.animateToRegion(
        {
          latitude: yeniKonum.latitude,
          longitude: yeniKonum.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        800,
      );
    } catch (e) {
      setHata("Konum alınamadı: " + e.message);
    } finally {
      setYukleniyor(false);
    }
  };

  const rotayiGoster = () => {
    if (!kullaniciKonum || !onerilenAlan) {
      setHata("Önce konumun alınmalı.");
      return;
    }

    setRotaGoster(true);

    mapRef.current?.fitToCoordinates([kullaniciKonum, onerilenAlan.koordinat], {
      edgePadding: { top: 100, right: 80, bottom: 100, left: 80 },
      animated: true,
    });
  };

  const acilArama = () => {
    Alert.alert("Acil Yardım", "112 Acil aranacak. Emin misiniz?", [
      { text: "İptal", style: "cancel" },
      { text: "Ara", onPress: () => Linking.openURL("tel:112") },
    ]);
  };

  const durumRengi = (durum) => {
    if (durum === "Uygun") return "#16a34a";
    if (durum === "Orta") return "#d97706";
    return "#dc2626";
  };

  return (
    <View style={s.kapsayici}>
      <MapView
        ref={mapRef}
        style={s.harita}
        showsUserLocation={true}
        showsMyLocationButton={true}
        followsUserLocation={true}
        initialRegion={{
          latitude: 37.0395,
          longitude: 36.22089,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
      >
        {TOPLANMA_ALANLARI.map((alan) => (
          <Marker
            key={alan.id}
            coordinate={alan.koordinat}
            title={alan.isim}
            description={`${alan.durum} • %${alan.kapasite} dolu`}
            onPress={() => setSeciliAlan(alan)}
          >
            <View style={[s.alanPin, { backgroundColor: alan.renk }]}>
              <Text style={s.alanPinText}>
                {alan.kapasite < 100 ? "✓" : "✕"}
              </Text>
            </View>
          </Marker>
        ))}

        {kullaniciKonum && (
          <>
            <Marker
              coordinate={kullaniciKonum}
              title="Benim Konumum"
              description="Şu an bulunduğun yer"
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View style={s.kullaniciPin}>
                <View style={s.kullaniciIc} />
              </View>
            </Marker>

            <Circle
              center={kullaniciKonum}
              radius={80}
              fillColor="rgba(37,99,235,0.12)"
              strokeColor="rgba(37,99,235,0.45)"
              strokeWidth={2}
            />
          </>
        )}

        {rotaGoster && kullaniciKonum && onerilenAlan && (
          <Polyline
            coordinates={[kullaniciKonum, onerilenAlan.koordinat]}
            strokeColor="#2563eb"
            strokeWidth={5}
            lineDashPattern={[12, 6]}
          />
        )}
      </MapView>
      {kullaniciKonum && (
        <View style={s.benOverlay}>
          <View style={s.benNokta} />
          <Text style={s.benYazi}>Ben</Text>
        </View>
      )}
      <Pressable
        style={[s.konumButton, yukleniyor && s.konumButtonDisabled]}
        onPress={konumAl}
        disabled={yukleniyor}
      >
        {yukleniyor ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Text style={s.konumButtonText}>📡 Konumumu Al</Text>
        )}
      </Pressable>

      <View style={s.panel}>
        <ScrollView
          nestedScrollEnabled={true}
          contentContainerStyle={s.panelIc}
          showsVerticalScrollIndicator={true}
        >
          {hata && (
            <View style={s.hataKutu}>
              <Text style={s.hataText}>⚠️ {hata}</Text>
            </View>
          )}

          {kullaniciKonum && (
            <View style={s.bilgiSatir}>
              <Text style={s.bilgiEtiket}>📍 Konumun</Text>
              <Text style={s.bilgiDeger}>
                {kullaniciKonum.latitude.toFixed(5)},{" "}
                {kullaniciKonum.longitude.toFixed(5)}
              </Text>
            </View>
          )}

          {onerilenAlan && (
            <View style={s.oneriKart}>
              <Text style={s.oneriBaslik}>✅ Önerilen Toplanma Alanı</Text>
              <Text style={s.oneriAlan}>{onerilenAlan.isim}</Text>

              <View style={s.oneriDetaylar}>
                <View style={s.detayItem}>
                  <Text style={s.detayEtiket}>Mesafe</Text>
                  <Text style={s.detayDeger}>
                    {onerilenAlan.mesafe < 1000
                      ? `${Math.round(onerilenAlan.mesafe)} m`
                      : `${(onerilenAlan.mesafe / 1000).toFixed(1)} km`}
                  </Text>
                </View>

                <View style={s.detayItem}>
                  <Text style={s.detayEtiket}>Süre</Text>
                  <Text style={s.detayDeger}>
                    ~{Math.ceil(onerilenAlan.mesafe / 80)} dk
                  </Text>
                </View>

                <View style={s.detayItem}>
                  <Text style={s.detayEtiket}>Kapasite</Text>
                  <Text
                    style={[
                      s.detayDeger,
                      { color: durumRengi(onerilenAlan.durum) },
                    ]}
                  >
                    %{onerilenAlan.kapasite}
                  </Text>
                </View>
              </View>

              <Pressable style={s.rotaButton} onPress={rotayiGoster}>
                <Text style={s.rotaButtonText}>
                  {rotaGoster ? "✓ Rota Gösteriliyor" : "🗺 Rotayı Göster"}
                </Text>
              </Pressable>
            </View>
          )}

          <Text style={s.listBaslik}>Toplanma Alanları</Text>

          {TOPLANMA_ALANLARI.map((alan) => (
            <Pressable
              key={alan.id}
              style={[
                s.alanSatir,
                seciliAlan?.id === alan.id && s.alanSatirSecili,
              ]}
              onPress={() => {
                setSeciliAlan(alan);
                mapRef.current?.animateToRegion(
                  {
                    latitude: alan.koordinat.latitude,
                    longitude: alan.koordinat.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                  },
                  600,
                );
              }}
            >
              <View style={[s.renkNokta, { backgroundColor: alan.renk }]} />

              <View style={s.alanBilgi}>
                <Text style={s.alanIsim}>{alan.isim}</Text>
                <Text style={s.alanAlt}>%{alan.kapasite} dolu</Text>
              </View>

              <Text style={[s.durumText, { color: alan.renk }]}>
                {alan.durum}
              </Text>
            </Pressable>
          ))}

          <Pressable style={s.acilButton} onPress={acilArama}>
            <Text style={s.acilButtonText}>🚨 Acil Yardım Çağır (112)</Text>
          </Pressable>
        </ScrollView>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  kapsayici: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },

  harita: {
    flex: 1,
    minHeight: 300,
  },

  kullaniciPin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(37,99,235,0.25)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#2563eb",
  },

  kullaniciIc: {
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: "#2563eb",
  },

  alanPin: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "white",
    elevation: 4,
  },

  alanPinText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },

  konumButton: {
    position: "absolute",
    top: 16,
    right: 16,
    backgroundColor: "#2563eb",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 5,
  },

  konumButtonDisabled: {
    backgroundColor: "#93c5fd",
  },

  konumButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 13,
  },

  panel: {
    height: 310,
    backgroundColor: "white",
  },

  panelIc: {
    padding: 14,
    paddingBottom: 80,
  },

  hataKutu: {
    backgroundColor: "#fee2e2",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },

  hataText: {
    color: "#991b1b",
  },

  bilgiSatir: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    backgroundColor: "#f8fafc",
    padding: 10,
    borderRadius: 10,
  },

  bilgiEtiket: {
    color: "#64748b",
    fontSize: 13,
  },

  bilgiDeger: {
    color: "#0f172a",
    fontSize: 13,
    fontWeight: "600",
  },

  oneriKart: {
    backgroundColor: "#f0fdf4",
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#86efac",
  },

  oneriBaslik: {
    fontSize: 12,
    color: "#16a34a",
    fontWeight: "700",
    marginBottom: 4,
  },

  oneriAlan: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 8,
  },

  oneriDetaylar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  detayItem: {
    alignItems: "center",
  },

  detayEtiket: {
    fontSize: 11,
    color: "#64748b",
    marginBottom: 2,
  },

  detayDeger: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#0f172a",
  },

  rotaButton: {
    backgroundColor: "#16a34a",
    borderRadius: 10,
    padding: 11,
    alignItems: "center",
  },

  rotaButtonText: {
    color: "white",
    fontWeight: "bold",
  },

  listBaslik: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },

  alanSatir: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    padding: 10,
    marginBottom: 7,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },

  alanSatirSecili: {
    borderColor: "#2563eb",
    backgroundColor: "#eff6ff",
  },

  renkNokta: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },

  alanBilgi: {
    flex: 1,
  },

  alanIsim: {
    fontWeight: "600",
    color: "#0f172a",
    fontSize: 14,
  },

  alanAlt: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },

  durumText: {
    fontWeight: "700",
    fontSize: 13,
  },

  acilButton: {
    backgroundColor: "#dc2626",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginTop: 4,
  },

  acilButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 15,
  },
  benOverlay: {
    position: "absolute",
    top: 210,
    left: 35,
    alignItems: "center",
    zIndex: 99,
  },

  benNokta: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#2563eb",
    borderWidth: 3,
    borderColor: "white",
  },

  benYazi: {
    marginTop: 3,
    fontWeight: "bold",
    color: "#0f172a",
  },
});
