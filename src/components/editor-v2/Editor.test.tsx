import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Editor } from './Editor';

describe('Editor', () => {
  it('should render with project title', () => {
    render(<Editor projectTitle="Test Project" />);
    expect(screen.getByText('Test Project')).toBeDefined();
  });

  it('should render all main sections', () => {
    const { container } = render(<Editor projectTitle="Test Project" />);
    
    // Check for key UI elements
    expect(screen.getByRole('navigation', { name: /tool rail/i })).toBeDefined();
    expect(screen.getByText(/Canvas - 9:16 Artboard/i)).toBeDefined();
    expect(container.querySelector('.editor-timeline')).toBeDefined();
  });

  it('should render rail tools', () => {
    render(<Editor projectTitle="Test Project" />);
    
    // Check for some rail tools
    expect(screen.getByRole('button', { name: /Media/i })).toBeDefined();
    expect(screen.getByRole('button', { name: /Text/i })).toBeDefined();
    expect(screen.getByRole('button', { name: /Audio/i })).toBeDefined();
  });
});
