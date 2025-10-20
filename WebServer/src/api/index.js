import http from './http';

// 1. 登入
export const login = (userName, pwd) => http.post('/user/login', { userName, pwd });

// 2. 钱包管理配置
export const walletList = (pageIndex = 1, pageSize = 10) =>
  http.post('/wallet/list', { pageIndex, pageSize });

// 3. 合约管理
export const contractsList = (params = { pageIndex: 1, pageSize: 10, addr: '' }) =>
  http.post('/contracts/list', params);

export const contractAdd = ({ title, addr, remark }) =>
  http.post('/contracts/add', { title, addr, remark });

// 4. 空投活动管理
export const airdropList = (params = { pageIndex: 1, pageSize: 10, contractAddr: '' }) =>
  http.post('/airdrop/list', params);

export const airdropAdd = ({ title, startTime, endTime, tokenNum, contractAddr, tokenAddr, signType }) =>
  http.post('/airdrop/newAirdrop', { title, startTime, endTime, tokenNum, contractAddr, tokenAddr, signType });

export const airdropRecords = (id) => http.get('/airdrop/airdropRecord', { params: { id } });

export const genMerkleTree = (id) => http.post('/airdrop/genMerkleTree', { id });
