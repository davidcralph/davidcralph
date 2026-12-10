import { Hono } from 'hono';

const app = new Hono();

const photos = [
  {
    id: 'faf04b66c193418d8e36a7b32c5b21e7',
    location: 'Copenhagen, Denmark',
  },
  {
    id: '8a61ab1fa6bf4aab8d09c7cb12fc25b1',
    location: 'London, UK',
  },
  {
    id: 'b239bff7cb1a4dfc83bb487370026c52',
    location: 'Lake District, UK',
  },
  {
    id: '08a772fce37c4d0b85602b0d320a4f08',
    location: 'Cheshire, UK',
  },
  {
    id: '83a08507688742d4a288a5d54a020a29',
    location: 'Seoul, South Korea',
  },
  {
    id: 'd00f47b974214db8a2a7e839514ad333',
    location: 'Sapporo, Japan',
  },
  {
    id: '4e7ee1e0f1704d759215f22840ab9de1',
    location: 'Berlin, Germany',
  },
  {
    id: 'db2f99ed1fa740c894565574aed9b107',
    location: 'Brussels, Belgium',
  },
  {
    id: '9c28edfc60254326b0a801d43d2718c2',
    location: 'Dublin, Ireland',
  },
];

const font = {
  url: 'https://cdn.jsdelivr.net/fontsource/fonts/poppins@latest/latin-700-normal.woff2',
};

const captionBox = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAcIAAABaCAIAAACkOMGIAAAAjUlEQVR42u3BMQEAAADCoPVPbQlPoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICPAdsFAAF8tI+bAAAAAElFTkSuQmCC',
  ),
  (ch) => ch.charCodeAt(0),
);

app.get('/', async (c) => {
  const randomPhoto = photos[Math.floor(Math.random() * photos.length)];
  const { id, location } = randomPhoto;

  const imageUrl = 'https://cdn.muetab.com/img/hd/' + id + '.webp';
  const resize = { width: 1500, height: 500, fit: 'cover' };

  try {
    const photo = await fetch(imageUrl);
    if (!photo.ok) throw new Error('photo ' + photo.status);

    const caption = c.env.IMAGES.input(new Blob([captionBox]).stream())
      .draw(c.env.IMAGES.text('Taken in ' + location, { font, color: '#ffffff', size: 17 }), {})
      .transform({ width: 250 });

    const out = await c.env.IMAGES.input(photo.body)
      .transform(resize)
      .draw(caption, { bottom: 0, left: 0, opacity: 0.9 })
      .output({ format: 'image/jpeg' });

    return out.response();
  } catch (err) {
    console.error('caption failed', err);
  }

  const plain = await fetch(imageUrl, { cf: { image: resize } });
  if (plain.ok) return plain;

  return c.redirect(imageUrl, 307);
});

export default app;
