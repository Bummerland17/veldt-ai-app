import React, { useState, useEffect } from 'react';
import { Brain, Plus, Trash2, Edit3, Check, X, Tag } from 'lucide-react';
import { getAllFacts, upsertFact, deleteFact, clearAllFacts } from '../services/memory';
import type { MemoryFact } from '../types';

const CATEGORY_COLORS: Record<MemoryFact['category'], string> = {
  personal:   'bg-blue-500/20 text-blue-300 border-blue-500/30',
  work:       'bg-veldt-gold/20 text-veldt-gold border-veldt-gold/30',
  preference: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  schedule:   'bg-veldt-olive/20 text-veldt-olive border-veldt-olive/30',
  goal:       'bg-veldt-success/20 text-veldt-success border-veldt-success/30',
  other:      'bg-veldt-elevated text-veldt-text-dim border-veldt-border',
};

const CATEGORIES: MemoryFact['category'][] = [
  'personal', 'work', 'preference', 'schedule', 'goal', 'other',
];

export default function Memory() {
  const [facts, setFacts] = useState<MemoryFact[]>([]);
  const [filter, setFilter] = useState<MemoryFact['category'] | 'all'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newCategory, setNewCategory] = useState<MemoryFact['category']>('personal');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  function reload() {
    setFacts(getAllFacts());
  }

  useEffect(() => { reload(); }, []);

  const filtered = filter === 'all'
    ? facts
    : facts.filter(f => f.category === filter);

  function startEdit(fact: MemoryFact) {
    setEditingId(fact.id);
    setEditValue(fact.value);
  }

  function saveEdit(fact: MemoryFact) {
    upsertFact({ ...fact, value: editValue });
    setEditingId(null);
    reload();
  }

  function handleDelete(id: string) {
    deleteFact(id);
    reload();
  }

  function handleAdd() {
    if (!newKey.trim() || !newValue.trim()) return;
    upsertFact({
      category: newCategory,
      key: newKey.trim(),
      value: newValue.trim(),
      confidence: 1.0,
      source: 'user_stated',
    });
    setNewKey('');
    setNewValue('');
    setShowAdd(false);
    reload();
  }

  function handleClearAll() {
    clearAllFacts();
    setShowClearConfirm(false);
    reload();
  }

  return (
    <div className="flex flex-col h-full bg-veldt-bg overflow-y-auto">
      <div className="px-4 pt-6 pb-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Brain size={20} className="text-veldt-olive" />
            <h2 className="text-veldt-text font-semibold">Memory</h2>
            <span className="text-veldt-text-dim text-xs bg-veldt-surface border border-veldt-border px-2 py-0.5 rounded-full">
              {facts.length} facts
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAdd(!showAdd)}
              className="w-9 h-9 rounded-xl bg-veldt-gold/10 border border-veldt-gold/30 flex items-center justify-center text-veldt-gold active:scale-95 transition-all"
            >
              <Plus size={16} />
            </button>
            {facts.length > 0 && (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="w-9 h-9 rounded-xl bg-veldt-surface border border-veldt-border flex items-center justify-center text-veldt-text-dim hover:text-veldt-danger hover:border-veldt-danger transition-colors active:scale-95"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>

        <p className="text-veldt-text-dim text-xs mb-4">
          What Veldt AI remembers about you. Automatically updated during conversations.
        </p>

        {/* Add fact panel */}
        {showAdd && (
          <div className="bg-veldt-surface border border-veldt-gold/30 rounded-xl p-4 mb-4">
            <h3 className="text-veldt-text text-sm font-medium mb-3">Add a fact</h3>
            <div className="space-y-2">
              <select
                value={newCategory}
                onChange={e => setNewCategory(e.target.value as MemoryFact['category'])}
                className="w-full bg-veldt-elevated border border-veldt-border text-veldt-text text-sm rounded-lg px-3 py-2 outline-none"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
              <input
                value={newKey}
                onChange={e => setNewKey(e.target.value)}
                placeholder="Key (e.g. 'company', 'timezone')"
                className="w-full bg-veldt-elevated border border-veldt-border text-veldt-text text-sm rounded-lg px-3 py-2 outline-none placeholder-veldt-text-dim"
              />
              <input
                value={newValue}
                onChange={e => setNewValue(e.target.value)}
                placeholder="Value (e.g. 'Acme Corp', 'PST')"
                className="w-full bg-veldt-elevated border border-veldt-border text-veldt-text text-sm rounded-lg px-3 py-2 outline-none placeholder-veldt-text-dim"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleAdd}
                  className="flex-1 py-2 bg-veldt-gold text-veldt-bg text-sm font-medium rounded-lg active:scale-95"
                >
                  Add
                </button>
                <button
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 bg-veldt-elevated border border-veldt-border text-veldt-text-dim text-sm rounded-lg active:scale-95"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Clear confirm */}
        {showClearConfirm && (
          <div className="bg-veldt-danger/10 border border-veldt-danger/30 rounded-xl p-4 mb-4">
            <p className="text-veldt-text text-sm mb-3">Clear all memories? This can't be undone.</p>
            <div className="flex gap-2">
              <button onClick={handleClearAll} className="px-4 py-2 bg-veldt-danger text-white text-sm rounded-lg active:scale-95">
                Clear All
              </button>
              <button onClick={() => setShowClearConfirm(false)} className="px-4 py-2 bg-veldt-surface border border-veldt-border text-veldt-text-dim text-sm rounded-lg active:scale-95">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Category filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {(['all', ...CATEGORIES] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                filter === cat
                  ? 'bg-veldt-gold text-veldt-bg border-veldt-gold'
                  : 'bg-veldt-surface border-veldt-border text-veldt-text-dim'
              }`}
            >
              {cat === 'all' ? `All (${facts.length})` : cat}
            </button>
          ))}
        </div>

        {/* Facts list */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            <Brain size={40} className="text-veldt-border mb-3" />
            <p className="text-veldt-text-dim text-sm">No memories yet</p>
            <p className="text-veldt-text-dim text-xs mt-1">
              Start chatting — Veldt AI will remember important things automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(fact => (
              <div key={fact.id} className="bg-veldt-surface border border-veldt-border rounded-xl px-4 py-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${CATEGORY_COLORS[fact.category]}`}>
                        {fact.category}
                      </span>
                      <span className="text-veldt-text-dim text-xs font-medium">{fact.key}</span>
                      {fact.source === 'ai_inferred' && (
                        <span className="text-veldt-text-dim text-xs opacity-60">✦ AI</span>
                      )}
                    </div>
                    {editingId === fact.id ? (
                      <div className="flex gap-2 mt-1">
                        <input
                          value={editValue}
                          onChange={e => setEditValue(e.target.value)}
                          className="flex-1 bg-veldt-elevated border border-veldt-gold/40 text-veldt-text text-sm rounded-lg px-2 py-1 outline-none"
                          autoFocus
                        />
                        <button onClick={() => saveEdit(fact)} className="text-veldt-success"><Check size={16} /></button>
                        <button onClick={() => setEditingId(null)} className="text-veldt-text-dim"><X size={16} /></button>
                      </div>
                    ) : (
                      <p className="text-veldt-text text-sm">{fact.value}</p>
                    )}
                  </div>
                  {editingId !== fact.id && (
                    <div className="flex gap-1 flex-shrink-0">
                      <button onClick={() => startEdit(fact)} className="w-7 h-7 flex items-center justify-center text-veldt-text-dim hover:text-veldt-gold">
                        <Edit3 size={13} />
                      </button>
                      <button onClick={() => handleDelete(fact.id)} className="w-7 h-7 flex items-center justify-center text-veldt-text-dim hover:text-veldt-danger">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
