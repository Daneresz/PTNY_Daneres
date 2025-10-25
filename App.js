import React, { useState, useMemo, useContext, createContext } from 'react';
import { StyleSheet, Text, View, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { StatusBar } from 'expo-status-bar';

const FavoritesContext = createContext({ favorites: [], toggleFavorite: () => {} });

const LOCATIONS = [
  {
    id: 'statue_of_liberty',
    title: 'Estátua da Liberdade',
    description: 'Liberty Island',
    coordinate: { latitude: 40.6892494, longitude: -74.0445004 },
    curiosity: 'A estátua foi um presente da França para os EUA em 1886.',
    address: 'Liberty Island, New York, NY 10004',
    hours: 'Visitação sujeita a bilhetes e horários de balsa',
    website: 'https://www.nps.gov/stli/index.htm',
    tips: [
      'Compre bilhetes da balsa com antecedência nos feriados.',
      'Leve proteção contra vento — a ilha é exposta.',
      'Subir até a coroa requer reserva separada e boa forma física.'
    ]
  },
  {
    id: 'times_square',
    title: 'Times Square',
    description: 'Praça famosa em Midtown',
    coordinate: { latitude: 40.7580, longitude: -73.9855 },
    curiosity: 'Times Square é conhecida como "The Crossroads of the World" e brilha com anúncios luminosos.',
    address: 'Broadway & 7th Ave, Midtown Manhattan, NY',
    hours: 'Área pública 24h',
    website: '',
    tips: [
      'Vá à noite para ver os painéis luminosos.',
      'Cuidado com multidões e carteiras — mantenha pertences seguros.',
      'Para fotos sem muita gente, tente no início da manhã.'
    ]
  },
  {
    id: 'central_park',
    title: 'Central Park',
    description: 'Parque central de Manhattan',
    coordinate: { latitude: 40.785091, longitude: -73.968285 },
    curiosity: 'Central Park tem mais de 340 hectares e foi projetado por Olmsted e Vaux.',
    address: 'Central Park, Manhattan, NY',
    hours: 'Aberto diariamente (horários variam por área)',
    website: 'https://www.centralparknyc.org',
    tips: [
      'Alugue uma bicicleta para percorrer mais áreas.',
      'Visite pontos famosos: Bethesda Terrace, Strawberry Fields, The Ramble.',
      'Leve água e use calçados confortáveis.'
    ]
  },
  {
    id: 'empire_state',
    title: 'Empire State Building',
    description: 'Arranha-céu icônico',
    coordinate: { latitude: 40.748817, longitude: -73.985428 },
    curiosity: 'Foi o prédio mais alto do mundo entre 1931 e 1970.',
    address: '20 W 34th St, New York, NY 10001',
    hours: 'Observatório aberto geralmente das 8:00 às 2:00 (varia)',
    website: 'https://www.esbnyc.com',
    tips: [
      'Compre ingressos com horário marcado para evitar filas longas.',
      'O pôr do sol é um horário popular — chegue cedo.',
      'Use o metrô (34th St – Herald Sq) para acesso fácil.'
    ]
  },
  {
    id: 'brooklyn_bridge',
    title: 'Brooklyn Bridge',
    description: 'Ponte histórica',
    coordinate: { latitude: 40.706086, longitude: -73.996864 },
    curiosity: 'Ao ser inaugurada em 1883, foi a ponte suspensa mais longa do mundo.',
    address: 'Brooklyn Bridge, New York, NY',
    hours: 'Passarela aberta 24h',
    website: '',
    tips: [
      'Caminhe cedo pela manhã para evitar ciclistas e multidões.',
      'Leve a câmera — ótimas vistas do skyline de Manhattan.',
      'Fique na faixa correta: pedestres e ciclistas têm áreas separadas.'
    ]
  },
  {
    id: 'one_world_trade',
    title: 'One World Trade Center',
    description: 'Memorial e observatório',
    coordinate: { latitude: 40.7127431, longitude: -74.013379 },
    curiosity: 'A torre foi construída no local dos antigos World Trade Center e tem 1776 pés de altura (ano da independência dos EUA).',
    address: '285 Fulton St, New York, NY 10007',
    hours: 'Observatório horário variável, ver site',
    website: 'https://www.oneworldobservatory.com',
    tips: [
      'Reserve ingressos com antecedência para o observatório.',
      'Visite o 9/11 Memorial nas proximidades.',
      'Chegue cedo para passar rapidamente pela segurança.'
    ]
  }
];

function useSimpleNav(initial = { name: 'Mapa', params: {} }) {
  const [stack, setStack] = useState([initial]);
  const navigate = (name, params = {}) => setStack(s => [...s, { name, params }]);
  const goBack = () => setStack(s => (s.length > 1 ? s.slice(0, -1) : s));
  const replace = (name, params = {}) => setStack(s => [...s.slice(0, -1), { name, params }]);
  return { stack, current: stack[stack.length - 1], navigate, goBack, replace };
}

/* Header com menu oculto por padrão; ao clicar em ☰ ou no centro do header mostra botões clicáveis.
   Hit area aumentada para melhor acessibilidade. */
function Header({ nav, title }) {
  const { favorites } = useContext(FavoritesContext);
  const [open, setOpen] = useState(false);

  function go(name) {
    setOpen(false);
    nav.replace(name);
  }

  return (
    <View style={styles.header}>
      <TouchableOpacity
        accessibilityLabel="Abrir menu"
        onPress={() => setOpen(v => !v)}
        style={styles.headerLeft}
        hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
      >
        <Text style={styles.headerIcon}>☰</Text>
      </TouchableOpacity>

      <TouchableOpacity
        accessibilityLabel="Abrir menu"
        onPress={() => setOpen(v => !v)}
        style={styles.headerCenter}
        activeOpacity={0.8}
        hitSlop={{ top: 20, bottom: 20, left: 10, right: 10 }}
      >
        <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>

        {open && (
          <View style={styles.menuBox} accessible accessibilityRole="menu">
            <View style={styles.menuRow}>
              <TouchableOpacity style={styles.menuBtn} onPress={() => go('Mapa')}>
                <Text style={styles.menuText}>Mapa</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuBtn} onPress={() => go('Lista de Locais')}>
                <Text style={styles.menuText}>Lista</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuBtn} onPress={() => go('Favoritos')}>
                <Text style={styles.menuText}>Favoritos</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuBtn} onPress={() => go('Dicas Turísticas')}>
                <Text style={styles.menuText}>Dicas</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuBtn} onPress={() => go('Sobre')}>
                <Text style={styles.menuText}>Sobre</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        accessibilityLabel="Contador de favoritos"
        onPress={() => nav.replace('Favoritos')}
        style={styles.headerRight}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <Text style={styles.headerFav}>★ {favorites.length}</Text>
      </TouchableOpacity>
    </View>
  );
}

