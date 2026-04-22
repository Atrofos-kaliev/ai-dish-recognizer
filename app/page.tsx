"use client";
import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react"; // Импорт генератора QR

export default function DishPage() {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showQR, setShowQR] = useState(false); // Состояние для модалки QR
  const [currentUrl, setCurrentUrl] = useState(""); // URL сайта для QR

  // Получаем текущий URL после загрузки страницы (на клиенте)
  useEffect(() => {
    setCurrentUrl(window.location.href);
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const analyzeDish = async () => {
    if (!image) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("image", image);

    try {
      const res = await fetch("/api/analyze", { method: "POST", body: formData });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      alert("Произошла ошибка при анализе");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setPreview(null);
    setResult(null);
  };

  return (
    <main className="min-h-screen bg-[#FDFCFB] text-slate-800 p-6 flex flex-col items-center relative">

      <button
        onClick={() => setShowQR(true)}
        className="absolute top-6 right-6 p-3 bg-white border border-slate-200 rounded-full shadow-sm hover:bg-slate-50 transition-all active:scale-90"
        title="Показать QR-код"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-slate-600">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
        </svg>
      </button>

      <div className="max-w-lg w-full text-center mt-12 mb-10">
        <h1 className="text-4xl font-light tracking-tight text-slate-900 mb-2">
          AI <span className="font-semibold text-orange-500">Гурман</span>
        </h1>
        <p className="text-slate-500 font-light">Узнайте историю и рецепт вашего блюда</p>
      </div>

      <div className="max-w-md w-full space-y-6">
        {!result && (
          <div className="bg-white p-4 rounded-[32px] shadow-sm border border-slate-100">
            <label className="relative group block w-full h-80 cursor-pointer overflow-hidden rounded-[24px] bg-slate-50 border-2 border-dashed border-slate-200 hover:border-orange-300 transition-all">
              {preview ? (
                <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-16 h-16 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.816-2.175a48.32 48.32 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </svg>
                  </div>
                  <p className="text-slate-600 font-medium">Добавьте фото блюда</p>
                  <p className="text-slate-400 text-xs mt-1">Камера или Галерея</p>
                </div>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            </label>

            <button
              onClick={analyzeDish}
              disabled={!image || loading}
              className="w-full mt-6 py-4 bg-slate-900 text-white rounded-2xl font-medium disabled:bg-slate-200 transition-all active:scale-[0.98] shadow-lg shadow-slate-200"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Анализирую...
                </span>
              ) : "Распознать блюдо"}
            </button>
          </div>
        )}

        {result && (
          <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">{result.dishName}</h2>
            <div className="space-y-8">
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-orange-500">🍳</span>
                  <h3 className="font-semibold text-slate-700 uppercase text-xs tracking-widest">Рецепт</h3>
                </div>
                <p className="text-slate-600 leading-relaxed whitespace-pre-line text-sm">{result.recipe}</p>
              </section>
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-orange-500">📜</span>
                  <h3 className="font-semibold text-slate-700 uppercase text-xs tracking-widest">История</h3>
                </div>
                <p className="text-slate-600 leading-relaxed text-sm">{result.history}</p>
              </section>
            </div>
            <button
              onClick={reset}
              className="w-full mt-10 py-4 border border-slate-200 text-slate-500 rounded-2xl font-medium hover:bg-slate-50 transition-all"
            >
              Попробовать другое блюдо
            </button>
          </div>
        )}
      </div>

      {showQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white p-8 rounded-[40px] shadow-2xl flex flex-col items-center max-w-sm w-full relative animate-in zoom-in-95 duration-300">
            <button
              onClick={() => setShowQR(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="text-xl font-semibold text-slate-900 mb-2">Ваш QR-код</h3>
            <p className="text-slate-500 text-sm text-center mb-8">Отсканируйте, чтобы открыть меню AI-Гурмана</p>

            <div className="p-4 bg-white border-4 border-slate-50 rounded-3xl shadow-inner">
              <QRCodeSVG value={currentUrl} size={200} level="H" includeMargin={false} />
            </div>

            <p className="mt-8 text-xs text-slate-400 font-light text-center break-all max-w-[200px]">
              {currentUrl}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}