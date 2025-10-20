import './App.css'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'
import AirdropList from './pages/AirdropList'
import AirdropDetail from './pages/AirdropDetail'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/airdrop" element={<AirdropList />} />
        <Route path="/airdrop/:id" element={<AirdropDetail />} />
        <Route
          path="*"
          element={
            <div style={{ padding: 24 }}>
              <h3>页面不存在</h3>
              <Link to="/">返回首页</Link>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
