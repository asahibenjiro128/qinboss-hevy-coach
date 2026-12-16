import { applyProposalToRoutine } from './coach.js';
// In-memory demo store. Production: Postgres rows proposal + audit_log, same state machine.
export class ProposalStore {
  constructor(proposals = []) { this.map = new Map(proposals.map(p => [p.id, p])); this.audit = []; }
  list() { return [...this.map.values()]; }
  get(id) { const p = this.map.get(id); if (!p) throw new Error('Proposal tidak ditemukan'); return p; }
  decide(id, decision, actor = 'user') {
    const p = this.get(id);
    if (p.status !== 'pending') throw new Error(`Proposal sudah ${p.status}, tidak bisa diputuskan ulang`);
    if (!['approved', 'rejected'].includes(decision)) throw new Error('Decision harus approved/rejected');
    p.status = decision; p.decidedAt = new Date().toISOString(); p.decidedBy = actor;
    this.audit.push({ at: p.decidedAt, proposalId: id, event: decision, actor, reasoning: p.reasoning });
    return p;
  }
  apply(id, routine) {
    const p = this.get(id);
    const next = applyProposalToRoutine(routine, p); // throws unless approved
    p.status = 'applied'; p.appliedAt = new Date().toISOString();
    this.audit.push({ at: p.appliedAt, proposalId: id, event: 'applied', actor: 'system-after-approval', before: p.before, after: p.after });
    return next;
  }
}
