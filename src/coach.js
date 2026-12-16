// Deterministic, explainable coach core. No user data is sent to a model here.
export const e1rm = (weight, reps) => weight * (1 + reps / 30); // Epley estimate

export function exerciseSessions(workouts, templateId) {
  return workouts
    .map(w => {
      const ex = (w.exercises || []).find(e => e.exercise_template_id === templateId);
      if (!ex?.sets?.length) return null;
      const best = Math.max(...ex.sets.map(s => e1rm(s.weight_kg, s.reps)));
      const topWeight = Math.max(...ex.sets.map(s => s.weight_kg));
      const totalReps = ex.sets.reduce((a, s) => a + s.reps, 0);
      const avgRpe = ex.sets.filter(s => s.rpe).reduce((a, s) => a + s.rpe, 0) / Math.max(1, ex.sets.filter(s => s.rpe).length);
      return { workoutId: w.id, date: w.start_time, title: ex.title, bestE1rm: +best.toFixed(2), topWeight, totalReps, avgRpe: +avgRpe.toFixed(2) };
    }).filter(Boolean).sort((a, b) => a.date.localeCompare(b.date));
}

export function detectPlateau(sessions, { window = 4, tolerancePct = 1.5 } = {}) {
  if (sessions.length < window) return { plateau: false, reason: `Butuh minimal ${window} sesi, baru ada ${sessions.length}.` };
  const recent = sessions.slice(-window);
  const values = recent.map(s => s.bestE1rm);
  const spreadPct = (Math.max(...values) - Math.min(...values)) / Math.min(...values) * 100;
  const sameTopWeight = new Set(recent.map(s => s.topWeight)).size === 1;
  const highEffort = recent.at(-1).avgRpe >= 9;
  return {
    plateau: spreadPct <= tolerancePct && sameTopWeight,
    spreadPct: +spreadPct.toFixed(2), sameTopWeight, highEffort, recent,
    reason: `Estimasi 1RM terbaik ${window} sesi terakhir bergerak hanya ${spreadPct.toFixed(2)}% di beban puncak yang sama (${recent[0].topWeight} kg).`
  };
}

export function proposeRoutineChange({ routine, workouts }) {
  const proposals = [];
  for (const ex of routine.exercises || []) {
    const sessions = exerciseSessions(workouts, ex.exercise_template_id);
    const check = detectPlateau(sessions);
    if (!check.plateau) continue;
    const before = structuredClone(ex.sets);
    // Conservative intervention: keep top set, back-off sets -10%, add one rep target.
    const after = before.map((s, i) => i === 0 ? { ...s } : { ...s, weight_kg: Math.round(s.weight_kg * 0.9 / 2.5) * 2.5, reps: s.reps + 1 });
    proposals.push({
      id: `prop-${ex.exercise_template_id}-${sessions.at(-1).workoutId}`,
      status: 'pending', // pending -> approved/rejected -> applied (only after approval)
      routineId: routine.id, exerciseTemplateId: ex.exercise_template_id, exerciseTitle: ex.title,
      title: `Reset ${ex.title}: pertahankan set puncak, turunkan back-off 10%`,
      before, after,
      evidence: check.recent,
      reasoning: [
        check.reason,
        check.highEffort ? `RPE rata-rata sesi terakhir ${check.recent.at(-1).avgRpe}/10, usaha sudah sangat tinggi.` : 'Usaha belum maksimal, jadi perubahan dibuat kecil.',
        'Usulan konservatif: set puncak tetap untuk menjaga skill beban berat, back-off diringankan agar volume berkualitas naik lagi.',
        'Tidak ada perubahan yang diterapkan sebelum kamu menekan Approve.'
      ],
      confidence: check.highEffort ? 0.82 : 0.68,
      risks: ['Estimasi 1RM bukan pengukuran langsung.', 'Bukan saran medis; berhenti bila nyeri dan konsultasikan ke profesional.'],
      createdAt: new Date().toISOString()
    });
  }
  return proposals;
}

export function applyProposalToRoutine(routine, proposal) {
  if (proposal.status !== 'approved') throw new Error(`Proposal belum approved (status: ${proposal.status})`);
  const next = structuredClone(routine);
  const ex = next.exercises.find(e => e.exercise_template_id === proposal.exerciseTemplateId);
  if (!ex) throw new Error('Exercise tidak ditemukan di routine');
  ex.sets = structuredClone(proposal.after);
  return next;
}
