<template>
  <div>
    <el-card>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="display:flex;gap:12px;align-items:center;">
          <span style="font-size:16px;font-weight:600;">合约管理</span>
          <el-input v-model="searchAddr" placeholder="按合约地址搜索" clearable style="width:300px;" />
          <el-button type="primary" @click="fetchList">查询</el-button>
        </div>
        <el-button type="primary" @click="showAdd = true">添加</el-button>
      </div>
      <el-table :data="list" stripe>
        <el-table-column prop="title" label="合约名称" min-width="180" />
        <el-table-column prop="addr" label="合约地址" min-width="240" />
        <el-table-column prop="remark" label="合约备注" min-width="240" />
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

    <el-dialog title="新增合约" :visible.sync="showAdd" width="520px">
      <el-form :model="addForm" label-width="100px">
        <el-form-item label="合约名称">
          <el-input v-model="addForm.title" placeholder="请输入合约名称" />
        </el-form-item>
        <el-form-item label="合约地址">
          <el-input v-model="addForm.addr" placeholder="请输入合约地址" />
        </el-form-item>
        <el-form-item label="合约备注">
          <el-input v-model="addForm.remark" type="textarea" placeholder="备注" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="showAdd = false">取 消</el-button>
        <el-button type="primary" @click="submitAdd">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { contractsList, contractAdd } from '../api';
import { Message } from 'element-ui';

export default {
  name: 'Contracts',
  data() {
    return {
      list: [],
      total: 0,
      pageIndex: 1,
      pageSize: 10,
      searchAddr: '',
      showAdd: false,
      submitting: false,
      addForm: { title: '', addr: '', remark: '' }
    };
  },
  created() {
    this.fetchList();
  },
  methods: {
    async fetchList() {
      try {
        const res = await contractsList({ pageIndex: this.pageIndex, pageSize: this.pageSize, addr: this.searchAddr });
        const data = res.data || {};
        this.list = (data.list || []).map((item) => ({
          title: item.title || item['title-合约名称'] || '',
          addr: item.addr || item['addr-合约地址'] || '',
          remark: item.remark || item['remark-合约备注'] || ''
        }));
        this.total = data.total || 0;
      } catch (e) {}
    },
    handlePageChange(p) {
      this.pageIndex = p;
      this.fetchList();
    },
    async submitAdd() {
      if (!this.addForm.title || !this.addForm.addr) {
        Message.warning('请完整填写合约名称与地址');
        return;
      }
      this.submitting = true;
      try {
        const res = await contractAdd(this.addForm);
        if (res.data === true) {
          Message.success('新增合约成功');
          this.showAdd = false;
          this.fetchList();
          this.addForm = { title: '', addr: '', remark: '' };
        }
      } catch (e) {} finally {
        this.submitting = false;
      }
    }
  }
};
</script>