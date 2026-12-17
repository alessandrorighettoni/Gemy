import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GEMY — AI Companion',
    short_name: 'GEMY',
    description:
      'Il tuo compagno AI personale con interazione umana, gamification e Skill condivise.',
    start_url: '/',
    display: 'standalone',
    background_color: '#111318',
    theme_color: '#111318',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
