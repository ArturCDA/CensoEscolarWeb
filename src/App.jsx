import { BrowserRouter, Route, Routes } from 'react-router';
import Home from './views/Home';
import MainLayout from './layouts/MainLayout';
import Instituicoes from './views/Instituicoes';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="/instituicoesensino" element={<Instituicoes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;