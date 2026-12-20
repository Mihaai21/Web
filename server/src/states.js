const TRANZITII = {
  draft: ['submitted'],
  submitted: ['approved', 'rejected'],
  approved: [], // stare finala
  rejected: [], // stare finala
};

export function poateTrece(stareVeche, stareNoua) {
  return TRANZITII[stareVeche].includes(stareNoua);
}