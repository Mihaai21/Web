import { Op } from 'sequelize';

const COLOANE_SORTARE = ['date', 'region', 'category', 'product', 'quantity', 'unitPrice', 'amount'];
const LIMITA_MAXIMA = 200;


function esteData(text) {
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));
}


export function citesteFiltre(query) {
  const { region, category, from, to } = query;
  const where = {};
  if (region) where.region = String(region);
  if (category) where.category = String(category);

  if (from && !esteData(from)) return { eroare: 'Data from trebuie sa fie de forma AAAA-LL-ZZ' };
  if (to && !esteData(to)) return { eroare: 'Data to trebuie sa fie de forma AAAA-LL-ZZ' };
  if (from && to && from > to) return { eroare: 'Data from trebuie sa fie inainte de to' };

  // gte = mai mare sau egal, lte = mai mic sau egal
  if (from && to) where.date = { [Op.between]: [from, to] };
  else if (from) where.date = { [Op.gte]: from };
  else if (to) where.date = { [Op.lte]: to };

  return { where };
}
export function citestePaginare(query) {
  // ?? pune valoarea implicita cand parametrul lipseste
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 50);
  const sort = query.sort ?? 'date';
  const order = query.order ?? 'asc';

  if (!Number.isSafeInteger(page) || page < 1) {
    return { eroare: 'Pagina trebuie sa fie un numar intreg, minimum 1' };
  }
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > LIMITA_MAXIMA) {
    return { eroare: `Limita trebuie sa fie intre 1 si ${LIMITA_MAXIMA}` };
  }
  if (!COLOANE_SORTARE.includes(sort)) return { eroare: 'Coloana de sortare nu este permisa' };
  if (!['asc', 'desc'].includes(order)) return { eroare: 'Ordinea trebuie sa fie asc sau desc' };

  return { page, limit, sort, order };
}