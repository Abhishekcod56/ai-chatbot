
import './globals.css';

export const metadata = {
  title: 'Super AI',
  description: 'Specialist AI assistants'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
