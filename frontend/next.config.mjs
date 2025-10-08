export default {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:3001/api/:path*', // Adjust to Sanjana’s actual port
      },
    ];
  },
};