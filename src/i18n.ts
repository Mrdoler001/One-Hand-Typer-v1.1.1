import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      "app_title": "One-Hand Typer",
      "level": "Level",
      "accuracy": "Accuracy",
      "wpm": "WPM",
      "time": "Time",
      "reset": "Reset",
      "history": "Session History",
      "no_history": "No sessions recorded yet.",
      "language": "Language",
      "profile": "Profile",
      "start_typing": "Start typing to begin...",
      "session_complete": "Session Complete!",
      "press_enter_to_continue": "Press Enter to continue",
      "clear_history": "Clear History",
      "custom_text": "Custom Text",
      "generate": "Generate",
      "saga_map": "Saga Map",
      "free_practice": "Free Practice",
      "next_level": "Next Level",
      "search_levels": "Search levels..."
    }
  },
  vn: {
    translation: {
      "app_title": "Gõ Một Tay",
      "level": "Cấp độ",
      "accuracy": "Độ chính xác",
      "wpm": "Tốc độ (WPM)",
      "time": "Thời gian",
      "reset": "Làm lại",
      "history": "Lịch sử phiên",
      "no_history": "Chưa có phiên nào được ghi lại.",
      "language": "Ngôn ngữ",
      "profile": "Hồ sơ",
      "start_typing": "Bắt đầu gõ để luyện tập...",
      "session_complete": "Hoàn thành phiên!",
      "press_enter_to_continue": "Nhấn Enter để tiếp tục",
      "clear_history": "Xóa lịch sử",
      "custom_text": "Văn bản tùy chỉnh",
      "generate": "Tạo",
      "saga_map": "Bản Đồ Saga",
      "free_practice": "Luyện Tập Tự Do",
      "next_level": "Màn Tiếp Theo",
      "search_levels": "Tìm kiếm màn chơi..."
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en", // default language
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
