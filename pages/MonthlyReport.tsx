
import React from 'react';
import { AppData } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CATEGORIES } from '../constants';

const MonthlyReport: React.FC<{ db: AppData }> = ({ db }) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthTrans = db.transactions.filter(t => t.date.startsWith(currentMonth));
  
  // カテゴリごとの集計ロジック：品目ごとのカテゴリを優先
  const categoryData = CATEGORIES.map(cat => {
    let totalAmount = 0;

    monthTrans.forEach(t => {
      if (t.type === 'expense') {
        if (t.items && t.items.length > 0) {
          // 品目がある場合は、各品目のカテゴリを確認
          t.items.forEach(item => {
            if (item.category === cat.value) {
              totalAmount += item.amount;
            } else if (!item.category && t.category === cat.value) {
              // 品目にカテゴリがない場合のフォールバック
              totalAmount += item.amount;
            }
          });
        } else if (t.category === cat.value) {
          // 品目自体がない取引（手入力など）
          totalAmount += t.amount;
        }
      }
    });

    return { 
      name: cat.label, 
      value: totalAmount, 
      color: cat.color.replace('bg-', '') 
    };
  })
  .filter(d => d.value > 0)
  .sort((a, b) => b.value - a.value); // 金額順にソート

  const totalExpense = categoryData.reduce((sum, d) => sum + d.value, 0);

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
      {/* 今月のカテゴリ別支出リスト */}
      <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">今月の支出合計</h3>
            <p className="text-3xl font-black text-slate-800">{totalExpense.toLocaleString()}<span className="text-sm ml-1 font-normal">円</span></p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-slate-400 font-bold uppercase">{currentMonth}</p>
          </div>
        </div>

        <div className="space-y-5">
          {categoryData.length === 0 ? (
            <p className="text-center py-8 text-slate-400 text-sm italic">今月の支出データがありません</p>
          ) : (
            categoryData.map((data, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between items-end">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full`} style={{ backgroundColor: colorMap[data.color] || '#cbd5e1' }}></span>
                    <span className="text-sm font-bold text-slate-700">{data.name}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{Math.round((data.value / totalExpense) * 100)}%</span>
                  </div>
                  <span className="text-sm font-black text-slate-800">{data.value.toLocaleString()}円</span>
                </div>
                <div className="w-full bg-slate-50 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ 
                      width: `${(data.value / totalExpense) * 100}%`,
                      backgroundColor: colorMap[data.color] || '#cbd5e1'
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 棒グラフでの比較表示 */}
      <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 px-2">過去12ヶ月の推移</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={past12Months} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
              <YAxis fontSize={10} axisLine={false} tickLine={false} tickFormatter={(val) => `${val/1000}k`} />
              <Tooltip 
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '12px' }}
                formatter={(value: number) => [`${value.toLocaleString()}円`]}
              />
              <Bar dataKey="income" fill="#22c55e" radius={[3, 3, 0, 0]} barSize={8} />
              <Bar dataKey="expense" fill="#ef4444" radius={[3, 3, 0, 0]} barSize={8} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 mt-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            <span className="text-[10px] text-slate-500 font-bold">収入</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500"></span>
            <span className="text-[10px] text-slate-500 font-bold">支出</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyReport;
