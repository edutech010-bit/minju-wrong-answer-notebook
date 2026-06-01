"use client";

import { useState } from "react";
import SubjectSelector from "@/components/SubjectSelector";
import ImageUploader from "@/components/ImageUploader";
import ProblemDisplay, { AnalysisResult } from "@/components/ProblemDisplay";

const PROBLEM_COUNTS = [3, 5, 7, 10];

export default function Home() {
  const [subject, setSubject] = useState("국어");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [problemCount, setProblemCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleImageSelect(file: File, preview: string) {
    setImageFile(file);
    setImagePreview(preview);
    setResult(null);
    setError(null);
  }

  async function handleGenerate() {
    if (!imageFile) {
      setError("문제 사진을 먼저 업로드해주세요.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", imageFile);
      formData.append("subject", subject);
      formData.append("count", String(problemCount));

      const res = await fetch("/api/analyze", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "서버 오류가 발생했습니다.");
      }

      setResult(data as AnalysisResult);
      setTimeout(() => {
        document.getElementById("result-section")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-yellow-100">
      <div className="flex min-h-screen">

        {/* 왼쪽 캐릭터 */}
        <div className="hidden lg:block w-56 xl:w-72 flex-shrink-0 sticky top-0 h-screen overflow-hidden">
          <img
            src="/hongjaeyeol.png"
            alt="홍재열"
            className="absolute bottom-0 left-0 w-full h-full object-cover object-top select-none pointer-events-none drop-shadow-2xl"
            style={{ transform: "scaleX(-1)" }}
          />
        </div>

        {/* 중앙 콘텐츠 */}
        <div className="flex-1 py-8 px-4 min-w-0">
          {/* 헤더 */}
          <header className="text-center mb-10">
            <div className="inline-block bg-amber-400 rounded-full px-4 py-1 text-sm font-bold text-white mb-3 shadow">
              Made by 홍재열
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-amber-700 drop-shadow-sm">
              📒 민주의 오답노트
            </h1>
            <p className="text-amber-600 mt-2 text-lg">
              문제 사진을 올리면 AI가 유사 문제를 만들어드려요!
            </p>
          </header>

      <div className="max-w-3xl mx-auto space-y-8">
        {/* 과목 선택 */}
        <section className="bg-white/70 rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-amber-700 mb-4 flex items-center gap-2">
            <span className="bg-amber-400 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">1</span>
            과목 선택
          </h2>
          <SubjectSelector selected={subject} onSelect={setSubject} />
        </section>

        {/* 사진 업로드 */}
        <section className="bg-white/70 rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-amber-700 mb-4 flex items-center gap-2">
            <span className="bg-amber-400 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">2</span>
            문제 사진 업로드
          </h2>
          <ImageUploader onImageSelect={handleImageSelect} preview={imagePreview} />
        </section>

        {/* 문제 개수 선택 */}
        <section className="bg-white/70 rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-amber-700 mb-4 flex items-center gap-2">
            <span className="bg-amber-400 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">3</span>
            생성할 문제 개수
          </h2>
          <div className="flex gap-3 flex-wrap">
            {PROBLEM_COUNTS.map((count) => (
              <button
                key={count}
                onClick={() => setProblemCount(count)}
                className={`
                  px-6 py-3 rounded-xl text-lg font-bold border-2 transition-all duration-200
                  ${
                    problemCount === count
                      ? "bg-amber-500 text-white border-amber-600 shadow-md scale-105"
                      : "bg-white text-gray-700 border-amber-300 hover:bg-amber-50"
                  }
                `}
              >
                {count}문제
              </button>
            ))}
          </div>
        </section>

        {/* 오류 메시지 */}
        {error && (
          <div className="bg-red-50 border-2 border-red-300 rounded-xl p-4 text-red-700 font-medium">
            ⚠️ {error}
          </div>
        )}

        {/* 문제 생성 버튼 */}
        <div className="flex justify-center">
          <button
            onClick={handleGenerate}
            disabled={loading || !imageFile}
            className={`
              px-12 py-5 rounded-2xl text-2xl font-extrabold shadow-xl
              transition-all duration-200 border-4
              ${
                loading || !imageFile
                  ? "bg-gray-300 text-gray-500 border-gray-400 cursor-not-allowed"
                  : "bg-amber-500 hover:bg-amber-600 text-white border-amber-600 hover:shadow-2xl hover:-translate-y-1 active:translate-y-0"
              }
            `}
          >
            {loading ? (
              <span className="flex items-center gap-3">
                <svg className="animate-spin w-6 h-6" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                AI가 분석 중...
              </span>
            ) : (
              "✨ 문제 생성하기"
            )}
          </button>
        </div>

        {/* 결과 */}
        {result && (
          <div id="result-section">
            <ProblemDisplay result={result} subject={subject} />
          </div>
        )}

        {/* 푸터 */}
        <footer className="text-center py-8 text-amber-600 text-sm">
          <p className="font-bold">민주의 오답노트 © 2024 | Made with ❤️ by 홍재열</p>
          <p className="mt-1 opacity-70">AI 기반 맞춤형 문제 생성 서비스</p>
        </footer>
      </div>
        </div>{/* 중앙 콘텐츠 끝 */}

        {/* 오른쪽 캐릭터 */}
        <div className="hidden lg:block w-56 xl:w-72 flex-shrink-0 sticky top-0 h-screen overflow-hidden">
          <img
            src="/hongjaeyeol.png"
            alt="홍재열"
            className="absolute bottom-0 right-0 w-full h-full object-cover object-top select-none pointer-events-none drop-shadow-2xl"
          />
        </div>

      </div>{/* flex 끝 */}
    </main>
  );
}
