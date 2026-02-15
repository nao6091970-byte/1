
import React from 'react';
import { AppData } from '../types';
import { CATEGORIES } from '../constants';

const PriceComparison: React.FC<{ db: AppData }> = ({ db }) => {
  // 統計ロジックの修正: 品目ごとのカテゴリで集計
  // stats[merchant][category] = { total, count }
  const stats: Record<string, Record<string, { total: number; count: number }>> = {};

  db.transactions.forEach(t => {
    if (t.type === 'expense') {
      const merchant = t.merchant || '不明な店舗';
      if (!stats[merchant]) stats[merchant] = {};

      if (t.items && t.items.length > 0) {
        t.items.forEach(item => {
          const cat = item.category || t.category || 'Other';
          if (!stats[merchant][cat]) stats[merchant][cat] = { total: 0, count: 0 };
          stats[merchant][cat].total += item.amount;
          stats[merchant][cat].count += 1;
        });
      } else {
        const cat = t.category || 'Other';
        if (!stats[merchant][cat]) stats[merchant][cat] = { total: 0, count: 0 };
        stats[merchant][cat].total += t.amount;
        stats[merchant][cat].count += 1;
      }
    }
  });

  const categoriesWithData = CATEGORIES.filter(c => 
    db.transactions.some(t => 
      t.category === c.value || (t.items && t.items.some(item => item.category === c.value))
    )
  ).filter(c => c.value !== 'Income');

  return (
    <div className="space-y-6">
      <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl text-indigo-800 text-sm">
        <p>💡 レシート内の各商品のカテゴリ設定に基づき、店舗ごとの「1点あたりの平均価格」を比較しています。</p>
      </div>

      {categoriesWithData.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-sm">
          比較データがまだありません
        </div>
      ) : (
        categoriesWithData.map(cat => {
          const merchants = Object.entries(stats)
            .map(([name, catStats]) => ({ 
              name, 
              avg: catStats[cat.value] ? catStats[cat.value].total / catStats[cat.value].count : 0 
            }))
            .filter(m => m.avg > 0)
            .sort((a, b) => a.avg - b.avg);

          if (merchants.length === 0) return null;

          return (
            <div key={cat.value} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                <span className={`w-2 h-4 rounded-full ${cat.color}`}></span>
                {cat.label} の平均単価比較
              </h3>
              <div className="space-y-4">
                {merchants.map((m, i) => (
                  <div key={m.name}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-slate-600">{m.name}</span>
                      <span className="font-bold text-slate-800">{Math.round(m.avg).toLocaleString()}円</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div 
                        className={`h-full ${cat.color} opacity-80 rounded-full transition-all duration-500`} 
                        style={{ width: `${(m.avg / merchants[merchants.length - 1].avg) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default PriceComparison;
