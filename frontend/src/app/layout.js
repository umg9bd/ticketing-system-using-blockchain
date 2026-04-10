import './globals.css';
import Link from 'next/link';
import WalletConnect from '../components/WalletConnect';

export const metadata = {
  title: 'BlockTicket - The Premium Decentralized Ticketing System',
  description: 'A beautifully designed web3 ticketing system built on Ethereum.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <nav className="navbar">
            <Link href="/" className="nav-brand text-gradient" style={{ textDecoration: 'none' }}>
              BlockTicket
            </Link>
            <div className="nav-links">
              <Link href="/" className="nav-link">Home</Link>
              <Link href="/create" className="nav-link">Create Event</Link>
              <Link href="/dashboard" className="nav-link">My Tickets</Link>
            </div>
            <WalletConnect />
          </nav>
          
          <main>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
