
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, TransactionItem, Category } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const parseReceipt = async (base64Image: string): Promise<Partial<Transaction>> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] } },
          { text: "このレシート画像を詳細に解析してください。1枚のレシート内に複数のカテゴリ（食費、雑貨、薬、消耗品など）が含まれている可能性があるため、各品目(items)ごとに最適なカテゴリーを割り当ててください。カテゴリーは [Food, Dining, Transport, Household, Medical, Consumables, Utilities, Entertainment, Health, Other] から選択してください。品目ごとの名前(name)、金額(amount)、数量(quantity)、カテゴリー(category)を抽出してください。店舗名(merchant)、日付(date: YYYY-MM-DD)、合計金額(amount)も抽出してください。JSON形式で出力してください。" }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          merchant: { type: Type.STRING, description: "店名" },
          date: { type: Type.STRING, description: "購入日 (YYYY-MM-DD)" },
          amount: { type: Type.NUMBER, description: "合計支払い金額" },
          category: { type: Type.STRING, description: "レシート全体の主要カテゴリー" },
          items: {
            type: Type.ARRAY,
            description: "個別の購入商品リスト",
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "商品名" },
                amount: { type: Type.NUMBER, description: "金額" },
                quantity: { type: Type.NUMBER, description: "数量" },
                category: { type: Type.STRING, description: "この品目の個別カテゴリー" }
              },
              required: ["name", "amount", "category"]
            }
          }
        },
        required: ["merchant", "date", "amount", "category", "items"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || '{}');
    return data;
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return {};
  }
};

export const generateSavingTips = async (transactions: Transaction[]) => {
  const summary = transactions.slice(0, 50).map(t => `${t.date}: ${t.merchant} (${t.category}) - ${t.amount}円`).join('\n');
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ parts: [{ text: `以下の家計簿データ（直近）から、節約のための具体策を3〜7個提案してください。根拠(evidence)、具体策(action)、推定節約額(estimatedSavings)を含めてください。JSONで返してください。\n\n${summary}` }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            evidence: { type: Type.STRING },
            action: { type: Type.STRING },
            estimatedSavings: { type: Type.NUMBER }
          }
        }
      }
    }
  });

  return JSON.parse(response.text || '[]');
};

export const generateMealPlanFromItems = async (items: TransactionItem[]) => {
  const itemList = items.map(i => i.name).join(', ');
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [{ parts: [{ text: `以下の購入済み食品リストを参考に、3日分の献立（朝・昼・晩）を提案してください。使った食材も明記してください。JSONで返してください。\n\n${itemList}` }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.NUMBER },
            breakfast: { type: Type.STRING },
            lunch: { type: Type.STRING },
            dinner: { type: Type.STRING },
            usedIngredients: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    }
  });

  return JSON.parse(response.text || '[]');
};
