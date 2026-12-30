import { describe, it, expect } from 'vitest';
import { monthNames, weekdayNames } from './dateNames';

describe('date names', () => {
  it('start on Sunday and in January, like Date', () => {
    expect(weekdayNames('en')).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
    expect(monthNames('en')[11]).toBe('Dec');
  });
  it('follow the interface language', () => {
    expect(weekdayNames('ru')).toEqual(['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']);
    expect(weekdayNames('es', 'narrow')).toHaveLength(7);
    expect(monthNames('ru')[0]).toBe('Янв');
    expect(monthNames('es')[0]).toBe('Ene');
  });
});
