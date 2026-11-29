import type { SiteContent } from './types'
import { withNotes } from './notes'

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  All site copy lives here. Edit freely.
 *
 *  Ground rules this draft follows (please keep them):
 *  - No invented employers, dates, titles, results, testimonials or links.
 *  - Optional fields (organization, period, href, email, links…) stay empty
 *    until you have the real value. Empty fields are simply not rendered.
 *  - In development (`npm run dev`) the browser console prints a "Content
 *    checklist" of everything that still needs your input.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const content: SiteContent = {
  profile: {
    fullName: 'Susana Pérez Posada',
    displayName: 'Susana Pérez',
    disciplines: ['Product', 'Music', 'Technology'],
    tagline: 'I create thoughtful experiences where music, learning, and technology meet.',
    exploreHint: 'Explore the room',
  },

  sections: {
    work: {
      id: 'work',
      navLabel: 'Work',
      title: 'Selected work',
      summary: 'Where music, learning and rights meet product.',
      roomLabel: 'Selected work',
      objectName: 'the laptop',
    },
    apps: {
      id: 'apps',
      navLabel: 'My apps',
      title: 'My apps',
      summary: 'Small apps I made for my own days.',
      roomLabel: 'Apps I’ve built',
      objectName: 'the phone on the desk',
    },
    about: {
      id: 'about',
      navLabel: 'About',
      title: 'Hi there, I’m Susana',
      summary: 'Music first, then product, and the thread between them.',
      roomLabel: 'My story',
      objectName: 'the woman at the desk',
    },
    experience: {
      id: 'experience',
      navLabel: 'Experience',
      title: 'Experience',
      summary: 'The threads that run through my work.',
      roomLabel: 'Experience',
      objectName: 'the books on the desk',
    },
    bookshelf: {
      id: 'bookshelf',
      navLabel: 'Bookshelf',
      title: 'Bookshelf',
      summary: 'What I’m reading and the books I love.',
      roomLabel: 'My bookshelf',
      objectName: 'the books on the shelf',
    },
    music: {
      id: 'music',
      navLabel: 'Music',
      title: 'Music',
      summary: '',
      roomLabel: 'Music',
      objectName: 'the record player',
    },
    contact: {
      id: 'contact',
      navLabel: 'Contact',
      title: 'Say hello',
      summary: 'Ways to get in touch.',
      roomLabel: 'Say hello',
      // The coffee mug on the desk opens it (tooltip: “Let’s chat”).
      objectName: 'the coffee mug',
    },
  },

  work: {
    intro:
      'Some of the projects I’ve worked on in product, from song catalogues to licensing tools.',
    // Set aside for now: the map of the areas of focus, each filling one quadrant
    // (see `place` below). Not shown.
    map: {
      label: 'Areas of focus',
      hint: 'Choose one to read about it',
      axes: { top: 'Music', bottom: 'Product', left: 'People', right: 'Systems' },
    },
    themes: [
      {
        id: 'music-learning',
        place: 'top-left',
        title: 'Music learning experiences',
        kind: 'Area of focus',
        summary:
          'Designing thoughtful, accessible learning experiences that help people build a lasting relationship with music. I care about the first five minutes as much as the hundredth hour: what makes someone feel capable, and what brings them back to the instrument tomorrow.',
        topics: ['Learning design', 'Accessibility', 'Practice habits', 'Motivation'],
      },
      {
        id: 'discovery-engagement',
        place: 'bottom-left',
        title: 'Product discovery and engagement',
        kind: 'Area of focus',
        summary:
          'Exploring how onboarding, learning progression, personalisation and everyday product decisions can support engagement that means something to the learner, and not only to a chart.',
        topics: ['Onboarding', 'Learning progression', 'Personalisation', 'Product discovery'],
      },
      {
        id: 'rights-licensing',
        place: 'bottom-right',
        title: 'Music rights and licensing',
        kind: 'Area of focus',
        summary:
          'Connecting the moving parts behind a single song in a digital product: musical works and repertoire, rights data, licensing agreements, and the product decisions that depend on all of them. Much of this work is translation, making a complex system legible for the people who build on it.',
        topics: ['Musical works & repertoire', 'Rights data', 'Licensing agreements', 'Digital products'],
      },
      {
        id: 'notation-learning',
        place: 'top-right',
        title: 'Notation and interactive learning',
        kind: 'Area of focus',
        summary:
          'Working where music pedagogy, notation systems, content design and interactive technology overlap. A score on a screen can do more than a score on paper, as long as it still respects how musicians read.',
        topics: ['Music pedagogy', 'Notation systems', 'Content design', 'Interactive technology'],
      },
    ],
    // Selected work: files on the laptop's desktop, each drawn as a small object
    // (thumb). `area` is kept for reference but no longer shown. Only link things that are live and public.
    projects: {
      label: 'Selected work',
      items: [
        {
          id: 'beginner-journey',
          title: 'Improving the learning journey for beginners',
          line: 'Smoother first steps, and the numbers to prove it.',
          summary:
            'A licensing change ahead of the Roland launch was a good excuse to revisit our two busiest courses. We added a new song, designed three lessons to bridge the gap between pieces and reworked the lesson order. I set the success metrics before release, so the results could speak for themselves. More learners completed both courses, with completion up around 40% in Beginner 2. More went on to the next course, and every new lesson landed in our usual completion range.',
          status: 'Shipped',
          thumb: 'musicbox',
          topics: ['Learning design', 'Learning analytics', 'Experiment design', 'Course design'],
        },
        {
          id: 'piano-sphere',
          title: 'Piano Sphere launch catalogue',
          line: 'Our repertoire, ready for Roland piano owners.',
          summary:
            'Piano Sphere brought our catalogue to a new audience: Roland piano owners. I curated over 550 songs across more than 1,150 step-by-step lessons, chose the free repertoire using research and usage data, prepared titles for localisation, including Japanese, and made sure every song was cleared before launch.',
          status: 'Launched',
          thumb: 'sphere',
          topics: ['Catalogue curation', 'Partnerships', 'Localisation', 'Rights clearance'],
        },
        {
          id: 'song-catalogue',
          title: 'Growing the song catalogue',
          line: 'A big target, shipped one sprint at a time.',
          summary:
            'At Skoove, I turned an ambitious yearly song target into a steady release rhythm. I worked with around ten freelance arrangers and followed every song from licensing to device testing. The catalogue grew by 160%, with 260 songs in a single release. The new repertoire drove more lesson starts and opened the door to some exciting partnerships.',
          status: 'Shipped',
          thumb: 'covers',
          topics: ['Content operations', 'Release planning', 'Catalogue strategy', 'Partnerships'],
        },
        {
          id: 'chord-builder',
          title: 'Interactive chord builder',
          line: 'A concept-heavy topic turned into something learners can inspect and play.',
          summary:
            'A little tool to make chord theory easier to understand. Pick a root and chord type, see the notes and intervals on the piano, explore inversions and hear chords or arpeggios.',
          status: 'Live',
          area: 'notation-learning',
          thumb: 'keys',
          href: 'https://www.skoove.com/en/tools/piano-chords',
          linkLabel: 'Try it on Skoove',
        },
        {
          id: 'song-clearance',
          title: 'Song clearance tool',
          line: 'Less detective work behind every new song.',
          summary:
            'Getting a song into the app takes a surprising amount of research. We built a tool that checks public rights data against licensing rules we can change without touching the code. It weighs clearance options against how often each song is played, and replaced an expensive external service.',
          status: 'Internal tool',
          area: 'rights-licensing',
          thumb: 'record',
          topics: ['Rights data', 'Clearance', 'Rules as data'],
        },
        {
          id: 'licensing-intelligence',
          title: 'Music Licensing Intelligence',
          line: 'Making sense of who owns what, where and when.',
          summary:
            'Music rights are rarely as simple as who owns a song. I built an engine and console for music-learning services: pick a lesson, country and date to see what the agreements covered, as known at the time. Every answer traces back to rights shares, conflicts and sources, and says plainly when evidence is missing. Built entirely on fictional data.',
          status: 'Personal project',
          thumb: 'leaflet',
          topics: ['Work identification', 'Licence coverage', 'Partner reporting', 'Audit trail'],
        },
        {
          id: 'pm-frameworks',
          title: 'PM frameworks guidebook',
          line: 'A field guide to product frameworks, for people who learn by doing.',
          summary:
            'A guide to 24 product frameworks with quizzes, interactive exercises and comparisons to help you understand when and how to use each one. Also useful for interview preparation.',
          status: 'Live',
          area: 'discovery-engagement',
          thumb: 'guide',
          href: 'https://susana-pepo.github.io/PM-Frameworks-Guidebook/',
          linkLabel: 'Open the guidebook',
        },
      ],
    },
  },

  about: {
    // From my PM portfolio (headshot.jpg), toned to the room's ink and paper.
    portrait: { src: '/media/about/headshot.webp', srcSmall: '/media/about/headshot-280.webp', alt: 'Susana Pérez' },
    intro: 'Music has always been a big part of my life, and somehow it keeps finding its way into everything I do.',
    paragraphs: [
      'I work on products that bring music, learning and technology together. I enjoy figuring out how to make things that feel complicated a little easier and more enjoyable.',
      'I’m particularly curious about what keeps people going when learning gets difficult. I know the feeling of practising something over and over until it finally clicks. When designing learning experiences, I often think about the person who’s just about ready to give up.',
      'I ask a lot of questions because I like understanding how things work. I enjoy the little details, the unexpected problems and the conversations that make me rethink an idea. I like being somewhere between the creative and the technical.',
      'Outside of work, I love long walks, cooking for friends, slow mornings with coffee and getting a little too absorbed in my own projects. This little room is one of them.',
    ],
  },

  experience: {
    // A condensed version of my CV, without the figures (not yet backed up in the evidence bank).
    intro: 'A very brief snapshot of my journey.',
    // Newest first. Each employer heads a pile of its roles, the latest on top.
    employers: [
      {
        name: 'Learnfield GmbH',
        location: 'Berlin, Germany',
        period: 'April 2022 to October 2026',
        roles: [
          {
            id: 'product-owner',
            stage: 'Owning the learning experience',
            title: 'Product Owner, Learning Experience & Content',
            period: 'August 2023 to October 2026',
            points: [
              'Owned learning experience and content strategy across two learning products.',
              'Validated a step-by-step learning format that raised completion and retention, and was adopted at scale.',
              'Prototyped practice tools and short video formats with AI and low-code tools before committing engineering time.',
            ],
            skills: ['Learning experience design', 'Learner research', 'Learning analytics', 'AI prototyping', 'Localisation'],
          },
          {
            id: 'content-manager',
            stage: 'Scaling the content system',
            title: 'Education Content Manager & License Manager',
            period: 'October 2022 to July 2023',
            points: [
              'Ran learning content end to end, from scope through localisation, QA and release.',
              'Shipped a large quarterly module release, plus a separate release for Japan and Korea.',
            ],
            skills: ['Content operations', 'Localisation', 'Onboarding', 'Quality assurance'],
          },
          {
            id: 'content-creator',
            stage: 'Making the learning',
            title: 'Educational Content Creator',
            period: 'April 2022 to October 2022',
            points: ['Designed and scripted self-paced courses and interactive lessons with educators and subject experts.'],
            skills: ['Instructional design', 'Course design', 'Video-based learning'],
          },
        ],
      },
      {
        // From LinkedIn: "Teacher", full-time, with "Editorial Consulting and Curriculum Development".
        name: 'Johannesstift Diakonie',
        location: 'Berlin, Germany',
        period: 'January 2020 to April 2022',
        roles: [
          {
            id: 'music-teacher',
            stage: 'Teaching music',
            title: 'Music Teacher',
            period: 'January 2020 to April 2022',
            points: ['Taught music, and worked on editorial consulting and curriculum development.'],
            skills: ['Music education', 'Curriculum development', 'Editorial consulting'],
          },
        ],
      },
    ],
    beyondTitle: 'A little more background',
    toolkitTitle: 'Languages and tools',
    educationTitle: 'Education',
    languages: ['Spanish, native', 'English, C1+', 'German, B2+'],
    tools: ['Claude', 'ChatGPT', 'Lovable', 'Google Stitch', 'Figma', 'Mixpanel', 'Jira', 'Confluence'],
    // Set aside for now: the earlier "books on the desk" threads. Not shown.
    entries: [
      {
        id: 'product',
        title: 'Product management',
        summary:
          'Shaping digital music-learning experiences, from discovery and onboarding to learning progression, with a focus on what helps learners build a lasting practice.',
        focus: ['Product discovery', 'Onboarding', 'Learning progression', 'Cross-functional collaboration'],
      },
      {
        id: 'licensing',
        title: 'Digital music licensing',
        summary:
          'Working with musical works, repertoire and rights data to bring music into digital products, and translating licensing requirements into decisions product teams can act on.',
        focus: ['Musical works & repertoire', 'Rights data', 'Licensing requirements'],
      },
      {
        id: 'education',
        title: 'Music education',
        summary:
          'A grounding in music education and pedagogy that still shapes how I think about learning design, feedback and progression.',
        focus: ['Pedagogy', 'Learning design', 'Notation'],
      },
      {
        id: 'piano',
        title: 'Piano',
        summary:
          'The instrument at the root of my musical life. It informs how I listen, how I practise, and how I think about learning.',
        focus: ['Musicianship', 'Practice', 'Listening'],
      },
    ],
    education: [
      {
        id: 'ma-srh',
        qualification: 'Master of Arts in Therapy and Educational Sciences',
        institution: 'SRH Heidelberg University',
        period: '2017 to 2020',
        spineNote: 'MA',
      },
      {
        id: 'ba-eafit',
        qualification: 'Bachelor of Arts in Music',
        institution: 'Universidad EAFIT',
        period: '2011 to 2016',
        spineNote: 'BA',
      },
    ],
    cvLabel: 'Download CV (PDF)',
    cvTitle: 'Curriculum vitae',
  },

  bookshelf: {
    // Optional paragraph above the shelves; the section summary already introduces it.
    intro: '',
    shelves: [
      { id: 'reading', title: 'Reading now', description: 'Open on the desk.' },
      { id: 'work', title: 'Books for work', description: 'The ones I work with.' },
      { id: 'loved', title: 'Books I love', description: 'The ones that stayed.', object: 'bookend' },
    ],
    // Add your books here. Each needs a title, an author and a shelf ('reading', 'work' or 'loved');
    // a note is optional. e.g. { title: '…', author: '…', shelf: 'work', note: '…' }
    // The easiest way to write notes: run `npm run dev` and open http://localhost:5173/?notes.
    // It asks a few quick questions per book and saves your note in bookNotes.json.
    // A shelf with no books yet stays hidden.
    // Each book is drawn from its data. Optional extras: kind ('cloth' | 'leather' | 'jacket' | 'paperback'),
    // colour (a room colour such as 'teal' or 'ochre'), pose ('upright' | 'face' | 'lean' | 'flat'),
    // heightMm and thicknessMm (real sizes), and spineAuthor (defaults to the surname).
    // cover is a photo of the real front cover (put it in public/media/books/), and spineColour
    // the real spine colour as a hex value, picked from the cover. Heights are the editions' formats:
    // 23 cm literary paperbacks, 19 cm pocket editions (Debolsillo, Booket), 24 cm hardbacks.
    books: withNotes([
      // Debolsillo edition.
      { title: 'El infinito en un junco', author: 'Irene Vallejo', shelf: 'reading', kind: 'paperback', cover: '/media/books/el-infinito-en-un-junco.webp', heightMm: 190, spineColour: '#fefbe8' },

      { title: 'Good Strategy Bad Strategy', author: 'Richard Rumelt', shelf: 'work', kind: 'jacket', cover: '/media/books/good-strategy-bad-strategy.webp', heightMm: 240, spineColour: '#1a1a1a' },
      // 4th edition (Berklee Press).
      { title: 'Music Law in the Digital Age', author: 'Allen Bargfrede', shelf: 'work', kind: 'paperback', cover: '/media/books/music-law-in-the-digital-age.webp', heightMm: 229, spineColour: '#432b18' },
      { title: 'Inspired', author: 'Marty Cagan', shelf: 'work', kind: 'jacket', cover: '/media/books/inspired.webp', heightMm: 235, spineColour: '#ffffff' },
      { title: 'Never Split the Difference', author: 'Chris Voss', shelf: 'work', kind: 'jacket', cover: '/media/books/never-split-the-difference.webp', heightMm: 240, spineColour: '#f4bf16' },
      { title: 'Prophecy', author: 'Carissa Véliz', shelf: 'work', kind: 'jacket', cover: '/media/books/prophecy.webp', heightMm: 240, spineColour: '#72a471' },

      // Alfaguara edition.
      { title: 'La perra', author: 'Pilar Quintana', shelf: 'loved', kind: 'paperback', cover: '/media/books/la-perra.webp', heightMm: 230, spineColour: '#141414' },
      { title: 'Los abismos', author: 'Pilar Quintana', shelf: 'loved', kind: 'paperback', cover: '/media/books/los-abismos.webp', heightMm: 230, spineColour: '#090818' },
      { title: 'Lo que no tiene nombre', author: 'Piedad Bonnett', shelf: 'loved', kind: 'paperback', cover: '/media/books/lo-que-no-tiene-nombre.webp', heightMm: 230, spineColour: '#46221d' },
      // Jaramillo Klinkert and Pinkola Estés are double surnames, so the spines carry both.
      { title: 'Donde cantan las ballenas', author: 'Sara Jaramillo Klinkert', shelf: 'loved', spineAuthor: 'Jaramillo Klinkert', kind: 'paperback', cover: '/media/books/donde-cantan-las-ballenas.webp', heightMm: 230, spineColour: '#ffffff' },
      { title: 'Mujeres que corren con los lobos', author: 'Clarissa Pinkola Estés', shelf: 'loved', spineAuthor: 'Pinkola Estés', kind: 'paperback', cover: '/media/books/mujeres-que-corren-con-los-lobos.webp', heightMm: 230, spineColour: '#891a1e', thicknessMm: 40 },
      // Han is the family name, so the spine shows the full name rather than "Kang". The two lie in a pile.
      { title: 'La clase de griego', author: 'Han Kang', shelf: 'loved', spineAuthor: 'Han Kang', pose: 'flat', kind: 'paperback', cover: '/media/books/la-clase-de-griego.webp', heightMm: 230, spineColour: '#fefefe' },
      { title: 'La vegetariana', author: 'Han Kang', shelf: 'loved', spineAuthor: 'Han Kang', pose: 'flat', kind: 'paperback', cover: '/media/books/la-vegetariana.webp', heightMm: 230, spineColour: '#ffffff' },
      // Booket edition.
      { title: 'La ridícula idea de no volver a verte', author: 'Rosa Montero', shelf: 'loved', kind: 'paperback', cover: '/media/books/la-ridicula-idea-de-no-volver-a-verte.webp', heightMm: 190, spineColour: '#ffffff' },
    ]),
    emptyNote: 'The shelf is being arranged. Books will be here soon.',
  },

  music: {
    listening: {
      heading: 'What I’m listening to',
      description: '',
      liveLabel: 'Listening now',
      recentLabel: 'Last played',
      turntableLabel: 'On the turntable',
      // Plays on the record player whenever the live Spotify feed isn't available.
      onTurntable: {
        url: 'https://open.spotify.com/album/4SWs218VfFoKTFwbJOHdYK',
        title: 'Beethoven: Emperor Concerto',
        artist: 'Michal Mašek, Czech Chamber Philharmonic Orchestra Pardubice',
        cover: 'https://i.scdn.co/image/ab67616d00001e02e045bffd3d9732d5c2116e0e',
      },
    },
    collection: {
      heading: 'On my shelf of records',
      description: '',
      // Paste Spotify share links (Share → Copy link). Title and cover load automatically.
      // e.g. { url: 'https://open.spotify.com/album/…', subtitle: 'Artist name', note: 'Why I love it.' }
      items: [
        { url: 'https://open.spotify.com/artist/1hcdI2N1023RvSwLzTtdsp' },
        { url: 'https://open.spotify.com/playlist/3Vah9wEV94Rq8NB3zp5lGd', subtitle: 'MAREANA' },
        {
          // Spotify lists this Brendel release under its Japanese title.
          url: 'https://open.spotify.com/album/4Y4mgF194WkmMglJwJTueI',
          title: 'Beethoven: Piano Sonatas Nos. 29, 30, 31 & 32',
          subtitle: 'Alfred Brendel',
        },
        { url: 'https://open.spotify.com/artist/72VywtXEoONiBLNu3ibGI7' },
        { url: 'https://open.spotify.com/album/5K79FLRUCSysQnVESLcTdb', subtitle: 'Bad Bunny' },
        { url: 'https://open.spotify.com/album/3x8EqFhf17Rupeyh0k1a0H', subtitle: 'Jorge Drexler' },
        { url: 'https://open.spotify.com/album/27Bgt9kGMzZDG0P78mcxXt', subtitle: 'Puerto Candelaria' },
        {
          url: 'https://open.spotify.com/album/30isRfL4u7fowKgTVsydDt',
          title: 'Musas, Vol. 1',
          subtitle: 'Natalia Lafourcade, Los Macorinos',
        },
        { url: 'https://open.spotify.com/album/02m1qgJzjEADPa353lcevb', subtitle: 'Crudo Means Raw' },
        { url: 'https://open.spotify.com/album/7sK3EbpjZwqnqwMPMwkJIT', subtitle: 'András Schiff' },
        { url: 'https://open.spotify.com/playlist/6nQQkRhfBJ0ulQ2xh4fQWt', subtitle: 'Santiago Moncada' },
        { url: 'https://open.spotify.com/playlist/5ogFDPsZtO0QRwQQEgPA0r', subtitle: 'Santiago Moncada' },
      ],
    },
    podcasts: {
      heading: 'On my podcast shelf',
      description: '',
      // Spotify show links (Share → Copy link). Set title and cover for shows: Spotify's public
      // lookup returns the latest episode instead of the show. Optional: note, startWith, length.
      items: [
        {
          url: 'https://open.spotify.com/show/3skDSKvB1twtAxgLh0645y',
          title: 'El hilo',
          subtitle: 'Radio Ambulante Studios',
          cover: 'https://i.scdn.co/image/ab6765630000ba8ab34d1f3c49dbd604425b04d2',
        },
        {
          url: 'https://open.spotify.com/show/0J74zdNxUVWHq4gLoq8MqX',
          title: 'Radio Ambulante',
          subtitle: 'Radio Ambulante Studios',
          cover: 'https://i.scdn.co/image/ab6765630000ba8a1b0770711d6778f62714ec83',
        },
        {
          url: 'https://open.spotify.com/show/07H1d02UXSbKcQ8NQPn9h7',
          title: 'Presunto',
          cover: 'https://i.scdn.co/image/ab6765630000ba8a1a4b86dfab6db62ea6d30397',
        },
        {
          url: 'https://open.spotify.com/show/5KhMVavoTzH3ssVZTVJNwI',
          title: 'The Way Out Is In',
          subtitle: 'Plum Village',
          cover: 'https://i.scdn.co/image/ab6765630000ba8a94c31759a1c100471cdbec52',
        },
        {
          url: 'https://open.spotify.com/show/5MMXYd6TL3cTtbHNnCdeLG',
          title: 'El Topo',
          subtitle: 'La No Ficción',
          cover: 'https://i.scdn.co/image/ab6765630000ba8af5f8c2b9450fcad27be0d729',
        },
        {
          url: 'https://open.spotify.com/show/3xIalu2XhZ2EjSbOcTg0U8',
          title: 'DianaUribe.fm',
          subtitle: 'Diana Uribe',
          cover: 'https://i.scdn.co/image/ab6765630000ba8afaf77eb827242ed2816bda82',
        },
        {
          url: 'https://open.spotify.com/show/08F60fHBihlcqWZTr7Thzc',
          title: 'On Being with Krista Tippett',
          subtitle: 'On Being Studios',
          cover: 'https://i.scdn.co/image/ab6765630000ba8a41fbb5a24e3b3595e3221203',
        },
      ],
    },
    intro: '',
    cards: [],
    closing: '',
  },

  contact: {
    heading: 'Say hello',
    intro:
      'I’m always curious about what other people are working on. Feel free to reach out and tell me about it.',
    // The invitation, and the email action itself: it opens an email to this address with it as the subject.
    cta: 'Let’s chat',
    email: 'susipp93@gmail.com',
    emailAction: 'Send me an email',
    links: [
      {
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/in/susana-pepo-pm',
        display: 'linkedin.com/in/susana-pepo-pm',
        action: 'Or find me on LinkedIn',
      },
    ],
    pendingNote: 'Direct contact details will be added here very soon.',
  },

  // My apps (the phone on the desk). All copy here is a draft from the apps' notes, waiting for
  // Susana's words. Screens come from public/media/apps/<id>/ (demo data only; see
  // docs/design-explorations/apps/captures.html and public/media/apps/manifest.json); an app with none
  // shows no slider. Apartment studio has no app icon of its own, so it keeps the drawn plan glyph.
  apps: {
    intro: 'Small apps I made to fix things in my own days.',
    label: 'My apps',
    backLabel: 'My apps',
    items: [
      {
        id: 'sleep',
        title: 'Sleep Score',
        tagline: 'How last night went, at a glance',
        problem: 'My phone tracks my sleep, but its health app has no widget that tells me how the night went.',
        did: 'So I built one. It reads my sleep through Health Connect, scores each night from duration, regularity, wake-ups and stages, and shows a sleeping cat whose face gives the answer.',
        facts: 'Android widget · Kotlin, Compose, Glance · On my phone',
        icon: 'sleep',
        iconSrc: '/media/apps/sleep/icon.svg',
        screens: [
          { src: '/media/apps/sleep/01-night.webp', alt: 'Last night’s page: a score of 82 with a sleeping cat in the ring, then the night’s stages on a timeline and the time spent in each.', width: 1080, height: 2232 },
          { src: '/media/apps/sleep/02-home.webp', alt: 'Four Sleep Score widgets on a home screen, one for each sleeper: a cat, a fox, a panda and an Aussie, curled up inside the score ring.', width: 1080, height: 2232 },
          { src: '/media/apps/sleep/03-insights.webp', alt: 'The week in Insights: average sleep, a map of each night’s stages from bedtime to waking, and four plain highlights.', width: 1080, height: 2232 },
          { src: '/media/apps/sleep/04-widget.webp', alt: 'Styling a widget: a live preview of the cat face, with a choice of sleeper (cat, fox, panda, Aussie) and fur.', width: 1080, height: 2232, video: { mp4: '/media/apps/sleep/04-widget.mp4', webm: '/media/apps/sleep/04-widget.webm' } },
        ],
      },
      {
        id: 'cycle',
        title: 'Cycle tracker',
        tagline: 'My cycle, right on the home screen',
        problem: 'My period app keeps the data, but I wanted to see where I am in my cycle without opening it.',
        did: 'An app and widget that read my periods through Health Connect. I tested every face at my phone’s real widget sizes, so each mark is big enough to see.',
        facts: 'Android widget · Kotlin, Compose, Glance · On my phone',
        icon: 'cycle',
        iconSrc: '/media/apps/cycle/icon.svg',
        screens: [
          { src: '/media/apps/cycle/01-home.webp', alt: 'Two Cycle widgets on a home screen: twelve days to the next period beside this month, and a petal dial counting down.', width: 1080, height: 2232 },
          { src: '/media/apps/cycle/02-today.webp', alt: 'Today’s page: a dial of petals around the twelve days left, the luteal phase, and one sourced tip for the day.', width: 1080, height: 2232 },
          { src: '/media/apps/cycle/03-widgets.webp', alt: 'Every widget size side by side, from the wide month to the small dial, as they look on the phone.', width: 1080, height: 2232 },
          { src: '/media/apps/cycle/04-log-period.webp', alt: 'Logging a period: a calendar sheet asks when it started, with today picked.', width: 1080, height: 2232 },
        ],
      },
      {
        id: 'wardrobe',
        title: 'Wardrobe',
        tagline: 'What to wear today, from what I own',
        problem: 'Every morning I chose what to wear from everything I own, with one eye on the weather.',
        did: 'An app that knows each piece as a photo cut-out and suggests an outfit for today or the week, from the forecast and sourced styling advice. Rain brings the umbrella.',
        facts: 'Android widget · Kotlin, Room, Open-Meteo · In testing',
        icon: 'wardrobe',
        iconSrc: '/media/apps/wardrobe/icon.svg',
        screens: [
          { src: '/media/apps/wardrobe/01-today.webp', alt: 'Today’s suggested outfit for a cold day, laid out flat: a grey coat, navy jumper, jeans, ankle boots, a rust scarf and a tan bag.', width: 1080, height: 2232, video: { mp4: '/media/apps/wardrobe/01-today.mp4', webm: '/media/apps/wardrobe/01-today.webm' } },
          { src: '/media/apps/wardrobe/02-week.webp', alt: 'The week ahead, one planned outfit per day with each day’s low and high temperature.', width: 1080, height: 2232 },
          { src: '/media/apps/wardrobe/03-pieces.webp', alt: 'The wardrobe itself: every piece as a cut-out on a dark shelf, sorted by kind.', width: 1080, height: 2232 },
        ],
      },
      {
        id: 'almanac',
        title: 'Sideryus',
        tagline: 'Rituals and tips, each with its source',
        problem: 'Rituals and tips online are scattered, repeated, and rarely say where they come from.',
        did: 'A sourced almanac. Every entry is tagged by tradition and has a small book that opens its source; today’s page shows the moon, feast days and the Wheel of the Year.',
        facts: 'Android widget · Kotlin, Compose, Glance · On my phone',
        icon: 'almanac',
        iconSrc: '/media/apps/almanac/icon.svg',
        screens: [
          { src: '/media/apps/almanac/01-today.webp', alt: 'Today’s page under a drawn night sky: an engraved waning gibbous moon, then a short reading on the waning moon and the day’s lore.', width: 1080, height: 2232 },
          { src: '/media/apps/almanac/02-library.webp', alt: 'The library’s doors, each opened by an old botanical plate: home, protection, gratitude, cleansing, clarity, rest.', width: 1080, height: 2232 },
          { src: '/media/apps/almanac/03-herb.webp', alt: 'An entry for chamomile with its plate, a ’Take care’ box citing its sources, and its historical and modern associations.', width: 1080, height: 2232 },
          { src: '/media/apps/almanac/04-month.webp', alt: 'November as an almanac month: the moon’s phase under each day and the feast days listed below.', width: 1080, height: 2232 },
          { src: '/media/apps/almanac/05-home.webp', alt: 'The moon widget on a home screen: tonight’s phase and one thing to do by it.', width: 1080, height: 2232 },
        ],
      },
      {
        id: 'plan',
        title: 'Apartment studio',
        tagline: 'A new home, planned at true scale',
        problem: 'Furnishing a new home from flat drawings, I couldn’t tell what would really fit.',
        did: 'A planner built on openPlan3D: to-scale 2D and 3D plans from the official drawings, real-size furniture with clearance checks, and a shopping list with costs.',
        facts: 'Web · React, Three.js, Cloudflare · Private',
        icon: 'plan',
        screens: [
          { src: '/media/apps/plan/01-floor-plan.webp', alt: 'The furnished two-bedroom floor plan, drawn to scale, with a 1 m scale bar and the rooms labelled.', width: 1600, height: 1000 },
          { src: '/media/apps/plan/02-3d-above.webp', alt: 'The same apartment in 3D, seen from above with the walls cut away: living room, dining table, kitchen island and main bedroom in daylight.', width: 1600, height: 1000 },
          { src: '/media/apps/plan/03-eye-level.webp', alt: 'An eye-level view of the living and dining room by day, with the sofa, armchair, rug and pendant lamp.', width: 1600, height: 1000 },
          { src: '/media/apps/plan/04-walk.webp', alt: 'A slow eye-level drift through the living room in evening light, past the sofa, the fireplace and the windows.', width: 1600, height: 1000, video: { mp4: '/media/apps/plan/04-walk.mp4', webm: '/media/apps/plan/04-walk.webm' } },
          { src: '/media/apps/plan/05-costs.webp', alt: 'The costs panel beside the 3D view: each piece by category with its photo and price, and the total at the top.', width: 1600, height: 1000 },
          { src: '/media/apps/plan/06-night.webp', alt: 'The living room at night, lit by its lamps and an electric fireplace, with Night picked as the light.', width: 1600, height: 1000 },
        ],
        link: { label: 'Ask me for access', href: '#contact' },
      },
      {
        id: 'habits',
        title: 'Habit tracker',
        tagline: 'A calm week of habits, no streaks',
        problem: 'Habit apps push streaks and numbers. I wanted a calm look at my week.',
        did: 'A tracker built around its widgets. No counts and no streaks: the week at a glance, with today as a solid disc that rings once it’s done.',
        facts: 'Android widget · Kotlin, Compose, Glance · On my phone',
        icon: 'habits',
        iconSrc: '/media/apps/habits/icon.svg',
        screens: [
          { src: '/media/apps/habits/01-home.webp', alt: 'Four habit widgets on a home screen, one month each, where runs of done days join into coloured capsules.', width: 1080, height: 2232 },
          { src: '/media/apps/habits/02-month.webp', alt: 'A habit’s page: November as a grid, done days joined into capsules and today ringed in white.', width: 1080, height: 2232 },
          { src: '/media/apps/habits/03-insights.webp', alt: 'Insights for walking: about five times a week, mostly on weekends, usually in the evening.', width: 1080, height: 2232 },
          { src: '/media/apps/habits/04-widget-style.webp', alt: 'Styling a widget: a live preview on a paper background, with choices of habit, background, opacity and corners.', width: 1080, height: 2232 },
        ],
      },
    ],
  },

  objectTooltips: {
    vinyl: 'What I’m listening to',
    books: 'My booklist',
    laptop: 'My work',
    deskbooks: 'My experience',
    woman: 'Hey there, I’m Susana',
    coffee: 'Let’s chat',
    phone: 'Apps I’ve built',
  },

  susana: {
    invite: 'Make yourself at home, have a look around',
    lines: [
      { about: 'books', text: 'Explore my favourite reads on the bookshelf.' },
      { about: 'vinyl', text: 'Curious what I’ve been listening to? Check out my records' },
      { about: 'laptop', text: 'Have a look at my laptop to see what I’ve been working on.' },
      { about: 'deskbooks', text: 'Explore my work story on the desk' },
      { about: 'coffee', text: 'Fancy a coffee and a chat?' },
      { about: 'cat', text: 'Meet Pola. She loves a little attention.' },
      { about: 'lamp', text: 'Too dark in here? Feel free to turn on the lamp.' },
      { about: 'piano', text: 'There’s a little piano on the shelf. Wanna jam a little?' },
      // Draft, waiting for Susana's own words.
      { about: 'phone', text: 'Peek at my phone for the little apps I’ve built.' },
    ],
  },

  discovery: {
    title: 'Explore the room',
    hint: 'Hover or tap the objects',
    dismissLabel: 'Dismiss hint',
    panStart: 'Look left in the room',
    panEnd: 'Look right in the room',
  },

  lamp: {
    hint: 'Switch the light',
    actionLabel: 'Switch the desk lamp on or off',
    tones: { warm: 'Lamp light on' },
    off: 'Lamp light off',
  },

  piano: {
    hint: 'Play the Pixel Jam Piano',
    actionLabel: 'Bring the Pixel Jam Piano close, to play it',
    closeUpLabel: 'Pixel Jam Piano',
    howTo: 'Play with A–K or tap the keys. Your first note starts a loop. Use the brass knobs for volume and the orange light to pause or resume.',
    close: 'Close',
    landscape: 'Landscape',
    landscapeHelp: 'The scene on the screen',
    loop: 'Loop',
    loopKnob: 'Loop',
    loopVolume: 'Loop volume',
    keysKnob: 'Keys',
    keysVolume: 'Keys volume',
    previous: 'Previous',
    next: 'Next',
    playLoop: 'Play the loop',
    pauseLoop: 'Pause the loop',
    loopCredit: 'Loop',
    by: 'by',
  },

  cat: {
    hint: 'Pet the cat',
    actionLabel: 'Pet the cat',
    stillReply: 'Purr…',
    announcement: 'The cat stirs, then settles back to sleep.',
    headTurnAnnouncement: 'The cat turns its head a little, then settles back to sleep.',
    stretchAnnouncement: 'The cat wakes, stretches its front paws, and settles back to sleep.',
  },

  timeOfDay: {
    label: 'Time of day',
    dawn: 'Dawn',
    midday: 'Midday',
    night: 'Night',
  },

  /** The small control under the room for its time of day and weather. */
  sceneControl: {
    label: 'Scene',
  },

  /** The quiet menu above the room: one clear way in, besides the objects. */
  nav: {
    label: 'Sections',
    items: ['about', 'work', 'contact'],
  },

  weather: {
    label: 'Weather',
    clear: 'Clear',
    rain: 'Rain',
    snow: 'Snow',
  },

  footer: {
    // Optional line after the copyright, e.g. an illustration credit.
    note: '',
  },
}
