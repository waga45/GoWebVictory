// 环境与接口配置
const DEV_BASE_URL = 'http://127.0.0.1:8088/v1/';
const TEST_BASE_URL = 'http://127.0.0.1:8088/v1/';

export const BASE_URL = import.meta.env.MODE === 'development' ? DEV_BASE_URL : TEST_BASE_URL;

export const FEATURES = {
  walletAddEnabled: false // 后端未提供钱包新增接口，默认关闭
};
