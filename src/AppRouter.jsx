import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import CatalogView from './pages/CatalogView'
import Home from './pages/Home'
import About from './pages/About'
import ImportJson from './pages/ImportJson'
import Export from './pages/Export'
import GeneraPdf from './pages/GeneraPdf'
import NomiImmagini from './pages/NomiImmagini'
import Aziende from './pages/Aziende'
import Cataloghi from './pages/Cataloghi'
import Preview from './pages/Preview'
import Aiuto from './pages/Aiuto'
import JsonParsing from './pages/JsonParsing'
import Calcolatrice from './pages/Calcolatrice'
import Preventivi from './pages/Preventivi'
import ImportaPreventivi from './pages/ImportaPreventivi'
import EsportaPreventivi from './pages/EsportaPreventivi'

export default function AppRouter({ onLogout }) {
  return (
    <Routes>
      <Route element={<Layout onLogout={onLogout} />}>
        <Route path="/" element={<Home />} />
        <Route path="/cataloghi" element={<Cataloghi />} />
        <Route path="/catalogo/:name" element={<CatalogView />} />
        <Route path="/importa" element={<ImportJson />} />
        <Route path="/esporta" element={<Export />} />
        <Route path="/genera-pdf" element={<GeneraPdf />} />
        <Route path="/nomi-immagini" element={<NomiImmagini />} />
        <Route path="/aziende" element={<Aziende />} />
        <Route path="/preview" element={<Preview />} />
        <Route path="/calcolatrice" element={<Calcolatrice />} />
        <Route path="/preventivi" element={<Preventivi />} />
        <Route path="/importa-preventivi" element={<ImportaPreventivi />} />
        <Route path="/esporta-preventivi" element={<EsportaPreventivi />} />
        <Route path="/aiuto" element={<Aiuto />} />
        <Route path="/json-parsing" element={<JsonParsing />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
