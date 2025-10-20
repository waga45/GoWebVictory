<template>
  <div>
    <el-card>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="display:flex;gap:12px;align-items:center;">
          <span style="font-size:16px;font-weight:600;">空投活动管理</span>
          <el-input v-model="search.contractAddr" placeholder="按合约地址搜索" clearable style="width:300px;" />
          <el-button type="primary" @click="fetchList">查询</el-button>
        </div>
        <el-button type="primary" @click="showAdd = true">新增</el-button>
      </div>
      <el-table :data="list" stripe>
        <el-table-column prop="id" label="ID" width="90" />
        <el-table-column prop="title" label="空投名称" min-width="160" />
        <el-table-column prop="startTime" label="开始时间" min-width="160" />
        <el-table-column prop="endTime" label="结束时间" min-width="160" />
        <el-table-column prop="tokenNum" label="最大token数量" min-width="160" />
        <el-table-column prop="contractAddr" label="空投合约地址" min-width="220" />
        <el-table-column prop="tokenAddr" label="空投token币地址" min-width="220" />
        <el-table-column prop="signType" label="验证类型" width="120">
          <template slot-scope="scope">
            <el-tag>{{ scope.row.signType }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="220">
          <template slot-scope="scope">
            <el-button type="text" @click="openRecords(scope.row)">活动详细</el-button>
            <el-divider direction="vertical"></el-divider>
            <el-button type="text" :disabled="scope.row.signType === 'EIP'" @click="handleGenMerkle(scope.row)">生成证明树</el-button>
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

    <el-dialog title="新增空投活动" :visible.sync="showAdd" width="640px">
      <el-form :model="addForm" label-width="160px">
        <el-form-item label="空投名称">
          <el-input v-model="addForm.title" />
        </el-form-item>
        <el-form-item label="开始时间">
          <el-date-picker v-model="addForm.startTime" type="datetime" value-format="yyyy-MM-dd HH:mm:ss" format="yyyy-MM-dd HH:mm:ss" placeholder="选择开始时间" style="width:100%;" />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker v-model="addForm.endTime" type="datetime" value-format="yyyy-MM-dd HH:mm:ss" format="yyyy-MM-dd HH:mm:ss" placeholder="选择结束时间" style="width:100%;" />
        </el-form-item>
        <el-form-item label="空投最大token数量">
          <el-input v-model.number="addForm.tokenNum" type="number" />
        </el-form-item>
        <el-form-item label="空投合约地址">
          <el-select v-model="addForm.contractAddr" filterable allow-create clearable default-first-option placeholder="请选择或输入合约地址" style="width:100%;">
            <el-option v-for="c in contractOptions" :key="c.addr" :label="`${c.title} (${c.addr})`" :value="c.addr" />
          </el-select>
        </el-form-item>
        <el-form-item label="空投token币地址">
          <el-select v-model="addForm.tokenAddr" filterable allow-create clearable default-first-option placeholder="请选择或输入token地址" style="width:100%;">
            <el-option v-for="c in contractOptions" :key="c.addr" :label="`${c.title} (${c.addr})`" :value="c.addr" />
          </el-select>
        </el-form-item>
        <el-form-item label="验证类型">
          <el-select v-model="addForm.signType" placeholder="请选择">
            <el-option label="EIP" value="EIP" />
            <el-option label="Merkle" value="Merkle" />
          </el-select>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="showAdd = false">取 消</el-button>
        <el-button type="primary" @click="submitAdd">确 定</el-button>
      </span>
    </el-dialog>

    <el-dialog :title="recordsTitle" :visible.sync="showRecords" width="900px">
      <el-table :data="records" stripe>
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
    </el-dialog>
  </div>
</template>

<script>
import { airdropList, airdropAdd, airdropRecords, genMerkleTree, contractsList } from '../api';
import { Message } from 'element-ui';

export default {
  name: 'Airdrops',
  data() {
    return {
      list: [],
      total: 0,
      pageIndex: 1,
      pageSize: 10,
      search: { contractAddr: '' },
      showAdd: false,
      addForm: { title: '', startTime: '', endTime: '', tokenNum: null, contractAddr: '', tokenAddr: '', signType: 'Merkle' },
      showRecords: false,
      recordsTitle: '活动领取记录',
      records: [],
      contractOptions: []
    };
  },
  created() {
    this.fetchList();
    this.fetchContracts();
  },
  methods: {
    async fetchList() {
      try {
        const res = await airdropList({ pageIndex: this.pageIndex, pageSize: this.pageSize, contractAddr: this.search.contractAddr });
        const data = res.data || {};
        this.list = (data.list || []).map((item) => ({
          id: item.id || item['id-活动ID'] || '',
          title: item.title || item['title-名称'] || '',
          startTime: item.startTime || item['startTime-开始时间'] || '',
          endTime: item.endTime || item['endTime-结束时间'] || '',
          tokenNum: item.tokenNum || item['tokenNum-空头数量'] || '',
          contractAddr: item.contractAddr || item['contractAddr-合约地址'] || '',
          tokenAddr: item.tokenAddr || item['tokenAddr-token地址'] || '',
          signType: item.signType || item['signType'] || item.type || item['type'] || ''
        }));
        this.total = data.total || 0;
      } catch (e) {}
    },
    async fetchContracts() {
      try {
        const res = await contractsList({ pageIndex: 1, pageSize: 10000, addr: '' });
        const data = res.data || {};
        this.contractOptions = (data.list || []).map((it) => ({
          title: it.title || it['title-合约名称'] || '',
          addr: it.addr || it['addr-合约地址'] || ''
        })).filter((o) => o.addr);
      } catch (e) {}
    },
    handlePageChange(p) {
      this.pageIndex = p;
      this.fetchList();
    },
    async submitAdd() {
      if (!this.addForm.title || !this.addForm.contractAddr || !this.addForm.tokenAddr||!this.addForm.signType) {
        Message.warning('请完整填写必填信息');
        return;
      }
      try {
        const payload = { ...this.addForm,
          startTime: this.normalizeDateStr(this.addForm.startTime),
          endTime: this.normalizeDateStr(this.addForm.endTime),
        };
        const res = await airdropAdd(payload);
        if (res.data >0) {
          Message.success('新增空投活动成功');
          this.showAdd = false;
          this.addForm = { title: '', startTime: '', endTime: '', tokenNum: null, contractAddr: '', tokenAddr: '', signType: 'Merkle' };
          this.fetchList();
        }
      } catch (e) {}
    },

    normalizeDateStr(val) {
      if (!val) return '';
      if (typeof val === 'string') return val;
      const d = new Date(val);
      const pad = (n) => (n < 10 ? '0' + n : '' + n);
      const YYYY = d.getFullYear();
      const MM = pad(d.getMonth() + 1);
      const DD = pad(d.getDate());
      const HH = pad(d.getHours());
      const mm = pad(d.getMinutes());
      const ss = pad(d.getSeconds());
      return `${YYYY}-${MM}-${DD} ${HH}:${mm}:${ss}`;
    },
    async openRecords(row) {
      this.recordsTitle = `活动领取记录 - ${row.title}`;
      try {
        const res = await airdropRecords(String(row.id));
        const data = res.data || {};
        this.records = (data.list || []).map((item) => ({
          id: item.id || item['id-序号'] || '',
          accountAddr: item.accountAddr || item['accountAddr-用户地址'] || '',
          creatTime: item.creatTime || '—',
          received: item.received || 0,
          amount: item.amount || 0
        }));
        this.showRecords = true;
      } catch (e) {}
    },
    async handleGenMerkle(row) {
      if (row.signType === 'EIP') return;
      try {
        const res = await genMerkleTree(row.id);
        if (res.data === true) {
          Message.success('生成证明树成功');
        }
      } catch (e) {}
    }
  }
};
</script>
