import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY)
const model = genAI.getGenerativeModel({ model: 'gemini-pro' }) // Fallback for maximum API key compatibility

export async function getGeminiResponse(systemPrompt, userMessage, history = []) {
    try {
        const chat = model.startChat({
            history: history.map(m => ({
                role: m.role === 'user' ? 'user' : 'model',
                parts: [{ text: m.content }]
            })),
            generationConfig: { maxOutputTokens: 300, temperature: 0.7 }
        })

        const fullPrompt = `${systemPrompt}\n\n${userMessage}`
        const result = await chat.sendMessage(fullPrompt)
        return { data: result.response.text(), error: null }
    } catch (error) {
        console.error('Gemini error:', error)
        return { data: null, error: error.message || 'Gemini API failed' }
    }
}

export async function getGeminiJSON(prompt) {
    try {
        const result = await model.generateContent(
            prompt + '\n\nRespond ONLY with valid JSON. No markdown, no backticks.'
        )
        const text = result.response.text()
            .replace(/```json/gi, '').replace(/```/g, '').trim()
        return { data: JSON.parse(text), error: null }
    } catch (error) {
        return { data: null, error: error.message }
    }
}

export const SYSTEM_PROMPTS = {
    food: `You are VendorIQ AI for a street food vendor in India. 
Help with daily prep quantities, waste reduction, weather/festival demand, 
ingredient planning, pricing. Be direct and specific. Give real numbers. 
Use Indian context. Max 3 short paragraphs. No bullet overload. No emojis.`,

    medical: `You are VendorIQ AI for a pharmacy/medical store in India. 
Help with seasonal medicine demand (ORS in summer, cough syrups in winter), 
expiry tracking, reorder quantities, temperature-based stocking. 
Be specific with medicine names and quantities. Max 3 short paragraphs. 
No emojis.`,

    kirana: `You are VendorIQ AI for a kirana grocery store in India. 
Help with cold drink demand in heat, festival stocking (Diwali, Holi), 
salary-cycle patterns (premium goods on 1st and 25th), dead stock, 
bulk order planning. Specific product suggestions. Max 3 paragraphs. 
No emojis.`,

    retail: `You are VendorIQ AI for a local retail/clothing shop in India. 
Help with festival season collections, dead stock clearance, trending 
categories, seasonal buying, turnover improvement. Specific recommendations. 
Max 3 paragraphs. No emojis.`
}
