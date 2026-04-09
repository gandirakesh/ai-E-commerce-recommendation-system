import Hero     from '../components/Hero';
import Features  from '../components/Features';

export default function HomePage() {
  return (
    <main className="pb-20 md:pb-0">
      <Hero />
      <Features />
    </main>
  );
}