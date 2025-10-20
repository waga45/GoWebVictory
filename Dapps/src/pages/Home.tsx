import { Link } from 'react-router-dom'
import WalletButton from '../components/WalletButton'
import './home.css'

export default function Home() {
  return (
    <div className="page">
      <header className="header">
        <div className="title">区块之路</div>
        <div className="wallet-area">
          <WalletButton />
        </div>
      </header>

      <section className="content">
        <div className="card">
          <div className="card-title">领取空投</div>
          <div className="card-desc">查看并参与空投活动</div>
          <div className="card-actions">
            <Link to="/airdrop" className="btn primary">进入空投列表</Link>
          </div>
        </div>
      </section>
    </div>
  )
}