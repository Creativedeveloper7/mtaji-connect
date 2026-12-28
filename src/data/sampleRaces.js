export function buildSampleRaces() {
  const regions = [
    'Nairobi',
    'Mombasa',
    'Kisumu',
    'Nakuru',
    'Kiambu',
    'Kwale',
    'Kilifi',
    'Tana River',
    'Lamu',
    'Taita-Taveta',
    'Garissa',
    'Wajir',
    'Mandera',
    'Marsabit',
    'Isiolo',
    'Meru',
    'Tharaka-Nithi',
    'Embu',
    'Kitui',
    'Machakos',
    'Makueni',
    'Nyandarua',
    'Nyeri',
    'Kirinyaga',
    "Murang'a",
    'Turkana',
    'West Pokot',
    'Samburu',
    'Trans Nzoia',
    'Uasin Gishu',
    'Elgeyo-Marakwet',
    'Nandi',
    'Baringo',
    'Laikipia',
    'Narok',
    'Kajiado',
    'Kericho',
    'Bomet',
    'Kakamega',
    'Vihiga',
    'Bungoma',
    'Busia',
    'Siaya',
    'Homa Bay',
    'Migori',
    'Kisii',
    'Nyamira',
  ];
  const women = [
    'Amani',
    'Zawadi',
    'Subira',
    'Rehema',
    'Neema',
    'Makena',
    'Imani',
    'Faraja',
    'Wanjiku',
    'Akinyi',
    'Halima',
    'Nafula',
  ];
  const seats = [
    { id: 'mp', label: 'MP' },
    { id: 'mca', label: 'MCA' },
    { id: 'gov', label: 'Governor' },
    { id: 'sen', label: 'Senator' },
  ];
  const first = [
    'Amani',
    'Zawadi',
    'Baraka',
    'Tumaini',
    'Neema',
    'Jabali',
    'Imani',
    'Faraja',
    'Rehema',
    'Kito',
    'Subira',
    'Makena',
  ];
  const last = [
    'Wekesa',
    'Mwangi',
    'Otieno',
    'Hassan',
    'Odhiambo',
    'Kiprono',
    'Njeri',
    'Barasa',
    'Mutua',
    'Achieng',
    'Kamau',
    'Chebet',
  ];
  const parties = ['Daraja Party', 'Mwanga Alliance', 'Shamba Movement', 'Independent'];
  const F = ['Roads', 'Water', 'Health', 'Schools', 'Energy'];
  const ACH = [
    (n) => 6 + n + ' km of feeder roads tarmacked',
    (n) => 3 + (n % 9) + ' boreholes drilled and piped',
    (n) => 2 + (n % 6) + ' clinics equipped and staffed',
    (n) => 8 + n + ' classrooms built',
    (n) => 5 + n + ' markets lit with solar',
  ];
  const PL = [
    'Piped water to every ward',
    'Tarmac 40 km of feeder roads',
    'Night clinics in every sub-county',
    'Double the bursary fund',
    'Solar lights on every street',
    'Audit all stalled projects',
    'Youth skills centre in each ward',
    'Free school meals for early years',
    'Cold storage for market traders',
    'Cap water tariffs for low-income homes',
  ];
  const MS = [
    'Nomination cleared',
    'Manifesto published',
    'Ward tour',
    'Town hall series',
    'Public debate',
    'Final rally',
  ];
  const UP = [
    'Posted the quarterly road works report',
    'Uploaded clinic handover photos',
    'Published the bursary list',
    'Shared borehole test results',
    'Added a market lighting map',
    'Logged town hall minutes',
    'Filed a campaign finance summary',
    'Uploaded classroom site visits',
  ];
  const CM = [
    'The feeder road is done, I use it daily.',
    'Clinic opened but is still short of staff.',
    'The bursary reached my daughter on time.',
    'Our borehole is promised but not working yet.',
    'Shows up to every town hall.',
    'Street lights work on our road now.',
    'We need the audit results made public.',
    'Market stalls were finished late.',
  ];
  const WHO = ['Wanjiru', 'Otieno', 'Halima', 'Kiptoo', 'Achieng', 'Mutua', 'Nafula', 'Juma'];
  const PLC = [
    'Water',
    'Infrastructure',
    'Healthcare',
    'Education',
    'Energy',
    'Accountability',
    'Youth',
    'Education',
    'Economy',
    'Water',
  ];
  const PRJ = [
    ['Feeder road upgrade', 'Footbridge and drainage works'],
    ['Borehole and piping scheme', 'Water kiosk network'],
    ['Clinic maternity wing', 'Dispensary equipment programme'],
    ['Classroom block construction', 'Bursary fund expansion'],
    ['Market solar lighting', 'Street lighting rollout'],
  ];
  const SRC = [
    'County budget report (sample)',
    'Assembly record (sample)',
    'Site visit photos (sample)',
    'Citizen report (sample)',
  ];
  const PLACES = ['market grounds', 'social hall', 'stadium', 'polytechnic'];
  const UPX = [
    'Lists each feeder road worked on this quarter, the contractor, and what was spent per ward.',
    'Shows the finished wards and equipment on handover day, with the date and the receiving officer.',
    'Names the schools and the number of students funded this term, grouped by ward.',
    'Gives the yield and water quality readings for each borehole tested this month.',
    'Marks every market with working solar lights and those still waiting for installation.',
    'Records the questions residents raised and the commitments made in reply.',
    'Sets out money raised and spent so far, by source and by category.',
    'Photos and notes from each classroom site, with the stage of construction reached.',
  ];
  const races = [];
  const make = (k, ri, region, seat, id) => {
    let h = (k * 7919 + 104729) >>> 0;
    const rnd = () => {
      h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
      return h / 4294967296;
    };
    const p1 = 34 + Math.floor(rnd() * 9),
      p2 = p1 - 1 - Math.floor(rnd() * 5),
      rest = 100 - p1 - p2;
    const polls = [p1, p2, Math.floor(rest * 0.5), Math.floor(rest * 0.28), Math.floor(rest * 0.12)];
    let h2 = (k * 3571 + 9973) >>> 0;
    const rnd2 = () => {
      h2 = (Math.imul(h2, 1664525) + 1013904223) >>> 0;
      return h2 / 4294967296;
    };
    let h3 = (k * 2713 + 5711) >>> 0;
    const rnd3 = () => {
      h3 = (Math.imul(h3, 1664525) + 1013904223) >>> 0;
      return h3 / 4294967296;
    };
    let h4 = (k * 4409 + 7741) >>> 0;
    const rnd4 = () => {
      h4 = (Math.imul(h4, 1664525) + 1013904223) >>> 0;
      return h4 / 4294967296;
    };
    const cands = [];
    for (let j = 0; j < 3 + (k % 3); j++) {
      const vf = k < 20 ? 0 : ri * 3,
        vl = k < 20 ? 0 : ri + Math.floor(ri / 12);
      const c = {
        name:
          (seat.id === 'wr' ? women : first)[(k * 5 + j * 3 + vf + (j > 3 ? 1 : 0)) % 12] +
          ' ' +
          last[(k * 7 + j * 5 + 1 + vl) % 12],
        party: parties[(k + j) % 4],
        poll: polls[j],
      };
      if (j < 5) {
        c.f = F.map(() => 45 + Math.floor(rnd() * 46));
        c.ach = [0, 1, 2].map((i) => {
          const fi = (k + j * 2 + i * 2) % 5;
          return {
            text: ACH[fi](Math.floor(rnd() * 18)),
            meta: F[fi] + ' \u00b7 ' + (2022 + Math.floor(rnd() * 4)),
          };
        });
        c.pl = [0, 1, 2].map((i) => ({
          text: PL[(k * 3 + j * 5 + i * 3) % 10],
          cat: PLC[(k * 3 + j * 5 + i * 3) % 10],
          yes: 600 + Math.floor(rnd() * 1200),
          no: 150 + Math.floor(rnd() * 600),
        }));
      }
      if (j < 5) {
        c.g = [0, 1, 2].map(() => 4 + Math.floor(rnd3() * 18));
        c.gs = 2 + Math.floor(rnd3() * 8);
        c.ms = 2 + Math.floor(rnd2() * 4);
        c.msNext = MS[c.ms];
        c.val = 900 + Math.floor(rnd2() * 3000);
        c.up = [0, 1, 2].map((i) => ({
          text: UP[(k * 3 + j * 4 + i * 3) % 8],
          x: UPX[(k * 3 + j * 4 + i * 3) % 8],
          time: ['2h ago', '1d ago', '4d ago'][i],
        }));
        c.cm = [0, 1, 2].map((i) => ({
          text: CM[(k * 5 + j * 3 + i * 3) % 8],
          meta: WHO[(k + j * 5 + i * 3) % 8] + ' \u00b7 ' + ['3h', '2d', '6d'][i],
        }));
        c.sc = [0, 1, 2, 3, 4].map(() => 42 + Math.floor(rnd4() * 48));
        c.pr = [0, 1, 2, 3].map((i) => {
          const fi = (k + j * 3 + i) % 5;
          return {
            text: PRJ[fi][i % 2],
            cat: F[fi],
            st: Math.floor(rnd4() * 4),
            year: 2022 + Math.floor(rnd4() * 5),
            ver: Math.floor(rnd4() * 3),
            src: SRC[(k + i + j) % 4],
          };
        });
        c.ev = {
          text:
            ['Town hall', 'Ward tour', 'Project launch', 'Public meeting'][(k + j) % 4] +
            ' at the ' +
            PLACES[(k * 3 + j) % 4],
          when: ['Sat 2 Jan', 'Wed 6 Jan', 'Sat 9 Jan'][(k + j) % 3],
          x: 'Open to all residents. Questions can be sent ahead through the area discussion.',
        };
      }
      cands.push(c);
    }
    return {
      id: id || 'r' + k,
      region: region,
      seat: seat.id,
      seatLabel: seat.label,
      cands: cands,
      mv: [Math.floor(rnd4() * 7) - 3, Math.floor(rnd4() * 7) - 3],
      n: 4000 + Math.floor(rnd4() * 14000),
      upd: ['Updated 2h ago', 'Updated 6h ago', 'Updated yesterday'][k % 3],
      closed: k % 5 === 4,
      pf: [300 + Math.floor(rnd4() * 900), 300 + Math.floor(rnd4() * 900)],
    };
  };
  regions.forEach((region, ri) =>
    seats.forEach((seat, si) => races.push(make(ri * 4 + si, ri, region, seat))),
  );
  // Numbered after the other seats so their sample candidates stay the same.
  const womanRep = { id: 'wr', label: 'Woman Rep' };
  regions.forEach((region, ri) => races.push(make(regions.length * 4 + ri, ri, region, womanRep)));
  seats.push(womanRep);
  races.unshift({
    id: 'pres',
    region: 'Kenya',
    seat: 'pres',
    seatLabel: 'President',
    national: true,
    mv: [0, 0],
    n: 0,
    upd: '',
    closed: false,
    pf: [0, 0],
    cands: [
      { real: true, name: 'H.E William Samoei Ruto', short: 'Ruto', party: 'UDA \u00b7 President of Kenya' },
      { real: true, name: 'Hon. Edwin Sifuna', short: 'Sifuna', party: 'TEP \u00b7 Senator, Nairobi' },
    ],
  });
  seats.unshift({ id: 'pres', label: 'President' });
  return { regions: regions, seats: seats, races: races, F: F, make: make };
}
