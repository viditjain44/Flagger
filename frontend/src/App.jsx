import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import FlagList from './pages/FlagList'
import ConversationDetail from './pages/ConversationDetail'

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/flags" element={<FlagList />} />
        <Route path="/conversation/:id" element={<ConversationDetail />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App