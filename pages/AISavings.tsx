
import React, { useState } from 'react';
import { AppData, AIReport } from '../types';
import { generateSavingTips } from '../services/geminiService';
import { saveDB, getDB } from '../services/db';
import { Sparkles, Loader2, ArrowRightCircle, TrendingDown } from 'lucide-react';

const AISavings: React.FC<{ db: AppData; onGenerate: () => void }> = ({ db, onGenerate }) => {
  const [loading, setLoading] = useState(false);
  const currentMonth = new Date().toISOString().slice(0, 7);
  const report = db.aiReports.find(r => r.month === currentMonth);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const tips = await generateSavingTips(db.transactions);
      const newReport: AIReport = {
        id: crypto.randomUUID(),
        month: currentMonth,
        tips: tips,
        generatedAt: new Date().toISOString()
      };
      
      const currentDB = getDB();
      currentDB.aiReports = currentDB.aiReports.filter(r => r.month !== currentMonth);
      currentDB.aiReports.unshift(newReport);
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
      {!report && !loading ? (
        <div className="bg-white p-12 rounded-3xl shadow-sm text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center text-amber-500 mb-4 animate-pulse">
            <Sparkles size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">AIが節約プランを提案</h3>
          <p className="text-slate-500 text-sm mb-6">
            過去の支出データを分析して、あなただけの無理のない節約案を作成します。
          </p>
          <button
            onClick={handleGenerate}
            className="px-8 py-3 bg-indigo-600 text-white rounded-full font-bold shadow-lg flex items-center gap-2 hover:bg-indigo-700 active:scale-95 transition-all"
          >
            分析を開始する
          </button>
        </div>
      ) : loading ? (
        <div className="bg-white p-12 rounded-3xl shadow-sm text-center flex flex-col items-center">
          <Loader2 className="animate-spin text-indigo-600 mb-4" size={48} />
          <p className="text-slate-600 font-medium">支出データを詳しく分析中...</p>
          <p className="text-xs text-slate-400 mt-2">数秒かかります</p>
        </div>
      ) : report ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <TrendingDown className="text-green-500" />
              今月の節約提案
            </h3>
            <button onClick={handleGenerate} className="text-xs text-indigo-600 font-medium">更新する</button>
          </div>
          
          {report.tips.map((tip, i) => (
            <div key={i} className="bg-white p-5 rounded-2xl shadow-sm border-l-4 border-indigo-500 space-y-3">
              <div className="flex justify-between items-start">
                <h4 className="font-bold text-slate-800">{tip.title}</h4>
                <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded">
                  推定 -{tip.estimatedSavings.toLocaleString()}円
                </span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg text-xs leading-relaxed text-slate-600">
                <p className="font-semibold text-slate-800 mb-1 italic">根拠:</p>
                {tip.evidence}
              </div>
              <div className="flex items-start gap-2 text-sm text-indigo-700 font-medium">
                <ArrowRightCircle size={16} className="mt-0.5 flex-shrink-0" />
                <p>{tip.action}</p>
              </div>
            </div>
          ))}

          <div className="bg-indigo-600 p-4 rounded-2xl text-white text-center shadow-lg">
            <p className="text-xs text-indigo-100 mb-1">合計見込み節約額</p>
            <p className="text-2xl font-bold">
              {report.tips.reduce((sum, t) => sum + t.estimatedSavings, 0).toLocaleString()}円 / 月
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default AISavings;
