import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ArticleWorkshopPage } from './pages/ArticleWorkshopPage';
import { ExportPage } from './pages/ExportPage';
import { HomePage } from './pages/HomePage';
import { IssuePage } from './pages/IssuePage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/issue" element={<IssuePage />} />
        <Route path="/articles/:id/edit" element={<ArticleWorkshopPage />} />
        <Route path="/issue/export" element={<ExportPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
