# Demo transcript

Sample data only. Proposal stays pending until Approve, then routine changes and audit log records approved + applied.

```text

> qinboss-hevy-coach@0.1.0 demo
> node scripts/demo.js

=== PROPOSAL (belum diterapkan) ===
{
  "id": "prop-bench-press-w5",
  "status": "pending",
  "routineId": "routine-demo-1",
  "exerciseTemplateId": "bench-press",
  "exerciseTitle": "Bench Press",
  "title": "Reset Bench Press: pertahankan set puncak, turunkan back-off 10%",
  "before": [
    {
      "weight_kg": 80,
      "reps": 5
    },
    {
      "weight_kg": 80,
      "reps": 5
    },
    {
      "weight_kg": 80,
      "reps": 4
    }
  ],
  "after": [
    {
      "weight_kg": 80,
      "reps": 5
    },
    {
      "weight_kg": 72.5,
      "reps": 6
    },
    {
      "weight_kg": 72.5,
      "reps": 5
    }
  ],
  "evidence": [
    {
      "workoutId": "w2",
      "date": "2026-11-23T10:00:00Z",
      "title": "Bench Press",
      "bestE1rm": 93.33,
      "topWeight": 80,
      "totalReps": 13,
      "avgRpe": 9.5
    },
    {
      "workoutId": "w3",
      "date": "2026-11-30T10:00:00Z",
      "title": "Bench Press",
      "bestE1rm": 93.33,
      "topWeight": 80,
      "totalReps": 13,
      "avgRpe": 9.83
    },
    {
      "workoutId": "w4",
      "date": "2026-12-07T10:00:00Z",
      "title": "Bench Press",
      "bestE1rm": 93.33,
      "topWeight": 80,
      "totalReps": 13,
      "avgRpe": 9.83
    },
    {
      "workoutId": "w5",
      "date": "2026-12-14T10:00:00Z",
      "title": "Bench Press",
      "bestE1rm": 93.33,
      "topWeight": 80,
      "totalReps": 12,
      "avgRpe": 10
    }
  ],
  "reasoning": [
    "Estimasi 1RM terbaik 4 sesi terakhir bergerak hanya 0.00% di beban puncak yang sama (80 kg).",
    "RPE rata-rata sesi terakhir 10/10, usaha sudah sangat tinggi.",
    "Usulan konservatif: set puncak tetap untuk menjaga skill beban berat, back-off diringankan agar volume berkualitas naik lagi.",
    "Tidak ada perubahan yang diterapkan sebelum kamu menekan Approve."
  ],
  "confidence": 0.82,
  "risks": [
    "Estimasi 1RM bukan pengukuran langsung.",
    "Bukan saran medis; berhenti bila nyeri dan konsultasikan ke profesional."
  ],
  "createdAt": "2026-12-16T18:26:26.836Z"
}

Routine sebelum approval: [{"weight_kg":80,"reps":5},{"weight_kg":80,"reps":5},{"weight_kg":80,"reps":4}]

=== SESUDAH APPROVE ===
[
  {
    "weight_kg": 80,
    "reps": 5
  },
  {
    "weight_kg": 72.5,
    "reps": 6
  },
  {
    "weight_kg": 72.5,
    "reps": 5
  }
]

=== AUDIT LOG ===
[
  {
    "at": "2026-12-16T18:26:26.838Z",
    "proposalId": "prop-bench-press-w5",
    "event": "approved",
    "actor": "user",
    "reasoning": [
      "Estimasi 1RM terbaik 4 sesi terakhir bergerak hanya 0.00% di beban puncak yang sama (80 kg).",
      "RPE rata-rata sesi terakhir 10/10, usaha sudah sangat tinggi.",
      "Usulan konservatif: set puncak tetap untuk menjaga skill beban berat, back-off diringankan agar volume berkualitas naik lagi.",
      "Tidak ada perubahan yang diterapkan sebelum kamu menekan Approve."
    ]
  },
  {
    "at": "2026-12-16T18:26:26.838Z",
    "proposalId": "prop-bench-press-w5",
    "event": "applied",
    "actor": "system-after-approval",
    "before": [
      {
        "weight_kg": 80,
        "reps": 5
      },
      {
        "weight_kg": 80,
        "reps": 5
      },
      {
        "weight_kg": 80,
        "reps": 4
      }
    ],
    "after": [
      {
        "weight_kg": 80,
        "reps": 5
      },
      {
        "weight_kg": 72.5,
        "reps": 6
      },
      {
        "weight_kg": 72.5,
        "reps": 5
      }
    ]
  }
]

```
