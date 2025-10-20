import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAirdropList, formatStatus } from '../api/client'
import type { AirdropItem } from '../api/client'
import './list.css'

export default function AirdropList() {
  const nav = useNavigate()
  const [items, setItems] = useState<AirdropItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    getAirdropList(1, 10)
      .then((data) => setItems(data.list || []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page">
      <nav className="nav">
        <button className="btn" onClick={() => nav('/')}>返回</button>
        <div className="spacer" />
        <div className="title">空投活动列表</div>
      </nav>

      <section className="content">
        {loading && <div className="tip">加载中...</div>}
        {error && <div className="tip error">错误：{error}</div>}

        {!loading && !error && (
          items.length > 0 ? (
            <div className="cards">
              {items.map((it) => {
                const status = formatStatus(it.startTime, it.endTime)
                const statusClass = status === '进行中' ? 'running' : status === '未开始' ? 'pending' : 'ended'
                return (
                  <div key={String(it.id)} className="air-card" onClick={() => nav(`/airdrop/${String(it.id)}`)}>
                    <div className="air-card-title">{it.title}</div>
                    <div className="air-card-meta">
                      <span>开始：</span>
                      <span className="time">{typeof it.startTime === 'string' ? new Date(it.startTime).toLocaleString() : new Date(it.startTime * 1000).toLocaleString()}</span>
                    </div>
                    <div className="air-card-meta">
                      <span>结束：</span>
                      <span className="time">{typeof it.endTime === 'string' ? new Date(it.endTime).toLocaleString() : new Date(it.endTime * 1000).toLocaleString()}</span>
                    </div>
                    <div className="air-card-tags">
                      <span className={`status ${statusClass}`}>{status}</span>
                      <span className="count">参与：{it.joinNum}</span>
                    </div>
                    <div className="air-card-actions">
                      <button className="btn primary" onClick={(e) => { e.stopPropagation(); nav(`/airdrop/${String(it.id)}`) }}>查看详情</button>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="tip empty">暂无数据</div>
          )
        )}
      </section>
    </div>
  )
}
