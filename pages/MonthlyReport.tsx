
import React, { useState, useMemo } from 'react';
import { AppData, Category } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { CATEGORIES } from '../constants';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Minus, Filter } from 'lucide-react';

const MonthlyReport: React.FC<{ db: AppData }> = ({ db }) => {
  // 表示月の管理 (YYYY-MM)
  const [viewMonth, setViewMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedCategories, setSelectedCategories] = useState<Category[]>(CATEGORIES.map(c => c.value));

  // 月移動のロジック
  const changeMonth = (offset: number) => {
    const [year, month] = viewMonth.split('-').map(Number);
    const date = new Date(year, month - 1 + offset, 1);
    setViewMonth(date.toISOString().slice(0, 7));
  };

  // 前月の文字列を取得
  const prevMonth = useMemo(() => {
    const [year, month] = viewMonth.split('-').map(Number);
    const date = new Date(year, month - 2, 1);
    return date.toISOString().slice(0, 7);
  }, [viewMonth]);

  // 指定した月のカテゴリ別合計を計算する関数
  const getCategoryStats = (targetMonth: string) => {
    const monthTrans = db.transactions.filter(t => t.date.startsWith(targetMonth) && t.type === 'expense');
    const stats: Record<string, number> = {};

    monthTrans.forEach(t => {
      if (t.items && t.items.length > 0) {
        t.items.forEach(item => {
          const cat = item.category || t.category || 'Other';
          stats[cat] = (stats[cat] || 0) + item.amount;
        });
      } else {
        const cat = t.category || 'Other';
        stats[cat] = (stats[cat] || 0) + t.amount;
      }
    });
    return stats;
  };

  const currentStats = useMemo(() => getCategoryStats(viewMonth), [db, viewMonth]);
  const previousStats = useMemo(() => getCategoryStats(prevMonth), [db, prevMonth]);

  // カテゴリごとの詳細データ（増減含む）
  const categoryDetails = useMemo(() => {
    return CATEGORIES
      .filter(c => c.value !== 'Income')
      .map(cat => {
        const current = currentStats[cat.value] || 0;
        const previous = previousStats[cat.value] || 0;
        const diff = current - previous;
        const percent = previous === 0 ? (current > 0 ? 100 : 0) : Math.round((diff / previous) * 100);

        return {
          ...cat,
          amount: current,
          prevAmount: previous,
          diff,
          percent
        };
      })
      .filter(d => selectedCategories.includes(d.value as Category)) // 選択されたカテゴリのみ表示
      .filter(d => d.amount > 0 || d.prevAmount > 0) // データがあるもののみ
      .sort((a, b) => b.amount - a.amount);
  }, [currentStats, previousStats, selectedCategories]);

  const totalCurrent = categoryDetails.reduce((sum, d) => sum + d.amount, 0);
  const totalPrev = categoryDetails.reduce((sum, d) => sum + d.prevAmount, 0);
  const totalDiff = totalCurrent - totalPrev;
  const totalPercent = totalPrev === 0 ? (totalCurrent > 0 ? 100 : 0) : Math.round((totalDiff / totalPrev) * 100);

  // カテゴリ選択のトグル
  const toggleCategory = (val: Category) => {
    if (selectedCategories.includes(val)) {
      if (selectedCategories.length > 1) {
        setSelectedCategories(selectedCategories.filter(c => c !== val));
      }
    } else {
      setSelectedCategories([...selectedCategories, val]);
    }
  };

  const past12Months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (11 - i));
    const m = d.toISOString().slice(0, 7);
    const trans = db.transactions.filter(t => t.date.startsWith(m));
    const inc = trans.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const exp = trans.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    return { name: m.slice(5), income: inc, expense: exp };
  });

  const colorMap: Record<string, string> = {
    'green-500': '#22c55e',
    'orange-500': '#f97316',
    'blue-500': '#3b82f6',
    'pink-400': '#f472b6',
    'red-400': '#f87171',
    'teal-500': '#14b8a6',
    'yellow-500': '#eab308',
    'purple-500': '#a855f7',
    'red-600': '#dc2626',
    'indigo-500': '#6366f1',
    'gray-500': '#6b7280'
  };

  return (
    <div className="space-y-6">
      {/* 月選択ナビゲーション */}
      <div className="bg-white px-4 py-3 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
        <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mb-1">分析対象月</p>
          <h2 className="text-lg font-black text-slate-800">{viewMonth.replace('-', '年')}月</h2>
        </div>
        <button onClick={() => changeMonth(1)} className="p-2 hover:bg-slate-50 rounded-full text-slate-400">
          <ChevronRight size={20} />
        </button>
      </div>

      {/* カテゴリフィルタ */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 px-1 text-slate-500">
          <Filter size={14} />
          <span className="text-[10px] font-bold uppercase tracking-wider">カテゴリ絞り込み</span>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.filter(c => c.value !== 'Income').map(cat => (
            <button
              key={cat.value}
              onClick={() => toggleCategory(cat.value)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold whitespace-nowrap border transition-all ${
                selectedCategories.includes(cat.value)
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-white text-slate-400 border-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* 今月の支出サマリー */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div className="flex justify-between items-start mb-6">
          <div className="space-y-1">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">支出合計</h3>
            <p className="text-4xl font-black text-slate-800">{totalCurrent.toLocaleString()}<span className="text-sm ml-1 font-normal">円</span></p>
          </div>
          {totalPrev > 0 && (
            <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold ${totalDiff > 0 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
              {totalDiff > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {Math.abs(totalPercent)}%
            </div>
          )}
        </div>

        <div className="space-y-6">
          {categoryDetails.length === 0 ? (
            <p className="text-center py-8 text-slate-400 text-sm italic">この条件に一致するデータはありません</p>
          ) : (
            categoryDetails.map((data, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-end">
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full`} style={{ backgroundColor: colorMap[data.color.replace('bg-', '')] || '#cbd5e1' }}></span>
                    <div>
                      <span className="text-sm font-bold text-slate-700">{data.label}</span>
                      <div className="flex items-center gap-1 mt-0.5">
                        <span className="text-[10px] text-slate-400 font-medium">{Math.round((data.amount / totalCurrent) * 100)}%</span>
                        {data.prevAmount > 0 && (
                          <span className={`flex items-center gap-0.5 text-[10px] font-bold ${data.diff > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                            {data.diff > 0 ? <TrendingUp size={10} /> : data.diff < 0 ? <TrendingDown size={10} /> : <Minus size={10} />}
                            {Math.abs(data.diff).toLocaleString()}円
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-black text-slate-800 block leading-tight">{data.amount.toLocaleString()}円</span>
                    <span className="text-[9px] text-slate-400 uppercase font-bold">前月: {data.prevAmount.toLocaleString()}円</span>
                  </div>
                </div>
                <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{ 
                      width: `${(data.amount / totalCurrent) * 100}%`,
                      backgroundColor: colorMap[data.color.replace('bg-', '')] || '#cbd5e1'
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 推移グラフ */}
      <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-1">過去12ヶ月の全体トレンド</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={past12Months} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
              <YAxis fontSize={10} axisLine={false} tickLine={false} tickFormatter={(val) => `${val/1000}k`} />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', fontSize: '11px' }}
                formatter={(value: number) => [`${value.toLocaleString()}円`]}
              />
              <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={8} />
              <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={8} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">収入</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">支出</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyReport;
