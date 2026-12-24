import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from '@/components/Layout';
import WebCrawler from '@/components/webCrawler/WebCrawler';
import { CompareProvider } from '@/hooks/use-compare';
import ComparePage from '@/pages/ComparePage';
import NotFound from '@/pages/NotFound';
import PhoneDetailsPage from '@/pages/PhoneDetailsPage';
import PhonesPage from '@/pages/PhonesPage';

const App = () => (
  <BrowserRouter>
    <CompareProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<PhonesPage />} />
          <Route path="/search" element={<PhonesPage />} />
          <Route path="/phone/:id" element={<PhoneDetailsPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/crawler" element={<WebCrawler />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </CompareProvider>
  </BrowserRouter>
);

export default App;
