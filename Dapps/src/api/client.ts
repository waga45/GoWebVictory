import axios from 'axios';
import type { AxiosInstance } from 'axios';

export interface ApiResponse<T> {
  code: number;
  msg: string;
  data: T;
  timestamp: number;
}

const baseURL = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8080/v1/';

export const api: AxiosInstance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.response.use(
  (resp) => {
    const d = resp.data as any;
    // 标准响应包：{ code, msg, data, timestamp }
    if (d && typeof d === 'object' && typeof d.code === 'number') {
      if (d.code !== 200) {
        return Promise.reject(new Error(d.msg || 'API Error'));
      }
      return d.data;
    }
    // 兼容无包裹的直接数据返回
    return d;
  },
  (err) => Promise.reject(err)
);

// Airdrop APIs
export interface AirdropItem {
  id: number | string;
  title: string;
  startTime: number | string;
  endTime: number | string;
  joinNum: number;
}
export interface AirdropListResp {
  list: AirdropItem[];
  total: number;
}

export const getAirdropList = (pageIndex = 1, pageSize = 10): Promise<AirdropListResp> =>
  api
    .get<ApiResponse<AirdropListResp>>('/airdropapi/list', {
      params: { pageIndex, pageSize },
    })
    .then((d) => d as unknown as AirdropListResp);

export interface AirdropDetailInfo {
  id?: number | string;
  title: string;
  startTime: number | string;
  endTime: number | string;
  state?: string;
  joinNum: number;
  tokenName: string | null;
  tokenNum: number | string;
  contractAddr: `0x${string}`;
  tokenAddr?: `0x${string}` | string;
  received: boolean | number;
  amount?: string | number;
  signType: 'Merkle' | 'EIP';
}

export const getAirdropDetail = (id: string, account: string): Promise<AirdropDetailInfo> =>
  api
    .post<ApiResponse<AirdropDetailInfo>>('/airdropapi/detailiInfo', { id, account })
    .then((d) => d as unknown as AirdropDetailInfo);

export const joinAirdrop = (id: string, account: string): Promise<boolean> =>
  api
    .post<ApiResponse<boolean>>('/airdropapi/joinAirdrop', { id, account })
    .then((d) => d as unknown as boolean);

export interface ClaimTokenResp {
  proofInfo?: {
    leafIndex: number;
    // 后端可能返回 JSON 数组字符串（例如 "[\"0xabc...\",\"0xdef...\"]"），也可能直接返回数组
    proofPath?: string | `0x${string}`[]; // bytes32[] or JSON string
    // 兼容旧字段名
    path?: string | `0x${string}`[];
    merkleRoot?: `0x${string}`;
  };
  amount: string; // uint256 string
  nonce?: number; // for EIP signature path
  expire?: number; // optional expire timestamp
  signature?: `0x${string}`;
}

export const claimToken = (id: string, account: string): Promise<ClaimTokenResp> =>
  api
    .post<ApiResponse<ClaimTokenResp>>('/airdropapi/claimToken', { id, account })
    .then((d) => d as unknown as ClaimTokenResp);

export interface ClaimRecordItem {
  accountAddr: string;
  creatTime: number | string;
  amount: string;
  received:number
}
export interface ClaimRecordsResp {
  list: ClaimRecordItem[];
}

export const getClaimRecords = (id: string): Promise<ClaimRecordsResp> =>
  api
    .get<ApiResponse<ClaimRecordsResp>>('/airdropapi/claimRecords', { params: { id } })
    .then((d) => d as unknown as ClaimRecordsResp);

export const formatStatus = (start: number | string, end: number | string): string => {
  const toSec = (v: number | string) => {
    if (typeof v === 'string') {
      const ms = Date.parse(v);
      return Math.floor(ms / 1000);
    }
    return Math.floor(v);
  };
  const s = toSec(start);
  const e = toSec(end);
  const now = Math.floor(Date.now() / 1000);
  if (Number.isNaN(s) || Number.isNaN(e)) return '未知状态';
  if (now < s) return '未开始';
  if (now > e) return '已结束';
  return '进行中';
};