/* --- Telas --- */

function MapScreen({ nav }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.mapBox}>
        <MapView
          style={styles.map}
          initialRegion={{ latitude: 40.7580, longitude: -73.9855, latitudeDelta: 0.18, longitudeDelta: 0.18 }}
        >
          {LOCATIONS.map(loc => (
            <Marker
              key={loc.id}
              coordinate={loc.coordinate}
              title={loc.title}
              description={loc.description}
              onCalloutPress={() => nav.navigate('Detalhes', { location: loc })}
            />
          ))}
        </MapView>
      </View>
    </SafeAreaView>
  );
}

function ListScreen({ nav }) {
  const { favorites, toggleFavorite } = useContext(FavoritesContext);

  const renderItem = ({ item }) => {
    const isFav = favorites.some(f => f.id === item.id);
    return (
      <View style={styles.item}>
        <View style={{ flex: 1 }}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          <Text style={styles.itemDesc}>{item.description}</Text>
        </View>

        <View style={styles.itemRow}>
          <TouchableOpacity style={styles.smallBtn} onPress={() => nav.navigate('Detalhes', { location: item })}>
            <Text style={styles.smallBtnText}>Detalhes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.smallBtn, isFav ? styles.fav : null]}
            onPress={() => toggleFavorite(item)}
          >
            <Text style={styles.smallBtnText}>{isFav ? '★' : '☆'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList data={LOCATIONS} keyExtractor={i => i.id} renderItem={renderItem} contentContainerStyle={{ padding: 8 }} />
    </SafeAreaView>
  );
}

