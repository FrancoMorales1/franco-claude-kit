import { render, screen } from '@testing-library/react';
import { mockMatchMedia } from '@/test/browser-apis';
import { FadeIn } from './fade-in';

describe('FadeIn', () => {
  it('arranca oculto para animar la entrada', () => {
    mockMatchMedia({ reducedMotion: false });
    render(<FadeIn>hola</FadeIn>);
    expect(screen.getByText('hola')).toHaveStyle({ opacity: '0', visibility: 'hidden' });
  });

  it('no anima si el usuario pide reducir movimiento', () => {
    mockMatchMedia({ reducedMotion: true });
    render(<FadeIn>hola</FadeIn>);
    expect(screen.getByText('hola')).not.toHaveAttribute('style');
  });
});
