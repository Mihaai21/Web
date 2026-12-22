import { Op } from 'sequelize';
import { describe, expect, it } from 'vitest';
import { citesteFiltre, citestePaginare } from '../src/filters.js';

describe('citesteFiltre', () => {
  it('fara filtre, nu pune nicio conditie', () => {
    expect(citesteFiltre({})).toEqual({ where: {} });
  });

  it('citeste regiunea, categoria si perioada', () => {
    const { where } = citesteFiltre({ region: 'Cluj', category: 'Casa', from: '2025-01-01', to: '2025-01-31' });
    expect(where).toEqual({
      region: 'Cluj',
      category: 'Casa',
      date: { [Op.between]: ['2025-01-01', '2025-01-31'] },
    });
  });

  it('accepta doar inceputul sau doar sfarsitul perioadei', () => {
    expect(citesteFiltre({ from: '2025-01-01' }).where.date).toEqual({ [Op.gte]: '2025-01-01' });
    expect(citesteFiltre({ to: '2025-01-31' }).where.date).toEqual({ [Op.lte]: '2025-01-31' });
  });

  it.each([
    { from: 'ieri' },
    { to: '31-01-2025' },
    { from: '2025-02-01', to: '2025-01-01' },
  ])('refuza perioada gresita %o', (query) => {
    expect(citesteFiltre(query).eroare).toBeTypeOf('string');
  });
});

describe('citestePaginare', () => {
  it('are valori implicite', () => {
    expect(citestePaginare({})).toEqual({ page: 1, limit: 50, sort: 'date', order: 'asc' });
  });

  it('transforma textul din adresa in numere', () => {
    expect(citestePaginare({ page: '3', limit: '20' })).toMatchObject({ page: 3, limit: 20 });
  });

  it.each([
    { page: '0' },
    { page: 'abc' },
    { limit: '0' },
    { limit: '201' },
    { sort: 'parola' },
    { order: 'invers' },
  ])('refuza %o', (query) => {
    expect(citestePaginare(query).eroare).toBeTypeOf('string');
  });
});