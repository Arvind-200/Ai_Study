import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { AuthProvider } from '../contexts/AuthContext';
import { ThemeProvider } from '../contexts/ThemeContext';

/**
 * Basic render test for the App component
 */
test('renders app and navigates to landing page', () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
  const linkElement = screen.getByText(/Study Smarter/i);
  expect(linkElement).toBeInTheDocument();
});

test('renders login page', () => {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
  expect(screen.getByText(/Welcome Back/i)).toBeInTheDocument();
});

test('renders register page', () => {
  render(
    <MemoryRouter initialEntries={['/register']}>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
  expect(screen.getByText(/Create Account/i)).toBeInTheDocument();
});
