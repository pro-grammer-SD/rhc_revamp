'use client';

import dynamic from 'next/dynamic';
import { Loader } from '../components/ui/GlassComponents';

const App = dynamic(() => import('../App'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
      <Loader />
    </div>
  ),
});

export default function Page() {
  return <App />;
}