import { useAccount, useConnect, useDisconnect } from 'wagmi'

function shortAddr(addr?: string) {
  if (!addr) return ''
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`
}

export default function WalletButton() {
  const { address, isConnected } = useAccount()
  const { connectors, connect, status: connectStatus, error: connectError } = useConnect()
  const { disconnect } = useDisconnect()

  const preferred = connectors[0]

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {!isConnected ? (
        <button className="btn" onClick={() => connect({ connector: preferred })} disabled={connectStatus === 'pending'}>
          {connectStatus === 'pending' ? '连接中...' : '连接钱包'}
        </button>
      ) : (
        <>
          <span>{shortAddr(address)}</span>
          <button className="btn" onClick={() => disconnect()}>断开</button>
          <button className="btn" onClick={() => connect({ connector: preferred })}>
            切换
          </button>
        </>
      )}
      {connectError && <span style={{ color: '#ff6b6b' }}>错误：{connectError.message}</span>}
    </div>
  )
}