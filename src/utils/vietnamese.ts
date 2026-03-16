export function validateVietnameseWord(input: string, target: string): boolean {
  if (input === target) return true;

  // Extract punctuation from the end of target and input
  const puncRegex = /[.,!?;:]+$/;
  const targetPuncMatch = target.match(puncRegex);
  const inputPuncMatch = input.match(puncRegex);
  
  const targetPunc = targetPuncMatch ? targetPuncMatch[0] : '';
  const inputPunc = inputPuncMatch ? inputPuncMatch[0] : '';
  
  if (targetPunc !== inputPunc) return false;

  const cleanTarget = target.replace(puncRegex, '');
  const cleanInput = input.replace(puncRegex, '');

  if (cleanInput === cleanTarget) return true;

  const removeAccents = (str: string) => {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  };

  const baseTarget = removeAccents(cleanTarget).toLowerCase();
  let baseInput = '';
  let modifiers = '';

  // A better approach: generate all valid Telex/VNI sequences for the target word and check if input matches one of them.
  // Or, just use a mapping of Vietnamese characters to their Telex/VNI components.
  const charMap: Record<string, string[]> = {
    'á': ['as', 'a1'], 'à': ['af', 'a2'], 'ả': ['ar', 'a3'], 'ã': ['ax', 'a4'], 'ạ': ['aj', 'a5'],
    'ă': ['aw', 'a8'], 'ắ': ['aws', 'aw1', 'a8s', 'a81'], 'ằ': ['awf', 'aw2', 'a8f', 'a82'], 'ẳ': ['awr', 'aw3', 'a8r', 'a83'], 'ẵ': ['awx', 'aw4', 'a8x', 'a84'], 'ặ': ['awj', 'aw5', 'a8j', 'a85'],
    'â': ['aa', 'a6'], 'ấ': ['aas', 'aa1', 'a6s', 'a61'], 'ầ': ['aaf', 'aa2', 'a6f', 'a62'], 'ẩ': ['aar', 'aa3', 'a6r', 'a63'], 'ẫ': ['aax', 'aa4', 'a6x', 'a64'], 'ậ': ['aaj', 'aa5', 'a6j', 'a65'],
    'đ': ['dd', 'd9'],
    'é': ['es', 'e1'], 'è': ['ef', 'e2'], 'ẻ': ['er', 'e3'], 'ẽ': ['ex', 'e4'], 'ẹ': ['ej', 'e5'],
    'ê': ['ee', 'e6'], 'ế': ['ees', 'ee1', 'e6s', 'e61'], 'ề': ['eef', 'ee2', 'e6f', 'e62'], 'ể': ['eer', 'ee3', 'e6r', 'e63'], 'ễ': ['eex', 'ee4', 'e6x', 'e64'], 'ệ': ['eej', 'ee5', 'e6j', 'e65'],
    'í': ['is', 'i1'], 'ì': ['if', 'i2'], 'ỉ': ['ir', 'i3'], 'ĩ': ['ix', 'i4'], 'ị': ['ij', 'i5'],
    'ó': ['os', 'o1'], 'ò': ['of', 'o2'], 'ỏ': ['or', 'o3'], 'õ': ['ox', 'o4'], 'ọ': ['oj', 'o5'],
    'ô': ['oo', 'o6'], 'ố': ['oos', 'oo1', 'o6s', 'o61'], 'ồ': ['oof', 'oo2', 'o6f', 'o62'], 'ổ': ['oor', 'oo3', 'o6r', 'o63'], 'ỗ': ['oox', 'oo4', 'o6x', 'o64'], 'ộ': ['ooj', 'oo5', 'o6j', 'o65'],
    'ơ': ['ow', 'o7'], 'ớ': ['ows', 'ow1', 'o7s', 'o71'], 'ờ': ['owf', 'ow2', 'o7f', 'o72'], 'ở': ['owr', 'ow3', 'o7r', 'o73'], 'ỡ': ['owx', 'ow4', 'o7x', 'o74'], 'ợ': ['owj', 'ow5', 'o7j', 'o75'],
    'ú': ['us', 'u1'], 'ù': ['uf', 'u2'], 'ủ': ['ur', 'u3'], 'ũ': ['ux', 'u4'], 'ụ': ['uj', 'u5'],
    'ư': ['uw', 'u7'], 'ứ': ['uws', 'uw1', 'u7s', 'u71'], 'ừ': ['uwf', 'uw2', 'u7f', 'u72'], 'ử': ['uwr', 'uw3', 'u7r', 'u73'], 'ữ': ['uwx', 'uw4', 'u7x', 'u74'], 'ự': ['uwj', 'uw5', 'u7j', 'u75'],
    'ý': ['ys', 'y1'], 'ỳ': ['yf', 'y2'], 'ỷ': ['yr', 'y3'], 'ỹ': ['yx', 'y4'], 'ỵ': ['yj', 'y5'],
  };

  // Extract all required components from the target word
  let requiredBaseChars: string[] = [];
  let requiredModifiers: string[] = [];
  
  for (let char of cleanTarget.toLowerCase()) {
    if (charMap[char]) {
      // It's a Vietnamese character with modifiers
      const baseChar = removeAccents(char);
      requiredBaseChars.push(baseChar);
      
      // Determine what modifiers are needed
      const options = charMap[char][0]; // e.g., 'aws' for 'ắ'
      for (let i = 1; i < options.length; i++) {
        requiredModifiers.push(options[i]); // 'w', 's'
      }
    } else {
      requiredBaseChars.push(char);
    }
  }

  // Now check if the input contains the base characters in order, and the modifiers anywhere
  let inputBaseIndex = 0;
  let inputModifiers: string[] = [];
  let inputBaseChars: string[] = [];

  for (let char of cleanInput.toLowerCase()) {
    if (inputBaseIndex < requiredBaseChars.length && char === requiredBaseChars[inputBaseIndex]) {
      inputBaseChars.push(char);
      inputBaseIndex++;
    } else {
      inputModifiers.push(char);
    }
  }

  if (inputBaseIndex !== requiredBaseChars.length) return false;

  // Check if the input modifiers match the required modifiers (allowing VNI/Telex equivalents)
  const standardModifiers = inputModifiers.map(m => {
    if (m === '1') return 's';
    if (m === '2') return 'f';
    if (m === '3') return 'r';
    if (m === '4') return 'x';
    if (m === '5') return 'j';
    if (m === '6') return 'a'; // hat
    if (m === '7') return 'w'; // hook
    if (m === '8') return 'w'; // breve
    if (m === '9') return 'd'; // đ
    return m;
  }).sort().join('');

  const targetStandardModifiers = requiredModifiers.map(m => {
    if (m === 'a' || m === 'e' || m === 'o') return 'a'; // hat represented by 'a' for simplicity
    return m;
  }).sort().join('');

  return standardModifiers === targetStandardModifiers;
}
