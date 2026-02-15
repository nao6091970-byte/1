
import React, { useState } from 'react';
import { AppData, Transaction } from '../types';
import { CATEGORIES } from '../constants';
import { Trash2, ChevronDown, ChevronUp, Tag } from 'lucide-react';
import { deleteTransaction } from '../services/db';

const TransactionList: React.FC<{ db: AppData; onUpdate: () => void }> = ({ db, onUpdate }) => {
  const [filter, setFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = filter === 'all' 
    ? db.transactions 
    : db.transactions.filter(t => t.category === filter);

  const handleDelete = (id: string) => {
    if (confirm('この取引を削除しますか？')) {
      deleteTransaction(id);
      onUpdate();
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-4">
      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
            filter === 'all' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200'
          }`}
        >
          すべて
        </button>
        {CATEGORIES.map(cat => (
          <button
            key={cat.value}
            onClick={() => setFilter(cat.value)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              filter === cat.value ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Transaction Items */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            取引がありません
          </div>
        ) : (
          filtered.map(t => (
            <div key={t.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden transition-all">
              <div 
                className="p-4 active:bg-slate-50 cursor-pointer"
                onClick={() => toggleExpand(t.id)}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full text-white font-bold ${CATEGORIES.find(c => c.value === t.category)?.color || 'bg-slate-400'}`}>
                    {CATEGORIES.find(c => c.value === t.category)?.label}
                  </span>
                  <span className="text-xs text-slate-400">{t.date}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-slate-800">{t.merchant}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {t.items?.length > 0 ? `${t.items.length}件の商品` : '商品詳細なし'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className={`font-bold text-lg leading-tight ${t.type === 'income' ? 'text-green-600' : 'text-slate-900'}`}>
                        {t.type === 'income' ? '+' : '-'}{t.amount.toLocaleString()}円
                      </p>
                    </div>
                    {expandedId === t.id ? <ChevronUp size={16} className="text-slate-300" /> : <ChevronDown size={16} className="text-slate-300" />}
                  </div>
                </div>
              </div>

              {/* Expanded details */}
              {expandedId === t.id && (
                <div className="bg-slate-50 px-4 py-3 border-t border-slate-100 space-y-3">
                  {t.items && t.items.length > 0 ? (
                    <div className="space-y-2">
                      {t.items.map((item, i) => (
                        <div key={i} className="flex flex-col py-1 border-b border-slate-200 last:border-0">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-medium text-slate-700">{item.name}</span>
                            <span className="text-xs font-bold text-slate-900">{item.amount.toLocaleString()}円</span>
                          </div>
                          <div className="flex items-center gap-1 mt-0.5">
                            <Tag size={10} className="text-indigo-400" />
                            <span className="text-[10px] text-slate-400">
                              {CATEGORIES.find(c => c.value === item.category)?.label || 'その他'}
                            </span>
                            {item.quantity > 1 && <span className="text-[10px] text-slate-400 ml-1">× {item.quantity}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">内訳はありません</p>
                  )}
                  <div className="flex justify-end pt-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDelete(t.id); }} 
                      className="text-red-400 hover:text-red-600 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider transition-colors"
                    >
                      <Trash2 size={14} /> 削除する
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TransactionList;
