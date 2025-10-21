import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getAirdropDetail, getClaimRecords, joinAirdrop, claimToken, formatStatus } from '../api/client'
import type { AirdropDetailInfo, ClaimRecordItem } from '../api/client'
import { useAccount, useWalletClient, usePublicClient } from 'wagmi'
import { airdropMerkleAbi } from '../abi/airdropMerkle'
import { airdropSignatureAbi } from '../abi/airdropSignature'
import './detail.css'
import { parseEther } from 'viem'
import { getWalletClient } from 'wagmi/actions'
import { config as wagmiConfig } from '../wagmi'

export default function AirdropDetail() {
  const nav = useNavigate()
  const params = useParams()
  const idStr = params.id || ''

  const { address, isConnected } = useAccount()
  const { data: walletClient } = useWalletClient()
  const publicClient = usePublicClient()

  const [info, setInfo] = useState<AirdropDetailInfo | null>(null)
  const [records, setRecords] = useState<ClaimRecordItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tip, setTip] = useState<string | null>(null)

  useEffect(() => {
    if (!idStr) return
    setLoading(true)
    Promise.all([getAirdropDetail(idStr, address || ''), getClaimRecords(idStr)])
      .then(([detail, rec]) => {
        setInfo(detail)
        setRecords((rec?.list || []).slice(0, 30))
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [idStr, address])

  async function onJoin() {
    if (!isConnected || !address) return setTip('请先连接钱包')
    try {
      setTip('正在参与空投...')
      const ok = await joinAirdrop(idStr, address)
      if (ok) setTip('参与成功，请持续关注领取')
      else setTip('参与失败，请稍后重试')
    } catch (e: any) {
      setTip(`参与失败：${e.message}`)
    }
  }

  async function onClaim() {
    if (!isConnected || !address) return setTip('请先连接钱包')
    if (!info) return
    // 尝试获取 WalletClient（移动端注入环境可能 useWalletClient 为 null）
    let wc = walletClient
    if (!wc) {
      try {
        wc = await getWalletClient(wagmiConfig)
      } catch {}
    }
    if (!wc) return setTip('钱包客户端不可用')
    try {
      setTip('正在获取领取信息...')
      const resp = await claimToken(idStr, address)
      if (info.signType === 'Merkle') {
        const index = resp.proofInfo?.leafIndex ?? 0
        const amount = parseEther(String(resp.amount))
        // 兼容后端返回 JSON 数组字符串或直接数组
        // 规范化单个 proof 节点
        const normalizeProofItem = (x: string): `0x${string}` | null => {
          if (!x) return null
          let s = x.trim().toLowerCase()

          // 去除 0x 前缀
          if (s.startsWith('0x')) s = s.slice(2)

          // 必须是 hex
          if (!/^[0-9a-f]+$/.test(s)) return null

          // 限制长度：不能超过 32 字节
          if (s.length > 64) return null

          // 补足长度
          const padded = s.padStart(64, '0')
          return (`0x${padded}`) as `0x${string}`
        }
        // 转换整个 proof
        const parseProof = (input: string | string[]): `0x${string}`[] => {
          try {
            const arr = typeof input === 'string' ? JSON.parse(input) : input
            if (!Array.isArray(arr)) return []
            return arr
                .map(normalizeProofItem)
                .filter((x): x is `0x${string}` => !!x)
          } catch {
            return []
          }
        }
        const proofRaw = resp.proofInfo?.proofPath ?? resp.proofInfo?.path ?? []
        const proof = parseProof(proofRaw)
        console.log(proof)
        if (!proof.length) throw new Error('无效的证明路径数据')
        setTip('正在模拟交易...')
        const { request } = await publicClient.simulateContract({
          account: address,
          address: info.contractAddr,
          abi: airdropMerkleAbi,
          functionName: 'claim',
          args: [BigInt(idStr), BigInt(index), amount, proof],
        })
        setTip('模拟成功，正在提交链上交易...')
        const hash = await wc.writeContract(request)
        setTip(`领取交易提交成功：${hash}`)
      } else {
        const amount = String(resp.amount)
        const nonce = BigInt(resp.nonce ?? 0)
        const expire = BigInt(resp.expire ?? 0)
        const signature = resp.signature
        console.log(signature)
        setTip('正在模拟交易...')
        const { request } = await publicClient.simulateContract({
          account: address,
          address: info.contractAddr,
          abi: airdropSignatureAbi,
          functionName: 'claimBySignature',
          args: [BigInt(idStr), amount, nonce, expire, signature],
        })
        setTip('模拟成功，正在提交链上交易...')
        const hash = await wc.writeContract(request)
        setTip(`领取交易提交成功：${hash}`)
      }
    } catch (e: any) {
      setTip(`领取失败：${e.message}`)
    }
  }

  return (
    <div className="page">
      <nav className="nav">
        <button className="btn" onClick={() => nav('/airdrop')}>返回</button>
        <div className="spacer" />
        <div className="title">{info?.title || '空投活动详情'}</div>
      </nav>

      <section className="content">
        {loading && <div>加载中...</div>}
        {error && <div style={{ color: '#ff6b6b' }}>错误：{error}</div>}
        {tip && <div style={{ color: '#7aa2ff' }}>{tip}</div>}
        {info && (
          <div className="card">
            <div className="row"><span>活动名称：</span>{info.title}</div>
            <div className="row"><span>开始时间：</span>{typeof info.startTime === 'string' ? new Date(info.startTime).toLocaleString() : new Date(info.startTime * 1000).toLocaleString()}</div>
            <div className="row"><span>结束时间：</span>{typeof info.endTime === 'string' ? new Date(info.endTime).toLocaleString() : new Date(info.endTime * 1000).toLocaleString()}</div>
            <div className="row"><span>当前状态：</span>{info.state ?? formatStatus(info.startTime, info.endTime)}</div>
            <div className="row"><span>参与人数：</span>{info.joinNum}</div>
            <div className="row"><span>空投代币名称：</span>{info.tokenName}</div>
            <div className="row"><span>空投数量：</span>{info.tokenNum}</div>
            <div className="row"><span>合约地址：</span>{info.contractAddr}</div>
            <div className="row"><span>是否领取：</span>{info.received ? '是' : '否'}</div>
            {!!info.amount && info.amount !== '0' && (
              <div className="row"><span>领取金额：</span>{info.amount}</div>
            )}

            <div className="actions">
              {!(typeof info.received === 'boolean' ? info.received : Number(info.received) > 0) && (
                <>
                  {info.signType === 'Merkle' && <button className="btn" onClick={onJoin}>参与空投</button>}
                  <button className="btn primary" onClick={onClaim}>领取空投</button>
                </>
              )}
            </div>
          </div>
        )}

        <div className="card">
          <div className="card-title">最近领取记录（最多30条）</div>
          <table className="table">
            <thead>
              <tr>
                <th>领取地址</th>
                <th>领取时间</th>
                <th>领取金额</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr key={i}>
                  <td>{r.accountAddr}</td>
                  <td>{typeof r.creatTime === 'string' ? new Date(r.creatTime).toLocaleString() : new Date(r.creatTime * 1000).toLocaleString()}</td>
                  <td>{r.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
