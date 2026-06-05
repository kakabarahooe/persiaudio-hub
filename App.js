import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, FlatList } from 'react-native';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';

const Tab = createBottomTabNavigator();

const books = [
  { id: 1, title: "شازده کوچولو", lang: "fa", category: "داستان", text: "در روز اول مثل خیلی از آدم‌ها من هم فکر می‌کردم که او یک آدم معمولی است...", audio: "" },
  { id: 2, title: "The Little Prince", lang: "en", category: "داستان", text: "It was the time when the Little Prince...", audio: "" },
  { id: 3, title: "JavaScript: The Good Parts", lang: "en", category: "برنامه‌نویسی", text: "Chapter 1: Good Parts of JavaScript. JavaScript is a language with many flaws...", audio: "" },
  { id: 4, title: "پایتون برای همه", lang: "fa", category: "برنامه‌نویسی", text: "فصل اول: مقدمات زبان پایتون. پایتون زبانی ساده و قدرتمند است...", audio: "" },
  { id: 5, title: "Clean Code", lang: "en", category: "برنامه‌نویسی", text: "Chapter 1: Clean Code principles by Robert C. Martin...", audio: "" },
  { id: 6, title: "گلستان سعدی", lang: "fa", category: "ادبی", text: "بسم الله الرحمن الرحیم. الا یا ایها الساقی ادر کاسا و ناولها...", audio: "" },
  { id: 7, title: "1984", lang: "en", category: "رمان", text: "It was a bright cold day in April...", audio: "" },
  { id: 8, title: "React Native in Action", lang: "en", category: "برنامه‌نویسی", text: "Building mobile apps with React Native...", audio: "" },
  { id: 9, title: "الأمير الصغير", lang: "ar", category: "داستان", text: "كان يوماً عادياً...", audio: "" },
  { id: 10, title: "Python Crash Course", lang: "en", category: "برنامه‌نویسی", text: "Introduction to Python programming...", audio: "" },
  // می‌تونی اینجا کتاب‌های بیشتری اضافه کنی
];

function Library({ navigation, categoryFilter = null }) {
  const [search, setSearch] = useState('');
  const [lang, setLang] = useState('all');

  const filtered = books.filter(b => 
    (!categoryFilter || b.category === categoryFilter) &&
    (lang === 'all' || b.lang === lang) &&
    b.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📚 کتابخانه چندزبانه</Text>
      
      <TextInput style={styles.search} placeholder="جستجو در کتاب‌ها..." value={search} onChangeText={setSearch} />
      
      <View style={styles.filters}>
        {['all', 'fa', 'en', 'ar'].map(l => (
          <TouchableOpacity key={l} onPress={() => setLang(l)} style={[styles.langBtn, lang === l && styles.active]}>
            <Text style={{color: lang === l ? '#fff' : '#cbd5e1'}}>
              {l === 'all' ? 'همه' : l === 'fa' ? 'فارسی' : l === 'en' ? 'English' : 'عربی'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id.toString()}
        renderItem={({item}) => (
          <TouchableOpacity style={styles.bookCard} onPress={() => navigation.navigate('Reader', { book: item })}>
            <Text style={styles.bookTitle}>{item.title}</Text>
            <Text style={styles.info}>{item.category} • {item.lang === 'fa' ? 'فارسی' : item.lang === 'en' ? 'انگلیسی' : 'عربی'}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

function Reader({ route }) {
  const { book } = route.params;
  const [mode, setMode] = useState('read');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const speakText = async () => {
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    Speech.speak(book.text.substring(0, 500), {
      language: book.lang === 'fa' ? 'fa-IR' : book.lang === 'ar' ? 'ar-SA' : 'en-US',
      pitch: 1.0,
      rate: 0.9,
    });
    setTimeout(() => setIsSpeaking(false), 10000); // تقریبی
  };

  const playAudio = async () => {
    // اگر فایل صوتی واقعی داشتی استفاده کن، иначе TTS
    if (isPlaying && sound) {
      await sound.pauseAsync();
      setIsPlaying(false);
    } else {
      const { sound: newSound } = await Audio.Sound.createAsync({
        uri: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
      });
      setSound(newSound);
      await newSound.playAsync();
      setIsPlaying(true);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.bookTitleBig}>{book.title}</Text>
      
      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, mode==='read'&&styles.activeTab]} onPress={()=>setMode('read')}>
          <Text>📖 خواندن</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, mode==='listen'&&styles.activeTab]} onPress={()=>setMode('listen')}>
          <Text>🎧 شنیدن</Text>
        </TouchableOpacity>
      </View>

      {mode === 'read' ? (
        <ScrollView style={styles.reader}>
          <Text style={[styles.text, {textAlign: book.lang==='fa' || book.lang==='ar' ? 'right' : 'left'}]}>
            {book.text}
          </Text>
        </ScrollView>
      ) : (
        <View style={styles.player}>
          <TouchableOpacity style={styles.playBtn} onPress={speakText}>
            <Text style={{fontSize: 70}}>{isSpeaking ? '⏹️' : '🔊'}</Text>
          </TouchableOpacity>
          <Text style={{color: '#fff', marginTop: 10}}>TTS - خواندن با صدا ({book.lang === 'fa' ? 'فارسی' : 'English'})</Text>
          
          <TouchableOpacity style={[styles.playBtn, {marginTop: 30}]} onPress={playAudio}>
            <Text style={{fontSize: 50}}>{isPlaying ? '⏸️' : '▶️'}</Text>
          </TouchableOpacity>
          <Text style={{color: '#fff'}}>پخش فایل صوتی نمونه</Text>
        </View>
      )}
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={{ headerShown: false, tabBarStyle: { backgroundColor: '#0f172a' } }}>
        <Tab.Screen 
          name="Library" 
          component={Library} 
          options={{ tabBarIcon: ({color}) => <Ionicons name="library" size={24} color={color} /> }} 
        />
        <Tab.Screen 
          name="Programming" 
          component={Library} 
          initialParams={{categoryFilter: "برنامه‌نویسی"}} 
          options={{ tabBarIcon: ({color}) => <Ionicons name="code" size={24} color={color} /> }} 
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 15 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginVertical: 15 },
  search: { backgroundColor: '#1e2937', color: '#fff', padding: 14, borderRadius: 12, marginBottom: 12 },
  filters: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 15, flexWrap: 'wrap' },
  langBtn: { paddingVertical: 8, paddingHorizontal: 18, backgroundColor: '#334155', borderRadius: 20 },
  active: { backgroundColor: '#3b82f6' },
  bookCard: { backgroundColor: '#1e2937', padding: 18, borderRadius: 16, marginBottom: 12 },
  bookTitle: { color: '#fff', fontSize: 18, fontWeight: '600' },
  bookTitleBig: { fontSize: 24, color: '#fff', textAlign: 'center', marginVertical: 20 },
  info: { color: '#94a3b8', marginTop: 4 },
  tabs: { flexDirection: 'row', marginBottom: 20, backgroundColor: '#1e2937', borderRadius: 12, padding: 4 },
  tab: { flex: 1, padding: 14, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: '#3b82f6' },
  reader: { flex: 1 },
  text: { color: '#e2e8f0', fontSize: 17, lineHeight: 30 },
  player: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  playBtn: { marginVertical: 20 }
});