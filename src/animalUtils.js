export const ANIMALS = [
  { id: 'dog', label: 'Chó', english: 'Dog', emoji: '🐶', color: 'blue', traits: 'Bốn chân, mõm thường dài, tai có thể cụp hoặc vểnh.' },
  { id: 'cat', label: 'Mèo', english: 'Cat', emoji: '🐱', color: 'pink', traits: 'Bốn chân, tai nhọn, thường có đuôi dài và ria mép.' },
  { id: 'chicken', label: 'Gà', english: 'Chicken', emoji: '🐓', color: 'yellow', traits: 'Hai chân, có mỏ và thường có mào.' },
  { id: 'duck', label: 'Vịt', english: 'Duck', emoji: '🦆', color: 'green', traits: 'Hai chân, mỏ dẹt và bàn chân có màng.' }
];

export function normalizeLabel(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function mapAnimalClass(label = '') {
  const key = normalizeLabel(label);
  const words = key.split(' ');
  if (['dog', 'dogs', 'cho', 'puppy', 'canine'].some((word) => words.includes(word))) return 'dog';
  if (['cat', 'cats', 'meo', 'kitten', 'feline'].some((word) => words.includes(word))) return 'cat';
  if (['chicken', 'chickens', 'hen', 'rooster', 'ga'].some((word) => words.includes(word))) return 'chicken';
  if (['duck', 'ducks', 'vit', 'duckling'].some((word) => words.includes(word))) return 'duck';
  if (['other', 'others', 'khac', 'unknown', 'none'].some((word) => words.includes(word)) || key.includes('khong xac dinh')) return 'other';
  return 'other';
}

export function analyzePredictions(predictions, threshold = 0.7) {
  if (!Array.isArray(predictions) || predictions.length === 0) {
    return { status: 'error', animal: null, top: null, predictions: [], message: 'Mô hình chưa trả về kết quả.' };
  }

  const sorted = [...predictions]
    .map((item) => ({
      className: item.className ?? item.label ?? 'Không rõ',
      probability: Number(item.probability ?? item.confidence ?? 0),
      animalId: mapAnimalClass(item.className ?? item.label ?? '')
    }))
    .sort((a, b) => b.probability - a.probability);

  const top = sorted[0];
  if (top.animalId === 'other' && top.probability >= threshold) {
    return { status: 'unknown', animal: null, top, predictions: sorted, message: 'Hình ảnh này không thuộc 4 nhóm động vật đã học.' };
  }
  if (top.probability < threshold) {
    return { status: 'uncertain', animal: null, top, predictions: sorted, message: 'AI Buddy chưa đủ chắc chắn. Em hãy thử ảnh rõ hơn nhé!' };
  }
  if (top.animalId === 'other') {
    return { status: 'unknown', animal: null, top, predictions: sorted, message: 'AI Buddy chưa nhận ra hình ảnh này.' };
  }
  const animal = ANIMALS.find((item) => item.id === top.animalId);
  return { status: 'success', animal, top, predictions: sorted, message: `AI Buddy đoán đây là ${animal.label.toLowerCase()}!` };
}

export function modelBaseUrl(value = '') {
  let url = value.trim();
  if (!url) return '';
  url = url.replace(/model\.json(\?.*)?$/i, '');
  url = url.replace(/metadata\.json(\?.*)?$/i, '');
  return url.endsWith('/') ? url : `${url}/`;
}

export function formatPercent(value = 0) {
  return `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`;
}
