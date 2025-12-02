<!-- 提示词广场 -->
<template>
  <div class="prompt_square_wrap" :class="!authStore.iframeMessage ? '' : 'bg-white'">
    <!-- 标题和描述 -->
    <div class="prompt_square_head" v-if="!authStore.iframeMessage">
      <div class="header-info">
        <h1 class="page-title">提示词广场</h1>
        <p class="page-subtitle mt-8px">发现和使用高质量的AI提示词模板，提升你的AI交互体验</p>
      </div>
    </div>
    <!-- 分类导航 -->
    <div class="classify_list" ref="navContainer">
      <div
        :class="['classify_item', { active: !selectedCategory }]"
        @click="selectCategory(null)"
      >
        <span class="name">全部</span>
      </div>
      <div
        v-for="item in classifyList"
        :key="item.id"
        :class="['classify_item', { active: selectedCategory === item.id }]"
        @click="selectCategory(item.id)"
      >
        <el-icon class="icon" :style="{ color: item.color }">
          <component :is="item.icon"/>
        </el-icon>
        <span class="name">{{ item.name }}</span>
      </div>
    </div>
    <!-- 卡片 -->
    <div class="templates_wrap">
      <div v-if="templatesList.length > 0" class="templates_list">
        <div
          v-for="item in templatesList"
          :key="item.id"
          class="item_card"
          @click="selectTemplate(item)"
          :class="{active:activeId === item.id}"
        >
          <div class="item_card_content">
            <div class="card_header">
              <div class="card-title">
                <div class="icon"></div>
                <h3 class="template-title">{{ item.title }}</h3>
              </div>
            </div>

            <div class="card_main">
              <p class="template-description">{{ item.content }}</p>
              <!-- <div class="template-tag">
                {{ item.tags?.slice(0, 3)?.join(' | ') }}
              </div> -->

              <div class="card-footer">
                <div class="template-stats">
                  <div>
                    <!-- @超智人 -->
                  </div>
                  <div class="template-badges">
                    <!-- <img v-if="template.isOfficial" src="@/assets/imgs/prompt/guanFang.png" alt=""/> -->
                  </div>
                </div>
                <div class="stat-item">
                  <div class="icon"></div>
                  <span>{{ item.rating }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty_wrap">
        <el-icon class="icon">
          <Document/>
        </el-icon>
        <h3>暂无模板</h3>
        <p>没有找到符合条件的提示词模板</p>
      </div>
    </div>
    <!-- 分页 -->
    <div class="pagination_wrap">
      <div class="total_label">共 {{ pages.total }} 条</div>
      <el-pagination
        background
        layout="sizes, prev, pager, next, jumper"
        :page-sizes="[10, 20, 50, 100]"
        :current-page="pages.pageNum"
        :page-size="pages.pageSize"
        :total="parseInt(pages.total)"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </div>

    <!-- 模板详情对话框 -->
    <el-dialog
      v-model="showTemplateDialog"
      :title="selectedTemplate?.title"
      width="60%"
      class="template-dialog"
      header-class="detail-dialog-header"
    >
      <div v-if="selectedTemplate" class="template-detail">
        <div class="prompt-copy">
          <span>Prompt：</span>
          <div class="_btn" @click="copyText">
            <el-icon><CopyDocument /></el-icon> 复制
          </div>
        </div>
        <div class="content-box">
          <div class="template-content">
            <pre>{{ selectedTemplate.content }}</pre>
            <!-- <div class="variables-list" v-if="selectedTemplate.variables?.length > 0">
              <div class="variable-item-title">变量说明:</div>
              <div
                  v-for="variable in selectedTemplate.variables"
                  :key="variable"
                  class="variable-item"
              >
                {{ variable }}
              </div>
            </div> -->
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref, toRefs, reactive, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { promptApi } from "@/api";
import { CopyUtils } from "@/utils/copyUtils.js";
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

const data = reactive({
  classifyList: [],
  templatesList: [],
  pages: {
    pageNum: 1,
    pageSize: 20,
    total: 0,
  },
  activeId: null,
  selectedCategory: null,

  showTemplateDialog: false,
  selectedTemplate: null,
});

const {
  classifyList,
  templatesList,
  pages,
  activeId,
  selectedCategory,
  showTemplateDialog,
  selectedTemplate,
} = toRefs(data);


// 获取分类列表
const getClassify = async () => {
  const result = await promptApi.queryCategories();
  if (result.code == 0) {
    classifyList.value = result.data || []
  }else{
    ElMessage.error(result.msg || '获取分类列表失败')
  }
}

// 获取模板列表
const getList = async () => {
  const result = await promptApi.queryTemplates({
    category: selectedCategory.value,
    title: "",
    pageNum: pages.value.pageNum,
    pageSize: pages.value.pageSize,
    createUser: null,
  });
  console.log('模板列表', result)
  if (result.code == 0) {
    templatesList.value = result.data.records || []
    pages.value.total = result.data.total
  }else{
    ElMessage.error(result.msg || '获取模板列表失败')
  }
}

// 选择分类
const selectCategory = (categoryId) => {
  selectedCategory.value = categoryId
  getList()
}

// 分页
const handlePageChange = (newPage) => {
  pages.value.pageNum = newPage;
  getList();
};

const handleSizeChange = (newSize) => {
  pages.value.pageSize = newSize;
  pages.value.pageNum = 1; // 重置为第一页
  getList();
};

// 选择模板
const selectTemplate = (template) => {
  activeId.value = template.id
  selectedTemplate.value = template
  showTemplateDialog.value = true
}

// 复制文本
const copyText = ()=>{
  CopyUtils.copyText(selectedTemplate.value.content).then(()=>{
    ElMessage.success('复制成功')
  })
}

onMounted(() => {
  getClassify();
  getList();
})

</script>
<style lang="scss" scoped>
.bg-white {
  background: white;
}
.prompt_square_wrap {
  width: 100%;
  height: 100%;
  padding: 16px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  /* banner */
  .prompt_square_head{
    background: url('@/assets/promptSquare/banner.png') no-repeat center center;
    background-size: cover;
    height: 174px;
    border-radius: 20px;
    padding: 24px 0 22px 34px;
    position: relative;

    &::before {
      content: '';
      width: 794px;
      height: 186px;
      position: absolute;
      left: 0;
      top: 0;
      z-index: 1;

      background: url('@/assets/promptSquare/text.png') no-repeat center center;
      background-size: 100% 100%;
    }

    &::after {
      content: '';
      width: 794px;
      height: 186px;
      position: absolute;
      right: 60px;
      top: -12px;
      z-index: 1;

      background: url('@/assets/promptSquare/emoji.png') no-repeat center center;
      background-size: 100% 100%;
    }

    .header-info {
      flex: 1;
      min-width: 0;
      position: relative;
      z-index: 10;
      .page-title {
        color: #07073D;
        font-size: 28px;
        font-style: normal;
        font-weight: 600;
        line-height: 36px;
      }

      .page-subtitle {
        color: rgba(7, 7, 61, 0.60);
        font-size: 16px;
        font-style: normal;
        font-weight: 400;
        line-height: 24px;
      }
    }

  }

  /* 分类导航 */
  .classify_list {
    display: flex;
    flex-wrap: wrap;
    column-gap: 16px;
    row-gap: 8px;
    position: relative;
    border-radius: 8px;

    .classify_item {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      cursor: pointer;
      transition: all 0.2s ease;
      white-space: nowrap;
      border-radius: 20px;
      background: #eeeeee;
      user-select: none;

      .icon {
        font-size: 16px;
        background: white;
        padding: 4px;
        border-radius: 18px;
        box-sizing: content-box;
        opacity: 0.6;
      }

      .name {
        font-weight: 600;
        font-size: 12px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        flex: 1;
        min-width: 0;
      }

      &:hover {
        color: #4E40E5;
        background: #4E40E514;
      }
    }

    .classify_item.active {
      color: #4E40E5;
      background: #4E40E514;

      .icon {
        opacity: 1;
      }
    }

  }
  // .classify_list::-webkit-scrollbar {
  //   display: none;
  //   height: 0;
  // }

  /* 模板列表 */
  .templates_wrap {
    flex: 1;
    min-height: 0;
    overflow-y: auto;

    .templates_list{
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
      gap: 16px;

      .item_card {
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        cursor: pointer;
        position: relative;
        overflow: hidden;
        border-radius: 20px 20px 50px 20px;
        background: rgba(248, 249, 252, 0.71);

        .item_card_content {
          position: relative;
          z-index: 9;

          .card_header {
            padding: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 12px;
            background: white;

            .card-title {
              display: flex;
              align-items: center;
              gap: 5px;

              .icon {
                width: 20px;
                height: 20px;
                background: url("@/assets/promptSquare/glowStick.svg") no-repeat center center;
              }
            }
          }

          .card_main {
            display: flex;
            flex-direction: column;
            gap: 10px;
            padding: 10px 20px 20px 20px;
            background: url("@/assets/promptSquare/cardBg.png") no-repeat top top / 100% 100%;

            .template-title {
              max-width: 150px;
              font-size: 16px;
              font-weight: 600;
              color: #1f2937;
              white-space: nowrap;
              text-overflow: ellipsis;
              overflow: hidden;
            }

            .template-description {
              color: #6b7280;
              font-size: 15px;
              line-height: 20px;
              height: 80px;
              overflow: hidden;
              display: -webkit-box;
              -webkit-box-orient: vertical;
              -webkit-line-clamp: 4;
              text-overflow: ellipsis;
            }

          }

          
          .template-tag {
            font-size: 12px;
            align-items: center;
          }

          .card-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .template-stats {
            display: flex;
            align-items: center;
            font-size: 13px;
            gap: 6px;
          }

          .stat-item {
            display: flex;
            align-items: center;
            font-size: 12px;
            color: #6b7280;

            .icon {
              width: 20px;
              height: 20px;
              background: url("@/assets/promptSquare/star.svg") no-repeat center center;
            }

            span {
              opacity: 0.6;
            }
          }

          .template-badges {
            display: flex;
            align-items: center;
            gap: 4px;
          }

          .template-badges, img {
            width: 30px;
            height: 16px;
          }

        }

        &.active, &:hover {
          color: white;
          background: linear-gradient(180deg, #4C79F9 20%, #76A3FA 100%) !important;


          .item_card_content{
            .template-title, .template-description {
              color: white;
            }

            .card_header {
              background: #4C79F9;
            }

            .stat-item {
              color: white;
              opacity: 0.6;

              .icon {
                background: url("@/assets/promptSquare/starWhite.svg") no-repeat center center;
              }
            }

            .card-title {
              .icon {
                background: url("@/assets/promptSquare/glowStickWhite.svg") no-repeat center center;
              }
            }

          }
        }

        &::after {
          content: '';
          position: absolute;
          z-index: 0;
          right: 0;
          bottom: -2px;
          width: 100px;
          height: 100px;
          background: url("@/assets/promptSquare/leftLower.png") center center / 100% 100% no-repeat;
          opacity: 0.5;
        }
        
      }

      .item_card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        border-color: #cbd5e1;
      }

    }
  }

  /* 分页 */
  .pagination_wrap {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 56px;

    .total_label {
      font-size: 14px;
      color: #6B7280;
    }

    .el-pagination {
      margin-top: 0 !important;
    }
  }

  /* 空状态 */
  .empty_wrap{
    text-align: center;
    padding: 60px 20px;
    color: #6b7280;

    .icon {
      font-size: 48px;
      margin-bottom: 16px;
      opacity: 0.5;
    }

    h3 {
      font-size: 18px;
      margin: 0 0 8px 0;
      color: #374151;
    }

    p {
      margin: 0 0 20px 0;
    }
  }
}

:deep(.template-dialog) {
  width: 600px;
  min-height: 600px;
  border-radius: 20px;

  .detail-dialog-header{
    font-weight: 600;
  }

  .template-detail {
    .prompt-copy {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 56px;

      ._btn{
        display: flex;
        align-items: center;
        cursor: pointer;
        color: #4E40E5;

        .el-icon{
          margin-right: 4px;
        }
      }
    }
  }

  .content-box {
    max-height: 480px;
    overflow-y: auto;
    margin-bottom: 10px;
  }

  .template-content {
    background: #F6F8F9;
    border-radius: 12px;
    padding: 16px;
    color: #1B2559;
  }

  .template-content pre {
    margin: 0;
    white-space: pre-wrap;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 14px;
    color: #374151;
    min-height: 250px;
    overflow-y: auto;
  }

  .variables-list {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;

    .variable-item-title {
      font-weight: 400;
      font-size: 14px;
      color:  #1B255980;
    }

    .variable-item {
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
      padding:2px 6px;
      border: 1px solid #F2F3F5;
      box-sizing: border-box;
      background: white;
    }
  }
}
</style>