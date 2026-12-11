/* 4 clearly marked EXAMPLE rows only (fake names, no real emails) for local testing.
   Replace with real invited seed entries in your Google Sheet before launch. */
(function (global) {
  'use strict';

  global.ACHK_SEED_EXAMPLES = [
    {
      submissionId: 'example-dot-001',
      year: '2018',
      reason: 'First solo trip',
      reasonDetail: '',
      whatHappened: '[EXAMPLE] Found a faded CX thermal boarding pass tucked inside an old passport sleeve. Seat 42A into Narita, rain on the terminal glass, and a bowl of ramen at midnight in Shinjuku.',
      howItFeelsNow: '[EXAMPLE] Quieter now, like meeting a braver version of myself.',
      destination: 'Tokyo, Japan (NRT)',
      destinationCode: 'NRT',
      lat: 35.7720,
      lon: 140.3929,
      displayName: 'Example Reader A',
      featured: true,
      pairedWithId: '',
      timestamp: '2026-12-11T09:00:00Z'
    },
    {
      submissionId: 'example-dot-002',
      year: '2019',
      reason: 'Reunion',
      reasonDetail: '',
      whatHappened: '[EXAMPLE] Kept the green baggage claim stub from a winter flight to Taipei. Met an old university friend outside Taoyuan Airport with two cups of hot milk tea.',
      howItFeelsNow: '[EXAMPLE] Warm, and a little surprised how fast seven years went.',
      destination: 'Taipei, Taiwan region (TPE)',
      destinationCode: 'TPE',
      lat: 25.0797,
      lon: 121.2342,
      displayName: 'Example Reader B',
      featured: false,
      pairedWithId: '',
      timestamp: '2026-12-11T08:30:00Z'
    },
    {
      submissionId: 'example-dot-004',
      year: '2019',
      reason: 'Saying goodbye',
      reasonDetail: '',
      whatHappened: '[EXAMPLE] Same winter rain outside Taoyuan, different reason. I kept the stub folded inside a paperback I never finished on the flight back.',
      howItFeelsNow: '[EXAMPLE] Grateful we had that last weekend before everything changed.',
      destination: 'Taipei, Taiwan region (TPE)',
      destinationCode: 'TPE',
      lat: 25.0797,
      lon: 121.2342,
      displayName: '',
      featured: false,
      pairedWithId: 'example-dot-002',
      timestamp: '2026-12-11T08:20:00Z'
    },
    {
      submissionId: 'example-dot-003',
      year: '2022',
      reason: 'Moving abroad',
      reasonDetail: '',
      whatHappened: '[EXAMPLE] Two heavy suitcases and a handwritten gate number on the back of a Heathrow stub. Kept it at the bottom of a backpack without noticing until unpacking this year.',
      howItFeelsNow: '[EXAMPLE] Like proof that starting over was worth the nervous walk to the gate.',
      destination: 'London, United Kingdom (LHR)',
      destinationCode: 'LHR',
      lat: 51.4700,
      lon: -0.4543,
      displayName: 'Example Reader C',
      featured: false,
      pairedWithId: '',
      timestamp: '2026-12-11T08:00:00Z'
    }
  ];
})(window);
