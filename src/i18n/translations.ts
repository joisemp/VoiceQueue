export type Lang = 'en' | 'hi' | 'kn' | 'ta'

export const SPEECH_LANG: Record<Lang, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
  ta: 'ta-IN',
}

type Dict = Record<string, string>

const en: Dict = {
  greeting: 'Namaste! Where would you like to book your turn?',
  askArea: 'Which area are you in?',
  foundCentres: 'I found three centres. {list} Which one would you like?',
  askService: 'What do you need: blood test, X-ray or consultation?',
  confirmBooking: '{service} at {centre}, token {token}, about {wait} minutes. Shall I confirm?',
  tokenSummary: 'Your token is {token}. {ahead} people ahead, about {wait} minutes.',
  didNotHear: "I didn't hear you. Please say that again.",
  didYouSay: 'Did you say {guess}?',
  noisy: 'It is noisy here. Please move closer to your phone.',
  unclear: 'I can book, check, reschedule or cancel a turn. Which one?',
  peopleAhead: 'There are {ahead} people ahead of you.',
  waitTime: 'About {wait} minutes from now.',
  askReschedule: 'Which evening slot works for you?',
  confirmReschedule: 'Reschedule to {slot}. Shall I confirm?',
  rescheduled: 'Done. Your visit is now at {slot}.',
  confirmCancel: 'Cancel your booking? Please say yes to confirm.',
  cancelled: 'Your booking is cancelled. Say book to start again.',
  turnNear: 'Your turn is near. Please reach {centre} in 10 minutes.',
  confirmed: 'Booking confirmed. Token {token} is ready.',
  tapFallback: 'Please tap an option below, or call the centre.',
  callCentre: 'Call centre',
  yes: 'Yes',
  no: 'No',
  retry: 'Retry',
  chromeHint: 'Voice works best in Chrome. You can still type below.',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
  idle: 'Tap mic',
  firstOne: 'the first one',
  demoMode: 'Demo mode',
  simulateNoise: 'Simulate noise',
  speedUpQueue: 'Speed up queue',
  samplePhrases: 'Sample phrases',
}

const hi: Dict = {
  greeting: 'नमस्ते! आप कहाँ टर्न बुक करना चाहेंगे?',
  askArea: 'आप किस इलाके में हैं?',
  foundCentres: 'मुझे तीन सेंटर मिले। {list} आप कौन सा चाहेंगे?',
  askService: 'आपको क्या चाहिए: ब्लड टेस्ट, एक्स-रे या कंसल्टेशन?',
  confirmBooking: '{centre} में {service}, टोकन {token}, लगभग {wait} मिनट। कन्फर्म करूँ?',
  tokenSummary: 'आपका टोकन {token} है। {ahead} लोग आगे हैं, लगभग {wait} मिनट।',
  didNotHear: 'मैंने सुना नहीं। कृपया फिर से बोलें।',
  didYouSay: 'क्या आपने {guess} कहा?',
  noisy: 'यहाँ शोर है। फ़ोन के पास आएँ।',
  unclear: 'मैं बुक, चेक, रीशेड्यूल या कैंसल कर सकती हूँ। क्या करें?',
  peopleAhead: 'आपके आगे {ahead} लोग हैं।',
  waitTime: 'लगभग {wait} मिनट लगेंगे।',
  askReschedule: 'शाम का कौन सा स्लॉट चाहिए?',
  confirmReschedule: '{slot} पर रीशेड्यूल करें? कन्फर्म?',
  rescheduled: 'हो गया। अब आपका समय {slot} है।',
  confirmCancel: 'बुकिंग कैंसल करें? हाँ बोलकर कन्फर्म करें।',
  cancelled: 'बुकिंग कैंसल हो गई। फिर से बुक कहें।',
  turnNear: 'आपकी बारी नज़दीक है। कृपया 10 मिनट में {centre} पहुँचें।',
  confirmed: 'बुकिंग कन्फर्म। टोकन {token} तैयार है।',
  tapFallback: 'नीचे विकल्प चुनें, या सेंटर को कॉल करें।',
  callCentre: 'सेंटर कॉल करें',
  yes: 'हाँ',
  no: 'नहीं',
  retry: 'फिर से',
  chromeHint: 'वॉइस Chrome में बेहतर चलती है। आप टाइप भी कर सकते हैं।',
  listening: 'सुन रहा हूँ',
  thinking: 'सोच रहा हूँ',
  speaking: 'बोल रहा हूँ',
  idle: 'माइक दबाएँ',
  firstOne: 'पहला वाला',
  demoMode: 'डेमो मोड',
  simulateNoise: 'शोर सिमुलेट',
  speedUpQueue: 'कतार तेज़ करें',
  samplePhrases: 'नमूना वाक्य',
}

