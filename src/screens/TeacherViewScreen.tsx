import { useMemo, useState } from 'react';
import { ArrowLeft, Search, ShieldCheck } from 'lucide-react';
import type { WritingRecord } from '../types.ts';
import { GreenDiffParagraph } from '../components/HighlightedText.tsx';

interface TeacherViewScreenProps {
  records: WritingRecord[];
  loading: boolean;
  onGoHome: () => void;
}

export function TeacherViewScreen({ records, loading, onGoHome }: TeacherViewScreenProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.studentName.toLowerCase().includes(q) ||
        r.topic.toLowerCase().includes(q) ||
        r.date.includes(q)
    );
  }, [records, searchTerm]);

  const selectedRecord = useMemo(
    () => filteredRecords.find((r) => r.id === selectedRecordId) ?? filteredRecords[0] ?? null,
    [filteredRecords, selectedRecordId]
  );

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F5E24]">
            <ShieldCheck className="w-4 h-4" />
            <span>Teacher View · Read-only</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2B1F]">
            All Students&apos; Learning Records
          </h1>
          <p className="text-sm text-[#5A6D5D]">
            Read-only overview of student drafts, revisions, levels, and AI hint usage.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#E6ECE4] hover:bg-[#D8E2D5] text-[#2C3C2F] font-semibold text-sm transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-[#DCE7D9] rounded-2xl p-4">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-[#6B7E6E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by student name, topic, or date..."
            className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-[#F8FBF7] border border-[#CBDAC7] focus:border-[#2E7D32] focus:bg-white focus:outline-none text-sm text-[#1D2B1F]"
          />
        </div>
        <p className="text-xs sm:text-sm font-semibold text-[#4D6050] tabular-nums">
          Showing {filteredRecords.length} of {records.length} records
        </p>
      </div>

      {loading ? (
        <div className="bg-white border border-[#DCE7D9] rounded-3xl p-8 text-center text-sm text-[#5A6D5D]">
          Loading all student records...
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="bg-white border border-[#DCE7D9] rounded-3xl p-8 text-center text-sm text-[#5A6D5D]">
          No student writing records found yet.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Read-only Summary Table */}
          <div className="bg-white border border-[#DCE7D9] rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F4F8F2] border-b border-[#DCE7D9] text-xs font-bold text-[#465749]">
                    <th className="py-3.5 px-4">Student Name</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Topic</th>
                    <th className="py-3.5 px-4">Level</th>
                    <th className="py-3.5 px-4">Hints Used</th>
                    <th className="py-3.5 px-4">First Draft</th>
                    <th className="py-3.5 px-4">Final Text</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9F0E7]">
                  {filteredRecords.map((rec) => {
                    const isSelected = selectedRecord?.id === rec.id;
                    return (
                      <tr
                        key={rec.id}
                        onClick={() => setSelectedRecordId(rec.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#EDF7EA]' : 'hover:bg-[#F8FBF7]'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-semibold text-[#1D2B1F] whitespace-nowrap">
                          {rec.studentName}
                        </td>
                        <td className="py-3.5 px-4 text-[#4D6050] tabular-nums whitespace-nowrap">
                          {rec.date}
                        </td>
                        <td className="py-3.5 px-4 text-[#1D2B1F] whitespace-nowrap">
                          {rec.topic}
                        </td>
                        <td className="py-3.5 px-4 text-[#1F5E24] font-semibold tabular-nums whitespace-nowrap">
                          L{rec.level} → L{rec.nextLevel}
                        </td>
                        <td className="py-3.5 px-4 text-[#4D6050] tabular-nums whitespace-nowrap">
                          {rec.hintsUsed} (Hint {rec.highestHintLevel})
                        </td>
                        <td className="py-3.5 px-4 text-[#5A6D5D] max-w-[200px] truncate">
                          {rec.firstDraft}
                        </td>
                        <td className="py-3.5 px-4 text-[#1D2B1F] max-w-[200px] truncate">
                          {rec.finalText}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Read-only Detail Comparison Panel for Selected Record */}
          {selectedRecord && (
            <section className="bg-white border border-[#DCE7D9] rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8EFE6]">
                <div>
                  <h2 className="text-lg font-bold text-[#1D2B1F]">
                    {selectedRecord.studentName} · {selectedRecord.topic}
                  </h2>
                  <p className="text-xs text-[#5E7161] tabular-nums">
                    {selectedRecord.date} · Level {selectedRecord.level} → Next Level{' '}
                    {selectedRecord.nextLevel} · 💧 {selectedRecord.waterDrops} drops ·{' '}
                    {selectedRecord.aiHelpSummary}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#5A6D5D]">Read-only record</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#F8FAF7] border border-[#E5EEE2] p-4 space-y-1.5">
                  <p className="text-xs font-bold text-[#5A6D5D]">First Draft</p>
                  <p className="text-base text-[#3D4E40] leading-relaxed whitespace-pre-wrap">
                    {selectedRecord.firstDraft}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F7FDF6] border border-[#CBE8C8] p-4 space-y-1.5">
                  <p className="text-xs font-bold text-[#1F5E24]">Final Text</p>
                  <GreenDiffParagraph
                    before={selectedRecord.firstDraft}
                    after={selectedRecord.finalText}
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#FAFDF9] border border-[#E5EEE2] p-4 text-sm">
                <span className="text-xs font-bold text-[#4D6050] block mb-1">
                  Student&apos;s &ldquo;What I changed&rdquo; note
                </span>
                <p className="text-[#1D2B1F]">{selectedRecord.whatIChanged}</p>
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