function FavoritesScreen({ nav }) {
  const { favorites, toggleFavorite } = useContext(FavoritesContext);

  if (!favorites.length) {
    return (
      <SafeAreaView style={styles.center}>
        <Text>Nenhum favorito ainda.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={favorites}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemDesc}>{item.description}</Text>
            </View>

            <View style={styles.itemRow}>
              <TouchableOpacity style={styles.smallBtn} onPress={() => nav.navigate('Detalhes', { location: item })}>
                <Text style={styles.smallBtnText}>Detalhes</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.smallBtn, styles.fav]} onPress={() => toggleFavorite(item)}>
                <Text style={styles.smallBtnText}>★</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        contentContainerStyle={{ padding: 8 }}
      />
    </SafeAreaView>
  );
}

function TipsScreen({ nav }) {
  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        {item.tips && item.tips.map((t, i) => (
          <Text key={i} style={styles.itemDesc}>• {t}</Text>
        ))}
      </View>
      <View style={styles.itemRow}>
        <TouchableOpacity style={styles.smallBtn} onPress={() => nav.navigate('Detalhes', { location: item })}>
          <Text style={styles.smallBtnText}>Detalhes</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList data={LOCATIONS} keyExtractor={i => i.id} renderItem={renderItem} contentContainerStyle={{ padding: 8 }} />
    </SafeAreaView>
  );
}

function AboutScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={{ padding: 12 }}>
        <Text style={{ fontWeight: '700', fontSize: 16, marginBottom: 8 }}>Sobre este app</Text>

        <Text style={{ marginBottom: 8 }}>
          App exemplo que lista pontos turísticos de Nova York, mostra a localização no mapa, permite favoritar locais e exibir dicas agrupadas.
        </Text>

        <Text style={{ fontWeight: '600', marginTop: 6 }}>Funcionalidades principais:</Text>
        <Text>• Mapa com marcadores e detalhes por local.</Text>
        <Text>• Lista de locais com ação rápida para detalhes e favoritos.</Text>
        <Text>• Central de Dicas Turísticas (aba separada) para recomendações práticas.</Text>
        <Text>• Favoritos persistidos apenas em memória (estado atual); pode ser estendido para AsyncStorage ou backend.</Text>

        <Text style={{ fontWeight: '600', marginTop: 6 }}>Como usar</Text>
        <Text>• Toque no ícone "☰" ou no título do header para abrir o menu com as abas (Mapa, Lista, Favoritos, Dicas, Sobre).</Text>
        <Text>• Na lista ou no mapa, toque em "Detalhes" para ver informações completas do local.</Text>
        <Text>• Use o botão de estrela para adicionar/remover favoritos.</Text>
      </View>
    </SafeAreaView>
  );
}

function DetailsScreen({ params, nav }) {
  const location = params?.location;
  const { favorites, toggleFavorite } = useContext(FavoritesContext);
  const isFav = location && favorites.some(f => f.id === location.id);

  if (!location) {
    return <SafeAreaView style={styles.center}><Text>Local não encontrado.</Text></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ padding: 8 }}>
        <Text style={{ fontWeight: '700', fontSize: 16 }}>{location.title}</Text>
        <Text style={{ marginTop: 6 }}>{location.description}</Text>

        <View style={{ marginTop: 8 }}>
          <Text style={{ fontWeight: '600' }}>Informações</Text>
          <Text>Endereço: {location.address || '—'}</Text>
          <Text>Horário (aprox.): {location.hours || '—'}</Text>
          {location.website ? <Text>Site: {location.website}</Text> : null}
        </View>

        <View style={{ marginTop: 8 }}>
          <Text style={{ fontWeight: '600' }}>Curiosidade</Text>
          <Text>{location.curiosity}</Text>
        </View>

        {/* Dicas turísticas removidas dos detalhes; use a aba "Dicas" */}

        <View style={{ height: 140, marginTop: 8 }}>
          <MapView style={{ flex: 1 }} initialRegion={{ ...location.coordinate, latitudeDelta: 0.01, longitudeDelta: 0.01 }} pointerEvents="none">
            <Marker coordinate={location.coordinate} />
          </MapView>
        </View>

        <View style={{ marginTop: 12, flexDirection: 'row' }}>
          <TouchableOpacity style={[styles.btn, isFav ? styles.fav : null]} onPress={() => toggleFavorite(location)}>
            <Text style={styles.btnText}>{isFav ? 'Remover Favorito' : 'Adicionar Favorito'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btnOutline, { marginLeft: 8 }]} onPress={() => nav.goBack()}>
            <Text style={styles.btnTextOutline}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

