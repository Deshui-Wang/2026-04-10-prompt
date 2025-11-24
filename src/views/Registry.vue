<template>
  <div class="registry-container">
    <div class="registry-header">
      <div class="header-left">
        <h1>Prompt Registry</h1>
        <p>已发布的提示词资产库</p>
      </div>
      <div class="header-actions">
        <el-input
          v-model="searchText"
          placeholder="搜索提示词..."
          style="width: 300px"
          clearable
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" @click="router.push('/workbench')">
          <el-icon><Plus /></el-icon>
          创建新提示词
        </el-button>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <el-button-group>
        <el-button :type="viewMode === 'grid' ? 'primary' : ''" @click="viewMode = 'grid'">
          <el-icon><Grid /></el-icon>
        </el-button>
        <el-button :type="viewMode === 'list' ? 'primary' : ''" @click="viewMode = 'list'">
          <el-icon><List /></el-icon>
        </el-button>
      </el-button-group>
      
      <div class="filters">
        <el-select v-model="filterCategory" placeholder="分类" clearable style="width: 150px">
          <el-option label="全部" value="" />
          <el-option label="写作" value="writing" />
          <el-option label="开发" value="development" />
          <el-option label="营销" value="marketing" />
        </el-select>
        
        <el-select v-model="filterStatus" placeholder="状态" clearable style="width: 150px">
          <el-option label="全部" value="" />
          <el-option label="已发布" value="published" />
          <el-option label="草稿" value="draft" />
          <el-option label="已归档" value="archived" />
        </el-select>
        
        <el-select v-model="sortBy" placeholder="排序" style="width: 150px">
          <el-option label="最新创建" value="created" />
          <el-option label="最近更新" value="updated" />
          <el-option label="使用最多" value="usage" />
          <el-option label="评分最高" value="rating" />
        </el-select>
      </div>
    </div>

    <!-- 网格视图 -->
    <div v-if="viewMode === 'grid'" class="grid-view">
      <div v-for="prompt in filteredPrompts" :key="prompt.id" class="prompt-card hover-lift">
        <div class="card-header">
          <div class="card-meta">
            <el-tag :type="getStatusType(prompt.status)" size="small">
              {{ getStatusText(prompt.status) }}
            </el-tag>
            <el-tag size="small" effect="plain">{{ prompt.category }}</el-tag>
          </div>
          <el-dropdown trigger="click">
            <el-icon class="more-icon"><MoreFilled /></el-icon>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="editPrompt(prompt)">
                  <el-icon><Edit /></el-icon>
                  编辑
                </el-dropdown-item>
                <el-dropdown-item @click="viewVersions(prompt)">
                  <el-icon><Clock /></el-icon>
                  版本历史
                </el-dropdown-item>
                <el-dropdown-item @click="duplicatePrompt(prompt)">
                  <el-icon><DocumentCopy /></el-icon>
                  复制
                </el-dropdown-item>
                <el-dropdown-item divided @click="deletePrompt(prompt)">
                  <el-icon><Delete /></el-icon>
                  删除
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        
        <div class="card-content" @click="viewPrompt(prompt)">
          <h3 class="prompt-title">{{ prompt.name }}</h3>
          <p class="prompt-desc">{{ prompt.description }}</p>
          
          <div class="prompt-tags">
            <el-tag v-for="tag in prompt.tags" :key="tag" size="small" effect="plain">
              {{ tag }}
            </el-tag>
          </div>
          
          <div class="prompt-stats">
            <span><el-icon><View /></el-icon> {{ prompt.views }}</span>
            <span><el-icon><Download /></el-icon> {{ prompt.usage }}</span>
            <span><el-icon><Star /></el-icon> {{ prompt.rating }}</span>
          </div>
        </div>
        
        <div class="card-footer">
          <div class="author-info">
            <el-avatar :size="24" :src="prompt.author.avatar" />
            <span>{{ prompt.author.name }}</span>
          </div>
          <span class="update-time">{{ prompt.updatedAt }}</span>
        </div>
      </div>
    </div>

    <!-- 列表视图 -->
    <div v-else class="list-view">
      <el-table :data="filteredPrompts" style="width: 100%">
        <el-table-column label="名称" min-width="250">
          <template #default="{ row }">
            <div class="prompt-name-cell">
              <strong>{{ row.name }}</strong>
              <p>{{ row.description }}</p>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="分类" width="120">
          <template #default="{ row }">
            <el-tag size="small" effect="plain">{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="版本" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ row.version }}</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="使用次数" width="120" prop="usage" />
        
        <el-table-column label="评分" width="120">
          <template #default="{ row }">
            <el-rate v-model="row.rating" disabled show-score size="small" />
          </template>
        </el-table-column>
        
        <el-table-column label="更新时间" width="180" prop="updatedAt" />
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" link @click="viewPrompt(row)">查看</el-button>
            <el-button size="small" link @click="editPrompt(row)">编辑</el-button>
            <el-button size="small" link @click="deployPrompt(row)">发布</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 查看提示词详情对话框 -->
    <el-drawer v-model="showDetailDrawer" :title="currentPrompt.name" size="60%">
      <div v-if="currentPrompt.id" class="prompt-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="分类">{{ currentPrompt.category }}</el-descriptions-item>
          <el-descriptions-item label="版本">{{ currentPrompt.version }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(currentPrompt.status)">
              {{ getStatusText(currentPrompt.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentPrompt.createdAt }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ currentPrompt.updatedAt }}</el-descriptions-item>
          <el-descriptions-item label="作者">{{ currentPrompt.author.name }}</el-descriptions-item>
        </el-descriptions>
        
        <el-divider />
        
        <h3>描述</h3>
        <p class="detail-desc">{{ currentPrompt.description }}</p>
        
        <el-divider />
        
        <h3>标签</h3>
        <div class="detail-tags">
          <el-tag v-for="tag in currentPrompt.tags" :key="tag" style="margin-right: 8px">
            {{ tag }}
          </el-tag>
        </div>
        
        <el-divider />
        
        <h3>提示词内容</h3>
        <div class="detail-content">
          <pre>{{ currentPrompt.content }}</pre>
        </div>
        
        <el-divider />
        
        <div class="detail-actions">
          <el-button type="primary" @click="router.push(`/workbench/${currentPrompt.id}`)">
            <el-icon><Edit /></el-icon>
            编辑
          </el-button>
          <el-button @click="router.push('/lab')">
            <el-icon><Operation /></el-icon>
            测试
          </el-button>
          <el-button @click="deployPrompt(currentPrompt)">
            <el-icon><Upload /></el-icon>
            发布
          </el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

const searchText = ref('')
const viewMode = ref('grid')
const filterCategory = ref('')
const filterStatus = ref('')
const sortBy = ref('updated')
const showDetailDrawer = ref(false)
const currentPrompt = ref({})

const prompts = ref([
  {
    id: 1,
    name: '产品营销文案生成器',
    description: '快速生成吸引人的产品营销文案，提升转化率',
    category: 'marketing',
    tags: ['营销', '文案', 'AI'],
    version: 'v2.1.0',
    status: 'published',
    views: 1234,
    usage: 567,
    rating: 4.8,
    author: {
      name: 'Alice Chen',
      avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
    },
    content: '这是提示词的完整内容...',
    createdAt: '2024-01-10',
    updatedAt: '2024-01-15'
  },
  {
    id: 2,
    name: 'API文档生成器',
    description: '自动生成清晰、完整的API文档',
    category: 'development',
    tags: ['开发', 'API', '文档'],
    version: 'v1.5.0',
    status: 'published',
    views: 890,
    usage: 423,
    rating: 4.6,
    author: {
      name: 'Bob Zhang',
      avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
    },
    content: '这是提示词的完整内容...',
    createdAt: '2024-01-08',
    updatedAt: '2024-01-14'
  },
  {
    id: 3,
    name: '创意文章写作助手',
    description: '帮助创作者生成高质量的创意文章内容',
    category: 'writing',
    tags: ['写作', '创意', '文章'],
    version: 'v1.0.0',
    status: 'draft',
    views: 245,
    usage: 89,
    rating: 4.2,
    author: {
      name: 'Carol Li',
      avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png'
    },
    content: '这是提示词的完整内容...',
    createdAt: '2024-01-12',
    updatedAt: '2024-01-12'
  }
])

const filteredPrompts = computed(() => {
  let result = [...prompts.value]
  
  if (searchText.value) {
    result = result.filter(p =>
      p.name.toLowerCase().includes(searchText.value.toLowerCase()) ||
      p.description.toLowerCase().includes(searchText.value.toLowerCase())
    )
  }
  
  if (filterCategory.value) {
    result = result.filter(p => p.category === filterCategory.value)
  }
  
  if (filterStatus.value) {
    result = result.filter(p => p.status === filterStatus.value)
  }
  
  // 排序
  result.sort((a, b) => {
    if (sortBy.value === 'usage') {
      return b.usage - a.usage
    } else if (sortBy.value === 'rating') {
      return b.rating - a.rating
    }
    return 0
  })
  
  return result
})

const getStatusType = (status) => {
  const types = {
    published: 'success',
    draft: 'warning',
    archived: 'info'
  }
  return types[status] || ''
}

const getStatusText = (status) => {
  const texts = {
    published: '已发布',
    draft: '草稿',
    archived: '已归档'
  }
  return texts[status] || status
}

const viewPrompt = (prompt) => {
  currentPrompt.value = prompt
  showDetailDrawer.value = true
}

const editPrompt = (prompt) => {
  router.push(`/workbench/${prompt.id}`)
}

const viewVersions = (prompt) => {
  ElMessage.info(`查看 ${prompt.name} 的版本历史`)
}

const duplicatePrompt = (prompt) => {
  ElMessage.success(`已复制 ${prompt.name}`)
}

const deletePrompt = (prompt) => {
  ElMessageBox.confirm(
    `确定要删除"${prompt.name}"吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('删除成功')
  })
}

const deployPrompt = (prompt) => {
  router.push('/deployment')
  ElMessage.success('准备发布')
}
</script>

<style scoped lang="scss">
.registry-container {
  padding: 32px;
  min-height: 100%;
  
  .registry-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 24px;
    
    .header-left {
      h1 {
        font-size: 32px;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 8px;
      }
      
      p {
        font-size: 14px;
        color: var(--text-tertiary);
      }
    }
    
    .header-actions {
      display: flex;
      gap: 12px;
    }
  }
  
  .filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    padding: 16px;
    background: var(--bg-secondary);
    border-radius: var(--radius-lg);
    border: 1px solid var(--border-primary);
    
    .filters {
      display: flex;
      gap: 12px;
    }
  }
  
  .grid-view {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 24px;
    
    .prompt-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border-primary);
      border-radius: var(--radius-lg);
      padding: 20px;
      display: flex;
      flex-direction: column;
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 16px;
        
        .card-meta {
          display: flex;
          gap: 8px;
        }
        
        .more-icon {
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          
          &:hover {
            background: var(--bg-tertiary);
          }
        }
      }
      
      .card-content {
        flex: 1;
        cursor: pointer;
        
        .prompt-title {
          font-size: 18px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 8px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        
        .prompt-desc {
          font-size: 13px;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 12px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .prompt-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
        }
        
        .prompt-stats {
          display: flex;
          gap: 16px;
          font-size: 13px;
          color: var(--text-tertiary);
          
          span {
            display: flex;
            align-items: center;
            gap: 4px;
          }
        }
      }
      
      .card-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 16px;
        border-top: 1px solid var(--border-primary);
        margin-top: 16px;
        
        .author-info {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: var(--text-secondary);
        }
        
        .update-time {
          font-size: 12px;
          color: var(--text-tertiary);
        }
      }
    }
  }
  
  .list-view {
    .prompt-name-cell {
      strong {
        display: block;
        font-size: 14px;
        color: var(--text-primary);
        margin-bottom: 4px;
      }
      
      p {
        font-size: 12px;
        color: var(--text-secondary);
        margin: 0;
      }
    }
  }
  
  .prompt-detail {
    h3 {
      font-size: 16px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 12px;
    }
    
    .detail-desc {
      font-size: 14px;
      line-height: 1.8;
      color: var(--text-secondary);
    }
    
    .detail-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    
    .detail-content {
      padding: 16px;
      background: var(--bg-tertiary);
      border-radius: var(--radius-md);
      border: 1px solid var(--border-primary);
      
      pre {
        margin: 0;
        font-size: 13px;
        line-height: 1.6;
        color: var(--text-primary);
        white-space: pre-wrap;
      }
    }
    
    .detail-actions {
      display: flex;
      gap: 12px;
      margin-top: 24px;
    }
  }
}
</style>
