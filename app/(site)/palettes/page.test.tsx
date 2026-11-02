import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ACTIVE_PALETTE, PALETTES } from '@/src/theme/palettes';
import { isPublicRoute } from '@/proxy';
import PalettesPage, { metadata } from './page';

describe('/palettes', () => {
  it('is public and kept out of search results', () => {
    expect(isPublicRoute('/palettes')).toBe(true);
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });

  it('renders a card per palette with its id, env line and every role hex', () => {
    render(<PalettesPage />);

    for (const palette of PALETTES) {
      const card = screen.getByRole('article', { name: palette.name });
      expect(within(card).getByText(palette.id)).toBeInTheDocument();
      expect(within(card).getByText(`NEXT_PUBLIC_COLOR_PALETTE=${palette.id}`)).toBeInTheDocument();
      expect(within(card).getAllByRole('button', { name: /^Copy / })).toHaveLength(2);
      for (const hex of Object.values(palette.colors)) {
        expect(within(card).getAllByText(hex).length).toBeGreaterThan(0);
      }
    }
  });

  it('marks only the active palette', () => {
    render(<PalettesPage />);

    expect(screen.getAllByText('Active palette')).toHaveLength(1);
    const card = screen.getByRole('article', { name: ACTIVE_PALETTE.name });
    expect(within(card).getByText('Active palette')).toBeInTheDocument();
  });
});
