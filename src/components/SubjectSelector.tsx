"use client";

const SUBJECTS = ["국어", "영어", "수학", "과학", "역사"] as const;

const SUBJECT_ICONS: Record<string, string> = {
  국어: "📖",
  영어: "🔤",
  수학: "📐",
  과학: "🔬",
  역사: "🏛️",
};

interface SubjectSelectorProps {
  selected: string;
  onSelect: (subject: string) => void;
}

export default function SubjectSelector({ selected, onSelect }: SubjectSelectorProps) {
  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {SUBJECTS.map((subject) => (
        <button
          key={subject}
          onClick={() => onSelect(subject)}
          className={`
            px-6 py-3 rounded-full text-lg font-bold border-3 transition-all duration-200
            shadow-md hover:shadow-lg hover:-translate-y-0.5
            ${
              selected === subject
                ? "bg-amber-500 text-white border-amber-600 scale-105 shadow-amber-300"
                : "bg-white text-gray-700 border-amber-300 hover:bg-amber-50"
            }
          `}
        >
          <span className="mr-1">{SUBJECT_ICONS[subject]}</span>
          {subject}
        </button>
      ))}
    </div>
  );
}
