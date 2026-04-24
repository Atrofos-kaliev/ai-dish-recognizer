import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENAI_API_KEY!);

export async function POST(req: Request) {
    try {
        const data = await req.formData();
        const image = data.get("image") as File;

        if (!image) {
            return NextResponse.json({ error: "Image is required" }, { status: 400 });
        }

        const bytes = await image.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

        const prompt = `
      Ты — профессиональный гастрономический гид. Определи блюдо на фото.
      Ответь строго в формате JSON:
      {
        "dishName": "Название блюда",
        "recipe": "Пошаговый рецепт. Пиши просто текстом, используй переносы строк. НЕ ИСПОЛЬЗУЙ жирный шрифт, звездочки, решетки или любые символы разметки Markdown.",
        "history": "Интересная история. Только чистый текст без разметки."
      }
      Язык: русский. Если это не еда, напиши в dishName: "Это не похоже на блюдо".
    `;

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: buffer.toString("base64"),
                    mimeType: image.type,
                },
            },
        ]);

        const response = await result.response;
        const text = response.text();
        const cleanJson = text.replace(/```json|```/g, "").trim();

        return NextResponse.json(JSON.parse(cleanJson));
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Ошибка при распознавании" }, { status: 500 });
    }
}