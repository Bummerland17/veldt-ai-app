/**
 * Memory Service
 * Stores facts about the user in localStorage (web/dev) or SQLite (native Android).
 * Falls back gracefully so the app works in browser during development.
 */

import type { MemoryFact } from '../types';

const STORAGE_KEY = 'veldt_memory_facts';

// ─── Storage helpers (localStorage fallback) ─────────────────────────────────

function loadFacts(): MemoryFact[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFacts(facts: MemoryFact[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(facts));
}

// ─── Public API ──────────────────────────────────────────────────────────────

export function getAllFacts(): MemoryFact[] {
  return loadFacts();
}

export function getFactsByCategory(category: MemoryFact['category']): MemoryFact[] {
  return loadFacts().filter(f => f.category === category);
}

export function upsertFact(fact: Omit<MemoryFact, 'id' | 'createdAt' | 'updatedAt'>): MemoryFact {
  const facts = loadFacts();
  const existing = facts.find(f => f.key.toLowerCase() === fact.key.toLowerCase());

  if (existing) {
    Object.assign(existing, {
      ...fact,
      updatedAt: Date.now(),
    });
    saveFacts(facts);
    return existing;
  }

  const newFact: MemoryFact = {
    ...fact,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  facts.push(newFact);
  saveFacts(facts);
  return newFact;
}

export function deleteFact(id: string): void {
  const facts = loadFacts().filter(f => f.id !== id);
  saveFacts(facts);
}

export function clearAllFacts(): void {
  saveFacts([]);
}

/**
 * Build a compact memory context string to inject into the AI system prompt.
 * Keeps it under ~400 tokens.
 */
export function buildMemoryContext(): string {
  const facts = loadFacts();
  if (facts.length === 0) return '';

  const lines = facts
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 30)
    .map(f => `- [${f.category}] ${f.key}: ${f.value}`);

  return `\n\nWhat I know about you:\n${lines.join('\n')}`;
}

/**
 * Parse AI response for memory-worthy facts and store them.
 * The AI is instructed to emit memory tags like: <remember category="work" key="company">Acme Corp</remember>
 */
export function extractAndStoreMemories(aiResponse: string): void {
  const pattern = /<remember\s+category="([^"]+)"\s+key="([^"]+)">([\s\S]*?)<\/remember>/g;
  let match;
  while ((match = pattern.exec(aiResponse)) !== null) {
    const [, category, key, value] = match;
    upsertFact({
      category: category as MemoryFact['category'],
      key: key.trim(),
      value: value.trim(),
      confidence: 0.9,
      source: 'ai_inferred',
    });
  }
}

/**
 * Strip memory tags from AI response before displaying to user.
 */
export function stripMemoryTags(text: string): string {
  return text.replace(/<remember[\s\S]*?<\/remember>/g, '').trim();
}
