<template>
  <el-container style="height: 100%">
    <el-header class="header">
      <div class="title">区块之路后台管理</div>
      <div class="spacer"></div>
      <div class="user-area">
        <span class="user">{{ userName || '未登录' }}</span>
        <el-button type="text" @click="logout">退出</el-button>
      </div>
    </el-header>
    <el-container>
      <el-aside width="220px" class="aside">
        <el-menu :default-active="active" router>
          <el-menu-item index="/home">首页</el-menu-item>
          <el-menu-item index="/wallets">钱包配置管理</el-menu-item>
          <el-menu-item index="/contracts">合约管理</el-menu-item>
          <el-menu-item index="/airdrops">空投活动管理</el-menu-item>
          <el-menu-item index="/airdrop-records">空投领取记录</el-menu-item>
        </el-menu>
      </el-aside>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
export default {
  name: 'AdminLayout',
  data() {
    return {
      active: this.$route.path,
      userName: localStorage.getItem('userName') || ''
    };
  },
  watch: {
    '$route.path'(val) { this.active = val; }
  },
  methods: {
    logout() {
      localStorage.removeItem('token');
      localStorage.removeItem('userName');
      this.$router.replace('/login');
    }
  }
};
</script>

<style scoped>
.header {
  display: flex;
  align-items: center;
  padding: 0 16px;
  background: #2d3a4b;
  color: #fff;
}
.title { font-weight: 600; }
.spacer { flex: 1; }
.user-area { display: flex; align-items: center; gap: 12px; }
.aside { background: #f6f8fa; }
</style>