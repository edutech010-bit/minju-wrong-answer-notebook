"use client";

import { useState } from "react";

export interface SimilarProblem {
  question: string;
  choices?: string[];
  answer: string;
  explanation: string;
}

export interface BlankProblem {
  question: string;
  answer: string;
}

export interface AnalysisResult {
  topic: string;
  unit: string;
  concepts: string[];
  conceptSummary: string;
  originalProblem: string;
  similarProblems: SimilarProblem[];
  blankProblems: BlankProblem[];
}

interface ProblemDisplayProps {
  result: AnalysisResult;
  subject: string;
}

export default function ProblemDisplay({ result, subject }: ProblemDisplayProps) {
  const [revealedAnswers, setRevealedAnswers] = useState<Set<string>>(new Set());

  function toggleAnswer(key: string) {
    setRevealedAnswers((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  return (
    <div className="space-y-8 mt-8">
      {/* 분석 결과 */}
      <section className="bg-white rounded-2xl shadow-lg p-6 border-l-8 border-amber-400">
        <h2 className="text-2xl font-bold text-amber-700 mb-4">📊 문제 분석 결과</h2>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-amber-50 rounded-xl p-3">
            <span className="text-xs font-semibold text-amber-600 uppercase tracking-wide">과목</span>
            <p className="text-lg font-bold text-gray-800 mt-1">{subject}</p>
          </div>
          <div className="bg-amber-50 rounded-xl p-3">
            <span className="text-xs font-semibold text-amber-600 uppercase tracking-wide">핵심 주제</span>
            <p className="text-lg font-bold text-gray-800 mt-1">{result.topic}</p>
          </div>
          <div className="bg-amber-50 rounded-xl p-3 col-span-2">
            <span className="text-xs font-semibold text-amber-600 uppercase tracking-wide">단원</span>
            <p className="text-base font-medium text-gray-800 mt-1">{result.unit}</p>
          </div>
        </div>
        <div className="bg-amber-50 rounded-xl p-4 mb-4">
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide mb-2">관련 개념</p>
          <div className="flex flex-wrap gap-2">
            {result.concepts?.map((c, i) => (
              <span key={i} className="bg-amber-200 text-amber-800 px-3 py-1 rounded-full text-sm font-medium">
                {c}
              </span>
            ))}
          </div>
        </div>
        <div className="bg-amber-50 rounded-xl p-4">
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide mb-2">단원 핵심 개념 요약</p>
          <p className="text-gray-700 leading-relaxed">{result.conceptSummary}</p>
        </div>
      </section>

      {/* 유사 문제 */}
      <section className="bg-white rounded-2xl shadow-lg p-6 border-l-8 border-green-400">
        <h2 className="text-2xl font-bold text-green-700 mb-6">✏️ 유사 문제 ({result.similarProblems?.length}개)</h2>
        <div className="space-y-6">
          {result.similarProblems?.map((prob, idx) => (
            <div key={idx} className="border-2 border-green-100 rounded-xl p-5 bg-green-50">
              <p className="font-bold text-gray-800 mb-3">
                <span className="inline-block bg-green-500 text-white rounded-full w-7 h-7 text-center text-sm leading-7 mr-2">
                  {idx + 1}
                </span>
                {prob.question}
              </p>
              {prob.choices && prob.choices.length > 0 && (
                <ul className="space-y-1 mb-3 ml-9">
                  {prob.choices.map((choice, ci) => (
                    <li key={ci} className="text-gray-700">{choice}</li>
                  ))}
                </ul>
              )}
              <button
                onClick={() => toggleAnswer(`sim-${idx}`)}
                className="mt-2 text-sm bg-green-500 hover:bg-green-600 text-white px-4 py-1.5 rounded-full transition-colors"
              >
                {revealedAnswers.has(`sim-${idx}`) ? "정답 숨기기" : "정답 보기"}
              </button>
              {revealedAnswers.has(`sim-${idx}`) && (
                <div className="mt-3 bg-white rounded-lg p-3 border border-green-200">
                  <p className="text-sm font-bold text-green-700">정답: {prob.answer}</p>
                  <p className="text-sm text-gray-600 mt-1">{prob.explanation}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 빈칸 채우기 문제 */}
      <section className="bg-white rounded-2xl shadow-lg p-6 border-l-8 border-blue-400">
        <h2 className="text-2xl font-bold text-blue-700 mb-6">📝 핵심 개념 빈칸 채우기 (10문제)</h2>
        <div className="space-y-4">
          {result.blankProblems?.map((prob, idx) => (
            <div key={idx} className="border-2 border-blue-100 rounded-xl p-4 bg-blue-50">
              <p className="font-medium text-gray-800">
                <span className="inline-block bg-blue-500 text-white rounded-full w-7 h-7 text-center text-sm leading-7 mr-2">
                  {idx + 1}
                </span>
                {prob.question}
              </p>
              <button
                onClick={() => toggleAnswer(`blank-${idx}`)}
                className="mt-2 text-sm bg-blue-500 hover:bg-blue-600 text-white px-4 py-1.5 rounded-full transition-colors"
              >
                {revealedAnswers.has(`blank-${idx}`) ? "정답 숨기기" : "정답 보기"}
              </button>
              {revealedAnswers.has(`blank-${idx}`) && (
                <div className="mt-2 bg-white rounded-lg p-2 border border-blue-200">
                  <p className="text-sm font-bold text-blue-700">정답: {prob.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
