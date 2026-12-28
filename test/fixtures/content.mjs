let lastId = 0
const entry = (fields) => ({ id: ++lastId, ...fields })

const file = (name) => entry({ name, url: `https://files.example.org/${name}` })

const upload = (name) => `http://localhost:41337/uploads/${name}`

const image = (name, alternativeText = null) =>
  entry({
    name: `${name}.webp`,
    alternativeText,
    width: 800,
    height: 600,
    hash: name,
    ext: '.webp',
    url: upload(`${name}.webp`),
  })

const text = (...paragraphs) =>
  paragraphs.map((paragraph) => ({
    type: 'paragraph',
    children: [{ type: 'text', text: paragraph }],
  }))

const zone = (type, Title, fields) =>
  entry({ __component: `pages.${type}`, Title, Description: null, ...fields })

const leader = (Name, Position, Image) =>
  entry({
    Name,
    Position,
    Email: `${Name.split(' ')[0].toLowerCase()}@example.org`,
    Image,
  })

const step = (Name, pageZone = []) =>
  entry({
    Name,
    Slug: Name.replaceAll(' ', '').toLowerCase(),
    Description: `Alles zur ${Name}`,
    logo: image(`logo-${lastId}`),
    pageZone,
  })

const post = (title, slug, createdAt, fields) =>
  entry({
    title,
    slug,
    description: null,
    images: null,
    step: null,
    createdAt,
    ...fields,
  })

const page = (slug, url, pageZone, fields) =>
  entry({
    title: `Willkommen bei ${slug}`,
    description: `Beschreibung von ${slug}`,
    slug,
    url,
    ActionButtonName: null,
    ActionButtonLink: null,
    ShowSectionsInMenu: null,
    pageZone,
    ...fields,
  })

const activity = (StartDate, EndDate) =>
  zone('kastenzeddel', 'Schnitzeljagd', {
    Description: text('Wir suchen den Schatz'),
    StartDate,
    EndDate,
    StartTime: '14:00:00',
    EndTime: '17:00:00',
    Location: 'Waldhütte',
  })

const teams = [
  leader('Robin Muster', 'Stufenleitung', image('robin')),
  leader('Kim Beispiel', 'Kassier', null),
]

const pfadistufe = step('Pfadistufe', [
  zone('section', 'Was wir machen', { Image: null }),
  activity('2030-05-04', '2030-05-05'),
  zone('group', 'Leitung Pfadistufe', { leaders: teams }),
])

const wolfsstufe = step('Wolfsstufe', [
  zone('quartalsprogramm', 'Programm Wolfsstufe', {
    Document: null,
    Image: image('programm-bild'),
  }),
])

const stufen = [step('Biberstufe'), wolfsstufe, pfadistufe]

const infos = [
  step('Pfadistufe Infos', [
    activity('2030-06-08', '2030-06-08'),
    zone('quartalsprogramm', 'Programm Pfadistufe', {
      Document: file('Programm.pdf'),
      Image: image('programm-vorschau'),
    }),
  ]),
]

const pages = [
  page(
    'Home',
    'home',
    [
      zone('image', null, {
        images: [
          image('lagerfeuer', 'Lagerfeuer'),
          image('zelt'),
          image('see'),
        ],
      }),
      zone('blog', 'Neuigkeiten', { Description: text('Aus den Stufen') }),
    ],
    { ActionButtonName: 'Zum Blog', ActionButtonLink: '#Blog' },
  ),
  page(
    'Abteilung',
    'abteilung',
    [
      zone('steps', 'Unsere Stufen', { steps: stufen }),
      zone('section', 'Das sind wir', {
        Description: text('Seit vielen Jahren draussen'),
        Image: null,
      }),
      zone('group', 'Abteilungsleitung', { leaders: [] }),
    ],
    { ShowSectionsInMenu: true },
  ),
  page('Aktivitäten', 'infos', [
    zone('steps', 'Infos der Stufen', { steps: infos }),
    zone('document', 'Unterlagen', { files: [file('Packliste.pdf')] }),
    zone('image', null, { images: [image('gruppenfoto')] }),
  ]),
  page(
    'Pfadiheim',
    'pfadiheim',
    [
      zone('pfadiheim', 'Unser Heim', {
        iFrame: 'https://pfadiheime.ch/de/cottages/206/occupancies/calendar',
        images: null,
      }),
    ],
    {
      ActionButtonName: 'Heim reservieren',
      ActionButtonLink: 'https://reservation.example.org/',
    },
  ),
  page(
    'Mitmachen',
    'mitmachen',
    [
      zone('section', 'Schnuppern', {
        Description: text('Komm vorbei'),
        Image: image('schnuppertag'),
      }),
      zone('document', 'Ohne Unterlagen', { files: null }),
      zone('section', 'Ausrüstung', {
        Description: text('Gute Schuhe'),
        Image: null,
      }),
    ],
    { ActionButtonName: 'Schreib uns', ActionButtonLink: '/kontakt' },
  ),
  page('Kontakt', 'kontakt', [
    zone('contact', 'Nachricht schreiben', {
      Description: text('Wir freuen uns'),
    }),
  ]),
]

const unlinkedPages = [
  page('Datenschutz', 'datenschutz', [
    zone('section', null, { Description: text('Deine Daten'), Image: null }),
    zone('blog', 'Blog'),
  ]),
  page('Haddock', 'haddock', []),
]

export const collections = {
  navigation: entry({ pages }),
  footer: entry({
    Title: 'Links',
    Links: [entry({ Name: 'Dachverband', Link: 'https://example.org/' })],
    Images: [image('sponsor')],
  }),
  pages: [...pages, ...unlinkedPages],
  steps: [...stufen, ...infos],
  teams,
  blogs: [
    post('Papiersammlung', 'papiersammlung', '2030-01-12T12:00:00.000Z'),
    post('Entwurf ohne Adresse', null, '2030-08-12T12:00:00.000Z'),
    post('Sommerlager im Testwald', 'sommerlager', '2030-07-12T12:00:00.000Z', {
      description: text('Zwei Wochen im Zelt'),
      images: [
        {
          ...image('sarasani'),
          formats: {
            large: {
              url: upload('large_sarasani.webp'),
              width: 750,
              height: 563,
            },
            small: {
              url: upload('small_sarasani.webp'),
              width: 500,
              height: 375,
            },
          },
        },
        image('kochstelle'),
      ],
      step: pfadistufe,
    }),
    post('Waldtag der Wölfe', 'waldtag', '2030-03-12T12:00:00.000Z', {
      description: text('Spuren im Schnee'),
      images: [image('spuren')],
      step: wolfsstufe,
    }),
  ],
  'contact-distribution-lists': ['Abteilung', 'Wolfsstufe', 'Pfadistufe'].map(
    (Name) =>
      entry({
        documentId: `list-${Name.toLowerCase()}`,
        Name,
        Email: `${Name.toLowerCase()}@example.org`,
      }),
  ),
}
