// config/clients.js
// Centralized client list and helpers for the BayPass embeds
export const clients = [
  { name: 'MTC', id: 'mtc001', isMTC: true },
  { name: 'Alameda TMA', id: 'fca94158' },
  { name: 'City of Menlo Park', id: '9f968cd5' },
  { name: 'UCSF', id: '61cfd382' },
  { name: 'OpenAI', id: 'a19ee5a9' },
  { name: 'SFSU', id: '43bda7b3' },
  { name: 'Foon Lok East', id: '58d84411' },
  { name: 'Kiku Crossing', id: '7c389d6b' },
  { name: 'Piedmont Gardens', id: '98f8c5b1' },
  { name: 'Robinhood', id: '45ad62b7' },
  { name: 'SJSU', id: 'e13d6c38' },
  { name: 'SRJC', id: '8a8f58b2' },
  { name: 'Riverwood Place', id: '37a8d0b6' },
  { name: 'Donner Lofts', id: 'e354eb6b' },
  { name: 'Peninsula Station', id: '2a46a2cf' },
  { name: 'Delaware Pacific', id: 'd23aa3ab' },
  { name: 'Mosaic Gardens', id: '71024839' },
  { name: 'Runnymede Gardens', id: '38e4370c' },
  { name: 'Posolmi Place', id: '2e651f9f' },
  { name: 'San Pedro Commons', id: '0c8f10b1' },
  { name: 'Station Center', id: '2dfe3df7' },
  { name: 'City Center Plaza', id: '7acff94c' },
  { name: 'Foon Lok West', id: '9c14a872' },
  { name: 'Palo Alto Gardens', id: '47b67f8d' },
  { name: 'SFO', id: '9f579017' },
  { name: 'City of Palo Alto Go Pass Plus', id: '0742b17f' },
  { name: 'City of Palo Alto BayPass', id: '08945ffb' },
  { name: 'Urban Adventures', id: '5d505853' },
  { name: 'Kai Ming', id: '3298a09d' },
  { name: 'Rick Judd Commons', id: '8c88f7fb' },
  { name: 'Larkin Street Youth Services', id: '9a2127c5' },
  { name: 'UC Berkeley', id: 'b5c44b3c' }
];

export const getClient = (id) => clients.find(c => c.id === id) || null;
