export const englishWords = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "I",
  "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
  "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
  "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
  "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
  "people", "into", "year", "your", "good", "some", "could", "them", "see", "other",
  "than", "then", "now", "look", "only", "come", "its", "over", "think", "also",
  "back", "after", "use", "two", "how", "our", "work", "first", "well", "way",
  "even", "new", "want", "because", "any", "these", "give", "day", "most", "us"
];

export const vietnameseWords = [
  "và", "của", "là", "có", "trong", "được", "cho", "với", "không", "các",
  "một", "những", "để", "người", "khi", "đã", "này", "đến", "sẽ", "từ",
  "nhiều", "về", "ra", "làm", "cũng", "phải", "như", "thì", "đó", "chỉ",
  "năm", "sau", "còn", "lại", "thấy", "hơn", "trên", "đi", "nói", "mới",
  "việc", "rất", "thể", "biết", "vào", "nhà", "nhưng", "đang", "lên", "hai",
  "nhất", "ngày", "bị", "lớn", "hay", "có thể", "trước", "cùng", "nước", "tháng",
  "lúc", "đều", "mình", "gì", "nơi", "khác", "nào", "bởi", "tại", "qua",
  "đây", "rồi", "lại", "tới", "mọi", "cách", "cả", "ai", "đưa", "chưa",
  "tốt", "vì", "nhau", "đầu", "cao", "thêm", "cần", "mang", "đặt", "thời gian"
];

// Left hand keys for level 1
export const leftHandKeys = "qwert asdfg zxcvb 12345".split("");

// Right hand keys mapped to left hand for level 2
export const rightHandKeys = "yuiop hjkl; nm,./ 67890".split("");

export function generateWords(levelType: string, count: number = 8, selectedKeys: string[] = [], complexity: number = 1): string {
  let words: string[] = [];
  
  // If no keys selected but it's a selective mode, provide default keys based on complexity
  let activeKeys = selectedKeys;
  if (activeKeys.length === 0 && levelType.startsWith('selective_')) {
    const progression = [
      "asdfg".split(""),
      "asdfgqwert".split(""),
      "asdfgqwertzxcvb".split(""),
      "asdfgqwertzxcvbhjkl;".split(""),
      "asdfgqwertzxcvbhjkl;yuiop".split(""),
      "asdfgqwertzxcvbhjkl;yuiopnm,./".split("")
    ];
    // Complexity is 1 to 5, map to progression index 0 to 5
    const index = Math.min(progression.length - 1, Math.max(0, complexity - 1));
    activeKeys = progression[index];
  }

  if (levelType.startsWith('selective_') && activeKeys.length > 0) {
    const removeAccents = (str: string) => {
      return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
    };

    const isSubset = (word: string, isVietnamese: boolean = false) => {
      const checkWord = isVietnamese ? removeAccents(word).toLowerCase() : word.toLowerCase();
      for (let char of checkWord) {
        if (!activeKeys.includes(char)) return false;
      }
      return true;
    };

    switch (levelType) {
      case 'selective_random':
        for (let i = 0; i < count; i++) {
          let word = "";
          let len = Math.floor(Math.random() * (3 + complexity)) + 3; // 3 to (6+complexity) chars
          for (let j = 0; j < len; j++) {
            word += activeKeys[Math.floor(Math.random() * activeKeys.length)];
          }
          words.push(word);
        }
        break;
      case 'selective_words':
      case 'selective_en_sentences':
        const validEnWords = englishWords.filter(w => isSubset(w, false));
        if (validEnWords.length === 0) {
          return "not enough keys selected for english words";
        }
        for (let i = 0; i < count; i++) {
          words.push(validEnWords[Math.floor(Math.random() * validEnWords.length)]);
        }
        break;
      case 'selective_vn_words':
        const validVnWords = vietnameseWords.filter(w => isSubset(w, true));
        if (validVnWords.length === 0) {
          return "not enough keys selected for vietnamese words";
        }
        for (let i = 0; i < count; i++) {
          words.push(validVnWords[Math.floor(Math.random() * validVnWords.length)]);
        }
        break;
    }
    return words.join(" ");
  }

  // Fallback for old selectedKeys logic (if any)
  if (selectedKeys.length > 0 && !levelType.startsWith('selective_')) {
    for (let i = 0; i < count; i++) {
      let word = "";
      let len = Math.floor(Math.random() * 4) + 3; // 3 to 6 chars
      for (let j = 0; j < len; j++) {
        word += selectedKeys[Math.floor(Math.random() * selectedKeys.length)];
      }
      words.push(word);
    }
    return words.join(" ");
  }

  switch (levelType) {
    case 'english':
      for (let i = 0; i < count; i++) {
        words.push(englishWords[Math.floor(Math.random() * englishWords.length)]);
      }
      break;
    case 'vietnamese':
      for (let i = 0; i < count; i++) {
        words.push(vietnameseWords[Math.floor(Math.random() * vietnameseWords.length)]);
      }
      break;
    case 'isolation':
      // Generate random strings using left hand keys
      for (let i = 0; i < count; i++) {
        let word = "";
        let len = Math.floor(Math.random() * 4) + 3; // 3 to 6 chars
        for (let j = 0; j < len; j++) {
          word += leftHandKeys[Math.floor(Math.random() * leftHandKeys.length)];
        }
        words.push(word);
      }
      break;
    case 'layer':
      // Generate random strings using right hand keys
      for (let i = 0; i < count; i++) {
        let word = "";
        let len = Math.floor(Math.random() * 4) + 3; // 3 to 6 chars
        for (let j = 0; j < len; j++) {
          word += rightHandKeys[Math.floor(Math.random() * rightHandKeys.length)];
        }
        words.push(word);
      }
      break;
    default:
      words = ["test", "string"];
  }
  return words.join(" ");
}