const kn: Dict = {
  greeting: 'ನಮಸ್ಕಾರ! ನೀವು ಎಲ್ಲಿ ಟರ್ನ್ ಬುಕ್ ಮಾಡಬೇಕು?',
  askArea: 'ನೀವು ಯಾವ ಪ್ರದೇಶದಲ್ಲಿದ್ದೀರಿ?',
  foundCentres: 'ನಾನು ಮೂರು ಕೇಂದ್ರಗಳನ್ನು ಕಂಡೆ. {list} ಯಾವುದು ಬೇಕು?',
  askService: 'ನಿಮಗೆ ಏನು ಬೇಕು: ಬ್ಲಡ್ ಟೆಸ್ಟ್, ಎಕ್ಸ್-ರೇ ಅಥವಾ ಕನ್ಸಲ್ಟೇಶನ್?',
  confirmBooking: '{centre} ನಲ್ಲಿ {service}, ಟೋಕನ್ {token}, ಸುಮಾರು {wait} ನಿಮಿಷ. ದೃಢೀಕರಿಸಲೇ?',
  tokenSummary: 'ನಿಮ್ಮ ಟೋಕನ್ {token}. {ahead} ಜನ ಮುಂದೆ, ಸುಮಾರು {wait} ನಿಮಿಷ.',
  didNotHear: 'ನಾನು ಕೇಳಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ.',
  didYouSay: 'ನೀವು {guess} ಅಂದಿದ್ದೀರಾ?',
  noisy: 'ಇಲ್ಲಿ ಶಬ್ದವಿದೆ. ದಯವಿಟ್ಟು ಫೋನ್ ಹತ್ತಿರ ಬನ್ನಿ.',
  unclear: 'ನಾನು ಬುಕ್, ಚೆಕ್, ರಿಸ್ಕೆಡ್ಯೂಲ್ ಅಥವಾ ಕ್ಯಾನ್ಸಲ್ ಮಾಡಬಹುದು. ಯಾವುದು?',
  peopleAhead: 'ನಿಮ್ಮ ಮುಂದೆ {ahead} ಜನ ಇದ್ದಾರೆ.',
  waitTime: 'ಸುಮಾರು {wait} ನಿಮಿಷ ಆಗುತ್ತದೆ.',
  askReschedule: 'ಸಂಜೆಯ ಯಾವ ಸ್ಲಾಟ್ ಬೇಕು?',
  confirmReschedule: '{slot} ಗೆ ಬದಲಾಯಿಸಬೇಕೇ? ದೃಢೀಕರಿಸಿ.',
  rescheduled: 'ಆಯ್ತು. ಈಗ ನಿಮ್ಮ ಸಮಯ {slot}.',
  confirmCancel: 'ಬುಕಿಂಗ್ ರದ್ದು ಮಾಡಬೇಕೇ? ಹೌದು ಎಂದು ಹೇಳಿ.',
  cancelled: 'ಬುಕಿಂಗ್ ರದ್ದಾಗಿದೆ. ಮತ್ತೆ ಬುಕ್ ಎನ್ನಿ.',
  turnNear: 'ನಿಮ್ಮ ಸರದಿ ಹತ್ತಿರ. ದಯವಿಟ್ಟು 10 ನಿಮಿಷದಲ್ಲಿ {centre} ಸೇರಿ.',
  confirmed: 'ಬುಕಿಂಗ್ ದೃಢ. ಟೋಕನ್ {token} ಸಿದ್ಧ.',
  tapFallback: 'ಕೆಳಗಿನ ಆಯ್ಕೆ ಒತ್ತಿ, ಅಥವಾ ಕೇಂದ್ರಕ್ಕೆ ಕರೆ ಮಾಡಿ.',
  callCentre: 'ಕೇಂದ್ರಕ್ಕೆ ಕರೆ',
  yes: 'ಹೌದು',
  no: 'ಇಲ್ಲ',
  retry: 'ಮತ್ತೆ',
  chromeHint: 'ಧ್ವನಿ Chrome ನಲ್ಲಿ ಉತ್ತಮ. ನೀವು ಟೈಪ್ ಮಾಡಬಹುದು.',
  listening: 'ಕೇಳುತ್ತಿದೆ',
  thinking: 'ಯೋಚಿಸುತ್ತಿದೆ',
  speaking: 'ಮಾತನಾಡುತ್ತಿದೆ',
  idle: 'ಮೈಕ್ ಒತ್ತಿ',
  firstOne: 'ಮೊದಲನೆಯದು',
  demoMode: 'ಡೆಮೋ ಮೋಡ್',
  simulateNoise: 'ಶಬ್ದ ಸಿಮ್ಯುಲೇಟ್',
  speedUpQueue: 'ಸರದಿ ವೇಗ',
  samplePhrases: 'ಮಾದರಿ ವಾಕ್ಯಗಳು',
}

