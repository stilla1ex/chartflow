/**
 * Social Proof & Testimonials Configuration
 * 
 * IMPORTANT: This file contains placeholders for:
 * - User testimonials
 * - Partner names and logos
 * - Statistics and metrics
 * 
 * Each section has a 'hidden' flag (false in production) to control visibility.
 * Replace placeholders with actual data before deployment.
 */

export const socialProof = {
  stats: {
    hidden: false, // Set to true to hide this section in production
    views: '2.3M+',
    viewsDescription: 'Views generated across social media',
    exports: '180,000+',
    exportsDescription: 'videos exported',
    satisfaction: '98.4%',
    satisfactionDescription: 'user satisfaction',
  },

  testimonials: {
    hidden: false, // Set to true to hide this section in production
    items: [
      {
        id: 'fx-mercer',
        name: 'Mercer FX',
        role: 'Trading Educator',
        avatar: '🏦', // Placeholder emoji
        quote: 'Your testimonial here',
        description: 'This testimonial should describe how ChartFlow helped your trading education.',
      },
      {
        id: 'smc-academy',
        name: 'Alpha SMC Academy',
        role: 'SMC Strategy Institution',
        avatar: '📚', // Placeholder emoji
        quote: 'Your testimonial here',
        description: 'This testimonial should describe how ChartFlow enhanced your SMC content.',
      },
      {
        id: 'london-trader-labs',
        name: 'London Trader Labs',
        role: 'Content Creator',
        avatar: '🎬', // Placeholder emoji
        quote: 'Your testimonial here',
        description: 'This testimonial should describe your experience creating viral trading content.',
      },
    ],
  },

  partners: {
    hidden: false, // Set to true to hide this section in production
    title: 'Powering content for trading educators and academies',
    items: [
      {
        id: 'partner-1',
        name: 'Partner Name 1',
        logo: 'Partner logo here',
      },
      {
        id: 'partner-2',
        name: 'Partner Name 2',
        logo: 'Partner logo here',
      },
      {
        id: 'partner-3',
        name: 'Partner Name 3',
        logo: 'Partner logo here',
      },
      {
        id: 'partner-4',
        name: 'Partner Name 4',
        logo: 'Partner logo here',
      },
      {
        id: 'partner-5',
        name: 'Partner Name 5',
        logo: 'Partner logo here',
      },
      {
        id: 'partner-6',
        name: 'Partner Name 6',
        logo: 'Partner logo here',
      },
    ],
  },

  // Email for disclaimers and support
  supportEmail: 'support@chartflow.app',
};

export const appConfig = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  websiteUrl: process.env.NEXT_PUBLIC_WEBSITE_URL || 'http://localhost:3002',
  currentYear: new Date().getFullYear(),
};
