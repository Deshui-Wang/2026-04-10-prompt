<template>
  <div class="dashboard-enterprise">
    <div class="dashboard-header">
      <div class="header-title">
        <h1>Analytics & Insights</h1>
        <p>实时监控系统性能和使用情况</p>
      </div>
      <div class="header-actions">
        <el-select v-model="timeRange" style="width: 150px">
          <el-option label="最近 7 天" value="7d" />
          <el-option label="最近 30 天" value="30d" />
          <el-option label="最近 90 天" value="90d" />
        </el-select>
        <el-button type="primary">
          <el-icon><Download /></el-icon>
          导出报告
        </el-button>
      </div>
    </div>

    <!-- KPI 指标卡片 -->
    <div class="kpi-grid">
      <div v-for="kpi in kpis" :key="kpi.id" class="kpi-card hover-lift">
        <div class="kpi-header">
          <div class="kpi-icon" :style="{ background: kpi.color }">
            <el-icon :size="24">
              <component :is="kpi.icon" />
            </el-icon>
          </div>
          <el-tag :type="kpi.trend === 'up' ? 'success' : 'danger'" size="small">
            <el-icon><component :is="kpi.trend === 'up' ? 'Top' : 'Bottom'" /></el-icon>
            {{ kpi.change }}
          </el-tag>
        </div>
        <div class="kpi-content">
          <div class="kpi-value">{{ kpi.value }}</div>
          <div class="kpi-label">{{ kpi.label }}</div>
        </div>
        <div class="kpi-footer">
          <span class="kpi-comparison">vs 上周期 {{ kpi.prevValue }}</span>
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <el-row :gutter="24" class="charts-section">
      <el-col :span="16">
        <div class="chart-card">
          <div class="card-header">
            <h3>API 调用趋势</h3>
            <el-radio-group v-model="chartType" size="small">
              <el-radio-button label="day">日</el-radio-button>
              <el-radio-button label="week">周</el-radio-button>
              <el-radio-button label="month">月</el-radio-button>
            </el-radio-group>
          </div>
          <div class="chart-container">
            <div class="chart-placeholder">
              <el-icon :size="48"><TrendCharts /></el-icon>
              <p>API 调用量趋势图表</p>
              <div class="mock-chart-data">
                <div v-for="i in 30" :key="i" class="chart-bar" :style="{ height: Math.random() * 100 + 20 + 'px' }"></div>
              </div>
            </div>
          </div>
        </div>
      </el-col>

      <el-col :span="8">
        <div class="chart-card">
          <div class="card-header">
            <h3>Token 消耗分布</h3>
          </div>
          <div class="chart-container">
            <div class="token-stats">
              <div class="token-item" v-for="item in tokenDistribution" :key="item.name">
                <div class="token-info">
                  <span class="token-name">{{ item.name }}</span>
                  <span class="token-value">{{ item.value }}K</span>
                </div>
                <div class="token-bar">
                  <div class="token-fill" :style="{ width: item.percentage + '%', background: item.color }"></div>
                </div>
                <div class="token-percentage">{{ item.percentage }}%</div>
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 活动区域 -->
    <el-row :gutter="24" class="activity-section">
      <el-col :span="12">
        <div class="activity-card">
          <div class="card-header">
            <h3>最近活动</h3>
            <el-button type="primary" link>查看全部</el-button>
          </div>
          <div class="activity-list">
            <div v-for="activity in activities" :key="activity.id" class="activity-item">
              <div class="activity-icon" :class="activity.type">
                <el-icon>
                  <component :is="activity.icon" />
                </el-icon>
              </div>
              <div class="activity-content">
                <div class="activity-title">{{ activity.title }}</div>
                <div class="activity-desc">{{ activity.description }}</div>
                <div class="activity-time">{{ activity.time }}</div>
              </div>
              <div class="activity-status">
                <span class="status-badge" :class="activity.status">{{ activity.statusText }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-col>

      <el-col :span="12">
        <div class="activity-card">
          <div class="card-header">
            <h3>团队活跃度</h3>
            <el-button type="primary" link>管理团队</el-button>
          </div>
          <div class="team-activity">
            <div v-for="member in teamMembers" :key="member.id" class="team-member">
              <el-avatar :size="40" :src="member.avatar" />
              <div class="member-info">
                <div class="member-name">{{ member.name }}</div>
                <div class="member-role">{{ member.role }}</div>
              </div>
              <div class="member-stats">
                <div class="stat-item">
                  <span class="stat-value">{{ member.commits }}</span>
                  <span class="stat-label">提交</span>
                </div>
                <div class="stat-item">
                  <span class="stat-value">{{ member.prompts }}</span>
                  <span class="stat-label">提示词</span>
                </div>
              </div>
              <div class="member-status">
                <el-tag :type="member.active ? 'success' : 'info'" size="small">
                  {{ member.active ? '在线' : '离线' }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 快速访问 -->
    <div class="quick-access">
      <h3>快速访问</h3>
      <div class="quick-grid">
        <router-link v-for="item in quickLinks" :key="item.path" :to="item.path" class="quick-item hover-lift">
          <div class="quick-icon" :style="{ background: item.color }">
            <el-icon :size="24">
              <component :is="item.icon" />
            </el-icon>
          </div>
          <div class="quick-content">
            <div class="quick-title">{{ item.title }}</div>
            <div class="quick-desc">{{ item.description }}</div>
          </div>
          <el-icon class="quick-arrow"><ArrowRight /></el-icon>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const timeRange = ref('7d')
const chartType = ref('day')

// KPI 数据
const kpis = ref([
  {
    id: 1,
    label: 'API 调用次数',
    value: '245,389',
    prevValue: '198,234',
    change: '+23.8%',
    trend: 'up',
    icon: 'DataLine',
    color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    id: 2,
    label: 'Token 消耗',
    value: '1.2M',
    prevValue: '1.1M',
    change: '+9.1%',
    trend: 'up',
    icon: 'Coin',
    color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    id: 3,
    label: '活跃用户',
    value: '1,456',
    prevValue: '1,289',
    change: '+13.0%',
    trend: 'up',
    icon: 'User',
    color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    id: 4,
    label: '平均响应时间',
    value: '0.8s',
    prevValue: '1.2s',
    change: '-33.3%',
    trend: 'up',
    icon: 'Timer',
    color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  }
])

// Token 分布
const tokenDistribution = ref([
  { name: 'GPT-4', value: 450, percentage: 45, color: '#667eea' },
  { name: 'GPT-3.5', value: 350, percentage: 35, color: '#4facfe' },
  { name: 'Claude', value: 200, percentage: 20, color: '#43e97b' }
])

// 活动列表
const activities = ref([
  {
    id: 1,
    type: 'commit',
    icon: 'Upload',
    title: '新版本发布',
    description: 'v2.3.0 - 产品文案生成器',
    time: '2 分钟前',
    status: 'success',
    statusText: '成功'
  },
  {
    id: 2,
    type: 'test',
    icon: 'Operation',
    title: '批量测试完成',
    description: '100 个测试用例，98 个通过',
    time: '15 分钟前',
    status: 'success',
    statusText: '通过'
  },
  {
    id: 3,
    type: 'edit',
    icon: 'Edit',
    title: '提示词更新',
    description: '代码审查助手 - 添加安全检查',
    time: '1 小时前',
    status: 'info',
    statusText: '进行中'
  },
  {
    id: 4,
    type: 'warning',
    icon: 'Warning',
    title: 'API 限流告警',
    description: '接近速率限制 (85%)',
    time: '2 小时前',
    status: 'warning',
    statusText: '警告'
  }
])

// 团队成员
const teamMembers = ref([
  {
    id: 1,
    name: 'Alice Chen',
    role: 'Senior Engineer',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    commits: 45,
    prompts: 23,
    active: true
  },
  {
    id: 2,
    name: 'Bob Zhang',
    role: 'Product Manager',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    commits: 28,
    prompts: 31,
    active: true
  },
  {
    id: 3,
    name: 'Carol Li',
    role: 'AI Specialist',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    commits: 62,
    prompts: 47,
    active: false
  }
])

// 快速链接
const quickLinks = ref([
  {
    path: '/workbench',
    title: '创建新提示词',
    description: '使用 IDE 开始编写',
    icon: 'EditPen',
    color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    path: '/lab',
    title: '运行批量测试',
    description: '验证提示词质量',
    icon: 'Operation',
    color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    path: '/registry',
    title: '浏览资产库',
    description: '查看已发布的提示词',
    icon: 'Box',
    color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    path: '/deployment',
    title: '发布 API',
    description: '将提示词转为 API',
    icon: 'Upload',
    color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  }
])
</script>

<style scoped lang="scss">
.dashboard-enterprise {
  padding: 32px;
  min-height: 100%;
  
  .dashboard-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 32px;
    
    .header-title {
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
  
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 24px;
    margin-bottom: 32px;
    
    .kpi-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border-primary);
      border-radius: var(--radius-lg);
      padding: 24px;
      
      .kpi-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        
        .kpi-icon {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }
      }
      
      .kpi-content {
        margin-bottom: 16px;
        
        .kpi-value {
          font-size: 32px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 4px;
        }
        
        .kpi-label {
          font-size: 14px;
          color: var(--text-tertiary);
        }
      }
      
      .kpi-footer {
        padding-top: 16px;
        border-top: 1px solid var(--border-primary);
        
        .kpi-comparison {
          font-size: 13px;
          color: var(--text-tertiary);
        }
      }
    }
  }
  
  .charts-section {
    margin-bottom: 32px;
    
    .chart-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border-primary);
      border-radius: var(--radius-lg);
      padding: 24px;
      height: 400px;
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
        
        h3 {
          font-size: 18px;
          font-weight: 600;
          color: var(--text-primary);
        }
      }
      
      .chart-container {
        height: calc(100% - 60px);
        
        .chart-placeholder {
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: var(--text-tertiary);
          
          .mock-chart-data {
            display: flex;
            align-items: flex-end;
            gap: 4px;
            margin-top: 24px;
            height: 120px;
            
            .chart-bar {
              width: 8px;
              background: linear-gradient(180deg, var(--primary-color) 0%, var(--accent-purple) 100%);
              border-radius: 2px 2px 0 0;
              transition: all var(--transition-fast);
              
              &:hover {
                opacity: 0.8;
              }
            }
          }
        }
        
        .token-stats {
          display: flex;
          flex-direction: column;
          gap: 24px;
          padding: 16px 0;
          
          .token-item {
            .token-info {
              display: flex;
              justify-content: space-between;
              margin-bottom: 8px;
              
              .token-name {
                font-size: 14px;
                font-weight: 500;
                color: var(--text-primary);
              }
              
              .token-value {
                font-size: 14px;
                font-weight: 600;
                color: var(--text-secondary);
              }
            }
            
            .token-bar {
              height: 8px;
              background: var(--bg-tertiary);
              border-radius: 4px;
              overflow: hidden;
              margin-bottom: 8px;
              
              .token-fill {
                height: 100%;
                border-radius: 4px;
                transition: width var(--transition-base);
              }
            }
            
            .token-percentage {
              font-size: 12px;
              color: var(--text-tertiary);
              text-align: right;
            }
          }
        }
      }
    }
  }
  
  .activity-section {
    margin-bottom: 32px;
    
    .activity-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border-primary);
      border-radius: var(--radius-lg);
      padding: 24px;
      
      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;
        
        h3 {
          font-size: 18px;
          font-weight: 600;
          color: var(--text-primary);
        }
      }
      
      .activity-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
        
        .activity-item {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          padding: 16px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
          transition: all var(--transition-fast);
          
          &:hover {
            background: var(--bg-elevated);
          }
          
          .activity-icon {
            width: 40px;
            height: 40px;
            border-radius: var(--radius-md);
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            
            &.commit {
              background: rgba(102, 126, 234, 0.1);
              color: #667eea;
            }
            
            &.test {
              background: rgba(16, 185, 129, 0.1);
              color: var(--success);
            }
            
            &.edit {
              background: rgba(59, 130, 246, 0.1);
              color: var(--info);
            }
            
            &.warning {
              background: rgba(245, 158, 11, 0.1);
              color: var(--warning);
            }
          }
          
          .activity-content {
            flex: 1;
            
            .activity-title {
              font-size: 14px;
              font-weight: 500;
              color: var(--text-primary);
              margin-bottom: 4px;
            }
            
            .activity-desc {
              font-size: 13px;
              color: var(--text-secondary);
              margin-bottom: 8px;
            }
            
            .activity-time {
              font-size: 12px;
              color: var(--text-tertiary);
            }
          }
          
          .activity-status {
            .status-badge {
              padding: 4px 12px;
              border-radius: 12px;
              font-size: 12px;
              font-weight: 500;
              
              &.success {
                background: rgba(16, 185, 129, 0.1);
                color: var(--success);
              }
              
              &.warning {
                background: rgba(245, 158, 11, 0.1);
                color: var(--warning);
              }
              
              &.info {
                background: rgba(59, 130, 246, 0.1);
                color: var(--info);
              }
            }
          }
        }
      }
      
      .team-activity {
        display: flex;
        flex-direction: column;
        gap: 16px;
        
        .team-member {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px;
          background: var(--bg-tertiary);
          border-radius: var(--radius-md);
          
          .member-info {
            flex: 1;
            
            .member-name {
              font-size: 14px;
              font-weight: 500;
              color: var(--text-primary);
              margin-bottom: 4px;
            }
            
            .member-role {
              font-size: 12px;
              color: var(--text-tertiary);
            }
          }
          
          .member-stats {
            display: flex;
            gap: 24px;
            
            .stat-item {
              text-align: center;
              
              .stat-value {
                display: block;
                font-size: 18px;
                font-weight: 600;
                color: var(--text-primary);
                margin-bottom: 4px;
              }
              
              .stat-label {
                font-size: 12px;
                color: var(--text-tertiary);
              }
            }
          }
        }
      }
    }
  }
  
  .quick-access {
    h3 {
      font-size: 18px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 16px;
    }
    
    .quick-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 16px;
      
      .quick-item {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 20px;
        background: var(--bg-secondary);
        border: 1px solid var(--border-primary);
        border-radius: var(--radius-lg);
        text-decoration: none;
        transition: all var(--transition-fast);
        
        &:hover {
          border-color: var(--primary-color);
        }
        
        .quick-icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
        }
        
        .quick-content {
          flex: 1;
          
          .quick-title {
            font-size: 15px;
            font-weight: 500;
            color: var(--text-primary);
            margin-bottom: 4px;
          }
          
          .quick-desc {
            font-size: 13px;
            color: var(--text-tertiary);
          }
        }
        
        .quick-arrow {
          color: var(--text-tertiary);
        }
      }
    }
  }
}
</style>
