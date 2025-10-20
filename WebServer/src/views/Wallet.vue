<template>
  <div>
    <el-card>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div>
          <span style="font-size:16px;font-weight:600;">钱包配置管理</span>
        </div>
        <el-button type="primary" @click="showAdd = true">添加</el-button>
      </div>
      <el-table :data="list" stripe>
        <el-table-column prop="env" label="所属环境" width="120" />
        <el-table-column prop="pk" label="加密的秘钥" min-width="220">
          <template slot-scope="scope">
            <span>{{ maskPk(scope.row.pk) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="address" label="钱包地址" min-width="220" />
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

    <el-dialog title="添加钱包" :visible.sync="showAdd" width="480px">
      <el-form :model="addForm" label-width="100px">
        <el-form-item label="所属环境">
          <el-select v-model="addForm.env" placeholder="请选择">
            <el-option label="测试网" value="测试网" />
            <el-option label="主网" value="主网" />
          </el-select>
        </el-form-item>
        <el-form-item label="钱包地址">
          <el-input v-model="addForm.address" placeholder="请输入钱包地址" />
        </el-form-item>
        <el-form-item label="加密的秘钥">
          <el-input v-model="addForm.pk" placeholder="请输入加密秘钥" />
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
import { walletList } from '../api';
import { FEATURES } from '../config';
import { Message } from 'element-ui';

export default {
  name: 'Wallets',
  data() {
    return {
      list: [],
      total: 0,
      pageIndex: 1,
      pageSize: 10,
      showAdd: false,
      addForm: { env: '测试网', address: '', pk: '' }
    };
  },
  created() {
    this.fetchList();
  },
  methods: {
    async fetchList() {
      try {
        const res = await walletList(this.pageIndex, this.pageSize);
        const data = res.data || {};
        this.list = (data.list || []).map((item) => ({
          env: item.env || item['env-环境'] || '',
          address: item.address || item['address-地址'] || '',
          pk: item.pk || item['pk-秘钥'] || ''
        }));
        this.total = data.total || 0;
      } catch (e) {}
    },
    handlePageChange(p) {
      this.pageIndex = p;
      this.fetchList();
    },
    maskPk(pk) {
      if (!pk) return '';
      if (pk.length <= 6) return pk;
      return pk.slice(0, 3) + '***' + pk.slice(-3);
    },
    async submitAdd() {
      if (!FEATURES.walletAddEnabled) {
        Message.info('后端未提供钱包新增接口，暂不支持');
        this.showAdd = false;
        return;
      }
      // 预留：如果后端提供接口，可在此调用新增后刷新列表
    }
  }
};
</script>