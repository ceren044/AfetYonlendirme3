import { useState } from "react";
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import MapScreen from "./MapScreen";

export default function HomeScreen() {
  const [aktifSayfa, setAktifSayfa] = useState("ana");
  const [riskDurumu, setRiskDurumu] = useState("Orta");
  const [mesaj, setMesaj] = useState("");
  const [alarmAktif, setAlarmAktif] = useState(false);

  const yardimCagir = () => {
    Linking.openURL("tel:112");
  };

  const baglantiKontrol = () => {
    setMesaj("📶 İnternet bağlantısı aktif ve sistem çevrimiçi.");
  };

  const alarmBaslat = () => {
    setAlarmAktif(true);
    setMesaj(
      "🚨 Deprem alarmı aktif edildi. Kullanıcı güvenli alana yönlendiriliyor.",
    );
  };

  const alarmKapat = () => {
    setAlarmAktif(false);
    setMesaj("Alarm kapatıldı. Sistem izleme moduna geçti.");
  };

  return (
    <View style={styles.sayfa}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View style={styles.logoContainer}>
          <Image
            source={require("../../assets/images/logo.png")}
            style={styles.logo}
          />
          <Text style={styles.logoBaslik}>AFET MOBİL</Text>
          <Text style={styles.logoAltYazi}>
            Akıllı Afet Yönlendirme Sistemi
          </Text>
        </View>

        {aktifSayfa === "ana" && (
          <View>
            <View
              style={[
                styles.alarmKutusu,
                riskDurumu === "Düşük"
                  ? styles.dusukAlarm
                  : riskDurumu === "Orta"
                    ? styles.ortaAlarm
                    : styles.yuksekAlarm,
              ]}
            >
              <Text style={styles.alarmBaslik}>📢 Acil Durum Bilgisi</Text>
              <Text style={styles.alarmYazi}>
                Durum: Deprem sonrası yönlendirme
              </Text>
              <Text style={styles.alarmYazi}>Risk Seviyesi: {riskDurumu}</Text>

              <View style={styles.riskButtons}>
                <Pressable
                  style={[
                    styles.riskButton,
                    riskDurumu === "Düşük" && styles.riskAktif,
                  ]}
                  onPress={() => setRiskDurumu("Düşük")}
                >
                  <Text style={styles.riskButtonText}>Düşük</Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.riskButton,
                    riskDurumu === "Orta" && styles.riskAktif,
                  ]}
                  onPress={() => setRiskDurumu("Orta")}
                >
                  <Text style={styles.riskButtonText}>Orta</Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.riskButton,
                    riskDurumu === "Yüksek" && styles.riskAktif,
                  ]}
                  onPress={() => setRiskDurumu("Yüksek")}
                >
                  <Text style={styles.riskButtonText}>Yüksek</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.haritaBilgiKutusu}>
              <Text style={styles.haritaBilgiBaslik}>
                🗺 Harita ve Toplanma Alanları
              </Text>
              <Text style={styles.haritaBilgiYazi}>
                Toplanma alanları haritada pinlenmiş şekilde gösterilir.
                Kullanıcı konumu alındığında en yakın uygun alan hesaplanır.
              </Text>
            </View>

            <View style={styles.haritaKapsayici}>
              <MapScreen />
            </View>
          </View>
        )}

        {aktifSayfa === "alarm" && (
          <View style={styles.sayfaKart}>
            <Text style={styles.sayfaBaslik}>🚨 Deprem Alarm Ekranı</Text>

            <Text style={styles.sayfaYazi}>
              Bu ekran deprem anında kullanıcıya acil uyarı vermek ve güvenli
              toplanma alanına yönlendirmek için tasarlanmıştır.
            </Text>

            {alarmAktif ? (
              <View style={styles.buyukAlarmKart}>
                <Text style={styles.buyukAlarmBaslik}>
                  🚨 DEPREM ALARMI AKTİF
                </Text>
                <Text style={styles.buyukAlarmYazi}>• Sakin kalınız.</Text>
                <Text style={styles.buyukAlarmYazi}>
                  • Asansör kullanmayınız.
                </Text>
                <Text style={styles.buyukAlarmYazi}>
                  • Camlardan uzak durunuz.
                </Text>
                <Text style={styles.buyukAlarmYazi}>
                  • En yakın toplanma alanına yöneliniz.
                </Text>
              </View>
            ) : (
              <View style={styles.kirmiziUyari}>
                <Text style={styles.kirmiziBaslik}>⚠️ Alarm Bekleme Modu</Text>
                <Text style={styles.kirmiziYazi}>
                  Sistem deprem anında kullanıcıyı uyaracak şekilde
                  hazırlanmıştır.
                </Text>
              </View>
            )}

            <Pressable style={styles.alarmBaslatButton} onPress={alarmBaslat}>
              <Text style={styles.buttonText}>🚨 Deprem Alarmını Başlat</Text>
            </Pressable>

            <Pressable style={styles.kontrolButton} onPress={alarmKapat}>
              <Text style={styles.buttonText}>Alarmı Kapat</Text>
            </Pressable>

            <Pressable
              style={styles.haritaButton}
              onPress={() => {
                setAktifSayfa("ana");
                setMesaj("");
              }}
            >
              <Text style={styles.buttonText}>🗺 Haritada Alanları Göster</Text>
            </Pressable>

            <Pressable style={styles.acilButton} onPress={yardimCagir}>
              <Text style={styles.buttonText}>🚨 Acil Yardım Çağır (112)</Text>
            </Pressable>

            {mesaj !== "" && (
              <View style={styles.bilgiKutusu}>
                <Text style={styles.mesajYazi}>{mesaj}</Text>
              </View>
            )}
          </View>
        )}

        {aktifSayfa === "alanlar" && (
          <View style={styles.sayfaKart}>
            <Text style={styles.sayfaBaslik}>📍 Toplanma Alanları</Text>

            <Text style={styles.sayfaYazi}>
              Aşağıdaki alanlar liste halinde gösterilir. Aynı alanlar harita
              ekranında pinlenmiş şekilde de görüntülenebilir.
            </Text>

            <View style={styles.listeKart}>
              <Text style={styles.listeBaslik}>🟢 Merkez Park</Text>
              <Text>Kapasite: %45 dolu</Text>
              <Text>Durum: Uygun</Text>
              <Text>Mesafe: Konuma göre hesaplanır</Text>
              <Text style={styles.listeNot}>Önerilen güvenli alan</Text>
            </View>

            <View style={styles.listeKart}>
              <Text style={styles.listeBaslik}>🟡 Okul Bahçesi</Text>
              <Text>Kapasite: %70 dolu</Text>
              <Text>Durum: Orta</Text>
              <Text>Mesafe: Konuma göre hesaplanır</Text>
              <Text style={styles.listeNot}>Alternatif alan</Text>
            </View>

            <View style={styles.listeKart}>
              <Text style={styles.listeBaslik}>🔴 Kapalı Spor Salonu</Text>
              <Text>Kapasite: %100 dolu</Text>
              <Text>Durum: Dolu</Text>
              <Text>Mesafe: Konuma göre hesaplanır</Text>
              <Text style={styles.listeNotKirmizi}>Şu an önerilmez</Text>
            </View>

            <Pressable
              style={styles.haritaButton}
              onPress={() => setAktifSayfa("ana")}
            >
              <Text style={styles.buttonText}>🗺 Haritada Pinleri Göster</Text>
            </Pressable>
          </View>
        )}

        {aktifSayfa === "ayarlar" && (
          <View style={styles.sayfaKart}>
            <Text style={styles.sayfaBaslik}>⚙️ Ayarlar</Text>

            <View style={styles.ayarSatir}>
              <Text>Konum Servisi</Text>
              <Text style={styles.aktif}>Aktif</Text>
            </View>

            <View style={styles.ayarSatir}>
              <Text>Acil Bildirimler</Text>
              <Text style={styles.aktif}>Açık</Text>
            </View>

            <View style={styles.ayarSatir}>
              <Text>Harita Modu</Text>
              <Text style={styles.aktif}>Standart</Text>
            </View>

            <Pressable style={styles.kontrolButton} onPress={baglantiKontrol}>
              <Text style={styles.buttonText}>📶 Bağlantıyı Kontrol Et</Text>
            </Pressable>

            {mesaj !== "" && (
              <View style={styles.bilgiKutusu}>
                <Text style={styles.mesajYazi}>{mesaj}</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <View style={styles.bottomNav}>
        <Pressable
          style={[styles.navItem, aktifSayfa === "ana" && styles.navAktif]}
          onPress={() => setAktifSayfa("ana")}
        >
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={styles.navText}>Ana</Text>
        </Pressable>

        <Pressable
          style={[styles.navItem, aktifSayfa === "alarm" && styles.navAktif]}
          onPress={() => {
            setAktifSayfa("alarm");
            setMesaj("");
          }}
        >
          <Text style={styles.navIcon}>🚨</Text>
          <Text style={styles.navText}>Alarm</Text>
        </Pressable>

        <Pressable
          style={[styles.navItem, aktifSayfa === "alanlar" && styles.navAktif]}
          onPress={() => {
            setAktifSayfa("alanlar");
            setMesaj("");
          }}
        >
          <Text style={styles.navIcon}>📍</Text>
          <Text style={styles.navText}>Alanlar</Text>
        </Pressable>

        <Pressable
          style={[styles.navItem, aktifSayfa === "ayarlar" && styles.navAktif]}
          onPress={() => {
            setAktifSayfa("ayarlar");
            setMesaj("");
          }}
        >
          <Text style={styles.navIcon}>⚙️</Text>
          <Text style={styles.navText}>Ayarlar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sayfa: {
    flex: 1,
    backgroundColor: "#eef2f7",
  },
  container: {
    flex: 1,
    padding: 16,
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 8,
    marginBottom: 12,
  },
  logo: {
    width: 145,
    height: 145,
    resizeMode: "contain",
  },
  logoBaslik: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#0f172a",
    letterSpacing: 2,
  },
  logoAltYazi: {
    fontSize: 14,
    color: "#475569",
    marginTop: 3,
  },
  alarmKutusu: {
    padding: 14,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  dusukAlarm: {
    backgroundColor: "#dcfce7",
    borderColor: "#86efac",
  },
  ortaAlarm: {
    backgroundColor: "#fef3c7",
    borderColor: "#fcd34d",
  },
  yuksekAlarm: {
    backgroundColor: "#fee2e2",
    borderColor: "#fca5a5",
  },
  alarmBaslik: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#7f1d1d",
    marginBottom: 4,
  },
  alarmYazi: {
    color: "#7f1d1d",
    marginBottom: 8,
  },
  riskButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  riskButton: {
    backgroundColor: "#94a3b8",
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  riskAktif: {
    backgroundColor: "#334155",
  },
  riskButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 13,
  },
  haritaBilgiKutusu: {
    backgroundColor: "white",
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#d1d5db",
    marginBottom: 10,
  },
  haritaBilgiBaslik: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#172554",
    marginBottom: 4,
  },
  haritaBilgiYazi: {
    color: "#334155",
    fontSize: 13,
  },
  haritaKapsayici: {
    height: 520,
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 12,
  },
  sayfaKart: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  sayfaBaslik: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#172554",
    marginBottom: 10,
  },
  sayfaYazi: {
    color: "#334155",
    marginBottom: 8,
  },
  kirmiziUyari: {
    backgroundColor: "#fee2e2",
    borderColor: "#fca5a5",
    borderWidth: 1,
    padding: 14,
    borderRadius: 14,
    marginTop: 10,
    marginBottom: 12,
  },
  kirmiziBaslik: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#991b1b",
    marginBottom: 6,
  },
  kirmiziYazi: {
    color: "#7f1d1d",
    marginVertical: 2,
  },
  buyukAlarmKart: {
    backgroundColor: "#dc2626",
    padding: 18,
    borderRadius: 16,
    marginTop: 10,
    marginBottom: 12,
  },
  buyukAlarmBaslik: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  buyukAlarmYazi: {
    color: "white",
    fontSize: 16,
    marginVertical: 3,
  },
  alarmBaslatButton: {
    backgroundColor: "#b91c1c",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  acilButton: {
    backgroundColor: "#dc2626",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  kontrolButton: {
    backgroundColor: "#475569",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  haritaButton: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 10,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  bilgiKutusu: {
    backgroundColor: "white",
    padding: 12,
    borderRadius: 12,
    marginTop: 4,
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  mesajYazi: {
    color: "#0f172a",
  },
  listeKart: {
    backgroundColor: "#f8fafc",
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 10,
  },
  listeBaslik: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 4,
  },
  listeNot: {
    color: "#16a34a",
    fontWeight: "bold",
    marginTop: 5,
  },
  listeNotKirmizi: {
    color: "#dc2626",
    fontWeight: "bold",
    marginTop: 5,
  },
  ayarSatir: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 10,
    marginBottom: 9,
  },
  aktif: {
    color: "#16a34a",
    fontWeight: "bold",
  },
  bottomNav: {
    position: "absolute",
    bottom: 14,
    left: 14,
    right: 14,
    backgroundColor: "white",
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#dbe3ef",
  },
  navItem: {
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    minWidth: 70,
  },
  navAktif: {
    backgroundColor: "#e0ecff",
  },
  navIcon: {
    fontSize: 19,
  },
  navText: {
    fontSize: 12,
    color: "#0f172a",
    fontWeight: "bold",
    marginTop: 2,
  },
});
