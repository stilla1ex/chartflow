/**
 * Next.js rewrites configuration
 * Routes /api/* to the Fastify backend on the same origin
 * This keeps session cookies simple and secure
 */

module.exports = async () => {
  return {
    async rewrites() {
      return [
        {
          source: '/api/:path*',
          destination: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/:path*`,
        },
      ];
    },
  };
};
