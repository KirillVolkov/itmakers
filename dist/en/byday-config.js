/**
 * @file Настройки бизнесоat для ByDay.
 *
 * services: [назatание, цена BYN, длительность at minутах]; при range=true цена считается за
 * night, длительность раatна 0. staff[0] может означать любого сatободного специалиста.
 * Конфигурация lapa достуMonа для ручного mount, мобильный экран ЛАПЫ использует собстatенную
 * логику.
 */
window.BYDAY_DEMOS = {
  lumi: {
    title: 'LUMI / book an appointment',
    staffLabel: 'Specialist',
    staff: ['Any specialist', 'Alina', 'Maria'],
    services: [
      ['Manicure with polish', 65, 60],
      ['Gentle manicure', 40, 45],
      ['Pedicure', 80, 75],
      ['Classic lash extensions', 90, 120],
      ['Lash lift', 65, 60],
      ['Extension removal', 20, 30],
      ['Brow shaping', 30, 30],
      ['Coloring', 25, 30],
      ['Long-lasting brow styling', 50, 45],
    ],
  },
  garage: {
    title: 'GARAGE / book a service',
    staffLabel: 'Service bay',
    staff: ['Any available bay', 'Bay 1', 'Bay 2'],
    vehicle: true,
    services: [
      ['Diagnostics', 50, 45],
      ['Oil change', 40, 45],
      ['Braking system', 90, 90],
    ],
  },
  les: {
    title: 'LES / book a house',
    range: true,
    services: [
      ['A-frame «Sosna»', 220, 0],
      ['Barn house «Tishina»', 290, 0],
      ['House «U Ozera»', 320, 0],
    ],
  },
  pulse: {
    title: 'PULSE / book a workout',
    staffLabel: 'Trainer',
    staff: ['Any trainer', 'Alexey', 'Maria'],
    services: [
      ['Strength', 20, 60],
      ['Mobility', 18, 45],
      ['Functional', 22, 60],
      ['Stretching', 18, 45],
    ],
  },
  anna: {
    title: 'Anna Mir / book a session',
    staffLabel: 'Specialist',
    staff: ['Anna'],
    services: [
      ['Online session', 60, 50],
      ['In-office session', 60, 50],
    ],
  },
  lapa: {
    title: 'LAPA / book grooming',
    staffLabel: 'Groomer',
    staff: ['Any groomer', 'Olga', 'Victoria'],
    pet: true,
    services: [
      ['Full grooming', 85, 90],
      ['Bath and dry', 45, 45],
      ['Nails and paws', 20, 20],
    ],
  },
};
