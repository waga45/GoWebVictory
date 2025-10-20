<template>
  <div>
    <el-card>
      <div style="display:flex;gap:12px;align-items:center;margin-bottom:12px;">
        <span style="font-size:16px;font-weight:600;">空投领取记录</span>
        <el-input v-model="queryId" placeholder="输入活动ID查询" clearable style="width:240px;" />
        <el-button type="primary" @click="handleQuery">查询</el-button>
      </div>
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="序号" width="90" />
        <el-table-column prop="accountAddr" label="用户地址" min-width="220" />
        <el-table-column prop="creatTime" label="参与时间" min-width="180" />
        <el-table-column prop="amount" label="token数量" min-width="140" />
        <el-table-column prop="received" label="是否已领取" width="120">
          <template slot-scope="scope">
            <el-tag :type="scope.row.received === 1 ? 'success' : 'info'">{{ scope.row.received === 1 ? '已领取' : '未领取' }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <div style="margin-top:12px; text-align:right;">
        <el-pagination
          background
          layout="prev, pager, next, total"
          :total="total"
          :page-size="pageSize"
          :current-page="pageIndex"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script>
import { airdropRecords } from '../api';

export default {
  name: 'AirdropRecords',
  data() {
    return {
      queryId: this.$route.query.id || '',
      list: [],
      total: 0,
      pageIndex: 1,
      pageSize: 10
    };
  },
  created() {
    if (this.queryId) this.fetch();
  },
  methods: {
    async fetch() {
      try {
        const res = await airdropRecords(this.queryId);
        const data = res.data || {};
        this.list = data.list || [];
        this.total = data.total || 0;
      } catch (e) {}
    },
    handleQuery() {
      this.pageIndex = 1;
      this.fetch();
    },
    handlePageChange(p) {
      this.pageIndex = p;
      // 后端分页未提供，此处保持前端分页控件同步
    }
  }
};
</script>