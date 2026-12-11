import { render, screen } from '@testing-library/react';
import App from '../App.jsx';

describe('App', () => {
  it('renders the Venuora branding heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /venuora/i })).toBeInTheDocument();
  });
});
