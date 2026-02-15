
import React, { useState } from 'react';
import { AppData, MealPlan, TransactionItem } from '../types';
import { generateMealPlanFromItems } from '../services/geminiService';
import { saveDB, getDB } from '../services/db';
import { Utensils, Loader2, Calendar, Coffee, Sun, Moon } from 'lucide-react';

const MealPlanPage: React.FC<{ db: AppData; onGenerate: () => void }> = ({ db, onGenerate }) => {
  const [loading, setLoading] = useState(false);
  const plan = db.mealPlans[0]; // Just show the latest

  const handleGenerate = async () => {
    setLoading(true);
    try {
      // Get food items from recent transactions
      const foodItems: TransactionItem[] = [];
      db.transactions
        .filter(t => t.category === 'Food')
        .slice(0, 5) // Recent 5 food receipts
        .forEach(t => foodItems.push(...t.items));

      if (foodItems.length === 0) {
        alert("食品の購入履歴が見当たらないため、一般的な献立を作成します。");
      }

      const plans = await generateMealPlanFromItems(foodItems);
      const newPlan: MealPlan = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        plans: plans
      };

      const currentDB = getDB();
      currentDB.mealPlans.unshift(newPlan);
      saveDB(currentDB);
      onGenerate();
    } catch (e) {
      alert("生成に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {!plan && !loading ? (
        <div className="bg-white p-12 rounded-3xl shadow-sm text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mb-4 animate-bounce">
            <Utensils size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">冷蔵庫の食材で献立作成</h3>
          <p className="text-slate-500 text-sm mb-6">
            直近で購入した食品から、3日分のバランス良い献立を提案します。
          </p>
          <button
            onClick={handleGenerate}
            className="px-8 py-3 bg-emerald-600 text-white rounded-full font-bold shadow-lg flex items-center gap-2"
          >
            献立を作成する
          </button>
        </div>
      ) : loading ? (
        <div className="bg-white p-12 rounded-3xl shadow-sm text-center flex flex-col items-center">
          <Loader2 className="animate-spin text-emerald-600 mb-4" size={48} />
          <p className="text-slate-600 font-medium">食材を組み合わせて献立を作成中...</p>
        </div>
      ) : plan ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="text-emerald-500" />
              3日間の献立プラン
            </h3>
            <button onClick={handleGenerate} className="text-xs text-emerald-600 font-medium">新しく作る</button>
          </div>

          {plan.plans.map((day, idx) => (
            <div key={idx} className="bg-white rounded-2xl shadow-sm border border-emerald-100 overflow-hidden">
              <div className="bg-emerald-500 px-4 py-2 text-white font-bold flex items-center gap-2">
                <span>Day {day.day}</span>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex gap-3">
                  <div className="text-amber-500"><Coffee size={18} /></div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Breakfast</p>
                    <p className="text-sm text-slate-700">{day.breakfast}</p>
                  </div>
                </div>
                <div className="flex gap-3 border-t border-slate-50 pt-3">
                  <div className="text-orange-500"><Sun size={18} /></div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Lunch</p>
                    <p className="text-sm text-slate-700">{day.lunch}</p>
                  </div>
                </div>
                <div className="flex gap-3 border-t border-slate-50 pt-3">
                  <div className="text-indigo-500"><Moon size={18} /></div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">Dinner</p>
                    <p className="text-sm text-slate-700">{day.dinner}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1">
                  {day.usedIngredients.map((ing, i) => (
                    <span key={i} className="bg-slate-100 text-slate-500 text-[9px] px-1.5 py-0.5 rounded">
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default MealPlanPage;
