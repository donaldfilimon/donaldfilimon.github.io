export type PageIndexKind = "System" | "Service" | "Principle";

export type PageIndexRecord = {
  kind: PageIndexKind;
  title: string;
  text: string;
  target: string;
};

export type IndexedRecord = PageIndexRecord & {
  vector: Float32Array;
};

export type PageIndex = {
  dimension: number;
  docs: IndexedRecord[];
  idf: Map<number, number>;
};

export type PageIndexResult = {
  doc: PageIndexRecord;
  score: number;
};

export const PAGE_INDEX_DIMENSION = 1024;
export const PAGE_INDEX_MIN_SCORE = 0.12;

export const SUGGESTED_QUERIES = [
  "vector memory",
  "native macOS editor",
  "agent orchestration",
  "GPU simulation",
  "hardening and validation",
  "provenance",
] as const;

function fnv1a(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function featureSlot(value: string) {
  const slot = fnv1a(value) % PAGE_INDEX_DIMENSION;
  const sign = (fnv1a(`s:${value}`) & 1) === 0 ? 1 : -1;
  return { slot, sign };
}

function collectFeatures(text: string) {
  const features = new Map<number, number>();
  const words = text.toLowerCase().normalize("NFKC").match(/[a-z0-9]+/g) ?? [];
  const add = (value: string, weight: number) => {
    const { slot, sign } = featureSlot(value);
    features.set(slot, (features.get(slot) ?? 0) + sign * weight);
  };
  for (const word of words) {
    add(`w:${word}`, 1);
    if (word.length >= 3) {
      for (let start = 0; start <= word.length - 3; start += 1) {
        add(`t:${word.slice(start, start + 3)}`, 0.35);
      }
    }
  }
  for (const [slot, value] of [...features]) {
    if (value === 0) features.delete(slot);
  }
  return features;
}

function normalizeVector(vector: Float32Array) {
  let magnitude = 0;
  for (const value of vector) magnitude += value * value;
  if (magnitude === 0) return vector;
  const scale = 1 / Math.sqrt(magnitude);
  for (let index = 0; index < vector.length; index += 1) {
    vector[index] *= scale;
  }
  return vector;
}

export function buildPageIndex(records: readonly PageIndexRecord[]): PageIndex {
  const counts = records.map((record) => collectFeatures(`${record.title} ${record.text}`));

  const documentFrequency = new Map<number, number>();
  for (const features of counts) {
    for (const slot of features.keys()) {
      documentFrequency.set(slot, (documentFrequency.get(slot) ?? 0) + 1);
    }
  }

  const idf = new Map<number, number>();
  const total = Math.max(records.length, 1);
  for (const [slot, frequency] of documentFrequency) {
    idf.set(slot, Math.log((total + 1) / (frequency + 1)) + 1);
  }

  const docs: IndexedRecord[] = records.map((record, index) => {
    const vector = new Float32Array(PAGE_INDEX_DIMENSION);
    for (const [slot, value] of counts[index]) {
      vector[slot] = value * (idf.get(slot) ?? 1);
    }
    return { ...record, vector: normalizeVector(vector) };
  });

  return { dimension: PAGE_INDEX_DIMENSION, docs, idf };
}

export function searchPageIndex(
  index: PageIndex,
  query: string,
  limit = 6,
): PageIndexResult[] {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const features = collectFeatures(trimmed);
  const queryVector = new Float32Array(index.dimension);
  for (const [slot, value] of features) {
    queryVector[slot] = value * (index.idf.get(slot) ?? 1);
  }
  normalizeVector(queryVector);
  if (queryVector.every((value) => value === 0)) return [];

  const normalizedQuery = trimmed.toLowerCase();
  const queryWords = normalizedQuery.match(/[a-z0-9]+/g) ?? [];
  if (queryWords.length === 0) return [];

  return index.docs
    .map((doc, order) => {
      let score = 0;
      for (let slot = 0; slot < index.dimension; slot += 1) {
        if (queryVector[slot] !== 0) score += queryVector[slot] * doc.vector[slot];
      }
      const haystack = `${doc.title} ${doc.text}`.toLowerCase();
      const sharesWord = queryWords.some(
        (word) => word.length >= 2 && haystack.includes(word),
      );
      return {
        order,
        doc: { kind: doc.kind, title: doc.title, text: doc.text, target: doc.target },
        score: sharesWord ? score : 0,
      };
    })
    .filter((result) => result.score >= PAGE_INDEX_MIN_SCORE)
    .sort((left, right) => right.score - left.score || left.order - right.order)
    .slice(0, limit)
    .map(({ doc, score }) => ({ doc, score: Math.min(1, Math.max(0, score)) }));
}
