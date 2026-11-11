import { useI18n } from '../context/I18nContext';

const copy = {
  en: {
    workspace: 'Workspace', media: 'Media', audio: 'Audio', subtitles: 'Subtitles',
    preview: 'Cinema preview', ready: 'Ready when you are', playing: 'Playing', paused: 'Paused',
    eyebrow: 'A SHARED MOMENT. YOUR OWN SOUND.', title: 'Your cinema.', titleAccent: 'In perfect sync.',
    intro: 'One screen. Multiple soundtracks. Bring everyone together, without compromising their experience.',
    openVideo: 'Open a video', drop: 'or drop a video anywhere to begin', local: 'From your device', online: 'YouTube or direct link',
    mediaHint: 'Start with a video, then make it your own.', audioHint: 'A different soundtrack for every listener.', subtitleHint: 'Every word, right on time.',
    routeHint: 'Add soundtracks and choose an output for each listener.', subtitleEmpty: 'Import an SRT file or create subtitles in Subtitle Studio.',
    source: 'SOURCE', outputs: 'AUDIO TRACKS', captions: 'SUBTITLES', none: 'Not added', loaded: 'Loaded',
    localVideo: 'Local video', shortcuts: 'Keyboard shortcuts', playPause: 'Play / pause', seek: 'Seek', fullscreen: 'Fullscreen',
    session: 'YOUR SESSION', footer: 'Made for watching together', welcome: 'A better way to watch together.',
    style: {
      size: 'Size', shadow: 'Shadow', fontSize: 'Font size', text: 'Text colour', backdrop: 'Backdrop', outline: 'Outline', font: 'Font', height: 'Position',
      offset: 'Offset', replace: 'Replace', moreColors: 'More colours', fontDefault: 'Default',
      sizes: { small: 'Small', medium: 'Medium', large: 'Large', xlarge: 'Extra large' },
      backdrops: { none: 'None', dark: 'Dark', darker: 'Darker' },
    },
    accent: { title: 'Accent colour', green: 'Emerald', purple: 'Violet', selected: 'Selected' },
    hud: { back: 'Back 10 seconds', forward: 'Forward 10 seconds', mute: 'Mute', unmute: 'Unmute', volume: 'Volume', position: 'Playback position', fit: 'Fit to screen', fill: 'Fill screen', pip: 'Picture in picture', quality: 'Video quality', openYouTube: 'Open on YouTube' },
  },
  tr: {
    workspace: 'Çalışma alanı', media: 'Medya', audio: 'Ses', subtitles: 'Altyazı',
    preview: 'Sinema ekranı', ready: 'Hazır olduğunda başlayalım', playing: 'Oynatılıyor', paused: 'Duraklatıldı',
    eyebrow: 'AYNI AN. SANA ÖZEL SES.', title: 'Senin sineman.', titleAccent: 'Kusursuz uyum.',
    intro: 'Tek ekran. Farklı sesler. Herkesin kendi dilinde, birlikte izleyebileceği bir deneyim.',
    openVideo: 'Video aç', drop: 'veya başlamak için bir videoyu buraya sürükle', local: 'Cihazından seç', online: 'YouTube veya doğrudan bağlantı',
    mediaHint: 'Bir video ekle, deneyimi kendine göre düzenle.', audioHint: 'Her izleyici için ayrı bir ses.', subtitleHint: 'Her kelime, tam zamanında.',
    routeHint: 'Ses dosyaları ekle, her izleyici için bir çıkış seç.', subtitleEmpty: 'Bir SRT dosyası yükle veya Altyazı Stüdyosu ile oluştur.',
    source: 'KAYNAK', outputs: 'SES PARÇALARI', captions: 'ALTYAZI', none: 'Eklenmedi', loaded: 'Yüklendi',
    localVideo: 'Yerel video', shortcuts: 'Klavye kısayolları', playPause: 'Oynat / duraklat', seek: 'İleri / geri', fullscreen: 'Tam ekran',
    session: 'OTURUMUN', footer: 'Birlikte izlemek için tasarlandı', welcome: 'Birlikte izlemenin yeni yolu.',
    style: {
      size: 'Boyut', shadow: 'Gölge', fontSize: 'Yazı boyutu', text: 'Yazı rengi', backdrop: 'Arka plan', outline: 'Kontur', font: 'Yazı tipi', height: 'Konum',
      offset: 'Kaydırma', replace: 'Değiştir', moreColors: 'Diğer renkler', fontDefault: 'Varsayılan',
      sizes: { small: 'Küçük', medium: 'Orta', large: 'Büyük', xlarge: 'Çok büyük' },
      backdrops: { none: 'Yok', dark: 'Koyu', darker: 'Daha koyu' },
    },
    accent: { title: 'Vurgu rengi', green: 'Zümrüt', purple: 'Menekşe', selected: 'Seçili' },
    hud: { back: '10 saniye geri', forward: '10 saniye ileri', mute: 'Sesi kapat', unmute: 'Sesi aç', volume: 'Ses düzeyi', position: 'Oynatma konumu', fit: 'Ekrana sığdır', fill: 'Ekranı doldur', pip: 'Resim içinde resim', quality: 'Video kalitesi', openYouTube: 'YouTube’da aç' },
  },
  az: {
    workspace: 'İş sahəsi', media: 'Media', audio: 'Səs', subtitles: 'Altyazı',
    preview: 'Kino ekranı', ready: 'Hazır olanda başlayaq', playing: 'Oynadılır', paused: 'Dayandırılıb',
    eyebrow: 'EYNİ AN. SƏNƏ ÖZƏL SƏS.', title: 'Sənin kinon.', titleAccent: 'Mükəmməl uyğunluq.',
    intro: 'Tək ekran. Fərqli səslər. Hər kəsin öz dilində, birlikdə izləyə biləcəyi bir təcrübə.',
    openVideo: 'Video aç', drop: 'və ya başlamaq üçün videonu bura sürüklə', local: 'Cihazından seç', online: 'YouTube və ya birbaşa keçid',
    mediaHint: 'Video əlavə et, təcrübəni özünə uyğun qur.', audioHint: 'Hər izləyici üçün ayrı səs.', subtitleHint: 'Hər söz, tam vaxtında.',
    routeHint: 'Səs faylları əlavə et, hər izləyici üçün çıxış seç.', subtitleEmpty: 'SRT faylı yüklə və ya Altyazı Studiyası ilə yarat.',
    source: 'MƏNBƏ', outputs: 'SƏS TREKLƏRİ', captions: 'ALTYAZI', none: 'Əlavə edilməyib', loaded: 'Yüklənib',
    localVideo: 'Yerli video', shortcuts: 'Klaviatura qısayolları', playPause: 'Oynat / dayandır', seek: 'İrəli / geri', fullscreen: 'Tam ekran',
    session: 'SESSİYAN', footer: 'Birlikdə izləmək üçün hazırlanıb', welcome: 'Birlikdə izləməyin yeni yolu.',
    style: {
      size: 'Ölçü', shadow: 'Kölgə', fontSize: 'Yazı ölçüsü', text: 'Yazı rəngi', backdrop: 'Arxa fon', outline: 'Kontur', font: 'Şrift', height: 'Mövqe',
      offset: 'Sürüşmə', replace: 'Dəyiş', moreColors: 'Digər rənglər', fontDefault: 'Standart',
      sizes: { small: 'Kiçik', medium: 'Orta', large: 'Böyük', xlarge: 'Çox böyük' },
      backdrops: { none: 'Yoxdur', dark: 'Tünd', darker: 'Daha tünd' },
    },
    accent: { title: 'Vurğu rəngi', green: 'Zümrüd', purple: 'Bənövşəyi', selected: 'Seçilib' },
    hud: { back: '10 saniyə geri', forward: '10 saniyə irəli', mute: 'Səsi bağla', unmute: 'Səsi aç', volume: 'Səs səviyyəsi', position: 'Oynatma mövqeyi', fit: 'Ekrana sığdır', fill: 'Ekranı doldur', pip: 'Şəkil içində şəkil', quality: 'Video keyfiyyəti', openYouTube: 'YouTube-da aç' },
  },
  ru: {
    workspace: 'Рабочая область', media: 'Медиа', audio: 'Аудио', subtitles: 'Субтитры',
    preview: 'Киноэкран', ready: 'Всё готово к просмотру', playing: 'Воспроизведение', paused: 'Пауза',
    eyebrow: 'ОБЩИЙ МОМЕНТ. ВАШ СОБСТВЕННЫЙ ЗВУК.', title: 'Ваш кинотеатр.', titleAccent: 'В полном согласии.',
    intro: 'Один экран. Несколько звуковых дорожек. Смотрите вместе, каждый на своём языке.',
    openVideo: 'Открыть видео', drop: 'или перетащите видео, чтобы начать', local: 'С вашего устройства', online: 'YouTube или прямая ссылка',
    mediaHint: 'Добавьте видео и настройте просмотр.', audioHint: 'Своя звуковая дорожка для каждого.', subtitleHint: 'Каждое слово — точно вовремя.',
    routeHint: 'Добавьте дорожки и выберите выход для каждого зрителя.', subtitleEmpty: 'Загрузите SRT или создайте субтитры в студии.',
    source: 'ИСТОЧНИК', outputs: 'АУДИОДОРОЖКИ', captions: 'СУБТИТРЫ', none: 'Не добавлены', loaded: 'Загружены',
    localVideo: 'Локальное видео', shortcuts: 'Горячие клавиши', playPause: 'Воспроизведение / пауза', seek: 'Перемотка', fullscreen: 'Полный экран',
    session: 'ВАШ СЕАНС', footer: 'Для совместного просмотра', welcome: 'Новый способ смотреть вместе.',
    style: {
      size: 'Размер', shadow: 'Тень', fontSize: 'Размер шрифта', text: 'Цвет текста', backdrop: 'Подложка', outline: 'Контур', font: 'Шрифт', height: 'Положение',
      offset: 'Сдвиг', replace: 'Заменить', moreColors: 'Другие цвета', fontDefault: 'По умолчанию',
      sizes: { small: 'Маленький', medium: 'Средний', large: 'Крупный', xlarge: 'Очень крупный' },
      backdrops: { none: 'Нет', dark: 'Тёмная', darker: 'Темнее' },
    },
    accent: { title: 'Цвет акцента', green: 'Изумруд', purple: 'Фиалка', selected: 'Выбран' },
    hud: { back: 'Назад на 10 секунд', forward: 'Вперёд на 10 секунд', mute: 'Выключить звук', unmute: 'Включить звук', volume: 'Громкость', position: 'Позиция воспроизведения', fit: 'Вписать в экран', fill: 'Заполнить экран', pip: 'Картинка в картинке', quality: 'Качество видео', openYouTube: 'Открыть на YouTube' },
  },
};

export function useWorkspaceCopy() {
  const { language } = useI18n();
  return copy[language];
}