/* --- App root com navegação simples (sem react-navigation) --- */
export default function App() {
  const [favorites, setFavorites] = useState([]);
  const nav = useSimpleNav();

  function toggleFavorite(item) {
    setFavorites(prev => {
      const exists = prev.find(i => i.id === item.id);
      if (exists) return prev.filter(i => i.id !== item.id);
      return [item, ...prev];
    });
  }

  const favValue = useMemo(() => ({ favorites, toggleFavorite }), [favorites]);

  const current = nav.current.name;
  const params = nav.current.params || {};

  // tela atual
  let ScreenComponent = null;
  if (current === 'Mapa') ScreenComponent = <MapScreen nav={nav} />;
  else if (current === 'Lista de Locais') ScreenComponent = <ListScreen nav={nav} />;
  else if (current === 'Favoritos') ScreenComponent = <FavoritesScreen nav={nav} />;
  else if (current === 'Dicas Turísticas') ScreenComponent = <TipsScreen nav={nav} />;
  else if (current === 'Sobre') ScreenComponent = <AboutScreen nav={nav} />;
  else if (current === 'Detalhes') ScreenComponent = <DetailsScreen params={params} nav={nav} />;
  else ScreenComponent = <MapScreen nav={nav} />;

  return (
    <FavoritesContext.Provider value={favValue}>
      <SafeAreaView style={styles.app}>
        {/* header com menu oculto por padrão */}
        {current !== 'Detalhes' && <Header nav={nav} title={current} />}
        {ScreenComponent}
        <StatusBar style="auto" />
      </SafeAreaView>
    </FavoritesContext.Provider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: '#fff' },

  header: {
    paddingHorizontal: 12,
    paddingTop: 16, // aumentado para afastar do topo e facilitar toque
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderColor: '#e6e6e6',
    backgroundColor: '#ffffff'
  },
  headerLeft: { width: 52, alignItems: 'flex-start', justifyContent: 'center', paddingTop: 4 },
  headerCenter: { flex: 1, alignItems: 'center', justifyContent: 'flex-start' },
  headerRight: { width: 72, alignItems: 'flex-end', justifyContent: 'center', paddingTop: 6 },
  headerIcon: { fontSize: 24 },
  headerTitle: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  headerFav: { fontSize: 14, color: '#333' },

  /* menu exibido ao abrir o header */
  menuBox: { marginTop: 8, width: '100%', alignItems: 'center' },
  menuRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  menuBtn: { backgroundColor: '#f0f0f0', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6, margin: 4 },
  menuText: { fontSize: 12, fontWeight: '600' },

  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  mapBox: { flex: 1, padding: 8 },
  map: { flex: 1, borderRadius: 6, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', padding: 8 },
  btn: { backgroundColor: '#2f95dc', padding: 10, borderRadius: 6 },
  btnText: { color: '#fff', fontWeight: '600' },
  btnOutline: { backgroundColor: '#666', padding: 10, borderRadius: 6 },
  btnTextOutline: { color: '#fff' },
  item: { flexDirection: 'row', padding: 10, marginVertical: 6, backgroundColor: '#f2f2f2', borderRadius: 6, alignItems: 'center' },
  itemTitle: { fontWeight: '600' },
  itemDesc: { color: '#555' },
  itemRow: { flexDirection: 'row' },
  smallBtn: { backgroundColor: '#ddd', padding: 8, borderRadius: 6, marginLeft: 8 },
  smallBtnText: { fontWeight: '600' },
  fav: { backgroundColor: '#ffd54f' }
});