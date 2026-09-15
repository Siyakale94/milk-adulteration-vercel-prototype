import './globals.css';

export const metadata = {
  title: 'MilkGuard — Milk Adulteration Detection',
  description: 'Prototype for evaporation-pattern based milk adulteration detection using MobileNetV2 CNN.',
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