const ta: Dict = {
  greeting: 'வணக்கம்! எங்கே டர்ன் பதிவு செய்ய விரும்புகிறீர்கள்?',
  askArea: 'நீங்கள் எந்த பகுதியில் இருக்கிறீர்கள்?',
  foundCentres: 'மூன்று மையங்கள் கிடைத்தன. {list} எது வேண்டும்?',
  askService: 'உங்களுக்கு என்ன வேண்டும்: ப்ளட் டெஸ்ட், எக்ஸ்-ரே அல்லது கன்சல்டேஷன்?',
  confirmBooking: '{centre} இல் {service}, டோக்கன் {token}, சுமார் {wait} நிமிடம். உறுதிப்படுத்தவா?',
  tokenSummary: 'உங்கள் டோக்கன் {token}. {ahead} பேர் முன்னால், சுமார் {wait} நிமிடம்.',
  didNotHear: 'கேட்கவில்லை. தயவுசெய்து மீண்டும் சொல்லுங்கள்.',
  didYouSay: 'நீங்கள் {guess} என்று சொன்னீர்களா?',
  noisy: 'இங்கே சத்தம் அதிகம். போனின் அருகில் வாருங்கள்.',
  unclear: 'நான் பதிவு, சரிபார், மாற்று அல்லது ரத்து செய்யலாம். எது?',
  peopleAhead: 'உங்களுக்கு முன் {ahead} பேர் உள்ளனர்.',
  waitTime: 'சுமார் {wait} நிமிடம் ஆகும்.',
  askReschedule: 'மாலை எந்த நேரம் வேண்டும்?',
  confirmReschedule: '{slot} க்கு மாற்றவா? உறுதிப்படுத்தவும்.',
  rescheduled: 'முடிந்தது. இப்போது உங்கள் நேரம் {slot}.',
  confirmCancel: 'பதிவை ரத்து செய்யவா? ஆம் என்று சொல்லுங்கள்.',
  cancelled: 'பதிவு ரத்து செய்யப்பட்டது. மீண்டும் பதிவு சொல்லுங்கள்.',
  turnNear: 'உங்கள் முறை அருகில். தயவுசெய்து 10 நிமிடத்தில் {centre} வந்து சேருங்கள்.',
  confirmed: 'பதிவு உறுதி. டோக்கன் {token} தயார்.',
  tapFallback: 'கீழே உள்ள விருப்பத்தை அழுத்தவும், அல்லது மையத்தை அழைக்கவும்.',
  callCentre: 'மையத்தை அழைக்க',
  yes: 'ஆம்',
  no: 'இல்லை',
  retry: 'மீண்டும்',
  chromeHint: 'குரல் Chrome இல் சிறப்பாக இயங்கும். தட்டச்சு செய்யலாம்.',
  listening: 'கேட்கிறது',
  thinking: 'யோசிக்கிறது',
  speaking: 'பேசுகிறது',
  idle: 'மைக் அழுத்தவும்',
  firstOne: 'முதலாவது',
  demoMode: 'டெமோ மோட்',
  simulateNoise: 'சத்தம் சிமுலேட்',
  speedUpQueue: 'வரிசை வேகம்',
  samplePhrases: 'மாதிரி வாக்கியங்கள்',
}

const TABLES: Record<Lang, Dict> = { en, hi, kn, ta }

export function t(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  const raw = TABLES[lang][key] ?? TABLES.en[key] ?? key
  if (!vars) return raw
  return Object.entries(vars).reduce(
    (s, [k, v]) => s.replaceAll(`{${k}}`, String(v)),
    raw,
  )
}

export function centreListSpeech(
  lang: Lang,
  items: { name: string; distanceKm: number; waitMinutes: number }[],
): string {
  return items
    .map((c) => {
      if (lang === 'hi') return `${c.name}, ${c.distanceKm} किलोमीटर, ${c.waitMinutes} मिनट प्रतीक्षा।`
      if (lang === 'kn') return `${c.name}, ${c.distanceKm} ಕಿಲೋಮೀಟರ್, ${c.waitMinutes} ನಿಮಿಷ ಕಾಯುವಿಕೆ।`
      if (lang === 'ta') return `${c.name}, ${c.distanceKm} கிலோமீட்டர், ${c.waitMinutes} நிமிடம் காத்திருப்பு।`
      return `${c.name}, ${c.distanceKm} kilometres, ${c.waitMinutes} minutes wait.`
    })
    .join(' ')
}
