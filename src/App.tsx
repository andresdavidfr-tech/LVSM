import { Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { ProductPage } from './pages/ProductPage';
import { ShippingPage } from './pages/ShippingPage';
import { ShippingFormPage, SHIPPING_FORM_PATH } from './pages/ShippingFormPage';
import { SurveyPage, SURVEY_PATH } from './pages/SurveyPage';

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/producto/:slug" element={<ProductPage />} />
          <Route path="/envios" element={<ShippingPage />} />
          {/* Oculta: sin links en el sitio, solo se comparte el link directo */}
          <Route path={SHIPPING_FORM_PATH} element={<ShippingFormPage />} />
          <Route path={SURVEY_PATH} element={<SurveyPage />} />
        </Route>
      </Routes>
      <Analytics />
    </>
  );
}
