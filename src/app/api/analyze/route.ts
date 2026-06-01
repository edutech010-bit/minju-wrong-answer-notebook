import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SUBJECT_CONTEXT: Record<string, string> = {
  국어: "중학교 국어 (문법, 문학, 읽기, 쓰기, 듣기/말하기)",
  영어: "중학교 영어 (문법, 독해, 어휘, 듣기)",
  수학: "중학교 수학 (수와 연산, 문자와 식, 함수, 기하, 확률과 통계)",
  과학: "중학교 과학 (물리, 화학, 생물, 지구과학)",
  역사: "중학교 역사 (한국사, 세계사)",
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get("image") as File | null;
    const subject = formData.get("subject") as string;
    const count = parseInt(formData.get("count") as string, 10) || 5;

    if (!imageFile) {
      return NextResponse.json({ error: "이미지가 없습니다." }, { status: 400 });
    }

    const bytes = await imageFile.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const mimeType = imageFile.type || "image/jpeg";
    const imageUrl = `data:${mimeType};base64,${base64}`;

    const subjectContext = SUBJECT_CONTEXT[subject] || "중학교 과목";

    const analysisPrompt = `당신은 ${subjectContext} 전문 교사입니다.
업로드된 문제 이미지를 분석하여 다음 JSON 형식으로 응답해주세요.

{
  "topic": "문제의 핵심 주제 (예: 일차방정식, 광합성, 임진왜란 등)",
  "unit": "해당 단원명",
  "concepts": ["관련 개념1", "관련 개념2", "관련 개념3"],
  "conceptSummary": "해당 단원의 중점 개념 요약 (3-5문장)",
  "originalProblem": "원본 문제 내용 요약",
  "similarProblems": [
    {
      "question": "문제 내용",
      "choices": ["①선택지1", "②선택지2", "③선택지3", "④선택지4", "⑤선택지5"],
      "answer": "정답 번호와 내용",
      "explanation": "해설"
    }
  ],
  "blankProblems": [
    {
      "question": "( )에 들어갈 알맞은 말을 쓰시오. 예시 문장에서 ( )는 핵심 개념이다.",
      "answer": "정답"
    }
  ]
}

규칙:
- similarProblems는 정확히 ${count}개 생성
- blankProblems는 정확히 10개 생성 (핵심 개념 빈칸 채우기)
- 문제는 업로드한 사진의 문제와 유사한 유형이어야 함
- 모든 내용은 한국어로 작성
- JSON만 반환 (다른 텍스트 없이)`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: imageUrl, detail: "high" },
            },
            {
              type: "text",
              text: analysisPrompt,
            },
          ],
        },
      ],
      max_tokens: 4000,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0].message.content || "{}";
    const result = JSON.parse(content);

    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error("분석 오류:", error);
    const message = error instanceof Error ? error.message : "알 수 없는 오류";
    return NextResponse.json({ error: `분석 중 오류가 발생했습니다: ${message}` }, { status: 500 });
  }
}
