// wagmi.config.ts
import { createConfig, http } from 'wagmi'
import { mainnet, sepolia } from 'wagmi/chains'
import { injected } from 'wagmi/connectors'
import { walletConnect } from 'wagmi/connectors'

// ✅ 推荐：你自己的 WalletConnect Project ID
const WALLETCONNECT_PROJECT_ID = '8a80d74566288cb89ebd0055aeb62973'
const sepoliaRpc = "https://sepolia.infura.io/v3/73f047b22eb746cba870149d9263d38b"
const mainnetRpc = "https://mainnet.infura.io/v3/73f047b22eb746cba870149d9263d38b"
// ✅ 辅助函数：过滤出 MetaMask Provider（支持多钱包并存）
function getMetaMaskProvider() {
  const w = window as any
  if (!w?.ethereum) return undefined

  // EIP-6963: 多钱包 providers 列表
  const list: any[] = w.ethereum.providers ?? [w.ethereum]

  // 1️⃣ 精确匹配 MetaMask 的 rdns
  const mm = list.find((p) => p?.info?.rdns === 'io.metamask')

  // 2️⃣ fallback: 检查 isMetaMask
  return mm ?? (w.ethereum.isMetaMask ? w.ethereum : undefined)
}

// ✅ 主配置
export const config = createConfig({
  chains: [sepolia, mainnet],

  connectors: [
    // ---------------------------
    // 1️⃣ 优先使用 MetaMask 注入连接器
    // ---------------------------
    injected({
      shimDisconnect: true,
      target() {
        const provider = getMetaMaskProvider()
        if (!provider) return undefined
        return {
          id: 'io.metamask',
          name: 'MetaMask',
          provider,
        }
      },
    }),

    // ---------------------------
    // 2️⃣ 备用 WalletConnect，用于移动端等无扩展环境
    // ---------------------------
    walletConnect({
      projectId: WALLETCONNECT_PROJECT_ID,
      metadata: {
        name: 'DApps',
        description: 'Airdrop claim dapp built with wagmi + vite',
        url: 'https://go.19930910.xyz:8668',
        icons: ['https://yourapp.xyz/icon.png'],
      },
      showQrModal: true,
    }),
  ],

  transports: {
    [sepolia.id]: http(sepoliaRpc),
    [mainnet.id]: http(mainnetRpc),
  },
})

// ✅ TypeScript 注册 wagmi 类型
declare module 'wagmi' {
  interface Register {
    config: typeof config
  }
}
