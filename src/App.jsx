import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.scss'
import { Layout } from './components/Layout'
import { DishesPage } from './pages/DishesPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dishes" replace />} />
          <Route path="dishes" element={<DishesPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dishes" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
